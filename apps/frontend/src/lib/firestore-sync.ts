// StoreHub cloud bridge — Firestore is the source of truth.
//
// The Next.js frontend talks to Firebase directly from the browser
// (client SDK). The NestJS backend is NOT used by the deployed app
// (GitHub Pages cannot run it); it stays in the repo for local /
// self-hosted use only. Nothing in this file calls the backend.
//
// Collections (all under the Firebase project storehub-cg):
//   shops/{kind}                one doc per shop (20 kinds incl. barber 'b')
//     + products/{productId}    the shop's catalogue, exact legacy shape
//   customers/{serial-or-uid}   demo customers by serial (CUS-001..CUS-007);
//                               other Google users by Firebase uid
//   orders/{orderId}            doc id IS the legacy order id (SR-2482, …)
//   payments/{paymentId}        one doc per recorded payment
//   referralClaims/{orderId}    one claim per referred order
//   meta/seed                   { version, seededAt, seededBy, counts }
//   config/owners               { byEmail: { email: [kinds] } }
//   config/team                 { members: [{ email, scope, role, registeredBy }] }
//
// How it works:
//  1. SEED — the first Google-signed-in session copies the live legacy
//     data (shops, products, customers, the 12 demo orders, owners,
//     team) into Firestore, exactly as the app already has it, and
//     records meta/seed. Later sessions never re-seed.
//  2. HYDRATE — on sign-in the cloud data replaces the legacy in-memory
//     globals (same objects, new contents), so a second device shows
//     the same shops, prices, stock, customers and orders.
//  3. WRAP — the legacy write functions (place order, pay, pack,
//     stock, settings, profile, team, referral scan) are wrapped: the
//     legacy behaviour runs first, then the change is queued as a
//     Firestore write.
//  4. QUEUE — writes go into a localStorage queue
//     (`storehub-cloud-queue`) and flush in order when online and
//     signed in. Offline writes survive a restart and sync later.
//     localStorage is only a cache + outbox; Firestore is the truth.
//  5. LISTEN — an onSnapshot listener on `orders` merges changes made
//     on other devices into the local queue, so the Live Queue stays
//     live across devices.
//
// Rules this module assumes (see firestore.rules at the repo root):
// signed-in only; orders are created only with ownerUid == your uid;
// shop settings/names only by that shop's owners (ownerEmails);
// stock + lastOrderNo may be updated by any signed-in user (customers
// decrement stock when they order); customers only their own doc
// (matched by email); referral claims only by the ordering customer.
// Demo accounts (no Firebase sign-in) stay local-only by design —
// the cloud needs a real Google sign-in.
//
// Honest limitations:
//  - Order numbers are generated locally (orderSeqNum). Two devices
//    ordering in the same shop at the same moment can collide on a
//    number; the Firestore doc id dedupes, so the later write merges
//    into the earlier doc. A future React port should allocate numbers
//    in a Firestore transaction.
//  - Totals are computed by the legacy app in the browser; Firestore
//    rules cannot re-verify them. Do not treat a stored total as
//    server-validated.
//  - The first seed is written by whichever Google user signs in
//    first; seed orders carry that user's uid as ownerUid and
//    `seed: true`. Shop owners can still update them (rules allow
//    owner-email updates).

import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  type DocumentData,
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "./firebase";

const OUTBOX_KEY = "storehub-outbox";
const QUEUE_KEY = "storehub-cloud-queue";
const SYNCED_KEY = "storehub-cloud-synced-ids";
const STATUS_KEY = "storehub-cloud-sync-status";
const REFERRAL_KEY = "storehub-referral";
const STOCK_KEY = "storehub-stock";
const TEAM_KEY = "storehub-team";
const SETTINGS_KEY = "storehub-shop-settings";

export type SyncStatus = "off" | "signed-out" | "ok" | "unavailable";

const SEED_VERSION = 1;

/* ------------------------------------------------------------------ */
/* Legacy data shapes (mirrors the legacy app's own structures)       */
/* ------------------------------------------------------------------ */

export interface LegacyOrderLine {
  name?: string;
  price?: number;
  qty?: number;
  variation?: string | null;
}

export interface LegacyOrder {
  id: string;
  kind?: string;
  seq?: number;
  who?: string;
  serial?: string | null;
  queueNo?: string | null;
  table?: number | null;
  items?: string;
  lines?: LegacyOrderLine[] | null;
  count?: number;
  total?: number;
  mins?: number;
  readyAt?: string | Date | null;
  status?: string;
  pay?: string;
  payType?: string;
  paidAmt?: number;
  arrivalMins?: number | null;
  arrivalEta?: string | Date | null;
  notified?: boolean;
  sync?: string;
  referralCode?: string | null;
}

export interface LegacyProduct {
  id: string;
  name: string;
  desc?: string;
  price: number;
  tag?: string;
  cat?: string;
  img?: string;
  variants?: unknown;
}

export interface LegacyCustomer {
  serial: string;
  name: string;
  email: string;
  color?: string;
  initial?: string;
  orders?: number;
  spent?: number;
  lastShop?: string;
  phone?: string;
  baseDue?: number;
  referral?: Record<string, { friends: number; earned: number; pending: number }>;
  history?: Record<string, Array<{ id: string; items: string; total: number; when: string; status: string }>>;
}

interface LegacyShopSettings {
  name: string;
  desc: string;
  rating: string;
  deliveryTime: string;
  deliveryFee: string;
  location: string;
  hours: string;
  extra: string[];
  slots?: string;
  open?: boolean;
  refType?: string;
  refVal?: number;
}

interface QueueEntry {
  key: string;
  kind: "order" | "payment" | "claim" | "shop" | "customer" | "team" | "owners";
  ref: string;
  payload?: unknown;
  createdAt: number;
}

interface PendingReferral {
  code: string;
  referrerSerial: string;
  referrerName: string;
  scannedAt: number;
}

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

let started = false;
let authedUid: string | null = null;
let authedEmail: string | null = null;
let cloudUnavailable = false;
let intervalId: ReturnType<typeof setInterval> | null = null;
let ordersUnsub: (() => void) | null = null;
let seededChecked = false;
let hydrated = false;
let flushing = false;
/** Last settings JSON synced per shop, so boot-time applyShopSettings
 *  calls (which run for all 20 shops) don't write 20 docs. */
const lastSettingsJson: Record<string, string> = {};
/** Order ids already known to exist in Firestore (seeded, hydrated or
 *  seen on the listener). Used so order updates never overwrite the
 *  original `createdAt` with a fresh server timestamp. */
const cloudOrderIds = new Set<string>();

/* ------------------------------------------------------------------ */
/* Small safe helpers                                                  */
/* ------------------------------------------------------------------ */

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readQueue(): QueueEntry[] {
  try {
    const arr = safeParse<unknown>(localStorage.getItem(QUEUE_KEY), []);
    return Array.isArray(arr) ? (arr as QueueEntry[]) : [];
  } catch {
    return [];
  }
}

function saveQueue(entries: QueueEntry[]): void {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full/blocked — the in-memory queue still flushes
    // this session; the rest stays local-only.
  }
}

function setStatus(status: SyncStatus): void {
  try {
    localStorage.setItem(STATUS_KEY, status);
  } catch {
    // Non-fatal; status is informational only.
  }
  refreshCloudStatusUI();
}

export function getSyncStatus(): SyncStatus {
  try {
    const s = localStorage.getItem(STATUS_KEY);
    if (s === "ok" || s === "unavailable" || s === "off" || s === "signed-out")
      return s as SyncStatus;
  } catch {
    // Ignore.
  }
  return isFirebaseConfigured ? "signed-out" : "off";
}

/** The live cloud-status line in the page (see StoreHubApp). Never throws. */
export function refreshCloudStatusUI(): void {
  try {
    const el = document.querySelector("[data-cloud-status]");
    if (!el) return;
    if (!isFirebaseConfigured) {
      el.textContent =
        "off — working locally on this device (add your Firebase config to switch it on)";
      return;
    }
    if (cloudUnavailable) {
      el.textContent =
        "☁️ Cloud: Firestore unavailable — check Firestore rules (signed-in only); working locally for now";
      return;
    }
    if (!authedUid) {
      el.textContent =
        "☁️ Cloud: Firestore ready — sign in with Google to sync shops, orders & bonuses across devices";
      return;
    }
    const pending = readQueue().length;
    el.textContent =
      pending > 0
        ? `☁️ Cloud: Firestore — ${pending} change${pending > 1 ? "s" : ""} waiting to sync`
        : "☁️ Cloud: Firestore — all synced";
  } catch {
    // Cosmetic only.
  }
}

function markUnavailable(): void {
  cloudUnavailable = true;
  setStatus("unavailable");
}

function readSyncedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SYNCED_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function markSynced(id: string): void {
  try {
    const ids = readSyncedIds();
    ids.add(id);
    localStorage.setItem(SYNCED_KEY, JSON.stringify([...ids]));
  } catch {
    // Firestore doc id still dedupes.
  }
}

/** The legacy app's globals, guarded: null when the legacy script
 *  hasn't run (yet). Every access goes through here so a missing
 *  global degrades to "stay local" instead of throwing. */
function legacy(): {
  catalogs: Record<string, LegacyProduct[]> | null;
  shops: Record<string, { name: string; cartWord?: string; orderNo?: string; eta?: string }> | null;
  shopLabel: Record<string, string> | null;
  customers: LegacyCustomer[] | null;
  refState: Record<string, Record<string, { friends: number; earned: number; pending: number }>> | null;
  shopHistory: Record<string, Record<string, Array<{ id: string; items: string; total: number; when: string; status: string }>>> | null;
  refOffer: Record<string, { t: string; v: number }> | null;
  ownerShops: Record<string, string[]> | null;
  orderSeqNum: Record<string, number> | null;
  orderQueue: LegacyOrder[] | null;
  stockState: Record<string, number> | null;
  shopSettingsStore: Record<string, Record<string, unknown>> | null;
  shopTeam: Array<{ email: string; scope: string; role: string; registeredBy: string }> | null;
  demoAccounts: Array<{ name: string; email: string; color: string; initial: string; serial: string | null }> | null;
  currentUser: { name: string; email: string; serial?: string | null; role?: string } | null;
} {
  try {
    return {
      catalogs: typeof CATALOGS !== "undefined" ? (CATALOGS as unknown as Record<string, LegacyProduct[]>) : null,
      shops: typeof SHOPS !== "undefined" ? (SHOPS as Record<string, { name: string; cartWord?: string; orderNo?: string; eta?: string }>) : null,
      shopLabel: typeof SHOP_LABEL !== "undefined" ? (SHOP_LABEL as Record<string, string>) : null,
      customers: typeof CUSTOMERS !== "undefined" ? (CUSTOMERS as unknown as LegacyCustomer[]) : null,
      refState: typeof REF_STATE !== "undefined" ? (REF_STATE as Record<string, Record<string, { friends: number; earned: number; pending: number }>>) : null,
      shopHistory: typeof SHOP_HISTORY !== "undefined" ? (SHOP_HISTORY as Record<string, Record<string, Array<{ id: string; items: string; total: number; when: string; status: string }>>>) : null,
      refOffer: typeof REF_OFFER !== "undefined" ? (REF_OFFER as Record<string, { t: string; v: number }>) : null,
      ownerShops: typeof OWNER_SHOPS !== "undefined" ? (OWNER_SHOPS as Record<string, string[]>) : null,
      orderSeqNum: typeof orderSeqNum !== "undefined" ? (orderSeqNum as Record<string, number>) : null,
      orderQueue: typeof orderQueue !== "undefined" ? (orderQueue as unknown as LegacyOrder[]) : null,
      stockState: typeof stockState !== "undefined" ? (stockState as Record<string, number>) : null,
      shopSettingsStore: typeof shopSettingsStore !== "undefined" ? (shopSettingsStore as Record<string, Record<string, unknown>>) : null,
      shopTeam: typeof shopTeam !== "undefined" ? (shopTeam as Array<{ email: string; scope: string; role: string; registeredBy: string }>) : null,
      demoAccounts: typeof DEMO_ACCOUNTS !== "undefined" ? (DEMO_ACCOUNTS as Array<{ name: string; email: string; color: string; initial: string; serial: string | null }>) : null,
      currentUser: typeof currentUser !== "undefined" && currentUser ? (currentUser as { name: string; email: string; serial?: string | null; role?: string }) : null,
    };
  } catch {
    return {
      catalogs: null, shops: null, shopLabel: null, customers: null,
      refState: null, shopHistory: null, refOffer: null, ownerShops: null,
      orderSeqNum: null, orderQueue: null, stockState: null,
      shopSettingsStore: null, shopTeam: null, demoAccounts: null,
      currentUser: null,
    };
  }
}

function shopSettingsOf(kind: string): LegacyShopSettings | null {
  try {
    if (typeof shopSettings === "undefined") return null;
    return shopSettings(kind) as LegacyShopSettings;
  } catch {
    return null;
  }
}

function serialOfCurrentUser(): string | null {
  try {
    if (typeof serialOf === "undefined") return null;
    const u = legacy().currentUser;
    if (!u) return null;
    return serialOf(u) ?? null;
  } catch {
    return null;
  }
}

function reRender(): void {
  try {
    (window as unknown as { renderQueueBoards?: () => void }).renderQueueBoards?.();
  } catch { /* ignore */ }
  try {
    (window as unknown as { renderAdminCustomers?: () => void }).renderAdminCustomers?.();
  } catch { /* ignore */ }
  try {
    (window as unknown as { applyAllShopSettings?: () => void }).applyAllShopSettings?.();
  } catch { /* ignore */ }
  try {
    (window as unknown as { updateBottomBar?: () => void }).updateBottomBar?.();
  } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* Document builders — legacy object -> Firestore doc                  */
/* ------------------------------------------------------------------ */

function iso(d: string | Date | null | undefined): string | null {
  if (!d) return null;
  try {
    return d instanceof Date ? d.toISOString() : new Date(d).toISOString();
  } catch {
    return null;
  }
}

function orderToDoc(o: LegacyOrder, ownerUid: string | null): DocumentData {
  const items = Array.isArray(o.lines)
    ? o.lines.map((l) => ({
        name: typeof l.name === "string" ? l.name : "",
        price: typeof l.price === "number" ? l.price : 0,
        qty: typeof l.qty === "number" ? l.qty : 1,
        variation: typeof l.variation === "string" ? l.variation : null,
      }))
    : [];
  return {
    orderNumber: o.id,
    shopId: o.kind ?? null,
    shopName: o.kind ? (legacy().shopLabel?.[o.kind] ?? o.kind) : null,
    customerName: o.who ?? null,
    customerSerial: o.serial ?? null,
    customerMobile: null,
    items,
    itemsSummary: o.items ?? null,
    count: o.count ?? items.length,
    total: o.total ?? 0,
    paymentMethod: o.pay ?? null,
    payType: o.payType ?? null,
    paidAmount: o.paidAmt ?? 0,
    paid: o.payType === "paid" || (o.paidAmt ?? 0) >= (o.total ?? 0),
    credit: o.payType === "credit",
    queueNumber: o.queueNo ?? null,
    table: o.table ?? null,
    status: o.status ?? "Being readied",
    ownerUid,
    referralCode: o.referralCode ?? null,
    arrivalMins: o.arrivalMins ?? null,
    arrivalEta: iso(o.arrivalEta),
    notified: o.notified ?? false,
    readyAt: iso(o.readyAt),
    seq: o.seq ?? null,
    updatedAt: serverTimestamp(),
  };
}

function cloudOrderToLegacy(d: DocumentData): LegacyOrder {
  const items = Array.isArray(d.items)
    ? d.items.map((l: DocumentData) => ({
        name: typeof l.name === "string" ? l.name : "",
        price: typeof l.price === "number" ? l.price : 0,
        qty: typeof l.qty === "number" ? l.qty : 1,
        variation: typeof l.variation === "string" ? l.variation : null,
      }))
    : [];
  const summary =
    typeof d.itemsSummary === "string" && d.itemsSummary
      ? d.itemsSummary
      : items.map((l: LegacyOrderLine) => `${l.name} ×${l.qty ?? 1}`).join(", ");
  return {
    id: String(d.orderNumber ?? ""),
    kind: typeof d.shopId === "string" ? d.shopId : undefined,
    seq: typeof d.seq === "number" ? d.seq : undefined,
    who: typeof d.customerName === "string" ? d.customerName : "Customer",
    serial: typeof d.customerSerial === "string" ? d.customerSerial : null,
    queueNo: typeof d.queueNumber === "string" ? d.queueNumber : null,
    table: typeof d.table === "number" ? d.table : null,
    items: summary,
    lines: items,
    count: typeof d.count === "number" ? d.count : items.length,
    total: typeof d.total === "number" ? d.total : 0,
    mins: 0,
    readyAt: typeof d.readyAt === "string" ? new Date(d.readyAt) : new Date(),
    status: typeof d.status === "string" ? d.status : "Being readied",
    pay: typeof d.paymentMethod === "string" ? d.paymentMethod : "Pay at counter / POS",
    payType: typeof d.payType === "string" ? d.payType : "unpaid",
    paidAmt: typeof d.paidAmount === "number" ? d.paidAmount : 0,
    arrivalMins: typeof d.arrivalMins === "number" ? d.arrivalMins : null,
    arrivalEta: typeof d.arrivalEta === "string" ? new Date(d.arrivalEta) : null,
    notified: d.notified === true,
    sync: "synced",
    referralCode: typeof d.referralCode === "string" ? d.referralCode : null,
  };
}

function ownersForKind(kind: string): string[] {
  const os = legacy().ownerShops;
  if (!os) return [];
  return Object.keys(os).filter((email) => (os[email] || []).includes(kind));
}

function stockOverridesFor(kind: string): Record<string, number> {
  const st = legacy().stockState;
  const out: Record<string, number> = {};
  if (!st) return out;
  for (const [k, v] of Object.entries(st)) {
    if (k.startsWith(kind + ":") && typeof v === "number") {
      out[k.slice(kind.length + 1)] = v;
    }
  }
  return out;
}

function buildShopDoc(kind: string): DocumentData | null {
  const L = legacy();
  if (!L.shopLabel || !L.shops) return null;
  const s = shopSettingsOf(kind);
  const base = L.shops[kind] || { name: L.shopLabel[kind] || kind };
  return {
    kind,
    name: L.shopLabel[kind] || base.name,
    cartWord: base.cartWord ?? "cart",
    orderNo: base.orderNo ?? null,
    eta: base.eta ?? null,
    description: s?.desc ?? "",
    rating: s?.rating ?? "",
    deliveryTime: s?.deliveryTime ?? "",
    deliveryFee: s?.deliveryFee ?? "",
    location: s?.location ?? "",
    hours: s?.hours ?? "",
    open: s?.open ?? true,
    slots: s?.slots ?? "10, 30, 60",
    referralOffer: {
      type: s?.refType ?? L.refOffer?.[kind]?.t ?? "pct",
      value: s?.refVal ?? L.refOffer?.[kind]?.v ?? 5,
    },
    ownerEmails: ownersForKind(kind),
    lastOrderNo: L.orderSeqNum?.[kind] ?? 0,
    stock: stockOverridesFor(kind),
    settings: L.shopSettingsStore?.[kind] ?? {},
    updatedAt: serverTimestamp(),
  };
}

function buildCustomerDoc(serialOrUid: string, serial: string | null): DocumentData | null {
  const L = legacy();
  const cust = serial ? (L.customers || []).find((c) => c.serial === serial) : undefined;
  const user = L.currentUser;
  const isSelf = user && user.email && cust && cust.email.toLowerCase() === user.email.toLowerCase();
  const name = cust?.name ?? (isSelf ? user?.name : undefined) ?? "StoreHub customer";
  const email = cust?.email ?? user?.email ?? "";
  const userPhone = (user as unknown as { phone?: string } | null)?.phone ?? "";
  return {
    serial,
    name,
    email,
    color: cust?.color ?? "#e86a17",
    initial: cust?.initial ?? (name.charAt(0) || "S").toUpperCase(),
    phone: cust?.phone ?? userPhone,
    orders: cust?.orders ?? 0,
    spent: cust?.spent ?? 0,
    lastShop: cust?.lastShop ?? "",
    baseDue: cust?.baseDue ?? 0,
    referral: cust?.referral ?? {},
    history: cust?.history ?? {},
    firebaseUid: serial === null ? serialOrUid : authedUid,
    updatedAt: serverTimestamp(),
  };
}

/* ------------------------------------------------------------------ */
/* Offline queue                                                       */
/* ------------------------------------------------------------------ */

/** Enqueue a cloud write. Orders/shops/customers dedupe by key so a
 *  burst of changes collapses into one write with the latest state. */
export function enqueueWrite(entry: Omit<QueueEntry, "createdAt">): void {
  try {
    const entries = readQueue();
    const withTs: QueueEntry = { ...entry, createdAt: Date.now() };
    const idx = entries.findIndex((e) => e.key === entry.key);
    if (idx >= 0 && (entry.kind === "order" || entry.kind === "shop" || entry.kind === "customer")) {
      entries[idx] = withTs; // latest state wins
    } else if (idx >= 0) {
      return; // identical payment/claim already queued
    } else {
      entries.push(withTs);
    }
    // Cap: drop the oldest rebuildable shop/customer entries first.
    while (entries.length > 500) {
      const drop = entries.findIndex((e) => e.kind === "shop" || e.kind === "customer");
      if (drop < 0) break;
      entries.splice(drop, 1);
    }
    saveQueue(entries);
    refreshCloudStatusUI();
    void flushQueue();
  } catch {
    // Queueing must never break the app.
  }
}

function enqueueOrderWrite(o: LegacyOrder): void {
  if (!o || !o.id) return;
  enqueueWrite({ key: `order:${o.id}`, kind: "order", ref: o.id, payload: { ...o, lines: o.lines ? [...o.lines] : null } });
}

function enqueueShopWrite(kind: string): void {
  if (!kind) return;
  enqueueWrite({ key: `shop:${kind}`, kind: "shop", ref: kind });
}

function enqueueCustomerWrite(serial: string | null): void {
  const key = serial ?? authedUid ?? "unknown";
  enqueueWrite({ key: `customer:${key}`, kind: "customer", ref: key, payload: { serial } });
}

async function executeEntry(entry: QueueEntry): Promise<void> {
  if (!db || !authedUid) return;
  switch (entry.kind) {
    case "order": {
      const o = entry.payload as LegacyOrder;
      if (!o || !o.id) return;
      const data = orderToDoc(o, authedUid);
      // createdAt only on first create — an update must not move the
      // order to "newest" in createdAt ordering.
      if (!cloudOrderIds.has(o.id) && !readSyncedIds().has(o.id)) {
        data.createdAt = serverTimestamp();
      }
      await setDoc(doc(db, "orders", o.id), data, { merge: true });
      markSynced(o.id);
      cloudOrderIds.add(o.id);
      break;
    }
    case "payment": {
      const p = entry.payload as DocumentData;
      if (!p || !p.id) return;
      await setDoc(doc(db, "payments", String(p.id)), { ...p, createdByUid: authedUid, createdAt: serverTimestamp() }, { merge: true });
      break;
    }
    case "claim": {
      const c = entry.payload as DocumentData;
      if (!c || !c.orderId) return;
      await setDoc(doc(db, "referralClaims", String(c.orderId)), { ...c, createdAt: serverTimestamp() }, { merge: true });
      break;
    }
    case "shop": {
      const shopDoc = buildShopDoc(entry.ref);
      if (!shopDoc) return;
      // Owners write the whole shop doc (name, settings, referral
      // offer…). Anyone else — a customer checking out — may only move
      // stock and the order counter (see firestore.rules), so their
      // write is a transaction that merges the stock map per product
      // instead of replacing it, and takes the higher order number.
      const ownerEmails = ((legacy().ownerShops ?? {})[authedEmail ?? ""] ?? []);
      if (ownerEmails.includes(entry.ref)) {
        await setDoc(doc(db, "shops", entry.ref), shopDoc, { merge: true });
      } else {
        const ref = doc(db, "shops", entry.ref);
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const cloud = snap.exists() ? (snap.data() as DocumentData) : {};
          const cloudStock = (cloud.stock ?? {}) as Record<string, number>;
          const localStock = (shopDoc.stock ?? {}) as Record<string, number>;
          tx.update(ref, {
            stock: { ...cloudStock, ...localStock },
            lastOrderNo: Math.max(
              typeof cloud.lastOrderNo === "number" ? cloud.lastOrderNo : 0,
              typeof shopDoc.lastOrderNo === "number" ? shopDoc.lastOrderNo : 0,
            ),
            updatedAt: serverTimestamp(),
          });
        });
      }
      if (legacy().shopSettingsStore?.[entry.ref]) {
        lastSettingsJson[entry.ref] = JSON.stringify(legacy().shopSettingsStore?.[entry.ref] ?? {});
      }
      break;
    }
    case "customer": {
      const serial = (entry.payload as { serial?: string | null } | undefined)?.serial ?? null;
      const custDoc = buildCustomerDoc(entry.ref, serial);
      if (!custDoc) return;
      await setDoc(doc(db, "customers", entry.ref), custDoc, { merge: true });
      break;
    }
    case "team": {
      const members = legacy().shopTeam ?? [];
      await setDoc(doc(db, "config", "team"), { members, updatedAt: serverTimestamp() }, { merge: true });
      break;
    }
    case "owners": {
      const byEmail = legacy().ownerShops ?? {};
      await setDoc(doc(db, "config", "owners"), { byEmail, updatedAt: serverTimestamp() }, { merge: true });
      break;
    }
  }
}

/** Flush the queue in order. Safe to call any time; no-ops when
 *  offline, signed out, or already flushing. */
export async function flushQueue(): Promise<void> {
  if (!isFirebaseConfigured || !db || !authedUid || cloudUnavailable || flushing) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  flushing = true;
  try {
    let entries = readQueue();
    while (entries.length > 0) {
      const entry = entries[0];
      try {
        await executeEntry(entry);
      } catch (err) {
        const code = (err as { code?: string } | null)?.code;
        if (code === "permission-denied") {
          markUnavailable();
          return;
        }
        return; // network/unknown — retry on the next flush
      }
      entries = entries.slice(1);
      saveQueue(entries);
      refreshCloudStatusUI();
    }
    setStatus("ok");
  } finally {
    flushing = false;
  }
}

/** Mirror the legacy offline outbox + any order in the live queue that
 *  hasn't been confirmed in Firestore yet (covers bookBarber and any
 *  other path that pushes orders directly). */
export async function syncOutbox(): Promise<void> {
  if (!isFirebaseConfigured || !db || cloudUnavailable) return;
  const synced = readSyncedIds();
  let outbox: LegacyOrder[] = [];
  try {
    outbox = safeParse<LegacyOrder[]>(localStorage.getItem(OUTBOX_KEY), []);
  } catch {
    outbox = [];
  }
  if (Array.isArray(outbox)) {
    for (const o of outbox) {
      if (o && o.id && !synced.has(o.id)) enqueueOrderWrite(o);
    }
  }
  const queue = legacy().orderQueue;
  if (queue) {
    for (const o of queue) {
      if (o && o.id && !synced.has(o.id)) enqueueOrderWrite(o);
    }
  }
  await flushQueue();
}

/* ------------------------------------------------------------------ */
/* Seed + hydrate                                                      */
/* ------------------------------------------------------------------ */

async function ensureSeeded(): Promise<void> {
  if (!db || !authedUid || seededChecked) return;
  seededChecked = true;
  try {
    const seedRef = doc(db, "meta", "seed");
    const snap = await getDoc(seedRef);
    if (snap.exists() && (snap.data() as DocumentData).version >= SEED_VERSION) return;
    const L = legacy();
    if (!L.shopLabel || !L.orderQueue) return; // legacy not loaded yet
    const kinds = Object.keys(L.shopLabel);
    let productCount = 0;
    for (const kind of kinds) {
      const shopDoc = buildShopDoc(kind);
      if (!shopDoc) continue;
      // seed: true is the bootstrap carve-out in firestore.rules — the
      // first signer-in seeds every shop, including ones they don't own.
      await setDoc(doc(db, "shops", kind), { ...shopDoc, seed: true }, { merge: true });
      const products = L.catalogs?.[kind] ?? [];
      for (const p of products) {
        await setDoc(doc(db, "shops", kind, "products", p.id), { ...p, seed: true }, { merge: true });
        productCount++;
      }
    }
    // Customers: the six demo customers + Rakin as CUS-007 (the legacy
    // CUSTOMERS list still misses him, so he never appears in Available
    // Customers until the cloud adds him).
    const customers: LegacyCustomer[] = [...(L.customers ?? [])];
    if (!customers.some((c) => c.serial === "CUS-007")) {
      const rakin = (L.demoAccounts || []).find((a) => a.email === "admin@codergens.com");
      customers.push({
        serial: "CUS-007",
        name: rakin?.name ?? "Rakin",
        email: "admin@codergens.com",
        color: "#17120e",
        initial: "R",
        orders: 0,
        spent: 0,
        lastShop: "",
        phone: "",
        baseDue: 0,
      });
    }
    for (const c of customers) {
      await setDoc(doc(db, "customers", c.serial), {
        serial: c.serial,
        name: c.name,
        email: c.email,
        color: c.color ?? "#e86a17",
        initial: c.initial ?? "C",
        phone: c.phone ?? "",
        orders: c.orders ?? 0,
        spent: c.spent ?? 0,
        lastShop: c.lastShop ?? "",
        baseDue: c.baseDue ?? 0,
        referral: L.refState?.[c.serial] ?? {},
        history: L.shopHistory?.[c.serial] ?? {},
        firebaseUid: c.email.toLowerCase() === (authedEmail ?? "").toLowerCase() ? authedUid : null,
        // seed: true is the bootstrap carve-out in firestore.rules.
        seed: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
    // Historical orders — the same 12 demo orders the Live Queue,
    // Latest Orders and ledgers all read. ownerUid is the seeder's
    // uid (see header note); shop owners can still update them.
    for (const o of L.orderQueue) {
      if (!o.id) continue;
      await setDoc(doc(db, "orders", o.id), { ...orderToDoc(o, authedUid), seed: true, createdAt: serverTimestamp() }, { merge: true });
      markSynced(o.id);
      cloudOrderIds.add(o.id);
    }
    await setDoc(doc(db, "config", "owners"), { byEmail: L.ownerShops ?? {}, updatedAt: serverTimestamp() }, { merge: true });
    await setDoc(doc(db, "config", "team"), { members: L.shopTeam ?? [], updatedAt: serverTimestamp() }, { merge: true });
    await setDoc(seedRef, {
      version: SEED_VERSION,
      seededAt: serverTimestamp(),
      seededBy: authedUid,
      shops: kinds.length,
      products: productCount,
      customers: customers.length,
      orders: L.orderQueue.length,
    });
    setStatus("ok");
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "permission-denied") markUnavailable();
    // Seeding is retried on the next sign-in; the app keeps working locally.
    seededChecked = false;
  }
}

async function hydrateFromCloud(): Promise<void> {
  if (!db || !authedUid || hydrated) return;
  try {
    const L = legacy();
    if (!L.shopLabel || !L.shops || !L.orderQueue || !L.customers) return;
    // Shops + products + stock + order numbers.
    const shopSnap = await getDocs(collection(db, "shops"));
    if (shopSnap.size > 0) {
      for (const s of shopSnap.docs) {
        const d = s.data() as DocumentData;
        const kind = s.id;
        if (typeof d.name === "string" && d.name) {
          L.shopLabel[kind] = d.name;
          if (L.shops[kind]) L.shops[kind].name = d.name;
        }
        if (d.settings && typeof d.settings === "object" && L.shopSettingsStore) {
          L.shopSettingsStore[kind] = d.settings as Record<string, unknown>;
        }
        if (d.stock && typeof d.stock === "object" && L.stockState) {
          for (const [pid, qty] of Object.entries(d.stock as Record<string, unknown>)) {
            if (typeof qty === "number") L.stockState[`${kind}:${pid}`] = qty;
          }
        }
        if (typeof d.lastOrderNo === "number" && L.orderSeqNum) {
          L.orderSeqNum[kind] = Math.max(L.orderSeqNum[kind] ?? 0, d.lastOrderNo);
        }
        if (L.catalogs) {
          const prodSnap = await getDocs(collection(db, "shops", kind, "products"));
          if (prodSnap.size > 0) {
            L.catalogs[kind] = prodSnap.docs.map((p) => {
              const pd = p.data() as DocumentData;
              return {
                id: p.id,
                name: typeof pd.name === "string" ? pd.name : p.id,
                desc: typeof pd.desc === "string" ? pd.desc : "",
                price: typeof pd.price === "number" ? pd.price : 0,
                tag: typeof pd.tag === "string" ? pd.tag : "",
                cat: typeof pd.cat === "string" ? pd.cat : "",
                img: typeof pd.img === "string" ? pd.img : "",
                variants: pd.variants ?? undefined,
              } as LegacyProduct;
            });
          }
        }
      }
      try {
        localStorage.setItem(STOCK_KEY, JSON.stringify(L.stockState ?? {}));
      } catch { /* ignore */ }
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(L.shopSettingsStore ?? {}));
      } catch { /* ignore */ }
    }
    // Customers + referral baselines + history.
    const custSnap = await getDocs(collection(db, "customers"));
    if (custSnap.size > 0) {
      const cloudCustomers = custSnap.docs.map((c) => {
        const d = c.data() as DocumentData;
        return {
          serial: c.id,
          name: typeof d.name === "string" ? d.name : c.id,
          email: typeof d.email === "string" ? d.email : "",
          color: typeof d.color === "string" ? d.color : "#e86a17",
          initial: typeof d.initial === "string" ? d.initial : "C",
          phone: typeof d.phone === "string" ? d.phone : "",
          orders: typeof d.orders === "number" ? d.orders : 0,
          spent: typeof d.spent === "number" ? d.spent : 0,
          lastShop: typeof d.lastShop === "string" ? d.lastShop : "",
          baseDue: typeof d.baseDue === "number" ? d.baseDue : 0,
          referral: (d.referral ?? {}) as LegacyCustomer["referral"],
          history: (d.history ?? {}) as LegacyCustomer["history"],
        } as LegacyCustomer;
      });
      L.customers.splice(0, L.customers.length, ...cloudCustomers);
      if (L.refState) {
        for (const k of Object.keys(L.refState)) delete L.refState[k];
        for (const c of cloudCustomers) {
          if (c.referral) L.refState[c.serial] = c.referral;
        }
      }
      if (L.shopHistory) {
        for (const k of Object.keys(L.shopHistory)) delete L.shopHistory[k];
        for (const c of cloudCustomers) {
          if (c.history) L.shopHistory[c.serial] = c.history;
        }
      }
    }
    // Orders — merge cloud orders into the live queue.
    const orderSnap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(200)));
    mergeCloudOrders(orderSnap.docs.map((d) => d.data() as DocumentData));
    // Owners + team.
    const ownersSnap = await getDoc(doc(db, "config", "owners"));
    if (ownersSnap.exists() && L.ownerShops) {
      const byEmail = (ownersSnap.data() as DocumentData).byEmail as Record<string, string[]> | undefined;
      if (byEmail && typeof byEmail === "object") {
        for (const k of Object.keys(L.ownerShops)) delete L.ownerShops[k];
        Object.assign(L.ownerShops, byEmail);
      }
    }
    const teamSnap = await getDoc(doc(db, "config", "team"));
    if (teamSnap.exists() && L.shopTeam) {
      const members = (teamSnap.data() as DocumentData).members as Array<{ email: string; scope: string; role: string; registeredBy: string }> | undefined;
      if (Array.isArray(members)) {
        L.shopTeam.splice(0, L.shopTeam.length, ...members);
        try {
          localStorage.setItem(TEAM_KEY, JSON.stringify(members));
        } catch { /* ignore */ }
      }
    }
    hydrated = true;
    reRender();
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "permission-denied") markUnavailable();
    // Hydration failure is non-fatal: the local demo data stays.
  }
}

/** Merge cloud order docs into the legacy orderQueue (add missing,
 *  update mutable fields on existing ones). Returns true if anything
 *  changed. */
function mergeCloudOrders(docs: DocumentData[]): boolean {
  const queue = legacy().orderQueue;
  if (!queue) return false;
  let changed = false;
  const mutable: Array<keyof LegacyOrder> = [
    "status", "payType", "paidAmt", "pay", "arrivalMins", "arrivalEta",
    "notified", "referralCode", "total", "count",
  ];
  for (const d of docs) {
    const incoming = cloudOrderToLegacy(d);
    if (!incoming.id) continue;
    cloudOrderIds.add(incoming.id);
    const existing = queue.find((o) => o.id === incoming.id);
    if (!existing) {
      queue.push(incoming);
      changed = true;
      continue;
    }
    for (const f of mutable) {
      const nv = incoming[f] as unknown;
      const ov = existing[f] as unknown;
      const norm = (v: unknown): unknown =>
        v instanceof Date ? v.toISOString() : v;
      if (JSON.stringify(norm(nv)) !== JSON.stringify(norm(ov))) {
        (existing as unknown as Record<string, unknown>)[f as string] = nv;
        changed = true;
      }
    }
  }
  // Keep the global sequence ahead of anything seen, so new local
  // order numbers don't reuse a number another device already used.
  try {
    if (typeof orderSeqNum !== "undefined" && orderSeqNum) {
      for (const o of queue) {
        if (o.kind && o.id) {
          const m = o.id.match(/-(\d+)$/);
          if (m) {
            const n = parseInt(m[1], 10);
            if (!Number.isNaN(n)) orderSeqNum[o.kind] = Math.max(orderSeqNum[o.kind] ?? 0, n);
          }
        }
      }
    }
  } catch { /* ignore */ }
  return changed;
}

function startOrdersListener(): void {
  if (!db || !authedUid || ordersUnsub) return;
  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(200));
    ordersUnsub = onSnapshot(
      q,
      (snap) => {
        const changed = mergeCloudOrders(snap.docs.map((d) => d.data() as DocumentData));
        if (changed) reRender();
      },
      (err) => {
        const code = (err as { code?: string } | null)?.code;
        if (code === "permission-denied") markUnavailable();
      },
    );
  } catch {
    // Listener is an enhancement; polling + flush still sync.
  }
}

/* ------------------------------------------------------------------ */
/* Referrals                                                           */
/* ------------------------------------------------------------------ */

function referralCodeForCustomer(c: LegacyCustomer): string | null {
  try {
    if (typeof refCodeFor === "undefined") return null;
    return refCodeFor(c);
  } catch {
    return null;
  }
}

function resolveReferrer(code: string): { serial: string; name: string } | null {
  const L = legacy();
  if (!L.customers) return null;
  const wanted = code.trim().toUpperCase();
  for (const c of L.customers) {
    const rc = referralCodeForCustomer(c);
    if (rc && rc.toUpperCase() === wanted) return { serial: c.serial, name: c.name };
  }
  return null;
}

function readPendingReferral(): PendingReferral | null {
  return safeParse<PendingReferral | null>(localStorage.getItem(REFERRAL_KEY), null);
}

function clearPendingReferral(): void {
  try {
    localStorage.removeItem(REFERRAL_KEY);
  } catch { /* ignore */ }
}

function referralBonusFor(kind: string, total: number): { type: string; value: number; bonus: number } {
  const offer = legacy().refOffer?.[kind] ?? { t: "pct", v: 5 };
  const bonus = offer.t === "fixed" ? offer.v : Math.round(((total || 0) * offer.v) / 100);
  return { type: offer.t, value: offer.v, bonus };
}

/** After an order is placed, attach a scanned referral (if any) and
 *  create its claim. Called from the placeOrderIntoQueue wrapper. */
function attachReferralToOrder(o: LegacyOrder): void {
  const pending = readPendingReferral();
  if (!pending || !o.kind) return;
  if (o.serial && o.serial === pending.referrerSerial) {
    clearPendingReferral(); // no self-referral
    return;
  }
  o.referralCode = pending.code;
  const { type, value, bonus } = referralBonusFor(o.kind, o.total ?? 0);
  const earned = o.payType === "paid";
  enqueueWrite({
    key: `claim:${o.id}`,
    kind: "claim",
    ref: o.id,
    payload: {
      orderId: o.id,
      shopId: o.kind,
      referrerCode: pending.code,
      referrerSerial: pending.referrerSerial,
      referrerName: pending.referrerName,
      customerSerial: o.serial ?? null,
      customerName: o.who ?? null,
      customerUid: authedUid,
      orderTotal: o.total ?? 0,
      offerType: type,
      offerValue: value,
      bonus,
      status: earned ? "earned" : "pending",
    },
  });
  // Keep the on-screen bonus totals honest without a refresh.
  try {
    const L = legacy();
    if (L.refState) {
      // The referrer's own row for this shop is what the Bonus sheet reads.
      const byKind = L.refState[pending.referrerSerial] ?? {};
      const rst = byKind[o.kind] ?? { friends: 0, earned: 0, pending: 0 };
      rst.friends += 1;
      if (earned) rst.earned += bonus;
      else rst.pending += bonus;
      byKind[o.kind] = rst;
      L.refState[pending.referrerSerial] = byKind;
    }
  } catch { /* ignore */ }
  clearPendingReferral();
}

/** When an order's payment state changes, flip its referral claim
 *  from pending to earned once fully paid. */
function updateClaimOnPayment(o: LegacyOrder): void {
  if (!o || !o.id || !o.referralCode || !db || !authedUid || cloudUnavailable) return;
  const fullyPaid = (o.paidAmt ?? 0) >= (o.total ?? 0) && (o.total ?? 0) > 0;
  if (!fullyPaid) return;
  const firestore = db;
  void getDoc(doc(firestore, "referralClaims", o.id))
    .then((snap) => {
      if (!snap.exists()) return;
      const data = snap.data() as DocumentData;
      if (data.status === "earned") return;
      void setDoc(doc(firestore, "referralClaims", o.id), { status: "earned", updatedAt: serverTimestamp() }, { merge: true }).catch(() => {});
      // Move the bonus from pending to earned in the referrer's row.
      try {
        const L = legacy();
        const rst = L.refState?.[String(data.referrerSerial)]?.[String(data.shopId)];
        const bonus = typeof data.bonus === "number" ? data.bonus : 0;
        if (rst) {
          rst.pending = Math.max(0, rst.pending - bonus);
          rst.earned += bonus;
        }
      } catch { /* ignore */ }
    })
    .catch(() => {});
}

/* ------------------------------------------------------------------ */
/* Legacy wrappers — legacy runs first, cloud second, never breaking   */
/* the app                                                             */
/* ------------------------------------------------------------------ */

type AnyFn = (...args: never[]) => unknown;

function wrapFn(name: string, wrapper: (original: AnyFn, args: unknown[]) => unknown): void {
  try {
    const w = window as unknown as Record<string, AnyFn | undefined>;
    const original = w[name];
    if (typeof original !== "function") return;
    const flagged = original as AnyFn & { __storehubCloudWrapped?: boolean };
    if (flagged.__storehubCloudWrapped) return;
    const wrapped = function (this: unknown, ...args: unknown[]): unknown {
      return wrapper(original as AnyFn, args);
    } as AnyFn & { __storehubCloudWrapped?: boolean };
    wrapped.__storehubCloudWrapped = true;
    w[name] = wrapped;
  } catch {
    // Wrapping is best-effort; the queue scan below is the fallback.
  }
}

function snapshotOrders(): Map<string, { paidAmt: number; payType: string; baseDue: number }> {
  const map = new Map<string, { paidAmt: number; payType: string; baseDue: number }>();
  const L = legacy();
  for (const o of L.orderQueue ?? []) {
    if (o.id) map.set(o.id, { paidAmt: o.paidAmt ?? 0, payType: o.payType ?? "", baseDue: 0 });
  }
  return map;
}

function recordPaymentDocs(serial: string, before: Map<string, { paidAmt: number; payType: string }>, beforeBaseDue: number): void {
  const L = legacy();
  const cust = (L.customers ?? []).find((c) => c.serial === serial);
  const afterBaseDue = cust?.baseDue ?? beforeBaseDue;
  if (afterBaseDue < beforeBaseDue) {
    const delta = beforeBaseDue - afterBaseDue;
    enqueueWrite({
      key: `payment:prev:${serial}:${Date.now()}`,
      kind: "payment",
      ref: serial,
      payload: {
        id: `pay_${serial}_${Date.now()}_prev`,
        orderId: null,
        customerSerial: serial,
        shopId: null,
        amount: delta,
        method: "recorded",
        note: "previous balance",
      },
    });
    enqueueCustomerWrite(serial);
  }
  for (const o of L.orderQueue ?? []) {
    if (!o.id) continue;
    const b = before.get(o.id);
    if (!b) continue;
    const delta = (o.paidAmt ?? 0) - b.paidAmt;
    if (delta > 0) {
      enqueueWrite({
        key: `payment:${o.id}:${Date.now()}`,
        kind: "payment",
        ref: o.id,
        payload: {
          id: `pay_${o.id}_${Date.now()}`,
          orderId: o.id,
          customerSerial: serial,
          shopId: o.kind ?? null,
          amount: delta,
          method: "recorded",
          note: "order payment",
        },
      });
      enqueueOrderWrite(o);
      updateClaimOnPayment(o);
    } else if ((o.payType ?? "") !== b.payType) {
      enqueueOrderWrite(o);
    }
  }
}

function wrapLegacyFunctions(): void {
  // Place order — the main write path.
  wrapFn("placeOrderIntoQueue", (original, args) => {
    const order = original(...(args as never[])) as LegacyOrder;
    try {
      attachReferralToOrder(order);
      enqueueOrderWrite(order);
      if (order.kind) enqueueShopWrite(order.kind); // lastOrderNo advanced
    } catch { /* never break checkout */ }
    return order;
  });

  // Barber booking pushes an order directly (kind 'b').
  wrapFn("bookBarber", (original, args) => {
    const out = original(...(args as never[]));
    try {
      void syncOutbox();
    } catch { /* ignore */ }
    return out;
  });

  // Customer ledger payment (may spread across baseDue + credit orders).
  wrapFn("recordPayment", (original, args) => {
    const serial = String(args[0] ?? "");
    const before = snapshotOrders();
    const beforeBaseDue = (legacy().customers ?? []).find((c) => c.serial === serial)?.baseDue ?? 0;
    const out = original(...(args as never[]));
    try {
      recordPaymentDocs(serial, before, beforeBaseDue);
    } catch { /* ignore */ }
    return out;
  });

  // Single-order payment from the dashboard.
  wrapFn("recordOrderPayment", (original, args) => {
    const id = String(args[0] ?? "");
    const queue = legacy().orderQueue ?? [];
    const o = queue.find((x) => x.id === id);
    const beforePaid = o?.paidAmt ?? 0;
    const beforeDue = o ? Math.max(0, (o.total ?? 0) - (o.paidAmt ?? 0)) : 0;
    let amt = 0;
    try {
      const inp = document.getElementById("db-amt-" + id) as HTMLInputElement | null;
      amt = Math.round(Number(inp?.value || 0));
      if (amt <= 0) amt = beforeDue;
      amt = Math.min(amt, beforeDue);
    } catch { /* ignore */ }
    const out = original(...(args as never[]));
    try {
      if (o && amt > 0) {
        enqueueWrite({
          key: `payment:${id}:${Date.now()}`,
          kind: "payment",
          ref: id,
          payload: {
            id: `pay_${id}_${Date.now()}`,
            orderId: id,
            customerSerial: o.serial ?? null,
            shopId: o.kind ?? null,
            amount: Math.min(amt, (o.paidAmt ?? 0) - beforePaid || amt),
            method: "recorded",
            note: "order payment",
          },
        });
        enqueueOrderWrite(o);
        updateClaimOnPayment(o);
      }
    } catch { /* ignore */ }
    return out;
  });

  // Unpaid order -> credit (বাকি).
  wrapFn("orderToCredit", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const o = (legacy().orderQueue ?? []).find((x) => x.id === String(args[0] ?? ""));
      if (o) enqueueOrderWrite(o);
    } catch { /* ignore */ }
    return out;
  });

  // Pay at POS — clears the order (and any credit) in full.
  wrapFn("payAtPOS", (original, args) => {
    const id = String(args[0] ?? "");
    const o = (legacy().orderQueue ?? []).find((x) => x.id === id);
    const beforePaid = o?.paidAmt ?? 0;
    const out = original(...(args as never[]));
    try {
      if (o) {
        const delta = (o.total ?? 0) - beforePaid;
        if (delta > 0) {
          enqueueWrite({
            key: `payment:${id}:${Date.now()}`,
            kind: "payment",
            ref: id,
            payload: {
              id: `pay_${id}_${Date.now()}`,
              orderId: id,
              customerSerial: o.serial ?? null,
              shopId: o.kind ?? null,
              amount: delta,
              method: "pos",
              note: "paid at POS",
            },
          });
        }
        enqueueOrderWrite(o);
        updateClaimOnPayment(o);
      }
    } catch { /* ignore */ }
    return out;
  });

  // Owner marks an order ready / collected.
  wrapFn("queueAction", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const o = (legacy().orderQueue ?? []).find((x) => x.id === String(args[0] ?? ""));
      if (o) enqueueOrderWrite(o);
    } catch { /* ignore */ }
    return out;
  });

  // Grocery pre-order arrival time.
  wrapFn("setArrival", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const o = (legacy().orderQueue ?? []).find((x) => x.id === String(args[0] ?? ""));
      if (o) enqueueOrderWrite(o);
    } catch { /* ignore */ }
    return out;
  });

  // Stock change (owner toggle, checkout decrement, product page).
  wrapFn("setStockQty", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const kind = String(args[0] ?? "");
      if (kind) enqueueShopWrite(kind);
    } catch { /* ignore */ }
    return out;
  });

  // Shop settings save (rename, description, hours, referral offer…).
  wrapFn("applyShopSettings", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const kind = String(args[0] ?? "");
      const store = legacy().shopSettingsStore?.[kind];
      if (kind && store) {
        const json = JSON.stringify(store);
        if (lastSettingsJson[kind] !== json) {
          lastSettingsJson[kind] = json;
          enqueueShopWrite(kind);
        }
      }
    } catch { /* ignore */ }
    return out;
  });

  // Profile edit (name / phone / address).
  wrapFn("saveProfile", (original, args) => {
    const out = original(...(args as never[]));
    try {
      const serial = serialOfCurrentUser();
      enqueueCustomerWrite(serial);
    } catch { /* ignore */ }
    return out;
  });

  // Referral QR scan — REF:<code> is claimed, not a product.
  wrapFn("handleScannedCode", (original, args) => {
    const code = String(args[0] ?? "");
    const m = code.trim().match(/^REF:(.+)$/i);
    if (m) {
      try {
        const ref = resolveReferrer(m[1]);
        const st = document.getElementById("scan-status");
        if (ref) {
          try {
            localStorage.setItem(REFERRAL_KEY, JSON.stringify({
              code: m[1].trim().toUpperCase(),
              referrerSerial: ref.serial,
              referrerName: ref.name,
              scannedAt: Date.now(),
            } satisfies PendingReferral));
          } catch { /* ignore */ }
          if (st) st.textContent = `🎁 Referral claimed — ${ref.name} will earn the bonus on your next order here.`;
          try {
            (window as unknown as { showToast?: (t: string, m?: string) => void }).showToast?.(
              "Referral claimed 🎁",
              `${ref.name} earns this shop's referral bonus on your next order.`,
            );
          } catch { /* ignore */ }
        } else {
          if (st) st.textContent = "❌ Referral code not recognised: " + m[1].trim();
        }
      } catch { /* ignore */ }
      return; // do not fall through to the product scanner
    }
    return original(...(args as never[]));
  });

  // Shop manager / admin add & remove.
  wrapFn("addShopManager", (original, args) => {
    const before = (legacy().shopTeam ?? []).length;
    const out = original(...(args as never[]));
    try {
      if ((legacy().shopTeam ?? []).length > before) {
        enqueueWrite({ key: "config:team", kind: "team", ref: "team" });
      }
    } catch { /* ignore */ }
    return out;
  });
  wrapFn("removeShopManager", (original, args) => {
    const before = (legacy().shopTeam ?? []).length;
    const out = original(...(args as never[]));
    try {
      if ((legacy().shopTeam ?? []).length < before) {
        enqueueWrite({ key: "config:team", kind: "team", ref: "team" });
      }
    } catch { /* ignore */ }
    return out;
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

function onStorageEvent(e: StorageEvent): void {
  if (e.key === OUTBOX_KEY || e.key === QUEUE_KEY) void syncOutbox();
}

function onOnlineEvent(): void {
  void syncOutbox();
  void flushQueue();
}

async function onAuthUser(user: User | null): Promise<void> {
  if (user) {
    authedUid = user.uid;
    authedEmail = user.email ?? null;
    setStatus("ok");
    try {
      await ensureSeeded();
    } catch { /* ignore */ }
    try {
      await hydrateFromCloud();
    } catch { /* ignore */ }
    startOrdersListener();
    await syncOutbox();
    await flushQueue();
  } else {
    authedUid = null;
    authedEmail = null;
    hydrated = false;
    seededChecked = false;
    if (ordersUnsub) {
      try {
        ordersUnsub();
      } catch { /* ignore */ }
      ordersUnsub = null;
    }
    setStatus(isFirebaseConfigured ? "signed-out" : "off");
  }
  refreshCloudStatusUI();
}

/**
 * Start the cloud bridge. Safe to call repeatedly; only the first call
 * wires anything up. Returns a cleanup that stops the interval /
 * listeners (the legacy wrappers are left in place — unwrapping them
 * mid-session could lose orders).
 */
export function initFirestoreSync(): () => void {
  if (typeof window === "undefined") return () => {};
  if (!isFirebaseConfigured || !db) {
    setStatus("off");
    return () => {};
  }
  if (started) return () => {};
  started = true;

  wrapLegacyFunctions();

  // Auth is the gate: nothing syncs until a real Google sign-in.
  if (auth) {
    try {
      onAuthStateChanged(auth, (user) => {
        void onAuthUser(user);
      });
    } catch {
      setStatus("signed-out");
    }
  }

  // Outbox poll + storage/online events for orders placed earlier
  // (including while signed out — they flush after sign-in).
  void syncOutbox();
  intervalId = setInterval(() => {
    void syncOutbox();
    void flushQueue();
  }, 15000);
  window.addEventListener("storage", onStorageEvent);
  window.addEventListener("online", onOnlineEvent);
  refreshCloudStatusUI();

  return () => {
    if (intervalId !== null) clearInterval(intervalId);
    intervalId = null;
    window.removeEventListener("storage", onStorageEvent);
    window.removeEventListener("online", onOnlineEvent);
    if (ordersUnsub) {
      try {
        ordersUnsub();
      } catch { /* ignore */ }
      ordersUnsub = null;
    }
  };
}

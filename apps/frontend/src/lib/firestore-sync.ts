// Mirror legacy orders into Firestore (collection "orders").
//
// Sources, in order of reliability:
//  1. `placeOrderIntoQueue` is wrapped: every order the legacy app places
//     is mirrored the moment it is created, online or offline.
//  2. The legacy offline outbox (`storehub-outbox`) is re-read on a short
//     interval and on `storage` / `online` events, so orders placed while
//     this bridge was not running (or before Firebase was configured) are
//     still picked up.
//  3. The per-shop catalogue caches (`storehub-cache-*`) are only read for
//     the shop's display name when the order itself does not carry one.
//
// Dedupe: Firestore doc id IS the legacy order id (`SR-2482`, …) and a
// local `storehub-cloud-synced-ids` list records what already synced, so a
// retry never creates a duplicate. On permission-denied the bridge records
// syncStatus "unavailable" and stops trying for the rest of the session —
// the app keeps working locally and never shows a raw error code.

import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";

const OUTBOX_KEY = "storehub-outbox";
const CACHE_PREFIX = "storehub-cache-";
const SYNCED_KEY = "storehub-cloud-synced-ids";
const STATUS_KEY = "storehub-cloud-sync-status";

export type SyncStatus = "off" | "ok" | "unavailable";

const SHOP_NAMES: Record<string, string> = {
  r: "Spice Route Kitchen",
  g: "FreshMart Grocery",
  p: "CarePoint Pharmacy",
  f: "Thread & Trend",
  e: "Gadget Hub",
  b: "Sharp & Co. Barbers",
  m: "Mobile Zone",
  k: "Boi Ghar",
  c: "Sweet Crust Bakery",
  y: "Toy World",
  h: "BuildMart Hardware",
  j: "Shonar Jewellery",
  s: "StepUp Footwear",
  o: "Glow Beauty",
  w: "Mishti Ghar",
  d: "Cha & Coffee House",
  l: "Fresh Blooms",
  u: "WoodCraft Furniture",
  t: "PawMart Pet Shop",
  n: "Champion Sports",
};

export interface LegacyOrderLine {
  name?: string;
  price?: number;
  qty?: number;
  variation?: string | null;
}

export interface LegacyOrder {
  id: string;
  kind?: string;
  who?: string;
  serial?: string | null;
  queueNo?: string | null;
  table?: number | null;
  items?: string;
  lines?: LegacyOrderLine[] | null;
  count?: number;
  total?: number;
  status?: string;
  pay?: string;
  payType?: string;
  paidAmt?: number;
  readyAt?: string | Date | null;
  sync?: string;
}

let started = false;
let cloudUnavailable = false;
let intervalId: ReturnType<typeof setInterval> | null = null;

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
    // localStorage full/blocked — Firestore doc id still dedupes.
  }
}

function setStatus(status: SyncStatus): void {
  try {
    localStorage.setItem(STATUS_KEY, status);
  } catch {
    // Non-fatal; status is informational only.
  }
}

export function getSyncStatus(): SyncStatus {
  try {
    const s = localStorage.getItem(STATUS_KEY);
    if (s === "ok" || s === "unavailable" || s === "off") return s;
  } catch {
    // Ignore.
  }
  return isFirebaseConfigured ? "off" : "off";
}

function shopNameFor(order: LegacyOrder): string {
  // Prefer the cached catalogue payload for this shop, then the known
  // shop list, then the bare kind key.
  if (order.kind) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + order.kind);
      if (raw) {
        const cached = JSON.parse(raw) as { shop?: string };
        if (cached.shop) return cached.shop;
      }
    } catch {
      // Ignore malformed cache entries.
    }
    if (SHOP_NAMES[order.kind]) return SHOP_NAMES[order.kind];
    return order.kind;
  }
  return "StoreHub";
}

/** Mirror one legacy order to Firestore. Never throws. */
export async function syncOrder(order: LegacyOrder): Promise<boolean> {
  if (!isFirebaseConfigured || !db || cloudUnavailable) return false;
  if (!order || typeof order.id !== "string" || !order.id) return false;
  if (readSyncedIds().has(order.id)) return true;
  try {
    const items = Array.isArray(order.lines)
      ? order.lines.map((l) => ({
          name: typeof l.name === "string" ? l.name : "",
          price: typeof l.price === "number" ? l.price : 0,
          qty: typeof l.qty === "number" ? l.qty : 1,
          variation: typeof l.variation === "string" ? l.variation : null,
        }))
      : [];
    await setDoc(
      doc(db, "orders", order.id),
      {
        orderNumber: order.id,
        shopId: order.kind ?? null,
        shopName: shopNameFor(order),
        customerName: order.who ?? null,
        customerSerial: order.serial ?? null,
        customerMobile: null,
        items,
        itemsSummary: order.items ?? null,
        count: order.count ?? items.length,
        total: order.total ?? 0,
        paymentMethod: order.pay ?? null,
        payType: order.payType ?? null,
        paidAmount: order.paidAmt ?? 0,
        paid: order.payType === "paid" || (order.paidAmt ?? 0) > 0,
        credit: order.payType === "credit",
        queueNumber: order.queueNo ?? null,
        table: order.table ?? null,
        status: order.status ?? "Being readied",
        ownerUid: null,
        createdAt: serverTimestamp(),
      },
      { merge: true },
    );
    markSynced(order.id);
    setStatus("ok");
    return true;
  } catch (err) {
    // Permission-denied (e.g. Firestore rules not opened for this app):
    // stop trying for this session, stay local-only, no raw error shown.
    const code = (err as { code?: string } | null)?.code;
    if (code === "permission-denied") {
      cloudUnavailable = true;
      setStatus("unavailable");
    }
    return false;
  }
}

/** Read the offline outbox and mirror anything not yet synced. */
export async function syncOutbox(): Promise<void> {
  if (!isFirebaseConfigured || !db || cloudUnavailable) return;
  let orders: LegacyOrder[] = [];
  try {
    orders = JSON.parse(
      localStorage.getItem(OUTBOX_KEY) || "[]",
    ) as LegacyOrder[];
  } catch {
    return;
  }
  if (!Array.isArray(orders)) return;
  for (const order of orders) {
    if (cloudUnavailable) return;
    await syncOrder(order);
  }
}

function onStorageEvent(e: StorageEvent): void {
  if (e.key === OUTBOX_KEY) void syncOutbox();
}

function onOnlineEvent(): void {
  void syncOutbox();
}

/**
 * Start mirroring. Safe to call repeatedly; only the first call wires
 * anything up. Returns a cleanup that stops the interval/listeners
 * (the placeOrderIntoQueue wrapper is left in place — unwrapping it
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

  // 1. Wrap order placement so every new order mirrors immediately.
  try {
    const w = window as unknown as {
      placeOrderIntoQueue?: (...args: unknown[]) => LegacyOrder;
    };
    const original = w.placeOrderIntoQueue;
    const originalFlagged = original as typeof original & {
      __storehubWrapped?: boolean;
    };
    if (typeof original === "function" && !originalFlagged.__storehubWrapped) {
      const wrapped = function (
        this: unknown,
        ...args: unknown[]
      ): LegacyOrder {
        const order = original.apply(this, args) as LegacyOrder;
        void syncOrder(order);
        return order;
      } as typeof original & { __storehubWrapped?: boolean };
      wrapped.__storehubWrapped = true;
      w.placeOrderIntoQueue = wrapped;
    }
  } catch {
    // Wrapping is a best-effort accelerator; the outbox poll below is
    // the fallback.
  }

  // 2. Outbox poll + storage/online events for orders placed earlier.
  void syncOutbox();
  intervalId = setInterval(() => void syncOutbox(), 15000);
  window.addEventListener("storage", onStorageEvent);
  window.addEventListener("online", onOnlineEvent);

  return () => {
    if (intervalId !== null) clearInterval(intervalId);
    intervalId = null;
    window.removeEventListener("storage", onStorageEvent);
    window.removeEventListener("online", onOnlineEvent);
  };
}

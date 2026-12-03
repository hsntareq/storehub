// Types for the globals the injected legacy app creates.
//
// The legacy demo runs as classic <script> tags in the same realm, so:
//  - top-level `function` declarations become `window` properties, and
//  - top-level `const`/`let` (DEMO_ACCOUNTS, currentUser, …) live in the
//    shared global lexical environment — visible to module code as bare
//    identifiers (but NOT as `window.*` properties).
// These declarations let TypeScript see them; every access is still
// guarded at runtime in case the legacy scripts failed to load.

export interface LegacyDemoAccount {
  name: string;
  email: string;
  color: string;
  initial: string;
  serial: string | null;
  photoURL?: string;
  /** Set by the auth bridge on accounts it adds at runtime for a real
   *  Google user, so they can be removed again after sign-in (the picker
   *  stays demo-only). */
  __googleLinked?: boolean;
}

export interface LegacyCurrentUser {
  name: string;
  email: string;
  color?: string;
  initial?: string;
  serial?: string | null;
  role?: "admin" | "customer";
  phone?: string;
  address?: string;
  teamScope?: unknown;
  teamRole?: string | null;
  registeredBy?: string;
}

export interface LegacyShopSettingsValue {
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

export interface LegacyWindow {
  openGoogleLogin?: (context?: string, pending?: string | null) => void;
  closeGoogleLogin?: () => void;
  chooseDemoAccount?: (idx: number) => void;
  signInWithDemo?: (idx: number, role: string) => void;
  signOut?: () => void;
  switchRole?: (role: string) => void;
  showToast?: (title: string, message?: string) => void;
  updateAuthUI?: () => void;
  updateBottomBar?: () => void;
  updateShopListScroll?: () => void;
  placeOrderIntoQueue?: (...args: unknown[]) => unknown;
  bookBarber?: (...args: unknown[]) => unknown;
  recordPayment?: (...args: unknown[]) => unknown;
  recordOrderPayment?: (...args: unknown[]) => unknown;
  orderToCredit?: (...args: unknown[]) => unknown;
  payAtPOS?: (...args: unknown[]) => unknown;
  queueAction?: (...args: unknown[]) => unknown;
  setArrival?: (...args: unknown[]) => unknown;
  setStockQty?: (...args: unknown[]) => unknown;
  applyShopSettings?: (...args: unknown[]) => unknown;
  saveProfile?: (...args: unknown[]) => unknown;
  handleScannedCode?: (...args: unknown[]) => unknown;
  addShopManager?: (...args: unknown[]) => unknown;
  removeShopManager?: (...args: unknown[]) => unknown;
  renderQueueBoards?: () => void;
  renderAdminCustomers?: () => void;
  applyAllShopSettings?: () => void;
}

declare global {
  // eslint-disable-next-line no-var
  var DEMO_ACCOUNTS: LegacyDemoAccount[] | undefined;
  // eslint-disable-next-line no-var
  var currentUser: LegacyCurrentUser | null | undefined;
  // Catalogues, shops, customers and referral state (classic-script
  // `const` globals — visible to modules as bare identifiers).
  // eslint-disable-next-line no-var
  var CATALOGS: Record<string, Array<Record<string, unknown>>> | undefined;
  // eslint-disable-next-line no-var
  var SHOPS: Record<string, { name: string; cartWord?: string; orderNo?: string; eta?: string }> | undefined;
  // eslint-disable-next-line no-var
  var SHOP_LABEL: Record<string, string> | undefined;
  // eslint-disable-next-line no-var
  var CUSTOMERS: Array<Record<string, unknown>> | undefined;
  // eslint-disable-next-line no-var
  var REF_STATE: Record<string, Record<string, { friends: number; earned: number; pending: number }>> | undefined;
  // eslint-disable-next-line no-var
  var SHOP_HISTORY: Record<string, Record<string, Array<{ id: string; items: string; total: number; when: string; status: string }>>> | undefined;
  // eslint-disable-next-line no-var
  var REF_OFFER: Record<string, { t: string; v: number }> | undefined;
  // eslint-disable-next-line no-var
  var OWNER_SHOPS: Record<string, string[]> | undefined;
  // eslint-disable-next-line no-var
  var SHOP_SETTINGS_DEFAULT: Record<string, LegacyShopSettingsValue> | undefined;
  // Mutable `let` globals.
  // eslint-disable-next-line no-var
  var orderSeqNum: Record<string, number> | undefined;
  // eslint-disable-next-line no-var
  var orderQueue: Array<Record<string, unknown>> | undefined;
  // eslint-disable-next-line no-var
  var stockState: Record<string, number> | undefined;
  // eslint-disable-next-line no-var
  var shopSettingsStore: Record<string, Record<string, unknown>> | undefined;
  // eslint-disable-next-line no-var
  var shopTeam: Array<{ email: string; scope: string; role: string; registeredBy: string }> | undefined;
  // eslint-disable-next-line no-var
  var globalSeq: number | undefined;
  // Legacy functions the cloud bridge calls or wraps.
  // eslint-disable-next-line no-var
  var shopSettings: ((kind: string) => LegacyShopSettingsValue) | undefined;
  // eslint-disable-next-line no-var
  var serialOf: ((user: unknown) => string | null) | undefined;
  // eslint-disable-next-line no-var
  var refCodeFor: ((user: unknown) => string) | undefined;
  interface Window extends LegacyWindow {}
}

export {};

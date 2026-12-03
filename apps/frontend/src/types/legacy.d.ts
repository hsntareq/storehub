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
}

declare global {
  // eslint-disable-next-line no-var
  var DEMO_ACCOUNTS: LegacyDemoAccount[] | undefined;
  // eslint-disable-next-line no-var
  var currentUser: LegacyCurrentUser | null | undefined;
  interface Window extends LegacyWindow {}
}

export {};

// Wire the legacy "Sign in with Google" button to REAL Firebase Auth.
//
// Design (one Google login, never two):
//  - The legacy sign-in sheet keeps its two-step flow: 1) pick an account,
//    2) choose how to enter — Continue as Customer / Continue as Shop Owner.
//    The bridge adds a real "Continue with Google" button at the top of
//    step 1 and a clearly labelled "Demo accounts (for testing)" section
//    below it. After Google returns, the SAME legacy role chooser runs.
//  - A Google account whose email matches a demo account links to that
//    demo user's shops/history. Any other Google account is added to the
//    legacy account list at runtime (as a new customer) and removed again
//    after sign-in, so the picker stays demo-only.
//  - Legacy sessions are stored in localStorage (`storehub-session`) and
//    the legacy restore only trusts demo/manager emails, so a runtime-added
//    Google account is dropped on reload. That is repaired here: Firebase
//    Auth itself persists the user, and `onAuthStateChanged` re-bridges the
//    legacy session on a returning visit (silently, keeping the last role).
//  - Sign-out signs out of both. Picking a demo account while a different
//    Google account is signed in signs the Firebase user out, so a reload
//    cannot resurrect the Google account over the demo session.
//  - No raw Firebase error codes are ever shown; every failure maps to a
//    friendly in-app message.

import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "./firebase";
import type { LegacyDemoAccount, LegacyWindow } from "@/types/legacy";

const SESSION_KEY = "storehub-session";
const ROLE_KEY = "storehub-google-role";
const PENDING_KEY = "storehub-google-pending";

const ACCOUNT_COLORS = ["#e86a17", "#0f7a4d", "#5b5bd6", "#b91c1c", "#0e7490"];

// The Google "G" mark (same artwork the legacy sheet uses).
const GOOGLE_G_SVG =
  '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';

let bridgeStarted = false;

function legacyWindow(): LegacyWindow {
  return window as unknown as LegacyWindow;
}

/** Friendly in-app message; never a raw Firebase error code. */
function say(title: string, message: string): void {
  try {
    const w = legacyWindow();
    if (typeof w.showToast === "function") {
      w.showToast(title, message);
      return;
    }
  } catch {
    // Fall through to the modal text.
  }
  const sub = document.getElementById("google-modal-sub");
  if (sub) sub.textContent = `${title} — ${message}`;
}

function sayFriendlyAuthError(err: unknown): void {
  const code = (err as { code?: string } | null)?.code ?? "";
  // The user closed the pop-up on purpose — stay silent.
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  )
    return;
  switch (code) {
    case "auth/operation-not-allowed":
      say(
        "Google sign-in isn’t switched on yet",
        "Google sign-in isn't switched on for this project yet — enable it in Firebase console → Authentication → Sign-in method, or use a demo account",
      );
      break;
    case "auth/unauthorized-domain":
      say(
        "This web address isn’t allowed yet",
        "This web address isn't listed in Firebase → Authentication → Settings → Authorized domains yet",
      );
      break;
    case "auth/popup-blocked":
      say(
        "The Google pop-up was blocked",
        "Allow pop-ups for this site and try again — or use a demo account.",
      );
      break;
    case "auth/network-request-failed":
      say(
        "No connection right now",
        "Check your internet and try again, or use a demo account.",
      );
      break;
    default:
      say(
        "Google sign-in didn’t work",
        "Please try again, or use a demo account.",
      );
      break;
  }
}

/** Find the legacy account index for a Google user, adding a runtime
 *  account for a new Google user. Returns -1 when the legacy app is
 *  not loaded or the user has no email. */
function findOrCreateDemoAccount(user: User): number {
  const email = (user.email || "").trim().toLowerCase();
  if (!email) return -1;
  try {
    if (typeof DEMO_ACCOUNTS === "undefined" || !DEMO_ACCOUNTS) return -1;
    const existing = DEMO_ACCOUNTS.findIndex(
      (a) => a.email.toLowerCase() === email,
    );
    if (existing >= 0) return existing;
    const name =
      (user.displayName || "").trim() || email.split("@")[0] || "StoreHub user";
    const account: LegacyDemoAccount = {
      name,
      email: user.email as string,
      color: ACCOUNT_COLORS[DEMO_ACCOUNTS.length % ACCOUNT_COLORS.length],
      initial: (name.charAt(0) || "S").toUpperCase(),
      serial: null,
      photoURL: user.photoURL || undefined,
      __googleLinked: true,
    };
    DEMO_ACCOUNTS.push(account);
    return DEMO_ACCOUNTS.length - 1;
  } catch {
    return -1;
  }
}

function removeRuntimeAccount(email: string): void {
  try {
    if (typeof DEMO_ACCOUNTS === "undefined" || !DEMO_ACCOUNTS) return;
    const i = DEMO_ACCOUNTS.findIndex(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.__googleLinked,
    );
    if (i >= 0) DEMO_ACCOUNTS.splice(i, 1);
  } catch {
    // Non-fatal; the picker just keeps the extra row.
  }
}

/** Show the legacy step-2 role chooser for a signed-in Google user. */
function openRoleChooserFor(user: User): void {
  const idx = findOrCreateDemoAccount(user);
  if (idx < 0) return;
  try {
    const modal = document.getElementById("google-modal");
    modal?.classList.add("open");
    legacyWindow().chooseDemoAccount?.(idx);
  } catch {
    // The modal is a legacy element; if it is gone there is nothing to show.
  }
}

/** Called with a freshly signed-in Google user (popup or redirect). */
function handleGoogleUser(user: User): void {
  openRoleChooserFor(user);
}

function isMobileDevice(): boolean {
  try {
    return (
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches) ||
      window.innerWidth < 768 ||
      "ontouchstart" in window
    );
  } catch {
    return false;
  }
}

async function startGoogleSignIn(): Promise<void> {
  if (!isFirebaseConfigured || !auth || !googleProvider) {
    say(
      "Google sign-in isn’t switched on yet",
      "Google sign-in isn't switched on for this project yet — enable it in Firebase console → Authentication → Sign-in method, or use a demo account",
    );
    return;
  }
  try {
    if (isMobileDevice()) {
      // Pop-ups are unreliable on small screens / touch devices.
      try {
        sessionStorage.setItem(PENDING_KEY, "1");
      } catch {
        // sessionStorage unavailable — the auth listener still restores.
      }
      await signInWithRedirect(auth, googleProvider);
    } else {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) handleGoogleUser(cred.user);
    }
  } catch (err) {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch {
      // Ignore.
    }
    sayFriendlyAuthError(err);
  }
}

/** Add the real Google button + demo label to the legacy step-1 picker. */
function enhancePicker(): void {
  const note = document.querySelector("#google-modal .demo-note");
  if (note) {
    note.textContent = isFirebaseConfigured
      ? "Sign in with your Google account, or pick a demo account below to try the flow."
      : "Google sign-in isn’t switched on for this project yet — enable it in Firebase console → Authentication → Sign-in method, or use a demo account below.";
  }
  const list = document.getElementById("acct-list");
  if (!list) return;
  if (document.getElementById("sh-google-btn")) return;
  // Only step 1 lists demo accounts; step 2 (role chooser) must be left alone.
  if (!list.querySelector('[data-hclick="chooseDemoAccount"]')) return;

  const btn = document.createElement("button");
  btn.id = "sh-google-btn";
  btn.type = "button";
  btn.className = "gbtn";
  btn.style.width = "100%";
  btn.style.marginBottom = "10px";
  btn.innerHTML = `${GOOGLE_G_SVG} Continue with Google`;
  btn.addEventListener("click", () => void startGoogleSignIn());
  list.prepend(btn);

  const label = document.createElement("p");
  label.id = "sh-demo-label";
  label.textContent = "Demo accounts (for testing)";
  label.style.cssText =
    "font-size:12px;font-weight:700;color:#5f6368;margin:6px 2px 8px;text-align:left";
  list.insertBefore(label, list.children[1] ?? null);
}

function readSessionEmail(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sess = JSON.parse(raw) as { email?: string };
    return typeof sess.email === "string" ? sess.email : null;
  } catch {
    return null;
  }
}

function wrapLegacyFunctions(): void {
  const w = legacyWindow();
  const flagged = (fn: unknown): boolean =>
    typeof fn === "function" &&
    (fn as { __storehubWrapped?: boolean }).__storehubWrapped === true;
  const mark = (fn: object): void => {
    (fn as { __storehubWrapped?: boolean }).__storehubWrapped = true;
  };

  if (typeof w.openGoogleLogin === "function" && !flagged(w.openGoogleLogin)) {
    const original = w.openGoogleLogin;
    const wrapped = (context?: string, pending?: string | null): void => {
      original(context, pending);
      enhancePicker();
    };
    mark(wrapped);
    w.openGoogleLogin = wrapped;
  }

  if (typeof w.signOut === "function" && !flagged(w.signOut)) {
    const original = w.signOut;
    const wrapped = (): void => {
      try {
        original();
      } finally {
        if (auth) void firebaseSignOut(auth).catch(() => {});
        try {
          localStorage.removeItem(ROLE_KEY);
        } catch {
          // Ignore.
        }
      }
    };
    mark(wrapped);
    w.signOut = wrapped;
  }

  if (typeof w.signInWithDemo === "function" && !flagged(w.signInWithDemo)) {
    const original = w.signInWithDemo;
    const wrapped = (idx: number, role: string): void => {
      original(idx, role);
      try {
        const sessionEmail = readSessionEmail();
        const fbUser = auth?.currentUser;
        if (!sessionEmail) return;
        if (
          fbUser?.email &&
          sessionEmail.toLowerCase() !== fbUser.email.toLowerCase()
        ) {
          // A demo account was picked while a different Google account was
          // signed in — the demo session wins; drop Firebase so a reload
          // cannot resurrect the Google account over it.
          if (auth) void firebaseSignOut(auth).catch(() => {});
          return;
        }
        if (
          fbUser?.email &&
          sessionEmail.toLowerCase() === fbUser.email.toLowerCase()
        ) {
          try {
            localStorage.setItem(ROLE_KEY, role);
          } catch {
            // Ignore.
          }
          removeRuntimeAccount(sessionEmail);
        }
      } catch {
        // Never let bookkeeping break sign-in.
      }
    };
    mark(wrapped);
    w.signInWithDemo = wrapped;
  }

  if (typeof w.switchRole === "function" && !flagged(w.switchRole)) {
    const original = w.switchRole;
    const wrapped = (role: string): void => {
      original(role);
      try {
        const sessionEmail = readSessionEmail();
        const fbUser = auth?.currentUser;
        if (
          sessionEmail &&
          fbUser?.email &&
          sessionEmail.toLowerCase() === fbUser.email.toLowerCase()
        ) {
          localStorage.setItem(ROLE_KEY, role);
        }
      } catch {
        // Ignore.
      }
    };
    mark(wrapped);
    w.switchRole = wrapped;
  }
}

/**
 * Start the bridge. Safe to call repeatedly; only the first call wires
 * anything up. Must be called after the legacy scripts have loaded.
 */
export function initAuthBridge(): void {
  if (typeof window === "undefined" || bridgeStarted) return;
  bridgeStarted = true;

  wrapLegacyFunctions();

  if (!isFirebaseConfigured || !auth) return;

  // Redirect sign-ins surface their errors here (success is handled by
  // the auth-state listener below).
  void getRedirectResult(auth).catch((err: unknown) =>
    sayFriendlyAuthError(err),
  );

  onAuthStateChanged(auth, (user) => {
    if (!user) return;
    try {
      // Mid sign-in flow (popup open, chooser showing): the chooser owns it.
      const modal = document.getElementById("google-modal");
      if (modal?.classList.contains("open")) return;
      // A legacy session already exists (demo or Google): leave it alone.
      if (readSessionEmail()) return;

      let pending = false;
      try {
        pending = sessionStorage.getItem(PENDING_KEY) === "1";
        if (pending) sessionStorage.removeItem(PENDING_KEY);
      } catch {
        pending = false;
      }
      if (pending) {
        // Fresh redirect sign-in: show the role chooser.
        handleGoogleUser(user);
        return;
      }
      // Returning visit: Firebase persisted, but the legacy restore dropped
      // the runtime-added Google account on reload. Re-bridge silently
      // with the last role (customer by default).
      const idx = findOrCreateDemoAccount(user);
      if (idx < 0) return;
      let role = "customer";
      try {
        role = localStorage.getItem(ROLE_KEY) || "customer";
      } catch {
        role = "customer";
      }
      legacyWindow().signInWithDemo?.(idx, role);
    } catch {
      // Never let re-bridging break the app.
    }
  });
}

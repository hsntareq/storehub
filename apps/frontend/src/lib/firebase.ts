// Firebase client SDK setup (web config only — no service-account key is
// ever used or needed here; the backend owns nothing Firebase-related).
//
// The app MUST keep working fully in local-only mode when the env vars are
// missing: `isFirebaseConfigured` is false, `auth`/`db` are null, and every
// caller treats that as "local-only", never as an error. Firebase must
// never crash the app, on the server or in the browser.

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const hasConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;
let ready = false;

if (hasConfig) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });
    if (typeof window !== "undefined") {
      // IndexedDB persistence so Firestore works offline on the device.
      try {
        db = initializeFirestore(app, {
          localCache: persistentLocalCache({}),
        });
      } catch {
        db = getFirestore(app);
      }
    } else {
      db = getFirestore(app);
    }
    ready = true;
  } catch {
    // Misconfigured project, bad values, blocked IndexedDB, … — fall back
    // to local-only mode instead of crashing.
    app = null;
    auth = null;
    db = null;
    googleProvider = null;
    ready = false;
  }
}

/** False when no Firebase web config was provided (or init failed): the
 *  app runs fully in local-only mode. True only when Auth + Firestore
 *  actually initialised. */
export const isFirebaseConfigured: boolean = hasConfig && ready;

export { app, auth, db, googleProvider };

# StoreHub frontend

Next.js 15 (App Router) + React 19 + TypeScript PWA for StoreHub — mobile-first store ordering and management. Backend is the NestJS API in `../backend` (http://localhost:3001); the database is Firebase Firestore and login is Firebase Google Auth, both via the Firebase **client** SDK.

## How the legacy app is mounted

This is the migration starting point, not a rewrite. The v79 demo was a single HTML file; it now lives here as:

- `src/app/storehub.css` — the demo's single `<style>` block, extracted verbatim, imported by the root layout.
- `src/lib/legacy-body.ts` — the demo's body markup (scripts stripped).
- `src/lib/legacy-scripts.ts` — the three scripts: jsQR (CDN), the inlined QRCode lib, and the whole app script.
- `src/components/StoreHubApp.tsx` — injects the body markup into a container div, then executes the three scripts in order as classic `<script>` tags. Their top-level `const`/`let`/`function` declarations share one global scope exactly as they did in the single file, so all behaviour runs intact: 20 demo shops, per-shop carts that persist, Manage/packing flow, referral system, role switching (customer ↔ shop owner), offline queue ("⏳ Offline — pending sync"), product variations, dashboard, and the orange brand colour #E86A17 (#FF8A3D in dark theme).

Future work ports screens to React components one at a time; each ported screen deletes the matching slice of the legacy markup/scripts.

Two copy changes were made at extraction (the v79 wording that said nothing was connected yet is gone): the "Backend Plan" panel is now a live **Cloud sync: on/off** status line, driven by `isFirebaseConfigured`, and the sign-in note is neutral — the auth bridge rewrites it at runtime.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in your own Firebase web config
npm run dev                  # http://localhost:3000
```

`.env.local` (never committed) needs the `NEXT_PUBLIC_FIREBASE_*` values from Firebase console → Project settings → Your apps → Web app, plus `NEXT_PUBLIC_API_URL=http://localhost:3001` for the NestJS backend. **No Firebase values are hard-coded anywhere in source.** When the env vars are missing, the app runs fully in local-only mode: Firebase never crashes the app, sign-in falls back to the three demo accounts, and orders stay on the device.

The backend runs separately:

```bash
cd ../backend && npm install && npm run start:dev   # :3001
```

## Firebase wiring

- `src/lib/firebase.ts` — `initializeApp` / `getAuth` / `GoogleAuthProvider` / `getFirestore` with IndexedDB persistence (`persistentLocalCache`). Exports `isFirebaseConfigured` (false when env vars are missing or init fails) plus `auth`, `db`, `googleProvider` (null when unconfigured).
- `src/lib/auth-bridge.ts` — wires the legacy "Sign in with Google" button to real Firebase Auth: `signInWithPopup` on desktop, `signInWithRedirect` on mobile (small screens/touch). After login the **legacy role chooser** runs (Continue as Customer / Continue as Shop Owner) — one Google login, never separate admin/customer logins. A Google email matching a demo account (Ayesha Rahman, Tanvir Hasan, Rakin) links to that demo user's shops/history; any other Google account starts as a new customer. The three demo accounts stay in the sign-in sheet under a clearly labelled "Demo accounts (for testing)" heading. Sign-out signs out of both Firebase and the legacy session. Auth failures show friendly in-app messages, never raw Firebase error codes.
- `src/lib/firestore-sync.ts` — mirrors orders into the Firestore collection `orders` (doc id = legacy order id, so retries never duplicate). It wraps `placeOrderIntoQueue` for immediate mirroring and re-reads the legacy offline outbox (`storehub-outbox`) on a 15 s interval plus `storage`/`online` events; shop names come from the `storehub-cache-*` catalogue caches where available. On permission-denied it records `syncStatus="unavailable"` and stops trying for the session — the app keeps working locally.

## PWA

`public/manifest.json` (name "StoreHub", standalone, theme #E86A17), `public/sw.js` (versioned cache `storehub-v1`: cache-first app shell + same-origin static assets; network-only for Firestore/Auth hosts and RSC payloads), icons in `public/icons/` — `logo.svg` is the Checkout Wheel logo extracted from the demo, and the PNGs are a simplified Checkout Wheel (orange tile, white awning, cart body, tick-mark wheel), including a maskable icon. The PNGs are **generated, not committed**: `scripts/generate-icons.mjs` (zero-dependency Node) draws them, and `npm run icons` runs automatically before `dev`/`build` via the `predev`/`prebuild` hooks — binary PNGs cannot travel through the repo's snapshot push, so a fresh clone generates them on first build. The service worker registers from `ServiceWorkerRegister` in production only; registration failures are swallowed silently.

## Known limitations of this stage

- The app is still the legacy DOM inside one React component — React DevTools shows a single `<StoreHubApp/>`, not per-screen components. That is the intended migration path (see above).
- A Google user who is not a demo account is re-bridged from Firebase Auth after a reload (the legacy session store only trusts demo/manager emails); there is a brief signed-out flash on that reload, and the role defaults to the last role used (customer if none was recorded).
- A pending checkout that triggers a mobile redirect sign-in is not resumed after the redirect — the user lands signed in and taps checkout again.
- The legacy `window.load` listener fires before injection, so `StoreHubApp` replays its one effect (`updateShopListScroll`) manually after boot.

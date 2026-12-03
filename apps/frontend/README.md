# StoreHub frontend

Next.js 15 (App Router) + React 19 + TypeScript PWA for StoreHub — mobile-first store ordering and management. The database is Firebase Firestore and login is Firebase Google Auth, both via the Firebase **client** SDK, straight from the browser. The frontend builds as a **static export** (`output: 'export'`) and is deployed to GitHub Pages; it **never calls the NestJS backend** — the backend in `../backend` is kept for local / self-hosted use only.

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

`.env.local` (never committed) needs the `NEXT_PUBLIC_FIREBASE_*` values from Firebase console → Project settings → Your apps → Web app. **No Firebase values are hard-coded anywhere in source.** When the env vars are missing, the app runs fully in local-only mode: Firebase never crashes the app, sign-in falls back to the three demo accounts, and orders stay on the device.

The NestJS backend is not used by this app and does not need to run:

```bash
cd ../backend && npm install && npm run start:dev   # :3001 — local/self-hosted only
```

## Static export & GitHub Pages

`next.config.mjs` sets `output: 'export'` with `basePath`/`assetPrefix` from `PAGES_BASE_PATH` (`/storehub` on GitHub Pages, empty locally). `npm run build` produces `out/`, served by `npm run start` (`npx serve out`) or the Pages workflow (`.github/workflows/deploy-pages.yml`). The service worker (`public/sw.js`) derives its base path from its own URL, so it works under `/storehub/` too. Verify the export with no backend running — that is the deployment configuration.

## Firebase wiring

- `src/lib/firebase.ts` — `initializeApp` / `getAuth` / `GoogleAuthProvider` / `getFirestore` with IndexedDB persistence (`persistentLocalCache`). Exports `isFirebaseConfigured` (false when env vars are missing or init fails) plus `auth`, `db`, `googleProvider` (null when unconfigured).
- `src/lib/auth-bridge.ts` — wires the legacy "Sign in with Google" button to real Firebase Auth: `signInWithPopup` on desktop, `signInWithRedirect` on mobile (small screens/touch). After login the **legacy role chooser** runs (Continue as Customer / Continue as Shop Owner) — one Google login, never separate admin/customer logins. A Google email matching a demo account (Ayesha Rahman, Tanvir Hasan, Rakin) links to that demo user's shops/history; any other Google account starts as a new customer. The three demo accounts stay in the sign-in sheet under a clearly labelled "Demo accounts (for testing)" heading. Sign-out signs out of both Firebase and the legacy session. Auth failures show friendly in-app messages, never raw Firebase error codes.
- `src/lib/firestore-sync.ts` — **Firestore is the source of truth** (see the header comment in the file for the full design). The first Google-signed-in session seeds `shops/{kind}` + `products`, `customers`, the demo `orders`, `config/owners` and `config/team` from the live legacy data; later sessions hydrate the legacy globals from Firestore, so data is the same on any device. Legacy writes are wrapped — place order, pay at POS, record payment, put on credit, mark ready/collected, set arrival, stock changes, shop settings, profile edits, manager add/remove, referral-code scan — and queued in localStorage (`storehub-cloud-queue`) to sync when back online and signed in. An `onSnapshot` listener on `orders` merges other devices' changes into the live queue. Referral claims land in `referralClaims/{orderId}` with the bonus computed from the shop's offer. On permission-denied it records `syncStatus="unavailable"` and stops trying for the session — the app keeps working locally.
- `firestore.rules` — the Firestore rules (signed-in only; orders created only with `ownerUid == your uid`; shop settings/names by owners only; stock + order counter by any signed-in user and only those fields; customers only their own doc; payments append-only). Paste into the Firebase console; never use open rules.

## PWA

`public/manifest.json` (name "StoreHub", standalone, theme #E86A17), `public/sw.js` (versioned cache `storehub-v2`: cache-first app shell + same-origin static assets; network-only for Firestore/Auth hosts and RSC payloads; the base path is derived from the worker's own URL, so it works under `/storehub/` on GitHub Pages), icons in `public/icons/` — `logo.svg` is the Checkout Wheel logo extracted from the demo, and the PNGs are a simplified Checkout Wheel (orange tile, white awning, cart body, tick-mark wheel), including a maskable icon. The PNGs are **generated, not committed**: `scripts/generate-icons.mjs` (zero-dependency Node) draws them, and `npm run icons` runs automatically before `dev`/`build` via the `predev`/`prebuild` hooks — binary PNGs cannot travel through the repo's snapshot push, so a fresh clone generates them on first build. The service worker registers from `ServiceWorkerRegister` in production only, with a relative `sw.js` path so it resolves under the base path; registration failures are swallowed silently.

## Known limitations of this stage

- The app is still the legacy DOM inside one React component — React DevTools shows a single `<StoreHubApp/>`, not per-screen components. That is the intended migration path (see above).
- A Google user who is not a demo account is re-bridged from Firebase Auth after a reload (the legacy session store only trusts demo/manager emails); there is a brief signed-out flash on that reload, and the role defaults to the last role used (customer if none was recorded).
- A pending checkout that triggers a mobile redirect sign-in is not resumed after the redirect — the user lands signed in and taps checkout again.
- The legacy `window.load` listener fires before injection, so `StoreHubApp` replays its one effect (`updateShopListScroll`) manually after boot.

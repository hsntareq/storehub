# StoreHub

Mobile-first progressive web app (PWA) for store ordering and management —
for every type of store, including restaurants. A public storefront shows a
store's inventory/menu where customers can start ordering, plus inventory and
basic store-management settings. Built by **CoderGens**.

> **Stack:** backend **NestJS** (Node/TypeScript) + frontend **Next.js**
> (TypeScript, App Router) — the same stack as BJI OMS. Database **Cloud
> Firestore**, login **Firebase Google Auth** (Spark free plan).
>
> **Deployment:** the Next.js frontend builds as a **static export** and
> is deployed to **GitHub Pages** (see `.github/workflows/deploy-pages.yml`,
> live at `https://hsntareq.github.io/storehub/` once Pages is enabled).
> **All data flows through the Firebase client SDK from the browser** —
> the deployed app never calls the NestJS backend (GitHub Pages cannot
> run a server). The backend stays in this repo for local / self-hosted
> use only.
>
> This rebuild replaces the earlier single-file demo (`store-ordering-app.html`,
> v79). The demo is kept as the reference implementation inside the frontend
> (see `apps/frontend/README.md`); new screens should be built as React
> components, not added to the legacy file.

## Where data lives (Firestore is the source of truth)

`apps/frontend/src/lib/firestore-sync.ts` is the cloud bridge. The first
Google-signed-in session seeds Firestore from the app's own data, and
every later session hydrates from it — so shops, prices, stock,
customers, orders and referral bonuses are the same on any device:

| Collection | Contents |
| --- | --- |
| `shops/{kind}` (+ `products/{id}`) | The 20 shops (settings, owner emails, stock, last order no.) and their catalogues |
| `customers/{serial-or-uid}` | Demo customers by serial (`CUS-001`…`CUS-007`); other Google users by Firebase uid |
| `orders/{orderId}` | Orders — doc id is the legacy order id (`SR-2482`, …), so retries never duplicate |
| `payments/{paymentId}` | One doc per recorded payment (append-only) |
| `referralClaims/{orderId}` | One claim per referred order (pending → earned when paid) |
| `meta/seed`, `config/owners`, `config/team` | Seed marker, shop-owner map, registered shop managers |

localStorage is only an **offline cache + outbox** (`storehub-cloud-queue`):
writes made offline queue there and sync when the phone is back online
and signed in. Demo accounts (no Google sign-in) stay local-only by
design — the cloud needs a real Google sign-in. See
`apps/frontend/firestore.rules` for the rules (signed-in only; owners
manage their shops; customers write only their own orders).

## Repo structure

```
storehub/
├── package.json            # npm workspaces (apps/*), shared scripts
├── .env.example            # env template (placeholders only — never real values)
├── apps/
│   ├── backend/            # NestJS API (TypeScript) — port 3001
│   │   └── src/
│   │       ├── main.ts / app.module.ts
│   │       ├── health/ shops/ products/ orders/ customers/ referrals/ auth/
│   │       └── seed/       # the 20 demo shops + products
│   └── frontend/           # Next.js App Router (TypeScript) — port 3000
│       ├── src/app/        # layout, pages
│       ├── src/components/ # StoreHubApp (legacy demo mounted as an island)
│       ├── src/lib/        # firebase.ts, firestore-sync.ts, auth-bridge.ts
│       └── public/         # manifest.json, sw.js, icons/
└── ecosystem.config.js     # optional PM2 config for VPS deployment
```

## Run it locally

Prerequisites: Node.js 20+ and npm.

```bash
# 1. Install everything
npm run install:all

# 2. Configure Firebase (see "Firebase setup" below)
cp .env.example apps/backend/.env
cp .env.example apps/frontend/.env.local
# …fill in your Firebase web config values in both files…

# 3. Start the backend (terminal 1) — http://localhost:3001
npm run dev:backend

# 4. Start the frontend (terminal 2) — http://localhost:3000
npm run dev:frontend
```

Production build:

```bash
npm run build
npm run start:backend   # optional: serves the compiled NestJS API on :3001
npm run start:frontend  # serves the static export (apps/frontend/out) on :3000
```

The static export is what GitHub Pages serves. `npm run start:frontend`
serves the same `out/` directory locally, with no backend running — that
is the deployment configuration, so test it that way.

## Firebase setup (Firebase console, your project)

The app reads all Firebase settings from env vars — no config values are
hard-coded anywhere in this repo.

1. **Firestore** — create the database if it is not created yet
   (Firestore Database → Create database, production mode, region of your
   choice). The app writes to the collections listed under "Where data
   lives" above.
2. **Authentication → Sign-in method** — enable the **Google** provider.
   Email/Password can stay as it is; the app only uses Google sign-in.
3. **Authentication → Settings → Authorized domains** — add every origin
   the app runs on: `localhost`, your dev/preview domain, and
   `hsntareq.github.io` for the GitHub Pages site. Google sign-in fails
   with `auth/unauthorized-domain` for origins that are not listed.
4. **Firestore rules** — do NOT use open rules. The rules live in
   `apps/frontend/firestore.rules` — paste that file into Firestore
   Database → Rules (or `firebase deploy --only firestore:rules`). In
   short: signed-in only; orders are created only with
   `ownerUid == your uid`; shop settings/names only by that shop's owners
   (`ownerEmails`); stock + the order counter may be updated by any
   signed-in user and only those fields; customers only their own doc
   (matched by email); payments append-only; referral claims by the
   ordering customer. The first Google user to sign in seeds the demo
   data (`seed: true` bootstrap carve-out — see the comment at the top
   of the rules file).

Without rules like these the app falls back to local-only mode and shows
"Cloud sync unavailable" in the dashboard.

## Login — one Google login, then choose a role

There is a single "Sign in with Google" (popup on desktop, redirect on
mobile). After signing in, the user chooses **Continue as Customer** or
**Continue as Shop Owner / Admin** — there are no separate admin/customer
Google logins. The three demo accounts (Ayesha Rahman, Tanvir Hossain,
Rakin) remain in the sign-in sheet, clearly labelled
"Demo accounts (for testing)".

## Server-side verification — needs a service-account key

Only the Firebase **web** config is in use. The NestJS backend therefore
cannot initialise the Firebase Admin SDK and cannot verify ID tokens
server-side; `POST /api/auth/session` decodes the token without trusting it
and says so. If server-side verification is wanted, create a service
account in the Firebase console (Project settings → Service accounts →
Generate new private key) and provide the key file through the secure vault —
never paste the private key into chat, code, or env files in this repo.
Then the backend can verify tokens with `admin.auth().verifyIdToken()` and
the Firestore rules can be tightened further.

## PWA

`apps/frontend/public/manifest.json` (name **StoreHub**, theme colour
`#E86A17`) and `public/sw.js` (versioned cache `storehub-v1`) make the app
installable. The service worker caches the app shell and catalogue data
(names, details, prices — **not** images) for offline use, and never caches
Firebase/Firestore/Auth traffic. PWA icons are generated at build time by
`apps/frontend/scripts/generate-icons.mjs` (zero-dependency Node, runs
automatically before `dev`/`build`) because binary PNGs cannot be committed
through the repo's snapshot push; `public/icons/logo.svg` (the Checkout
Wheel logo, extracted from the demo) is committed as the icon source.
Offline orders queue locally and sync
automatically when the phone comes back online.

## Deploying

- **Frontend (the live app) — GitHub Pages, automatic.**
  `.github/workflows/deploy-pages.yml` builds the static export and
  deploys it on every push to `master`. One-time setup (repo owner):
  Settings → Pages → Source: **GitHub Actions**; add the
  `NEXT_PUBLIC_FIREBASE_*` web-config values as repository secrets
  (without them the build succeeds but the site runs local-only); add
  `hsntareq.github.io` to Firebase authorized domains; paste
  `apps/frontend/firestore.rules` into the Firestore console. Live URL:
  `https://hsntareq.github.io/storehub/`.
- **Backend — optional, VPS only.** A VPS with PM2, like BJI OMS
  (`ecosystem.config.js` is included as a starting point): build, then
  `pm2 start ecosystem.config.js`. The deployed Pages app does not use
  it; it is for local development and self-hosted use.

## Honest limitations

- **GitHub Pages is the live deployment, but it still needs the
  one-time setup above** (Pages source: GitHub Actions, repo secrets,
  authorized domain, Firestore rules). Until that is done, the code is
  ready but nothing is live at the Pages URL.
- **No server-side truth.** Order totals are computed in the browser and
  stored as the client reports them; a modified client could submit a
  wrong total. Order numbers come from per-device counters and can
  collide if two phones order in the same shop at the same moment (the
  Firestore doc id dedupes, so the later write merges into the earlier
  doc). Fixing both properly needs a server — a Cloud Function, or the
  NestJS backend on a VPS with the Admin SDK — and is not in this step.
- **Demo accounts are local-only and UI-only.** Picking a demo account
  (or the Shop Owner role) needs no password and gives full owner
  screens on that device; it cannot touch Firestore (cloud writes need
  a real Google sign-in), but it must be removed before the app is used
  with real shops and real money.
- **Push notifications need a server** (Cloud Functions on the Blaze
  plan, or the NestJS backend). The app today notifies in-app only.
- **Images are placeholders.** Product images in the repo are 1px
  placeholders (the full demo with real images lives in the Muse preview);
  real images belong in `apps/frontend/public/images/` and referenced from
  the seed data.
- **The frontend still mounts the v79 demo** as a client island
  (`StoreHubApp`). All 20 shops and every feature work, but the screens are
  not yet React components — porting them is the next step.
- **Google sign-in was not confirmed enabled** in the Firebase console at
  the time of this rebuild (the project, Firestore database and restrictive
  rules were verified; the Google provider check was inconclusive). Follow
  step 2 under "Firebase setup" above, or sign-in will show a friendly
  message and the demo accounts remain available.

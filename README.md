# StoreHub

Mobile-first progressive web app (PWA) for store ordering and management —
for every type of store, including restaurants. A public storefront shows a
store's inventory/menu where customers can start ordering, plus inventory and
basic store-management settings. Built by **CoderGens**.

> **Stack:** backend **NestJS** (Node/TypeScript) + frontend **Next.js**
> (TypeScript, App Router) — the same stack as BJI OMS. Database **Cloud
> Firestore**, login **Firebase Google Auth** (Spark free plan).
>
> This rebuild replaces the earlier single-file demo (`store-ordering-app.html`,
> v79). The demo is kept as the reference implementation inside the frontend
> (see `apps/frontend/README.md`); new screens should be built as React
> components, not added to the legacy file.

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
npm run start:backend   # serves the compiled NestJS API on :3001
npm run start:frontend  # serves the Next.js app on :3000
```

## Firebase setup (Firebase console, your project)

The app reads all Firebase settings from env vars — no config values are
hard-coded anywhere in this repo.

1. **Firestore** — create the database if it is not created yet
   (Firestore Database → Create database, production mode, region of your
   choice). The app writes to the `orders` and `customers` collections.
2. **Authentication → Sign-in method** — enable the **Google** provider.
   Email/Password can stay as it is; the app only uses Google sign-in.
3. **Authentication → Settings → Authorized domains** — add every origin
   the app runs on: `localhost`, your dev/preview domain, and your production
   domain. Google sign-in fails with `auth/unauthorized-domain` for origins
   that are not listed.
4. **Firestore rules** — do NOT use open rules. Minimum safe rules
   (Firestore Database → Rules):

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.ownerUid == request.auth.uid;
      allow update: if request.auth != null
        && resource.data.ownerUid == request.auth.uid;
    }
    match /customers/{customerId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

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

- **Frontend** — Vercel (Next.js) or any Node host. Set the
  `NEXT_PUBLIC_FIREBASE_*` env vars in the host dashboard.
- **Backend** — a VPS with PM2, like BJI OMS
  (`ecosystem.config.js` is included as a starting point): build, then
  `pm2 start ecosystem.config.js`; put nginx in front (`/` → :3000,
  `/api/` → :3001) or run the API on its own subdomain.

## Honest limitations

- **No live deployment yet.** This repo is the code; nothing here is a live
  URL. The previous static demo is still the only live preview.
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

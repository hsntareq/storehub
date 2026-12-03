# Firebase & the StoreHub backend

> The deployed app (GitHub Pages static export) never calls this
> backend — it talks to Firestore directly from the browser via the
> Firebase client SDK. This backend is for local / self-hosted use
> only. The rules below describe the client-SDK access the deployed
> app relies on; the Admin SDK path is for server-side verification
> if that is ever wanted.

## Current state: no Admin SDK

This backend does **not** initialise the Firebase Admin SDK, because no
service-account private key was ever provided — only the Firebase web
config (apiKey, authDomain, projectId, …) for the web app. A service-account
key must never be invented, hardcoded, or committed; the backend therefore
treats Firebase as **client-side only** for now:

- **Sign-in** happens in the Next.js frontend with the Firebase client SDK
  (Google Auth). The frontend sends the resulting ID token to
  `POST /api/auth/session`.
- `POST /api/auth/session` only **decodes** the JWT payload for inspection.
  It returns `verified: false` and never treats the token as an authenticated
  identity. Do not build authorisation on it.
- **Data** (orders, customers, referrals) is served from the backend's
  in-memory stores seeded from the v79 demo (`src/seed/`). Firestore is
  reached from the frontend client SDK; the backend documents the path to
  Admin SDK integration below.

`GET /api/auth/status` reports `{ firebaseProjectIdConfigured, adminSdk }`.
`adminSdk` is `false` until the steps below are done.

## Enabling real server-side verification (when the user chooses to)

1. The user creates a service account in the Firebase console
   (Project settings → Service accounts → Generate new private key) and
   provides the key **via Muse's secure vault** — never in chat, never in a
   file, never in git.
2. The backend loads it from the environment (e.g.
   `FIREBASE_SERVICE_ACCOUNT_JSON` as a single-line env var, or a
   `GOOGLE_APPLICATION_CREDENTIALS` file path on the server) and calls
   `admin.initializeApp({ credential: admin.credential.cert(...) })`.
3. `AuthService.createSession` then calls
   `admin.auth().verifyIdToken(idToken)` and only trusts the returned
   decoded token; the `verified: false` stub and its note are removed.
4. Firestore access moves server-side: the backend reads/writes Firestore
   through the Admin SDK and the in-memory stores become a cache/seed
   source, not the system of record.

## What Firestore security rules must require (client SDK access, now)

The deployed app talks to Firestore directly from the browser, so the
rules are the only enforcement. The real rules live in
`firestore.rules` at this directory — paste that file into the Firebase
console. In short:

- **Signed-in user for everything** — no public read or write.
- **Users can only create their own orders** — an order document may be
  created only when its `ownerUid` is the signed-in user's UID
  (`allow create: if request.auth != null && request.resource.data.ownerUid == request.auth.uid;`).
  Updates to an order are allowed to its owner or to one of the shop's
  owners (matched by Google token email against the shop doc's
  `ownerEmails`).
- **Shop owners only manage their own shops** — shop settings, name,
  description, referral offer and product writes require the caller's
  email to be listed in the shop document's `ownerEmails`.
- **Stock + order counter are the narrow exception** — any signed-in
  user may update a shop doc, but only the `stock`, `lastOrderNo` and
  `updatedAt` fields (customers decrement stock when they check out).
- **Customers only their own doc** — a customer document may be created
  or updated only when its `email` is the caller's Google email; shop
  owners may also update customer docs (they record payments against
  them).
- **Payments are append-only; referral claims** are created by the
  ordering customer and flipped pending → earned by the customer or the
  shop owner.
- **Seed bootstrap** — the first Google user to sign in seeds the demo
  data; docs written by the seeder carry `seed: true` and the rules allow
  those creates (see the comment at the top of `firestore.rules`). If
  that trade-off ever stops being acceptable, seed from a trusted machine
  with the Admin SDK instead and remove the `seed == true` clauses.

## What must never happen

- Never commit a service-account key, a Firebase web-config value, or any
  secret to this repo. `.env` is git-ignored; only placeholder values
  belong in `.env.example`.
- Never claim a token is verified until `verifyIdToken` actually runs.

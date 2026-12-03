# Firebase & the StoreHub backend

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

Until the Admin SDK is wired in, the client SDK talks to Firestore
directly, so the rules are the only enforcement. They must require:

- **Signed-in user for everything** — no public read or write:
  `allow read, write: if request.auth != null;` as the baseline.
- **Users can only write their own orders** — an order document may be
  created only when its `customerSerial` / `customerUid` matches the
  signed-in user's UID, and only that user (or the shop's owner/manager)
  may read or update it:
  `allow create: if request.auth != null && request.resource.data.customerUid == request.auth.uid;`
- **Shop owners/managers only manage their own shops** — shop settings,
  product and order-status writes require the caller's UID to be listed in
  the shop document's `ownerUids` / `managerUids` arrays.
- **No client writes to ledgers** — customer `due` / `totalSpent` /
  referral bonus fields are server-computed; clients get `deny` on those
  fields and they are updated only through the backend (once the Admin SDK
  is enabled) or a Cloud Function.
- **Validate shapes** — require the expected field types on create (e.g.
  `items` is a list, `total` is a number >= 0) so a client cannot store
  arbitrary documents.

## What must never happen

- Never commit a service-account key, a Firebase web-config value, or any
  secret to this repo. `.env` is git-ignored; only placeholder values
  belong in `.env.example`.
- Never claim a token is verified until `verifyIdToken` actually runs.

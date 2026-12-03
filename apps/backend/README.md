# StoreHub backend

NestJS 11 (TypeScript) API for StoreHub — store ordering and management
for 20 demo shops (restaurant, barber, grocery, pharmacy, fashion,
electronics, mobile, books, bakery, toys, hardware, jewellery, shoes,
cosmetics, sweets, café, flowers, furniture, pet shop, sports).

Layout mirrors BJI OMS (`apps/backend-core`): one folder per domain under
`src/`, each with `.module.ts`, `.controller.ts`, `.service.ts` (plus DTOs),
`src/common/` for shared types, `src/seed/` for the demo seed data parsed
out of the v79 single-file export.

## Storage

In-memory `Map` stores seeded at boot from `src/seed/`. There is no
database in the backend — Firestore is reached from the frontend client
SDK. See `src/firebase/README.md` for why the Admin SDK is not initialised
(no service-account key was provided) and what enables it.

## Run

```bash
cp .env.example .env   # optional; defaults work out of the box
npm install
npm run build
npm run start:dev      # watch mode, http://localhost:3001
```

## Endpoints

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/health` | `{ status: "ok", uptime, version }` (no `/api` prefix) |
| GET | `/api` | Service info + endpoint map |
| GET | `/api/shops` | Shop summaries (id, name, type, rating, deliveryTime, location, open) |
| GET | `/api/shops/:id` | Full shop incl. products |
| GET | `/api/shops/:id/products` | Products of a shop |
| GET | `/api/products/:id` | One product, with shopId/shopName |
| GET | `/api/orders?shopId=&customerSerial=` | Orders (seeded history + new) |
| POST | `/api/orders` | Create order; total recomputed from catalogue prices; order number like `SR-2482`, queue position assigned |
| GET | `/api/orders/:id` | One order |
| PATCH | `/api/orders/:id/status` | `waiting → packed → ready → collected`, or `cancelled` |
| GET | `/api/customers` | All customers |
| GET | `/api/customers/:serial` | Ledger: totalOrders, totalPaid, due, referralBonus |
| POST | `/api/customers/:serial/payments` | Record payment (incl. partial); reduces due |
| GET | `/api/referrals/:code` | Validate referral code / mobile / link; `?shopId=` adds the offer |
| POST | `/api/referrals/claim` | Claim a referral bonus (pct or fixed per shop offer) |
| POST | `/api/auth/session` | Decodes (does NOT verify) a Firebase ID token; always `verified: false` |
| GET | `/api/auth/status` | `{ firebaseProjectIdConfigured, adminSdk: false }` |

Prices are in taka (BDT). Product images are `null` — the v79 repo export
uses 1px placeholder images.

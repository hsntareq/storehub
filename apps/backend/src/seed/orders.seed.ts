// Historical orders re-hydrated from the v79 demo's SHOP_HISTORY ledger
// (per-customer past orders). They are seeded as `collected` so the order
// history is queryable from boot; the live queue starts empty.
import { Order } from '../common/types';

export const ORDERS_SEED: Order[] = [
  {
    "id": "SR-2390",
    "shopId": "restaurant",
    "customerSerial": "CUS-001",
    "customerName": "Ayesha Rahman",
    "items": [
      {
        "name": "Mutton Kacchi Biryani ×1",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Garlic Naan (2 pc) ×1",
        "quantity": 1,
        "price": null
      }
    ],
    "total": 540,
    "status": "collected",
    "queuePosition": null,
    "pickupMinutes": null,
    "createdAt": "14 Nov"
  },
  {
    "id": "SR-2417",
    "shopId": "restaurant",
    "customerSerial": "CUS-001",
    "customerName": "Ayesha Rahman",
    "items": [
      {
        "name": "Chicken Dum Biryani ×2",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Firni + Borhani Set ×1",
        "quantity": 1,
        "price": null
      }
    ],
    "total": 760,
    "status": "collected",
    "queuePosition": null,
    "pickupMinutes": null,
    "createdAt": "27 Nov"
  },
  {
    "id": "FM-9088",
    "shopId": "grocery",
    "customerSerial": "CUS-001",
    "customerName": "Ayesha Rahman",
    "items": [
      {
        "name": "Miniket Rice — 5 kg",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Red Lentil (Mosur Dal) — 1 kg",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Farm Eggs — 12 pcs",
        "quantity": 1,
        "price": null
      }
    ],
    "total": 720,
    "status": "collected",
    "queuePosition": null,
    "pickupMinutes": null,
    "createdAt": "29 Nov"
  },
  {
    "id": "FM-9012",
    "shopId": "grocery",
    "customerSerial": "CUS-002",
    "customerName": "Tanvir Hasan",
    "items": [
      {
        "name": "Deshi Tomato — 1 kg ×2",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Full Cream Milk — 1 L ×2",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Sugar — 1 kg",
        "quantity": 1,
        "price": null
      }
    ],
    "total": 475,
    "status": "collected",
    "queuePosition": null,
    "pickupMinutes": null,
    "createdAt": "18 Nov"
  },
  {
    "id": "CP-3055",
    "shopId": "pharmacy",
    "customerSerial": "CUS-002",
    "customerName": "Tanvir Hasan",
    "items": [
      {
        "name": "Vitamin C 500mg — 30 Tablets ×1",
        "quantity": 1,
        "price": null
      },
      {
        "name": "Hand Sanitizer — 200 ml ×1",
        "quantity": 1,
        "price": null
      }
    ],
    "total": 340,
    "status": "collected",
    "queuePosition": null,
    "pickupMinutes": null,
    "createdAt": "24 Nov"
  }
];

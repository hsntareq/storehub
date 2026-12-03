// Customer ledger seed parsed out of the StoreHub v79 demo export.
// CUS-001..CUS-006 come from the demo CUSTOMERS array (orders / spent /
// baseDue). CUS-007 (Rakin) is a demo account with no CUSTOMERS row in the
// v79 file, so he is seeded with zero history — the demo never showed him
// in Available Customers; the backend does.
// Referral codes use the demo's formula: initials + (1000 + (n * 733) % 9000).
import { Customer } from '../common/types';

export const CUSTOMERS_SEED: Customer[] = [
  {
    "serial": "CUS-001",
    "name": "Ayesha Rahman",
    "email": "ayesha.demo@gmail.com",
    "phone": "01712-345678",
    "referralCode": "AR1733",
    "totalOrders": 14,
    "totalSpent": 12840,
    "due": 1250,
    "referralBonus": {
      "r": {
        "friends": 3,
        "earned": 480,
        "pending": 120
      },
      "g": {
        "friends": 2,
        "earned": 260,
        "pending": 0
      },
      "f": {
        "friends": 1,
        "earned": 228,
        "pending": 0
      }
    },
    "history": {
      "r": [
        {
          "id": "SR-2390",
          "items": "Mutton Kacchi Biryani ×1, Garlic Naan (2 pc) ×1",
          "total": 540,
          "when": "14 Nov",
          "status": "Delivered"
        },
        {
          "id": "SR-2417",
          "items": "Chicken Dum Biryani ×2, Firni + Borhani Set ×1",
          "total": 760,
          "when": "27 Nov",
          "status": "Delivered"
        }
      ],
      "g": [
        {
          "id": "FM-9088",
          "items": "Miniket Rice — 5 kg, Red Lentil (Mosur Dal) — 1 kg, Farm Eggs — 12 pcs",
          "total": 720,
          "when": "29 Nov",
          "status": "Delivered"
        }
      ]
    }
  },
  {
    "serial": "CUS-002",
    "name": "Tanvir Hasan",
    "email": "tanvir.demo@gmail.com",
    "phone": "01812-345678",
    "referralCode": "TH2466",
    "totalOrders": 9,
    "totalSpent": 8420,
    "due": 0,
    "referralBonus": {
      "g": {
        "friends": 2,
        "earned": 300,
        "pending": 75
      },
      "p": {
        "friends": 1,
        "earned": 110,
        "pending": 0
      }
    },
    "history": {
      "g": [
        {
          "id": "FM-9012",
          "items": "Deshi Tomato — 1 kg ×2, Full Cream Milk — 1 L ×2, Sugar — 1 kg",
          "total": 475,
          "when": "18 Nov",
          "status": "Delivered"
        }
      ],
      "p": [
        {
          "id": "CP-3055",
          "items": "Vitamin C 500mg — 30 Tablets ×1, Hand Sanitizer — 200 ml ×1",
          "total": 340,
          "when": "24 Nov",
          "status": "Delivered"
        }
      ]
    }
  },
  {
    "serial": "CUS-003",
    "name": "Fatima Noor",
    "email": "fatima.demo@gmail.com",
    "phone": "01912-345678",
    "referralCode": "FN3199",
    "totalOrders": 11,
    "totalSpent": 6930,
    "due": 480,
    "referralBonus": {},
    "history": {}
  },
  {
    "serial": "CUS-004",
    "name": "Karim Uddin",
    "email": "karim.demo@gmail.com",
    "phone": "01612-345678",
    "referralCode": "KU3932",
    "totalOrders": 7,
    "totalSpent": 5120,
    "due": 0,
    "referralBonus": {},
    "history": {}
  },
  {
    "serial": "CUS-005",
    "name": "Nusrat Jahan",
    "email": "nusrat.demo@gmail.com",
    "phone": "01512-345678",
    "referralCode": "NJ4665",
    "totalOrders": 5,
    "totalSpent": 3280,
    "due": 0,
    "referralBonus": {},
    "history": {}
  },
  {
    "serial": "CUS-006",
    "name": "Imran Hossain",
    "email": "imran.demo@gmail.com",
    "phone": "01312-345678",
    "referralCode": "IH5398",
    "totalOrders": 4,
    "totalSpent": 9410,
    "due": 0,
    "referralBonus": {},
    "history": {}
  },
  {
    "serial": "CUS-007",
    "name": "Rakin",
    "email": "admin@codergens.com",
    "phone": null,
    "referralCode": "R6131",
    "totalOrders": 0,
    "totalSpent": 0,
    "due": 0,
    "referralBonus": {},
    "history": {}
  }
];

// Seed data parsed out of the StoreHub v79 demo export
// (store-ordering-app.html, lightweight repo version).
// Product images are 1px placeholders in that export, so every product's
// image field is null here. Stock defaults to 24 (the demo's STOCK_DEFAULT);
// barber services are not stock-tracked, so their stock is null.
// Variation overrides (per-combination price / stock) are expanded from the
// demo's `variants` objects.
import { Product, Shop } from '../common/types';

export const SHOPS_SEED: Shop[] = [
  {
    "id": "restaurant",
    "kind": "r",
    "name": "Spice Route Kitchen",
    "type": "restaurant",
    "tagline": "Hyderabadi biryani, kebabs & curries — order for delivery or book a table. Open till 11 PM.",
    "rating": 4.8,
    "reviews": 1240,
    "deliveryTime": "30–40 min delivery",
    "location": "Banani, Dhaka",
    "open": true,
    "openStatus": "Open till 11 PM",
    "orderPrefix": "SR",
    "lastOrderNo": "SR-2481",
    "referralOffer": {
      "t": "pct",
      "v": 5
    },
    "products": [
      {
        "id": "r1",
        "name": "Chicken Dum Biryani",
        "description": "Fragrant basmati, tender chicken, saffron & fried onions. Served with raita + salad.",
        "price": 320,
        "stock": 24,
        "category": "biryani",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Regular",
            "color": null,
            "size": "Regular",
            "price": 320,
            "stock": 24
          },
          {
            "label": "Large",
            "color": null,
            "size": "Large",
            "price": 430,
            "stock": 24
          },
          {
            "label": "Family",
            "color": null,
            "size": "Family",
            "price": 790,
            "stock": 4
          }
        ]
      },
      {
        "id": "r2",
        "name": "Beef Tehari",
        "description": "Old Dhaka style — mustard oil, green chilli & tender beef pieces.",
        "price": 280,
        "stock": 24,
        "category": "biryani",
        "tag": "Dhaka Favourite",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r3",
        "name": "Mutton Kacchi Biryani",
        "description": "Slow-cooked mutton, aloo bukhara & ghee — the wedding classic.",
        "price": 450,
        "stock": 24,
        "category": "biryani",
        "tag": "Premium",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r4",
        "name": "Chicken Tikka Kebab (4 pc)",
        "description": "Char-grilled, smoky, with mint chutney & onion rings.",
        "price": 220,
        "stock": 24,
        "category": "kebab",
        "tag": "Grill",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r5",
        "name": "Beef Seekh Kebab (4 pc)",
        "description": "Hand-minced beef, house spice mix, straight from the tandoor.",
        "price": 260,
        "stock": 24,
        "category": "kebab",
        "tag": "Grill",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r6",
        "name": "Butter Chicken",
        "description": "Creamy tomato makhani gravy — pairs perfectly with naan.",
        "price": 340,
        "stock": 24,
        "category": "curry",
        "tag": "Curry",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r7",
        "name": "Beef Bhuna",
        "description": "Thick, dark bhuna masala with whole spices. Spicy.",
        "price": 300,
        "stock": 24,
        "category": "curry",
        "tag": "Curry",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r8",
        "name": "Garlic Naan (2 pc)",
        "description": "Soft tandoor naan brushed with garlic butter.",
        "price": 90,
        "stock": 24,
        "category": "curry",
        "tag": "Bread",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "r9",
        "name": "Firni + Borhani Set",
        "description": "Chilled firni for dessert & a glass of spicy borhani.",
        "price": 120,
        "stock": 24,
        "category": "dessert",
        "tag": "Dessert & Drink",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "barber",
    "kind": "b",
    "name": "Sharp & Co. Barbers",
    "type": "barber",
    "tagline": "Clean fades, beard trims & hot towel shaves. Pick your barber, pick your time — no waiting in line.",
    "rating": 4.9,
    "reviews": 860,
    "deliveryTime": "Walk-ins + Booking",
    "location": "Uttara, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "SB",
    "lastOrderNo": "SB-1000",
    "referralOffer": {
      "t": "pct",
      "v": 10
    },
    "products": [
      {
        "id": "b1",
        "name": "Signature Haircut",
        "description": "Consultation, cut, wash & style finish.",
        "price": 350,
        "stock": null,
        "category": "service",
        "tag": "Most Booked",
        "duration": "40 min",
        "image": null,
        "variations": []
      },
      {
        "id": "b2",
        "name": "Skin Fade",
        "description": "Zero / low / mid fade with razor-sharp line-up.",
        "price": 400,
        "stock": null,
        "category": "service",
        "tag": "Trending",
        "duration": "45 min",
        "image": null,
        "variations": []
      },
      {
        "id": "b3",
        "name": "Beard Trim & Shape",
        "description": "Hot towel, trim, shape & beard oil finish.",
        "price": 250,
        "stock": null,
        "category": "service",
        "tag": "Beard",
        "duration": "25 min",
        "image": null,
        "variations": []
      },
      {
        "id": "b4",
        "name": "Hot Towel Shave",
        "description": "Traditional straight-razor shave with hot towels.",
        "price": 300,
        "stock": null,
        "category": "service",
        "tag": "Classic",
        "duration": "30 min",
        "image": null,
        "variations": []
      },
      {
        "id": "b5",
        "name": "Haircut + Beard Combo",
        "description": "Full refresh — cut + beard, save ৳100 together.",
        "price": 500,
        "stock": null,
        "category": "service",
        "tag": "Best Value",
        "duration": "60 min",
        "image": null,
        "variations": []
      },
      {
        "id": "b6",
        "name": "Kids Haircut (Under 12)",
        "description": "Patient, friendly cut for young gentlemen.",
        "price": 250,
        "stock": null,
        "category": "service",
        "tag": "Kids",
        "duration": "30 min",
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "grocery",
    "kind": "g",
    "name": "FreshMart Grocery",
    "type": "grocery",
    "tagline": "Fresh vegetables, rice, oil, dairy & daily essentials — delivered to your door in 60 minutes.",
    "rating": 4.7,
    "reviews": 2310,
    "deliveryTime": "Free delivery over ৳800",
    "location": "Mirpur, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "FM",
    "lastOrderNo": "FM-9134",
    "referralOffer": {
      "t": "fixed",
      "v": 60
    },
    "products": [
      {
        "id": "g1",
        "name": "Deshi Tomato — 1 kg",
        "description": "Firm, tangy local tomatoes. Sourced this morning.",
        "price": 80,
        "stock": 24,
        "category": "fresh",
        "tag": "Fresh Today",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g2",
        "name": "Broccoli — 500g",
        "description": "Fresh green broccoli crowns, farm sourced.",
        "price": 95,
        "stock": 24,
        "category": "fresh",
        "tag": "Fresh",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g3",
        "name": "Banana (Shagor) — 1 Dozen",
        "description": "Sweet, ripe bananas — perfect for breakfast.",
        "price": 110,
        "stock": 24,
        "category": "fresh",
        "tag": "Fruit",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g4",
        "name": "Miniket Rice — 5 kg",
        "description": "Premium miniket rice, everyday family pack.",
        "price": 420,
        "stock": 24,
        "category": "staple",
        "tag": "Staple",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "5 kg",
            "color": null,
            "size": "5 kg",
            "price": 420,
            "stock": 24
          },
          {
            "label": "10 kg",
            "color": null,
            "size": "10 kg",
            "price": 810,
            "stock": 24
          },
          {
            "label": "25 kg",
            "color": null,
            "size": "25 kg",
            "price": 1950,
            "stock": 5
          }
        ]
      },
      {
        "id": "g5",
        "name": "Red Lentil (Mosur Dal) — 1 kg",
        "description": "Clean, quick-cooking red lentils.",
        "price": 145,
        "stock": 24,
        "category": "staple",
        "tag": "Staple",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g6",
        "name": "Farm Eggs — 12 pcs",
        "description": "Brown farm eggs, checked & packed fresh.",
        "price": 155,
        "stock": 24,
        "category": "dairy",
        "tag": "Dairy & Eggs",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g7",
        "name": "Full Cream Milk — 1 L",
        "description": "Pasteurised full-cream liquid milk.",
        "price": 95,
        "stock": 24,
        "category": "dairy",
        "tag": "Dairy",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g8",
        "name": "Soybean Oil — 2 L",
        "description": "Fortified soybean cooking oil, family size.",
        "price": 380,
        "stock": 24,
        "category": "pantry",
        "tag": "Pantry",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "g9",
        "name": "Sugar — 1 kg",
        "description": "Refined white sugar for tea & cooking.",
        "price": 125,
        "stock": 24,
        "category": "pantry",
        "tag": "Pantry",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "pharmacy",
    "kind": "p",
    "name": "CarePoint Pharmacy",
    "type": "pharmacy",
    "tagline": "Everyday medicines, vitamins, baby care & health devices — order in minutes, delivered to your door. Pharmacist on call for guidance.",
    "rating": 4.9,
    "reviews": 3120,
    "deliveryTime": "Delivery in 30–60 min",
    "location": "Dhanmondi, Dhaka",
    "open": true,
    "openStatus": "Open 24/7",
    "orderPrefix": "CP",
    "lastOrderNo": "CP-3102",
    "referralOffer": {
      "t": "pct",
      "v": 5
    },
    "products": [
      {
        "id": "p1",
        "name": "Paracetamol 500mg — 20 Tablets",
        "description": "Trusted fever & pain relief. Strip of 20 tablets.",
        "price": 60,
        "stock": 24,
        "category": "medicine",
        "tag": "Essential",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p2",
        "name": "Cough Syrup — 100 ml",
        "description": "Soothes dry & chesty cough. Honey-lemon flavour.",
        "price": 110,
        "stock": 24,
        "category": "medicine",
        "tag": "Medicine",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p3",
        "name": "Vitamin C 500mg — 30 Tablets",
        "description": "Daily immunity support. Chewable orange tablets.",
        "price": 210,
        "stock": 24,
        "category": "vitamin",
        "tag": "Immunity",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p4",
        "name": "Hand Sanitizer — 200 ml",
        "description": "70% alcohol, kills 99.9% germs. Pump bottle for home & bag.",
        "price": 130,
        "stock": 24,
        "category": "care",
        "tag": "Hygiene",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p5",
        "name": "Surgical Face Masks — 50 pcs",
        "description": "3-layer disposable masks, soft ear loops.",
        "price": 180,
        "stock": 24,
        "category": "care",
        "tag": "Protection",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p6",
        "name": "Baby Diapers — Newborn (40 pcs)",
        "description": "Up to 12 hours dryness, gentle on newborn skin.",
        "price": 720,
        "stock": 24,
        "category": "baby",
        "tag": "Baby Care",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p7",
        "name": "Baby Lotion — 500 ml",
        "description": "Mild, pediatrician-tested moisture for delicate skin.",
        "price": 340,
        "stock": 24,
        "category": "baby",
        "tag": "Baby & Mother",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p8",
        "name": "Digital Thermometer",
        "description": "Fast, accurate reading in 30 seconds. Beeper alert.",
        "price": 220,
        "stock": 24,
        "category": "device",
        "tag": "Device",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "p9",
        "name": "Blood Pressure Monitor",
        "description": "Upper-arm digital BP machine with large display & memory.",
        "price": 1850,
        "stock": 24,
        "category": "device",
        "tag": "Device",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "fashion",
    "kind": "f",
    "name": "Thread & Trend",
    "type": "fashion",
    "tagline": "Sarees, panjabis, salwar kameez & everyday essentials — quality fabric, honest prices, home delivery across Dhaka.",
    "rating": 4.8,
    "reviews": 1540,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "New Market, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "TT",
    "lastOrderNo": "TT-1204",
    "referralOffer": {
      "t": "pct",
      "v": 8
    },
    "products": [
      {
        "id": "f1",
        "name": "Traditional Saree — Geometric Motif",
        "description": "Woven geometric pattern in maroon, green & cream. Festive & everyday wear.",
        "price": 2850,
        "stock": 24,
        "category": "women",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Maroon",
            "color": "Maroon",
            "size": null,
            "price": 2850,
            "stock": 24
          },
          {
            "label": "Green",
            "color": "Green",
            "size": null,
            "price": 2950,
            "stock": 24
          },
          {
            "label": "Cream",
            "color": "Cream",
            "size": null,
            "price": 2750,
            "stock": 3
          }
        ]
      },
      {
        "id": "f2",
        "name": "Embroidered Salwar Kameez — Pink",
        "description": "Cotton 3-piece with embroidery & matching dupatta.",
        "price": 1650,
        "stock": 24,
        "category": "women",
        "tag": "New Arrival",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "f3",
        "name": "Leather Handbag — Brown",
        "description": "Genuine leather tote with shoulder strap & zip pocket.",
        "price": 1950,
        "stock": 24,
        "category": "accessories",
        "tag": "Leather",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "f4",
        "name": "Premium Panjabi — Maroon",
        "description": "Embroidered collar & cuffs. Eid & festive favourite.",
        "price": 1750,
        "stock": 24,
        "category": "men",
        "tag": "Eid Collection",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Maroon · 38",
            "color": "Maroon",
            "size": "38",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "Maroon · 40",
            "color": "Maroon",
            "size": "40",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "Maroon · 42",
            "color": "Maroon",
            "size": "42",
            "price": 1750,
            "stock": 2
          },
          {
            "label": "Maroon · 44",
            "color": "Maroon",
            "size": "44",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "White · 38",
            "color": "White",
            "size": "38",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "White · 40",
            "color": "White",
            "size": "40",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "White · 42",
            "color": "White",
            "size": "42",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "White · 44",
            "color": "White",
            "size": "44",
            "price": 1750,
            "stock": 0
          },
          {
            "label": "Navy · 38",
            "color": "Navy",
            "size": "38",
            "price": 1850,
            "stock": 24
          },
          {
            "label": "Navy · 40",
            "color": "Navy",
            "size": "40",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "Navy · 42",
            "color": "Navy",
            "size": "42",
            "price": 1750,
            "stock": 24
          },
          {
            "label": "Navy · 44",
            "color": "Navy",
            "size": "44",
            "price": 1750,
            "stock": 24
          }
        ]
      },
      {
        "id": "f5",
        "name": "Classic Crew T-Shirt — Black",
        "description": "Soft combed cotton, regular fit. Everyday essential.",
        "price": 550,
        "stock": 24,
        "category": "men",
        "tag": "Essential",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Black · S",
            "color": "Black",
            "size": "S",
            "price": 550,
            "stock": 24
          },
          {
            "label": "Black · M",
            "color": "Black",
            "size": "M",
            "price": 550,
            "stock": 24
          },
          {
            "label": "Black · L",
            "color": "Black",
            "size": "L",
            "price": 550,
            "stock": 24
          },
          {
            "label": "Black · XL",
            "color": "Black",
            "size": "XL",
            "price": 550,
            "stock": 24
          },
          {
            "label": "White · S",
            "color": "White",
            "size": "S",
            "price": 550,
            "stock": 24
          },
          {
            "label": "White · M",
            "color": "White",
            "size": "M",
            "price": 550,
            "stock": 24
          },
          {
            "label": "White · L",
            "color": "White",
            "size": "L",
            "price": 550,
            "stock": 24
          },
          {
            "label": "White · XL",
            "color": "White",
            "size": "XL",
            "price": 550,
            "stock": 0
          },
          {
            "label": "Olive · S",
            "color": "Olive",
            "size": "S",
            "price": 550,
            "stock": 3
          },
          {
            "label": "Olive · M",
            "color": "Olive",
            "size": "M",
            "price": 550,
            "stock": 24
          },
          {
            "label": "Olive · L",
            "color": "Olive",
            "size": "L",
            "price": 550,
            "stock": 24
          },
          {
            "label": "Olive · XL",
            "color": "Olive",
            "size": "XL",
            "price": 550,
            "stock": 24
          }
        ]
      },
      {
        "id": "f6",
        "name": "Casual Sneakers — Navy/White",
        "description": "Lightweight, cushioned sole for all-day comfort.",
        "price": 1450,
        "stock": 24,
        "category": "accessories",
        "tag": "Footwear",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "40",
            "color": null,
            "size": "40",
            "price": 1450,
            "stock": 0
          },
          {
            "label": "41",
            "color": null,
            "size": "41",
            "price": 1450,
            "stock": 24
          },
          {
            "label": "42",
            "color": null,
            "size": "42",
            "price": 1450,
            "stock": 24
          },
          {
            "label": "43",
            "color": null,
            "size": "43",
            "price": 1450,
            "stock": 24
          },
          {
            "label": "44",
            "color": null,
            "size": "44",
            "price": 1450,
            "stock": 2
          }
        ]
      }
    ]
  },
  {
    "id": "electronics",
    "kind": "e",
    "name": "Gadget Hub",
    "type": "electronics",
    "tagline": "Earbuds, smartwatches, speakers & everyday tech — every product lists its warranty clearly before you buy.",
    "rating": 4.7,
    "reviews": 2040,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Chattogram",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "GH",
    "lastOrderNo": "GH-2210",
    "referralOffer": {
      "t": "fixed",
      "v": 200
    },
    "products": [
      {
        "id": "e1",
        "name": "Wireless Earbuds — TWS",
        "description": "Bluetooth 5.0, touch control, 24h case battery. 6-month warranty.",
        "price": 1450,
        "stock": 24,
        "category": "audio",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Black",
            "color": "Black",
            "size": null,
            "price": 1450,
            "stock": 24
          },
          {
            "label": "White",
            "color": "White",
            "size": null,
            "price": 1450,
            "stock": 0
          },
          {
            "label": "Blue",
            "color": "Blue",
            "size": null,
            "price": 1550,
            "stock": 24
          }
        ]
      },
      {
        "id": "e2",
        "name": "Over-Ear Headphones",
        "description": "Deep bass, padded cushions, foldable design. 1-year warranty.",
        "price": 2250,
        "stock": 24,
        "category": "audio",
        "tag": "Audio",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "e3",
        "name": "Portable Bluetooth Speaker",
        "description": "Room-filling sound, 10h playtime, splash-proof.",
        "price": 1750,
        "stock": 24,
        "category": "audio",
        "tag": "Audio",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "e4",
        "name": "Smart Watch — Fitness Series",
        "description": "Heart-rate, SpO2, sleep tracking & call alerts. 1-year warranty.",
        "price": 2950,
        "stock": 24,
        "category": "wearable",
        "tag": "Wearable",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Black",
            "color": "Black",
            "size": null,
            "price": 2950,
            "stock": 24
          },
          {
            "label": "Brown",
            "color": "Brown",
            "size": null,
            "price": 3150,
            "stock": 24
          },
          {
            "label": "Teal",
            "color": "Teal",
            "size": null,
            "price": 2950,
            "stock": 24
          }
        ]
      },
      {
        "id": "e5",
        "name": "Power Bank — 10,000 mAh",
        "description": "Fast charging, dual USB + USB-C, LED charge display.",
        "price": 1150,
        "stock": 24,
        "category": "power",
        "tag": "Power",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "e6",
        "name": "Ultra-Slim Laptop — 14″",
        "description": "For study & office work. Lightweight metal body. 2-year warranty.",
        "price": 68500,
        "stock": 24,
        "category": "computing",
        "tag": "Computing",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "mobile",
    "kind": "m",
    "name": "Mobile Zone",
    "type": "mobile",
    "tagline": "Smartphones, feature phones & accessories — official warranty, honest EMI notes, and every display model on for you to try.",
    "rating": 4.8,
    "reviews": 1860,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Bashundhara City, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "MZ",
    "lastOrderNo": "MZ-5101",
    "referralOffer": {
      "t": "fixed",
      "v": 300
    },
    "products": [
      {
        "id": "m1",
        "name": "5G Smartphone — Mocha Brown",
        "description": "Large AMOLED display, all-day battery, dual SIM. 1-year official warranty.",
        "price": 28900,
        "stock": 24,
        "category": "phone",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Mocha Brown · 8GB · 128GB",
            "color": "Mocha Brown",
            "size": "8GB · 128GB",
            "price": 28900,
            "stock": 24
          },
          {
            "label": "Mocha Brown · 12GB · 256GB",
            "color": "Mocha Brown",
            "size": "12GB · 256GB",
            "price": 33900,
            "stock": 24
          },
          {
            "label": "Midnight Black · 8GB · 128GB",
            "color": "Midnight Black",
            "size": "8GB · 128GB",
            "price": 27900,
            "stock": 24
          },
          {
            "label": "Midnight Black · 12GB · 256GB",
            "color": "Midnight Black",
            "size": "12GB · 256GB",
            "price": 33900,
            "stock": 3
          }
        ]
      },
      {
        "id": "m2",
        "name": "5G Smartphone Pro — Opal White",
        "description": "12GB RAM, 512GB storage, pro-grade camera. 1-year official warranty.",
        "price": 42500,
        "stock": 24,
        "category": "phone",
        "tag": "Premium",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "m3",
        "name": "Smartphones — All Colour Variants",
        "description": "Pick your colour at the counter — every variant in stock, same price.",
        "price": 18500,
        "stock": 24,
        "category": "phone",
        "tag": "Value Pick",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "m4",
        "name": "5G Smartphone — Black Luxe",
        "description": "Slim metal frame, fast charging, bright 120Hz display. 1-year warranty.",
        "price": 33900,
        "stock": 24,
        "category": "phone",
        "tag": "New Arrival",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "m5",
        "name": "In-Store Display Range — Try Before You Buy",
        "description": "Every display model is on in the shop — hold it, test the camera, then decide.",
        "price": 15900,
        "stock": 24,
        "category": "phone",
        "tag": "In Store",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "m6",
        "name": "Phone Case & Cover Collection",
        "description": "Shockproof cases and covers for all popular models. Fitting is free.",
        "price": 450,
        "stock": 24,
        "category": "accessory",
        "tag": "Accessory",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "books",
    "kind": "k",
    "name": "Boi Ghar",
    "type": "books",
    "tagline": "Novels, academic textbooks & reader bundles — order from home, delivered to your door across Dhaka.",
    "rating": 4.9,
    "reviews": 980,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Nilkhet, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "BG",
    "lastOrderNo": "BG-4101",
    "referralOffer": {
      "t": "pct",
      "v": 6
    },
    "products": [
      {
        "id": "k1",
        "name": "Bestselling Novel — Hardcover",
        "description": "This season’s most-loved novel, hardcover edition with dust jacket.",
        "price": 550,
        "stock": 24,
        "category": "fiction",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "k2",
        "name": "Classic Novel — Paperback",
        "description": "A timeless classic in a handy paperback. Perfect for reading on the go.",
        "price": 380,
        "stock": 24,
        "category": "fiction",
        "tag": "Classic",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "k3",
        "name": "Academic Textbook Corner — Full Set",
        "description": "Class-wise textbook sets from the shelf — NCTB and guide books together.",
        "price": 1250,
        "stock": 24,
        "category": "academic",
        "tag": "Academic",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "k4",
        "name": "Book Bundle — Set of 4 Hardcovers",
        "description": "Four hardcovers bundled for readers — fiction and non-fiction mixed.",
        "price": 1450,
        "stock": 24,
        "category": "bundle",
        "tag": "Bundle",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "k5",
        "name": "Mixed Book Pile — Fiction & Non-fiction",
        "description": "A reader’s pile: novels, essays and stories picked by our bookseller.",
        "price": 980,
        "stock": 24,
        "category": "bundle",
        "tag": "Staff Pick",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "k6",
        "name": "Study Book Stack — Exam Prep",
        "description": "Exam-season essentials stacked and ready — notes, models and practice.",
        "price": 860,
        "stock": 24,
        "category": "academic",
        "tag": "Exam Prep",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "bakery",
    "kind": "c",
    "name": "Sweet Crust Bakery",
    "type": "bakery",
    "tagline": "Cakes, pastries & fresh bakes every morning — pre-order your birthday cake and pick it up warm.",
    "rating": 4.8,
    "reviews": 2240,
    "deliveryTime": "Same-day pickup",
    "location": "Uttara, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "SC",
    "lastOrderNo": "SC-6101",
    "referralOffer": {
      "t": "fixed",
      "v": 80
    },
    "products": [
      {
        "id": "c1",
        "name": "Chocolate Truffle Cake — 1 Pound",
        "description": "Rich chocolate layers with glossy ganache. Order 3 hours ahead for pickup.",
        "price": 850,
        "stock": 24,
        "category": "cake",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "½ Pound",
            "color": null,
            "size": "½ Pound",
            "price": 480,
            "stock": 24
          },
          {
            "label": "1 Pound",
            "color": null,
            "size": "1 Pound",
            "price": 850,
            "stock": 24
          },
          {
            "label": "2 Pound",
            "color": null,
            "size": "2 Pound",
            "price": 1650,
            "stock": 3
          }
        ]
      },
      {
        "id": "c2",
        "name": "Chocolate Cake Slice — Per Piece",
        "description": "One generous slice from today’s whole cake. Fresh from the counter.",
        "price": 120,
        "stock": 24,
        "category": "cake",
        "tag": "Per Slice",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "c3",
        "name": "Dutch Truffle Pastry — Box of 4",
        "description": "Four chocolate truffle pastries in a gift box. A tea-time favourite.",
        "price": 320,
        "stock": 24,
        "category": "cake",
        "tag": "Pastry Box",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "c4",
        "name": "Butter Croissant — Fresh Baked",
        "description": "Flaky, golden, baked this morning. Best warm with coffee.",
        "price": 90,
        "stock": 24,
        "category": "pastry",
        "tag": "Fresh Today",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "c5",
        "name": "Assorted Pastry Selection — Counter Fresh",
        "description": "A mix from today’s display case — tarts, rolls and mini cakes.",
        "price": 450,
        "stock": 24,
        "category": "pastry",
        "tag": "Assorted",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "c6",
        "name": "Cupcake Box — Assorted Flavours",
        "description": "Six cupcakes in mixed flavours, boxed for gifting or parties.",
        "price": 380,
        "stock": 24,
        "category": "pastry",
        "tag": "Gift Box",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "toys",
    "kind": "y",
    "name": "Toy World",
    "type": "toys",
    "tagline": "Soft toys, dolls, games & play sets — gifts and playtime favourites for kids of every age, delivered to your door.",
    "rating": 4.8,
    "reviews": 720,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "New Market, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "TW",
    "lastOrderNo": "TW-9101",
    "referralOffer": {
      "t": "pct",
      "v": 6
    },
    "products": [
      {
        "id": "y1",
        "name": "Soft Teddy Bear — Large",
        "description": "Big, huggable teddy with soft plush fur — the gift every kid asks for.",
        "price": 850,
        "stock": 24,
        "category": "soft",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y2",
        "name": "Toy Car — Die-cast Racing Car",
        "description": "Detailed die-cast racing car with smooth rolling wheels. Collectible quality.",
        "price": 650,
        "stock": 24,
        "category": "play",
        "tag": "Die-cast",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y3",
        "name": "Building Blocks Set — 100 pcs",
        "description": "100 colourful blocks for building, stacking and learning through play.",
        "price": 950,
        "stock": 24,
        "category": "play",
        "tag": "Learning Play",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y4",
        "name": "Pretty Doll with Dress",
        "description": "A pretty doll in a lovely dress, ready for dress-up and pretend play.",
        "price": 750,
        "stock": 24,
        "category": "soft",
        "tag": "Doll",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y5",
        "name": "Cricket Bat — Junior Willow",
        "description": "Junior-size willow bat for young cricketers. Light, balanced and ready to play.",
        "price": 1450,
        "stock": 24,
        "category": "play",
        "tag": "Cricket",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y6",
        "name": "Football — Size 4",
        "description": "Size 4 football for school and field play. Tough stitching, true bounce.",
        "price": 850,
        "stock": 24,
        "category": "play",
        "tag": "Football",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "y7",
        "name": "Badminton Set — Rackets & Shuttlecocks",
        "description": "A complete badminton set for home, hostel and club play.",
        "price": 1150,
        "stock": 24,
        "category": "play",
        "tag": "Badminton",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "hardware",
    "kind": "h",
    "name": "BuildMart Hardware",
    "type": "hardware",
    "tagline": "Power tools, hand tools & fittings — scan products in the aisle and pay at the counter, no queue.",
    "rating": 4.7,
    "reviews": 1120,
    "deliveryTime": "Open 9 AM – 9 PM",
    "location": "Nawabpur, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "BH",
    "lastOrderNo": "BH-8101",
    "referralOffer": {
      "t": "pct",
      "v": 4
    },
    "products": [
      {
        "id": "h1",
        "name": "Cordless Drill — 18V, Red",
        "description": "Two batteries, charger and bits in the box. 6-month service warranty.",
        "price": 6500,
        "stock": 24,
        "category": "power",
        "tag": "Power Tool",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "h2",
        "name": "Cordless Drill Driver — Blue",
        "description": "Compact drill driver for home and workshop. Fast charging.",
        "price": 5800,
        "stock": 24,
        "category": "power",
        "tag": "Power Tool",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "h3",
        "name": "Hand Tool Assortment — Workshop Essentials",
        "description": "Wrenches, pliers and drivers — the everyday workshop set.",
        "price": 1850,
        "stock": 24,
        "category": "hand",
        "tag": "Hand Tools",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "h4",
        "name": "Tool Kit — Complete Carry Case Set",
        "description": "A full kit in a carry case: hammer, tape, knives, bits and more.",
        "price": 2450,
        "stock": 24,
        "category": "hand",
        "tag": "Best Value",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "h5",
        "name": "Screws, Bolts & Fittings — Full Range",
        "description": "Every size on the wall — sold by piece, packet or kilo.",
        "price": 350,
        "stock": 24,
        "category": "fittings",
        "tag": "Fittings",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "h6",
        "name": "Tool & Hardware Rack Selection",
        "description": "Pick from the rack: hooks, hinges, locks and small hardware.",
        "price": 1200,
        "stock": 24,
        "category": "fittings",
        "tag": "Hardware",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "jewellery",
    "kind": "j",
    "name": "Shonar Jewellery",
    "type": "jewellery",
    "tagline": "Gold necklaces, sets & bangles — weight and purity confirmed in front of you, design orders taken in advance.",
    "rating": 4.9,
    "reviews": 640,
    "deliveryTime": "In-store pickup with memo • Design orders in 7–10 days",
    "location": "New Market, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "SJ",
    "lastOrderNo": "SJ-9101",
    "referralOffer": {
      "t": "pct",
      "v": 3
    },
    "products": [
      {
        "id": "j1",
        "name": "Gold Necklace — Delicate Pendant",
        "description": "Fine gold necklace with pendant. Weight & purity confirmed at the counter.",
        "price": 68500,
        "stock": 24,
        "category": "necklace",
        "tag": "22K Gold",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "j2",
        "name": "Gold Necklace — Classic Design",
        "description": "Classic chain design for weddings and gifts. Memo & certificate given.",
        "price": 72400,
        "stock": 24,
        "category": "necklace",
        "tag": "22K Gold",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "j3",
        "name": "Gold-Plated Necklace — Daily Wear",
        "description": "One-gram gold-plated, fade resistant. Everyday elegance, easy price.",
        "price": 1850,
        "stock": 24,
        "category": "necklace",
        "tag": "Gold Plated",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "j4",
        "name": "Necklace & Earrings Set — Traditional",
        "description": "Traditional necklace with matching earrings, gold-plated finish.",
        "price": 2450,
        "stock": 24,
        "category": "set",
        "tag": "Full Set",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "j5",
        "name": "Bangles & Ring Set — Floral, Set of 3",
        "description": "Three floral bangles with a matching ring. Gift-ready box included.",
        "price": 1650,
        "stock": 24,
        "category": "bangle",
        "tag": "Set of 3",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "j6",
        "name": "Gold-Plated Ring — Adjustable",
        "description": "Adjustable ring that fits any finger. Daily-wear finish.",
        "price": 850,
        "stock": 24,
        "category": "bangle",
        "tag": "Ring",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "shoes",
    "kind": "s",
    "name": "StepUp Footwear",
    "type": "shoes",
    "tagline": "Formal leather, running shoes & sneakers — every size on the wall, free size exchange within 7 days.",
    "rating": 4.7,
    "reviews": 1430,
    "deliveryTime": "Delivery: ৳70 inside Dhaka • Size exchange free within 7 days",
    "location": "Gulistan, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "SU",
    "lastOrderNo": "SU-2101",
    "referralOffer": {
      "t": "pct",
      "v": 7
    },
    "products": [
      {
        "id": "s1",
        "name": "Leather Formal Shoes — Dark Brown",
        "description": "Genuine leather upper, cushioned insole. Office and occasion ready.",
        "price": 2850,
        "stock": 24,
        "category": "formal",
        "tag": "Leather",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "39",
            "color": null,
            "size": "39",
            "price": 2850,
            "stock": 2
          },
          {
            "label": "40",
            "color": null,
            "size": "40",
            "price": 2850,
            "stock": 24
          },
          {
            "label": "41",
            "color": null,
            "size": "41",
            "price": 2850,
            "stock": 24
          },
          {
            "label": "42",
            "color": null,
            "size": "42",
            "price": 2850,
            "stock": 24
          },
          {
            "label": "43",
            "color": null,
            "size": "43",
            "price": 2850,
            "stock": 24
          },
          {
            "label": "44",
            "color": null,
            "size": "44",
            "price": 2850,
            "stock": 24
          },
          {
            "label": "45",
            "color": null,
            "size": "45",
            "price": 2850,
            "stock": 0
          }
        ]
      },
      {
        "id": "s2",
        "name": "Leather Loafers — Brown",
        "description": "Slip-on loafers in soft leather. All-day comfort, no laces.",
        "price": 2250,
        "stock": 24,
        "category": "formal",
        "tag": "Loafers",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "s3",
        "name": "Leather Shoes & Boots — Premium Range",
        "description": "Our premium shelf: formal shoes and boots in genuine leather.",
        "price": 3450,
        "stock": 24,
        "category": "formal",
        "tag": "Premium",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "s4",
        "name": "Running Shoes — Full Range",
        "description": "Lightweight runners from the sneaker wall — pick your size & colour.",
        "price": 1950,
        "stock": 24,
        "category": "sports",
        "tag": "Running",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Red · 40",
            "color": "Red",
            "size": "40",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Red · 41",
            "color": "Red",
            "size": "41",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Red · 42",
            "color": "Red",
            "size": "42",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Red · 43",
            "color": "Red",
            "size": "43",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Red · 44",
            "color": "Red",
            "size": "44",
            "price": 1950,
            "stock": 0
          },
          {
            "label": "Blue · 40",
            "color": "Blue",
            "size": "40",
            "price": 1850,
            "stock": 24
          },
          {
            "label": "Blue · 41",
            "color": "Blue",
            "size": "41",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Blue · 42",
            "color": "Blue",
            "size": "42",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Blue · 43",
            "color": "Blue",
            "size": "43",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Blue · 44",
            "color": "Blue",
            "size": "44",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Black · 40",
            "color": "Black",
            "size": "40",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Black · 41",
            "color": "Black",
            "size": "41",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Black · 42",
            "color": "Black",
            "size": "42",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Black · 43",
            "color": "Black",
            "size": "43",
            "price": 1950,
            "stock": 24
          },
          {
            "label": "Black · 44",
            "color": "Black",
            "size": "44",
            "price": 1950,
            "stock": 24
          }
        ]
      },
      {
        "id": "s5",
        "name": "Sports Sneakers — All Colours",
        "description": "Court and street sneakers in every colour. Sizes 39–45 in stock.",
        "price": 2150,
        "stock": 24,
        "category": "sports",
        "tag": "Sneakers",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "s6",
        "name": "Casual Sneakers — Navy/White",
        "description": "Lightweight, cushioned sole for all-day comfort.",
        "price": 1450,
        "stock": 24,
        "category": "casual",
        "tag": "Casual",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "cosmetics",
    "kind": "o",
    "name": "Glow Beauty",
    "type": "cosmetics",
    "tagline": "Lipsticks, skincare & beauty essentials — shades shown honestly, genuine products only.",
    "rating": 4.8,
    "reviews": 2670,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Dhanmondi, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "GB",
    "lastOrderNo": "GB-3201",
    "referralOffer": {
      "t": "pct",
      "v": 8
    },
    "products": [
      {
        "id": "o1",
        "name": "Lipstick Collection — All Shades",
        "description": "Every shade in a circle — pinks, corals, nudes and classic reds.",
        "price": 450,
        "stock": 24,
        "category": "makeup",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Classic Red",
            "color": "Classic Red",
            "size": null,
            "price": 450,
            "stock": 24
          },
          {
            "label": "Rose Pink",
            "color": "Rose Pink",
            "size": null,
            "price": 450,
            "stock": 24
          },
          {
            "label": "Nude Brown",
            "color": "Nude Brown",
            "size": null,
            "price": 420,
            "stock": 24
          },
          {
            "label": "Burgundy",
            "color": "Burgundy",
            "size": null,
            "price": 450,
            "stock": 0
          }
        ]
      },
      {
        "id": "o2",
        "name": "Matte Lipsticks — 6 Shades with Swatches",
        "description": "Six matte shades shown with true swatches, from nude to burgundy.",
        "price": 550,
        "stock": 24,
        "category": "makeup",
        "tag": "Matte",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "o3",
        "name": "Lipsticks — Red & Pink Set",
        "description": "A full red-and-pink range for every skin tone. Long-lasting colour.",
        "price": 480,
        "stock": 24,
        "category": "makeup",
        "tag": "Shade Set",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "o4",
        "name": "Face Cream — 3-in-1 Care",
        "description": "Moisture, repair and glow in one jar. For daily morning & night use.",
        "price": 950,
        "stock": 24,
        "category": "skincare",
        "tag": "Skincare",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "o5",
        "name": "Night Cream — Nourishing Jar",
        "description": "Rich night cream that works while you sleep. All skin types.",
        "price": 780,
        "stock": 24,
        "category": "skincare",
        "tag": "Night Care",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "o6",
        "name": "Beauty Essentials — Full Counter Range",
        "description": "The whole counter in one order: makeup, care and daily essentials.",
        "price": 1250,
        "stock": 24,
        "category": "makeup",
        "tag": "Essentials",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "sweets",
    "kind": "w",
    "name": "Mishti Ghar",
    "type": "sweets",
    "tagline": "Rasgulla, sandesh, laddu & mishti doi — fresh mishti made every morning, ready for same-day pickup or home delivery.",
    "rating": 4.9,
    "reviews": 1540,
    "deliveryTime": "Same-day pickup",
    "location": "Old Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "MG",
    "lastOrderNo": "MG-7101",
    "referralOffer": {
      "t": "fixed",
      "v": 50
    },
    "products": [
      {
        "id": "w1",
        "name": "Rasgulla — 10 pcs",
        "description": "Soft, spongy rasgulla soaked in light syrup. Made fresh this morning.",
        "price": 220,
        "stock": 24,
        "category": "mishti",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w2",
        "name": "Sandesh — 10 pcs",
        "description": "Delicate chhena sandesh, lightly sweet — an Old Dhaka favourite.",
        "price": 260,
        "stock": 24,
        "category": "mishti",
        "tag": "Classic",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w3",
        "name": "Laddu — Motichur 500g",
        "description": "Fine motichur laddu, soft and fragrant with ghee. 500g pack.",
        "price": 320,
        "stock": 24,
        "category": "mishti",
        "tag": "Motichur",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w4",
        "name": "Jalebi — 500g",
        "description": "Crisp, juicy jalebi fried fresh in batches through the day. 500g pack.",
        "price": 280,
        "stock": 24,
        "category": "mishti",
        "tag": "Fresh Fried",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w5",
        "name": "Mishti Doi — 1 kg",
        "description": "Thick, creamy sweet doi set in a clay pot. 1 kg — serves the whole family.",
        "price": 350,
        "stock": 24,
        "category": "doi",
        "tag": "Doi",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w6",
        "name": "Chomchom — 10 pcs",
        "description": "Soft chomchom in syrup, a special from our daily counter. 10 pieces.",
        "price": 300,
        "stock": 24,
        "category": "doi",
        "tag": "Special",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "w7",
        "name": "Kalo Jam — 10 pcs",
        "description": "Dark, rich kalo jam with a soft centre. 10 pieces, boxed fresh.",
        "price": 300,
        "stock": 24,
        "category": "mishti",
        "tag": "Favourite",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "cafe",
    "kind": "d",
    "name": "Cha & Coffee House",
    "type": "cafe",
    "tagline": "Freshly brewed coffee & cha with cookies and cake — sit for adda, take away, or get it delivered.",
    "rating": 4.8,
    "reviews": 1120,
    "deliveryTime": "Open 8 AM – 10 PM",
    "location": "Dhanmondi, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "CF",
    "lastOrderNo": "CF-8101",
    "referralOffer": {
      "t": "pct",
      "v": 5
    },
    "products": [
      {
        "id": "d1",
        "name": "Hot Coffee",
        "description": "Freshly brewed hot coffee — strong, smooth and served piping hot.",
        "price": 120,
        "stock": 24,
        "category": "hot",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d2",
        "name": "Cappuccino",
        "description": "Espresso with steamed milk and a thick foam top. Cafe classic.",
        "price": 200,
        "stock": 24,
        "category": "hot",
        "tag": "Premium",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d3",
        "name": "Cold Coffee",
        "description": "Chilled blended coffee, lightly sweet — perfect for a Dhaka afternoon.",
        "price": 180,
        "stock": 24,
        "category": "cold",
        "tag": "Chilled",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d4",
        "name": "Milk Tea — Dudh Cha",
        "description": "Slow-brewed dudh cha, rich and milky, just like the tong-er dokan — better.",
        "price": 40,
        "stock": 24,
        "category": "hot",
        "tag": "Cha",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d5",
        "name": "Masala Tea",
        "description": "Cha brewed with ginger, cardamom and house spices. Warming and fresh.",
        "price": 50,
        "stock": 24,
        "category": "hot",
        "tag": "Masala",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d6",
        "name": "Green Tea",
        "description": "Light, healthy green tea — served plain or with a slice of lemon.",
        "price": 60,
        "stock": 24,
        "category": "hot",
        "tag": "Healthy",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d7",
        "name": "Butter Cookies — 4 pcs",
        "description": "Crisp butter cookies, baked in-house. The perfect cha partner.",
        "price": 100,
        "stock": 24,
        "category": "cold",
        "tag": "Snack",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "d8",
        "name": "Cake Slice",
        "description": "A generous slice of today’s cake — ask at the counter for today’s flavour.",
        "price": 150,
        "stock": 24,
        "category": "cold",
        "tag": "Cake",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "flowers",
    "kind": "l",
    "name": "Fresh Blooms",
    "type": "flowers",
    "tagline": "Roses, lilies & mixed bouquets made fresh every morning — order by noon for same-day delivery.",
    "rating": 4.9,
    "reviews": 1310,
    "deliveryTime": "Same-day delivery",
    "location": "Shahbag, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "FB",
    "lastOrderNo": "FB-6201",
    "referralOffer": {
      "t": "pct",
      "v": 6
    },
    "products": [
      {
        "id": "l1",
        "name": "Rose Bouquet — Red, Pink & White",
        "description": "Fresh roses in three colours, hand-tied this morning.",
        "price": 950,
        "stock": 24,
        "category": "rose",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "l2",
        "name": "Pink Rose Bouquet — Elegant Wrap",
        "description": "Soft pink roses arranged on order. Same-day delivery in Dhaka.",
        "price": 850,
        "stock": 24,
        "category": "rose",
        "tag": "Roses",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "l3",
        "name": "Bridal Bouquet — Red & Pink Roses",
        "description": "A full round bridal bouquet, made to order for the big day.",
        "price": 1850,
        "stock": 24,
        "category": "bouquet",
        "tag": "Bridal",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "l4",
        "name": "Lily Bouquet — Tall & Elegant",
        "description": "Long-stem lilies that open over days. A graceful gift.",
        "price": 1250,
        "stock": 24,
        "category": "bouquet",
        "tag": "Lily",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "l5",
        "name": "Tulip & Lily Medley Bunch",
        "description": "A cheerful medley bunch — seasonal tulips with lilies.",
        "price": 750,
        "stock": 24,
        "category": "bouquet",
        "tag": "Seasonal",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "l6",
        "name": "Wrapped Mixed Bouquet — Ready to Gift",
        "description": "Mixed fresh flowers wrapped and ready. Card message included free.",
        "price": 650,
        "stock": 24,
        "category": "mixed",
        "tag": "Gift Ready",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "furniture",
    "kind": "u",
    "name": "WoodCraft Furniture",
    "type": "furniture",
    "tagline": "Solid-wood sofas, beds & dining sets made to last — see it in the showroom, get it delivered and fitted at home.",
    "rating": 4.8,
    "reviews": 890,
    "deliveryTime": "Delivery & fitting",
    "location": "Mirpur, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "WC",
    "lastOrderNo": "WC-1101",
    "referralOffer": {
      "t": "pct",
      "v": 3
    },
    "products": [
      {
        "id": "u1",
        "name": "Fabric Sofa — 3-Seater, Beige",
        "description": "Deep-cushion fabric sofa, 77.6″ wide — sizes shown right on the photo. Solid frame, washable covers.",
        "price": 38500,
        "stock": 24,
        "category": "living",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Beige",
            "color": "Beige",
            "size": null,
            "price": 38500,
            "stock": 24
          },
          {
            "label": "Grey",
            "color": "Grey",
            "size": null,
            "price": 38500,
            "stock": 0
          },
          {
            "label": "Charcoal",
            "color": "Charcoal",
            "size": null,
            "price": 40500,
            "stock": 2
          }
        ]
      },
      {
        "id": "u2",
        "name": "Fabric Sofa — Tufted Back, Cream",
        "description": "Button-tufted back with nailhead trim and wooden legs. 78.75″ wide — a living-room centrepiece.",
        "price": 42000,
        "stock": 24,
        "category": "living",
        "tag": "Premium",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "u3",
        "name": "Armchair — Wood Frame, Grey Fabric",
        "description": "Curved solid-wood arms with a padded fabric seat. For reading corners, offices and lounges.",
        "price": 12500,
        "stock": 24,
        "category": "living",
        "tag": "Armchair",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "u4",
        "name": "Wooden Dining Chair — Natural Finish",
        "description": "Light solid-wood dining chair with a smooth polished seat. Sold singly — make a set of 4 or 6.",
        "price": 4500,
        "stock": 24,
        "category": "dining",
        "tag": "Dining",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "u5",
        "name": "Wooden Dining Chair — Dark Walnut",
        "description": "Classic ladder-back dining chair in a rich walnut finish. Strong, everyday family chair.",
        "price": 5200,
        "stock": 24,
        "category": "dining",
        "tag": "Dining",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "u6",
        "name": "Wooden Sofa Set — With Centre Table",
        "description": "Our showroom set: wooden sofa, armchairs and a carved centre table together. Delivery & fitting included in Dhaka.",
        "price": 68500,
        "stock": 24,
        "category": "living",
        "tag": "Full Set",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "petshop",
    "kind": "t",
    "name": "PawMart Pet Shop",
    "type": "petshop",
    "tagline": "Dog & cat food, bowls, toys & everyday care — everything your pet needs, delivered to your door.",
    "rating": 4.9,
    "reviews": 1470,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Banani, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "PM",
    "lastOrderNo": "PM-2101",
    "referralOffer": {
      "t": "pct",
      "v": 6
    },
    "products": [
      {
        "id": "t1",
        "name": "Dog Food — Premium Dry Kibble, Bowl Pack",
        "description": "Balanced dry food for adult dogs, shown served in the bowl. Daily feeding guide on the pack.",
        "price": 1250,
        "stock": 24,
        "category": "food",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "3 kg",
            "color": null,
            "size": "3 kg",
            "price": 1250,
            "stock": 24
          },
          {
            "label": "7 kg",
            "color": null,
            "size": "7 kg",
            "price": 2650,
            "stock": 24
          },
          {
            "label": "15 kg",
            "color": null,
            "size": "15 kg",
            "price": 5400,
            "stock": 4
          }
        ]
      },
      {
        "id": "t2",
        "name": "Dog & Cat Food — Mixed Starter Pack",
        "description": "A starter mix for new pet owners: dog food, cat food and bowls together in one pack.",
        "price": 1650,
        "stock": 24,
        "category": "food",
        "tag": "Starter Pack",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "t3",
        "name": "Pet Feeding Bowl — Dog Face, Anti-Slip",
        "description": "Cute dog-face bowl with a non-slip base. Easy to wash, right size for small & medium dogs.",
        "price": 350,
        "stock": 24,
        "category": "accessories",
        "tag": "Bowl",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "t4",
        "name": "Cat Food — With Feeding Bowl",
        "description": "Crunchy cat kibble served in a wide, whisker-friendly blue bowl. Bowl included with this pack.",
        "price": 850,
        "stock": 24,
        "category": "food",
        "tag": "Cat Food",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "t5",
        "name": "Pet Food & Care — Full Counter Range",
        "description": "The whole counter in one order: food, treats, shampoo and care picked by our staff for your pet.",
        "price": 1950,
        "stock": 24,
        "category": "accessories",
        "tag": "Full Range",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "t6",
        "name": "Cat Tree & Pet Toys — In-Store Range",
        "description": "Scratching posts, cat trees and play toys from our in-store range. Ask for today’s toy selection.",
        "price": 2450,
        "stock": 24,
        "category": "accessories",
        "tag": "Toys & Tree",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  },
  {
    "id": "sports",
    "kind": "n",
    "name": "Champion Sports",
    "type": "sports",
    "tagline": "Cricket bats, footballs, rackets & full sports gear — genuine equipment for school, club and field play.",
    "rating": 4.7,
    "reviews": 1260,
    "deliveryTime": "Delivery in 1–2 days",
    "location": "Mirpur Stadium Area, Dhaka",
    "open": true,
    "openStatus": "Open",
    "orderPrefix": "CS",
    "lastOrderNo": "CS-3101",
    "referralOffer": {
      "t": "pct",
      "v": 6
    },
    "products": [
      {
        "id": "n1",
        "name": "Cricket Bat — English Willow, Red Grip",
        "description": "Light, well-balanced willow bat with a red rubber grip. Knocked-in and ready to play.",
        "price": 4500,
        "stock": 24,
        "category": "cricket",
        "tag": "Bestseller",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "n2",
        "name": "Cricket Bat — Kashmir Willow, Green Grip",
        "description": "Strong Kashmir willow for school and club cricket. Thick edges, powerful strokes.",
        "price": 2850,
        "stock": 24,
        "category": "cricket",
        "tag": "Club Pick",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "n3",
        "name": "Cricket Bat & Ball Set",
        "description": "Bat and leather ball together — everything a young player needs to start this season.",
        "price": 3200,
        "stock": 24,
        "category": "cricket",
        "tag": "Set",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "n4",
        "name": "Badminton Racket — Kids, With Foam Ball",
        "description": "Light junior racket with a soft foam ball — safe first racket for kids learning the game.",
        "price": 650,
        "stock": 24,
        "category": "racket",
        "tag": "Kids",
        "duration": null,
        "image": null,
        "variations": []
      },
      {
        "id": "n5",
        "name": "Football & Balls — Full Range",
        "description": "Footballs, volleyballs and basketballs from our wall — every size for school, club and field play.",
        "price": 950,
        "stock": 24,
        "category": "football",
        "tag": "Full Range",
        "duration": null,
        "image": null,
        "variations": [
          {
            "label": "Size 4",
            "color": null,
            "size": "Size 4",
            "price": 950,
            "stock": 24
          },
          {
            "label": "Size 5",
            "color": null,
            "size": "Size 5",
            "price": 1050,
            "stock": 24
          }
        ]
      },
      {
        "id": "n6",
        "name": "Sports Gear — Complete In-Store Range",
        "description": "Gloves, pads, rackets, kit bags and more from the full in-store range. Tell us your game — we kit you out.",
        "price": 1750,
        "stock": 24,
        "category": "football",
        "tag": "Gear",
        "duration": null,
        "image": null,
        "variations": []
      }
    ]
  }
];

export const PRODUCTS_SEED: Product[] = SHOPS_SEED.flatMap((shop) =>
  shop.products.map((p) => ({ ...p, shopId: shop.id, shopName: shop.name })),
);

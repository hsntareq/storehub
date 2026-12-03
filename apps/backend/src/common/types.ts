// Shared domain types for the StoreHub backend.
//
// Storage is in-memory (Map) seeded at boot from src/seed/*.ts. There is no
// database in the backend: Firestore is reached from the frontend client
// SDK. See src/firebase/README.md for the path to Admin SDK integration.
export interface ProductVariation {
  /** Human label, e.g. "Large" or "Green · 42". */
  label: string;
  color: string | null;
  size: string | null;
  /** Price in taka (BDT) for this combination. */
  price: number;
  /** Stock for this combination. */
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  /** Base price in taka (BDT). */
  price: number;
  /** Units in stock. Null for services (barber) which are not stock-tracked. */
  stock: number | null;
  category: string;
  tag: string | null;
  /** Service duration, e.g. "40 min" (barber services only). */
  duration: string | null;
  /** Always null in the v79 seed: the repo export uses 1px placeholder images. */
  image: string | null;
  variations: ProductVariation[];
  /** Added by PRODUCTS_SEED; present on products served via the API. */
  shopId?: string;
  shopName?: string;
}

export interface ReferralOffer {
  /** 'pct' = percentage of the referred order; 'fixed' = flat taka amount. */
  t: 'pct' | 'fixed';
  v: number;
}

export interface Shop {
  /** URL slug / stable id, e.g. 'restaurant', 'grocery', 'barber'. */
  id: string;
  /** Single-letter kind key used by the v79 demo ('r', 'g', 'b', ...). */
  kind: string;
  name: string;
  /** Shop type, same value as id (restaurant, barber, grocery, ...). */
  type: string;
  tagline: string | null;
  rating: number;
  reviews: number;
  deliveryTime: string | null;
  location: string | null;
  open: boolean;
  openStatus: string;
  /** Order-number prefix, e.g. 'SR' for Spice Route Kitchen. */
  orderPrefix: string;
  /** Last order number issued in the demo, e.g. 'SR-2481'. */
  lastOrderNo: string | null;
  referralOffer: ReferralOffer;
  products: Product[];
}

export type OrderStatus =
  | 'waiting'
  | 'packed'
  | 'ready'
  | 'collected'
  | 'cancelled';

export interface OrderLine {
  productId?: string;
  name: string;
  quantity: number;
  /** Unit price in taka at order time; null for re-hydrated history lines. */
  price: number | null;
  variationLabel?: string | null;
}

export interface Order {
  /** Order number, e.g. 'SR-2482'. */
  id: string;
  shopId: string;
  customerSerial: string | null;
  customerName: string | null;
  items: OrderLine[];
  /** Total in taka (BDT). */
  total: number;
  status: OrderStatus;
  /** Position in the shop's live queue; null once collected/cancelled. */
  queuePosition: number | null;
  /** Requested pickup delay in minutes (10/30/60) for grocery pickup. */
  pickupMinutes: number | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  amount: number;
  method: string | null;
  note: string | null;
  paidAt: string;
}

export interface ReferralBonusState {
  friends: number;
  earned: number;
  pending: number;
}

export interface Customer {
  serial: string;
  name: string;
  email: string;
  phone: string | null;
  referralCode: string;
  totalOrders: number;
  /** Lifetime paid total in taka. */
  totalSpent: number;
  /** Outstanding amount owed in taka (partial-payment remainder). */
  due: number;
  /** Per-shop-kind referral bonus state, keyed by kind letter. */
  referralBonus: Record<string, ReferralBonusState>;
  /** Per-shop-kind past-order history from the v79 demo. */
  history: Record<string, unknown>;
  payments?: Payment[];
}

export interface ReferralClaim {
  id: string;
  code: string;
  referrerSerial: string;
  referrerName: string;
  shopId: string;
  customerSerial: string;
  orderId: string | null;
  orderTotal: number | null;
  bonus: number;
  status: 'pending' | 'paid';
  claimedAt: string;
}

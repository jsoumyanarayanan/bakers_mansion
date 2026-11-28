export type Diet = "VEG" | "EGG" | "NONVEG";

export type Art = { emoji: string; from: string; to: string };

export type Variant = { id: string; name: string; price: number; inStock?: boolean };

export type Addon = { id: string; name: string; price: number; isText?: boolean; placeholder?: string };

export type AddonGroup = { id: string; name: string; minSelect: number; maxSelect: number; addons: Addon[] };

export type Category = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  art: Art;
  availableFrom?: string;
  availableTo?: string;
};

export type Item = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  diet: Diet;
  price: number; // paise, GST inclusive
  compareAt?: number;
  prepMinutes: number;
  preorderHours?: number;
  prepayRequired?: boolean;
  shelfLife?: string;
  serves?: string;
  allergens?: string[];
  tags?: string[]; // bestseller | new | spicy | eggless | chef
  images?: string[]; // real photos later (Google Drive)
  art: Art;
  variants?: Variant[];
  addonGroupIds?: string[];
  pairIds?: string[];
  inStock?: boolean;
  stockLeft?: number;
  backAt?: string; // "17:00"
  rating?: number;
  ratingCount?: number;
  soldThisWeek?: number;
};

export type Offer = {
  id: string;
  title: string;
  description: string;
  code?: string;
  type: "PERCENT" | "FLAT" | "FREE_DELIVERY" | "BUY_X_GET_Y";
  value: number;
  maxDiscount?: number;
  minOrder: number;
  categoryIds?: string[];
  itemIds?: string[];
  buyQty?: number;
  getQty?: number;
  startTime?: string;
  endTime?: string;
  firstOrderOnly?: boolean;
  tone: "gold" | "choc" | "toast";
};

export type CartLine = {
  key: string;
  itemId: string;
  variantId?: string;
  qty: number;
  addons: { id: string; text?: string }[];
  notes?: string;
};

export type PaymentMethod = "UPI_NOW" | "UPI_ON_DELIVERY" | "CASH";

export type OrderStatus =
  | "AWAITING_PAYMENT"
  | "PLACED"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type QuoteLine = {
  key: string;
  itemId: string;
  name: string;
  variant?: string;
  addons: { id: string; name: string; price: number; text?: string }[];
  unitPrice: number;
  qty: number;
  lineTotal: number;
  diet: Diet;
  problem?: string;
};

export type Quote = {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  offerLabel: string;
  couponCode: string;
  couponError: string;
  bestCoupon: { code: string; title: string; saves: number } | null;
  deliveryFee: number;
  packaging: number;
  gst: number;
  total: number;
  distanceKm: number | null;
  outsideRadius: boolean;
  addForFreeDelivery: number;
  minOrderGap: number;
  prepayOnly: boolean;
  preorderHours: number;
  eta: { min: number; max: number };
  problems: string[];
  needsSchedule: boolean;
  window: { from: string; to: string } | null;
};

export type Order = {
  id: string;
  ref: string;
  status: OrderStatus;
  placedAt: string;
  scheduledFor?: string;
  name: string;
  phone: string;
  address: string;
  landmark?: string;
  lat: number;
  lng: number;
  notes?: string;
  paymentMethod: PaymentMethod;
  paid: boolean;
  arrived: boolean;
  quote: Quote;
  history: { status: OrderStatus; at: string }[];
};

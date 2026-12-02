/**
 * SOO domain types.
 * Money is always stored as integer minor units (cents) to avoid float drift.
 */

export type ServiceKey = "food" | "grocery" | "shopping" | "courier";

export type CityStatus = "active" | "coming_soon";

export interface Money {
  amount: number; // minor units
  currency: CurrencyCode;
}

export type CurrencyCode = "USD" | "SLSH";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  locale: string;
  decimals: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  fee: number; // minor units
  minOrder: number; // minor units
  etaMinutes: number;
  radiusKm: number;
}

export interface CityDeliveryConfig {
  baseFee: number;
  perKmFee: number;
  minOrder: number;
  maxRadiusKm: number;
  freeDeliveryOver: number | null;
  supportsDistancePricing: boolean;
  supportsCourier: boolean;
}

export interface City {
  id: string;
  slug: string;
  name: string;
  country: string;
  code: string; // ISO 3166-1 alpha-2
  currency: CurrencyConfig;
  timezone: string;
  status: CityStatus;
  center: { lat: number; lng: number };
  services: ServiceKey[];
  delivery: CityDeliveryConfig;
  zones: DeliveryZone[];
  etaMinutes: number;
  launchNote: string;
}

export type StoreKind = "restaurant" | "grocery" | "shop";

export interface Store {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  kind: StoreKind;
  /** Kitchen / retail style, e.g. "Somali", "Pizza", "Groceries". */
  cuisine: string;
  /** Square brand mark shown on cards and detail headers. */
  logo: string;
  service: ServiceKey;
  categoryIds: string[];
  cityIds: string[];
  image: string;
  cover: string;
  rating: number;
  reviews: number;
  prepMinutes: number;
  deliveryFee: number;
  minOrder: number;
  priceLevel: 1 | 2 | 3;
  isFeatured: boolean;
  isOpen: boolean;
  opensAt: string;
  closesAt: string;
  promo?: string;
  tags: string[];
  address: string;
  phone: string;
}

export interface Product {
  id: string;
  slug: string;
  storeId: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  unit?: string;
  isPopular: boolean;
  isAvailable: boolean;
  rating: number;
  options?: ProductOptionGroup[];
}

export interface ProductOptionGroup {
  id: string;
  name: string;
  required: boolean;
  maxSelect: number;
  choices: { id: string; name: string; priceDelta: number }[];
}

export type CategoryGroup = "department" | "menu" | "grocery";

export interface Category {
  id: string;
  slug: string;
  name: string;
  service: ServiceKey;
  icon: string; // lucide icon name
  image?: string;
  description: string;
  order: number;
  /** department = browse tile, menu = restaurant menu section, grocery = grocery aisle */
  group: CategoryGroup;
}

export interface Promo {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  kind: "percent" | "amount" | "free_delivery";
  value: number; // percent points, minor units, or 0
  minOrder: number;
  cityIds: string[];
  service: ServiceKey | "all";
  expiresAt: string;
  isActive: boolean;
  tone: "forest" | "green" | "lime";
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "rider_assigned"
  | "picked_up"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export const ORDER_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "rider_assigned",
  "picked_up",
  "on_the_way",
  "delivered",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready_for_pickup: "Ready for pickup",
  rider_assigned: "Rider assigned",
  picked_up: "Picked up",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export type PaymentMethod = "cash" | "mobile_money" | "card";
export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";

export interface CartLine {
  productId: string;
  storeId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  note?: string;
  optionsLabel?: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  district: string;
  cityId: string;
  zoneId: string;
  landmark?: string;
  phone: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  optionsLabel?: string;
}

export interface Order {
  id: string;
  code: string;
  cityId: string;
  storeId: string;
  storeName: string;
  storeImage: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  currency: CurrencyCode;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  address: string;
  zoneName: string;
  note?: string;
  createdAt: string;
  etaMinutes: number;
  customerName: string;
  customerPhone: string;
  riderName?: string;
  riderPhone?: string;
  timeline: { status: OrderStatus; at: string }[];
  rating?: number;
}

export type Role = "customer" | "rider" | "merchant" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  cityId: string;
  merchantId?: string;
  riderId?: string;
  demo: boolean;
}

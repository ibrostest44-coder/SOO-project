import type { City, Promo, Store } from "./types";

export interface PricingInput {
  city: City;
  subtotal: number;
  zoneId?: string | null;
  distanceKm?: number | null;
  store?: Store;
  promo?: Promo | null;
  merchantDelivery?: boolean;
}

export interface PricingResult {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  freeDelivery: boolean;
  minOrderGap: number;
  meetsMinOrder: boolean;
  zoneName?: string;
  etaMinutes: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Resolve the platform delivery fee for a city, zone and distance. */
export function resolveDeliveryFee(input: Pick<PricingInput, "city" | "zoneId" | "distanceKm" | "store" | "merchantDelivery">): {
  fee: number;
  zoneName?: string;
  minOrder: number;
  etaMinutes: number;
} {
  const { city, zoneId, distanceKm, store, merchantDelivery } = input;
  const zone = city.zones.find((candidate) => candidate.id === zoneId);

  let fee: number;
  if (zone) {
    fee = zone.fee;
  } else if (city.delivery.supportsDistancePricing && typeof distanceKm === "number") {
    const km = clamp(distanceKm, 0, city.delivery.maxRadiusKm);
    fee = city.delivery.baseFee + Math.round(km * city.delivery.perKmFee);
  } else {
    fee = city.delivery.baseFee;
  }

  // Merchants may run their own fleet with a flat fee.
  if (merchantDelivery && store) fee = store.deliveryFee;

  const minOrder = zone?.minOrder ?? Math.max(city.delivery.minOrder, store?.minOrder ?? 0);
  const etaMinutes = zone?.etaMinutes ?? city.etaMinutes;

  return { fee, zoneName: zone?.name, minOrder, etaMinutes };
}

export function priceOrder(input: PricingInput): PricingResult {
  const { city, subtotal, promo, store } = input;
  const resolved = resolveDeliveryFee(input);

  let deliveryFee = resolved.fee;
  let discount = 0;
  let freeDelivery = false;

  const freeOver = city.delivery.freeDeliveryOver;
  if (typeof freeOver === "number" && subtotal >= freeOver) {
    freeDelivery = true;
    deliveryFee = 0;
  }

  if (promo && subtotal >= promo.minOrder) {
    if (promo.kind === "percent") {
      discount = Math.round((subtotal * promo.value) / 100);
    } else if (promo.kind === "amount") {
      discount = Math.min(promo.value, subtotal);
    } else if (promo.kind === "free_delivery") {
      deliveryFee = 0;
      freeDelivery = true;
    }
  }

  const minOrder = Math.max(resolved.minOrder, store?.minOrder ?? 0);
  const minOrderGap = Math.max(0, minOrder - subtotal);

  return {
    subtotal,
    deliveryFee,
    discount,
    total: Math.max(0, subtotal + deliveryFee - discount),
    freeDelivery,
    minOrderGap,
    meetsMinOrder: minOrderGap === 0,
    zoneName: resolved.zoneName,
    etaMinutes: resolved.etaMinutes,
  };
}

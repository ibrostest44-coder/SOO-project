import type { City } from "./types";

/**
 * City registry.
 *
 * SOO is a multi-city platform: every city carries its own currency, delivery
 * pricing, zones and service availability. Nothing in the UI is hardcoded to a
 * single city — components read the active city from CityProvider.
 *
 * Launch city: Borama. Additional cities ship as `coming_soon` until an
 * operator activates them from the admin console (or the Supabase table).
 */
export const CITIES: City[] = [
  {
    id: "city_borama",
    slug: "borama",
    name: "Borama",
    country: "Somaliland",
    code: "SO",
    currency: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
    timezone: "Africa/Mogadishu",
    status: "active",
    center: { lat: 9.9361, lng: 43.1828 },
    services: ["food", "grocery", "shopping", "courier"],
    delivery: {
      baseFee: 100,
      perKmFee: 25,
      minOrder: 300,
      maxRadiusKm: 12,
      freeDeliveryOver: 2500,
      supportsDistancePricing: true,
      supportsCourier: true,
    },
    zones: [
      { id: "zone_borama_center", name: "Borama Centre", fee: 100, minOrder: 300, etaMinutes: 22, radiusKm: 3 },
      { id: "zone_borama_hawada", name: "Hawada", fee: 150, minOrder: 400, etaMinutes: 28, radiusKm: 5 },
      { id: "zone_borama_sheikh", name: "Sheikh Ali", fee: 200, minOrder: 500, etaMinutes: 34, radiusKm: 7 },
      { id: "zone_borama_amac", name: "Amoud", fee: 250, minOrder: 600, etaMinutes: 40, radiusKm: 10 },
    ],
    etaMinutes: 25,
    launchNote: "Live since 2026 · 4 delivery zones",
  },
  {
    id: "city_hargeisa",
    slug: "hargeisa",
    name: "Hargeisa",
    country: "Somaliland",
    code: "SO",
    currency: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
    timezone: "Africa/Mogadishu",
    status: "coming_soon",
    center: { lat: 9.56, lng: 44.065 },
    services: ["food", "grocery", "shopping", "courier"],
    delivery: {
      baseFee: 120,
      perKmFee: 30,
      minOrder: 400,
      maxRadiusKm: 18,
      freeDeliveryOver: 3000,
      supportsDistancePricing: true,
      supportsCourier: true,
    },
    zones: [
      { id: "zone_hargeisa_center", name: "Hargeisa Centre", fee: 120, minOrder: 400, etaMinutes: 25, radiusKm: 4 },
      { id: "zone_hargeisa_jigjiga", name: "Jigjiga Yar", fee: 170, minOrder: 500, etaMinutes: 30, radiusKm: 6 },
    ],
    etaMinutes: 30,
    launchNote: "Opening soon · join the waitlist",
  },
  {
    id: "city_berbera",
    slug: "berbera",
    name: "Berbera",
    country: "Somaliland",
    code: "SO",
    currency: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
    timezone: "Africa/Mogadishu",
    status: "coming_soon",
    center: { lat: 10.4396, lng: 45.0143 },
    services: ["food", "grocery", "courier"],
    delivery: {
      baseFee: 120,
      perKmFee: 28,
      minOrder: 400,
      maxRadiusKm: 15,
      freeDeliveryOver: 3000,
      supportsDistancePricing: true,
      supportsCourier: true,
    },
    zones: [{ id: "zone_berbera_center", name: "Berbera Centre", fee: 120, minOrder: 400, etaMinutes: 26, radiusKm: 5 }],
    etaMinutes: 28,
    launchNote: "Opening soon · join the waitlist",
  },
  {
    id: "city_mogadishu",
    slug: "mogadishu",
    name: "Mogadishu",
    country: "Somalia",
    code: "SO",
    currency: { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
    timezone: "Africa/Mogadishu",
    status: "coming_soon",
    center: { lat: 2.0469, lng: 45.3182 },
    services: ["food", "grocery", "shopping"],
    delivery: {
      baseFee: 150,
      perKmFee: 35,
      minOrder: 500,
      maxRadiusKm: 20,
      freeDeliveryOver: 3500,
      supportsDistancePricing: true,
      supportsCourier: false,
    },
    zones: [{ id: "zone_mogadishu_center", name: "Hodan", fee: 150, minOrder: 500, etaMinutes: 32, radiusKm: 6 }],
    etaMinutes: 35,
    launchNote: "Planned expansion",
  },
];

export const DEFAULT_CITY_SLUG = "borama";

export function getCityBySlug(slug: string | undefined | null): City | undefined {
  return CITIES.find((city) => city.slug === slug);
}

export function getCityById(id: string | undefined | null): City | undefined {
  return CITIES.find((city) => city.id === id);
}

export const ACTIVE_CITIES = CITIES.filter((city) => city.status === "active");

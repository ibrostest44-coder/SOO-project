import type { Promo } from "../types";

export const PROMOS: Promo[] = [
  {
    id: "promo_first_order",
    code: "SOO10",
    title: "10% off your first order",
    subtitle: "New to SOO? Use code SOO10 at checkout.",
    kind: "percent",
    value: 10,
    minOrder: 500,
    cityIds: ["city_borama"],
    service: "all",
    expiresAt: "2027-01-31",
    isActive: true,
    tone: "green",
  },
  {
    id: "promo_free_delivery",
    code: "FREEDEL",
    title: "Free delivery all week",
    subtitle: "On grocery orders over $25 across Borama.",
    kind: "free_delivery",
    value: 0,
    minOrder: 2500,
    cityIds: ["city_borama"],
    service: "grocery",
    expiresAt: "2027-01-15",
    isActive: true,
    tone: "forest",
  },
  {
    id: "promo_courier",
    code: "SEND5",
    title: "$1 off courier",
    subtitle: "Send any document or package across town.",
    kind: "amount",
    value: 100,
    minOrder: 0,
    cityIds: ["city_borama"],
    service: "courier",
    expiresAt: "2027-02-28",
    isActive: true,
    tone: "lime",
  },
];

export function promosForCity(cityId: string): Promo[] {
  return PROMOS.filter((promo) => promo.isActive && promo.cityIds.includes(cityId));
}

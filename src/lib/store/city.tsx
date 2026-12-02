"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CITIES, DEFAULT_CITY_SLUG, getCityBySlug } from "@/lib/cities";
import type { City } from "@/lib/types";

const STORAGE_KEY = "soo.cities.v1";
const ACTIVE_KEY = "soo.city.v1";
const ADDED_KEY = "soo.added-cities.v1";

interface NewCityInput {
  name: string;
  country: string;
  currencyCode: "USD" | "SLSH";
  baseFee: number;
  perKmFee: number;
}

interface CityContextValue {
  cities: City[];
  addCity: (input: NewCityInput) => City;
  removeCity: (id: string) => void;
  city: City;
  setCity: (slug: string) => void;
  updateCity: (id: string, patch: Partial<City>) => void;
  resetCities: () => void;
  isHydrated: boolean;
}

const CityContext = createContext<CityContextValue | null>(null);

type CityOverrides = Record<string, Partial<City>>;

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<CityOverrides>({});
  const [added, setAdded] = useState<City[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_CITY_SLUG);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const storedOverrides = localStorage.getItem(STORAGE_KEY);
      if (storedOverrides) setOverrides(JSON.parse(storedOverrides) as CityOverrides);
      const storedAdded = localStorage.getItem(ADDED_KEY);
      if (storedAdded) setAdded(JSON.parse(storedAdded) as City[]);
      const storedCity = localStorage.getItem(ACTIVE_KEY);
      if (storedCity && getCityBySlug(storedCity)) setActiveSlug(storedCity);
    } catch {
      // Corrupt storage should never break the app.
    }
    setHydrated(true);
  }, []);

  const cities = useMemo(
    () =>
      [...CITIES, ...added]
        .filter((city) => !removed.includes(city.id))
        .map((city) => (overrides[city.id] ? { ...city, ...overrides[city.id] } : city)),
    [overrides, added, removed],
  );

  const city = useMemo(() => getCityBySlug(activeSlug) ?? CITIES[0], [activeSlug]);
  const mergedCity = useMemo(() => cities.find((candidate) => candidate.id === city.id) ?? city, [cities, city]);

  const setCity = useCallback((slug: string) => {
    setActiveSlug(slug);
    try {
      localStorage.setItem(ACTIVE_KEY, slug);
    } catch {
      // Storage can be unavailable in private mode; the in-memory value still works.
    }
  }, []);

  const updateCity = useCallback((id: string, patch: Partial<City>) => {
    setOverrides((current) => {
      const next = { ...current, [id]: { ...current[id], ...patch } };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const addCity = useCallback<CityContextValue["addCity"]>((input) => {
    const id = `city_${input.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString(36)}`;
    const city: City = {
      id,
      slug: input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: input.name,
      country: input.country,
      code: "SO",
      currency:
        input.currencyCode === "SLSH"
          ? { code: "SLSH", symbol: "Sl", locale: "en-US", decimals: 0 }
          : { code: "USD", symbol: "$", locale: "en-US", decimals: 2 },
      timezone: "Africa/Mogadishu",
      status: "coming_soon",
      center: { lat: 0, lng: 0 },
      services: ["food", "grocery", "shopping", "courier"],
      delivery: {
        baseFee: input.baseFee,
        perKmFee: input.perKmFee,
        minOrder: 300,
        maxRadiusKm: 12,
        freeDeliveryOver: 2500,
        supportsDistancePricing: true,
        supportsCourier: true,
      },
      zones: [
        {
          id: `zone_${id}_centre`,
          name: `${input.name} Centre`,
          fee: input.baseFee,
          minOrder: 300,
          etaMinutes: 25,
          radiusKm: 4,
        },
      ],
      etaMinutes: 25,
      launchNote: "Newly added · onboarding merchants",
    };
    setAdded((current) => {
      const next = [...current, city];
      try {
        localStorage.setItem(ADDED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    return city;
  }, []);

  const removeCity = useCallback((id: string) => {
    setRemoved((current) => [...current, id]);
  }, []);

  const resetCities = useCallback(() => {
    setOverrides({});
    setAdded([]);
    setRemoved([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(ADDED_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <CityContext.Provider value={{ cities, addCity, removeCity, city: mergedCity, setCity, updateCity, resetCities, isHydrated }}>
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const context = useContext(CityContext);
  if (!context) throw new Error("useCity must be used inside CityProvider");
  return context;
}

"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Address } from "@/lib/types";

const STORAGE_KEY = "soo.addresses.v1";

const SEED: Address[] = [
  {
    id: "addr_home",
    label: "Home",
    line1: "Iskaashi Street, house 24",
    district: "Borama Centre",
    cityId: "city_borama",
    zoneId: "zone_borama_center",
    landmark: "Near Al-Nuur mosque",
    phone: "+252 63 400 1010",
    isDefault: true,
  },
  {
    id: "addr_work",
    label: "Work",
    line1: "Amoud Road, 2nd floor",
    district: "Amoud",
    cityId: "city_borama",
    zoneId: "zone_borama_amac",
    landmark: "Opposite the university gate",
    phone: "+252 63 400 1010",
  },
];

interface AddressContextValue {
  addresses: Address[];
  isHydrated: boolean;
  addAddress: (address: Omit<Address, "id">) => Address;
  removeAddress: (id: string) => void;
  setDefault: (id: string) => void;
}

const AddressContext = createContext<AddressContextValue | null>(null);

export function AddressProvider({ children }: { children: React.ReactNode }) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as Address[]) : null;
      setAddresses(parsed && parsed.length ? parsed : SEED);
    } catch {
      setAddresses(SEED);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
    } catch {
      // ignore
    }
  }, [addresses, isHydrated]);

  const addAddress = useCallback((address: Omit<Address, "id">) => {
    const created: Address = { ...address, id: `addr_${Date.now()}` };
    setAddresses((current) => [...current, created]);
    return created;
  }, []);

  const removeAddress = useCallback((id: string) => {
    setAddresses((current) => current.filter((address) => address.id !== id));
  }, []);

  const setDefault = useCallback((id: string) => {
    setAddresses((current) => current.map((address) => ({ ...address, isDefault: address.id === id })));
  }, []);

  const value = useMemo(
    () => ({ addresses, isHydrated, addAddress, removeAddress, setDefault }),
    [addresses, isHydrated, addAddress, removeAddress, setDefault],
  );

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export function useAddresses() {
  const context = useContext(AddressContext);
  if (!context) throw new Error("useAddresses must be used inside AddressProvider");
  return context;
}

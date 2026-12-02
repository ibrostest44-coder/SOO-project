"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "soo.favorites.v1";

interface FavoritesState {
  stores: string[];
  products: string[];
}

interface FavoritesContextValue extends FavoritesState {
  count: number;
  isHydrated: boolean;
  isStoreFavorite: (id: string) => boolean;
  isProductFavorite: (id: string) => boolean;
  toggleStore: (id: string) => boolean;
  toggleProduct: (id: string) => boolean;
  clearFavorites: () => void;
}

const EMPTY: FavoritesState = { stores: [], products: [] };

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/**
 * Favourites live in localStorage until Supabase is wired up. The shape matches
 * the future `public.favorites (profile_id, store_id, product_id)` table, so the
 * swap is a provider-level change rather than a UI change.
 */
export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FavoritesState>(EMPTY);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FavoritesState>;
        setState({
          stores: Array.isArray(parsed.stores) ? parsed.stores : [],
          products: Array.isArray(parsed.products) ? parsed.products : [],
        });
      }
    } catch {
      // Ignore corrupt storage rather than breaking the page.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode: favourites still work for this session.
    }
  }, [state, isHydrated]);

  const toggle = useCallback((key: keyof FavoritesState, id: string) => {
    let added = false;
    setState((current) => {
      const exists = current[key].includes(id);
      added = !exists;
      return {
        ...current,
        [key]: exists ? current[key].filter((value) => value !== id) : [id, ...current[key]],
      };
    });
    return added;
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ...state,
      count: state.stores.length + state.products.length,
      isHydrated,
      isStoreFavorite: (id: string) => state.stores.includes(id),
      isProductFavorite: (id: string) => state.products.includes(id),
      toggleStore: (id: string) => toggle("stores", id),
      toggleProduct: (id: string) => toggle("products", id),
      clearFavorites: () => setState(EMPTY),
    }),
    [state, isHydrated, toggle],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider");
  return context;
}

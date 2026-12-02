"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { STORES } from "@/lib/data/catalog";
import type { CartLine, Product, Store } from "@/lib/types";

const STORAGE_KEY = "soo.cart.v1";

export interface CartState {
  storeId: string | null;
  lines: CartLine[];
  note: string;
  zoneId: string | null;
}

const EMPTY_CART: CartState = { storeId: null, lines: [], note: "", zoneId: null };

interface CartContextValue extends CartState {
  store: Store | null;
  count: number;
  subtotal: number;
  addItem: (product: Product, store: Store, quantity?: number) => "added" | "switched";
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setNote: (note: string) => void;
  setZone: (zoneId: string | null) => void;
  qtyOf: (productId: string) => number;
  isHydrated: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CartState>(EMPTY_CART);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartState;
        if (parsed && Array.isArray(parsed.lines)) setState({ ...EMPTY_CART, ...parsed });
      }
    } catch {
      // ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, isHydrated]);

  const store = useMemo<Store | null>(
    () => STORES.find((candidate) => candidate.id === state.storeId) ?? null,
    [state.storeId],
  );

  const addItem = useCallback<CartContextValue["addItem"]>((product, productStore, quantity = 1) => {
    let outcome: "added" | "switched" = "added";
    setState((current) => {
      const switchingStore = current.storeId !== null && current.storeId !== productStore.id;
      if (switchingStore) outcome = "switched";
      const base = switchingStore ? { ...EMPTY_CART, storeId: productStore.id } : { ...current, storeId: productStore.id };
      const existing = base.lines.find((line) => line.productId === product.id && !line.optionsLabel);
      const lines = existing
        ? base.lines.map((line) =>
            line === existing ? { ...line, quantity: Math.min(99, line.quantity + quantity) } : line,
          )
        : [
            ...base.lines,
            {
              productId: product.id,
              storeId: productStore.id,
              name: product.name,
              price: product.price,
              quantity,
              image: product.image,
            } satisfies CartLine,
          ];
      return { ...base, lines };
    });
    return outcome;
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setState((current) => {
      if (quantity <= 0) {
        const lines = current.lines.filter((line) => line.productId !== productId);
        return { ...current, lines, storeId: lines.length ? current.storeId : null };
      }
      return {
        ...current,
        lines: current.lines.map((line) =>
          line.productId === productId ? { ...line, quantity: Math.min(99, quantity) } : line,
        ),
      };
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setState((current) => {
      const lines = current.lines.filter((line) => line.productId !== productId);
      return { ...current, lines, storeId: lines.length ? current.storeId : null };
    });
  }, []);

  const clearCart = useCallback(() => setState(EMPTY_CART), []);
  const setNote = useCallback((note: string) => setState((current) => ({ ...current, note })), []);
  const setZone = useCallback((zoneId: string | null) => setState((current) => ({ ...current, zoneId })), []);

  const value = useMemo<CartContextValue>(() => {
    const count = state.lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = state.lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    return {
      ...state,
      store,
      count,
      subtotal,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      setNote,
      setZone,
      qtyOf: (productId: string) => state.lines.find((line) => line.productId === productId)?.quantity ?? 0,
      isHydrated,
    };
  }, [state, store, addItem, setQuantity, removeItem, clearCart, setNote, setZone, isHydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

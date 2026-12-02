"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEMO_ORDERS } from "@/lib/data/operations";
import { ORDER_FLOW, type Order, type OrderStatus } from "@/lib/types";

const STORAGE_KEY = "soo.orders.v1";

interface OrdersContextValue {
  orders: Order[];
  isHydrated: boolean;
  placeOrder: (order: Order) => void;
  advanceOrder: (orderId: string) => void;
  setStatus: (orderId: string, status: OrderStatus) => void;
  cancelOrder: (orderId: string) => boolean;
  rateOrder: (orderId: string, rating: number) => void;
  getOrder: (idOrCode: string) => Order | undefined;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

const CANCELLABLE: OrderStatus[] = ["pending", "confirmed", "preparing"];

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const stored = raw ? (JSON.parse(raw) as Order[]) : null;
      setOrders(stored && stored.length ? stored : DEMO_ORDERS);
    } catch {
      setOrders(DEMO_ORDERS);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, isHydrated]);

  const placeOrder = useCallback((order: Order) => {
    setOrders((current) => [order, ...current]);
  }, []);

  const setStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status,
              paymentStatus: status === "delivered" ? "paid" : order.paymentStatus,
              timeline: [...order.timeline, { status, at: new Date().toISOString() }],
            }
          : order,
      ),
    );
  }, []);

  const advanceOrder = useCallback((orderId: string) => {
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId) return order;
        const index = ORDER_FLOW.indexOf(order.status);
        if (index < 0 || index === ORDER_FLOW.length - 1) return order;
        const next = ORDER_FLOW[index + 1];
        return {
          ...order,
          status: next,
          paymentStatus: next === "delivered" ? "paid" : order.paymentStatus,
          timeline: [...order.timeline, { status: next, at: new Date().toISOString() }],
        };
      }),
    );
  }, []);

  const cancelOrder = useCallback((orderId: string) => {
    let cancelled = false;
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== orderId || !CANCELLABLE.includes(order.status)) return order;
        cancelled = true;
        return {
          ...order,
          status: "cancelled",
          paymentStatus: order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
          timeline: [...order.timeline, { status: "cancelled", at: new Date().toISOString() }],
        };
      }),
    );
    return cancelled;
  }, []);

  const rateOrder = useCallback((orderId: string, rating: number) => {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, rating } : order)));
  }, []);

  const value = useMemo<OrdersContextValue>(
    () => ({
      orders,
      isHydrated,
      placeOrder,
      advanceOrder,
      setStatus,
      cancelOrder,
      rateOrder,
      getOrder: (idOrCode: string) =>
        orders.find((order) => order.id === idOrCode || order.code.toLowerCase() === idOrCode.toLowerCase()),
    }),
    [orders, isHydrated, placeOrder, advanceOrder, setStatus, cancelOrder, rateOrder],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) throw new Error("useOrders must be used inside OrdersProvider");
  return context;
}

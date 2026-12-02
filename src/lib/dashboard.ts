import { DEMO_MERCHANTS, DEMO_ORDERS } from "@/lib/data/operations";
import { PRODUCTS } from "@/lib/data/products";
import type { Order } from "@/lib/types";

/** Merchant-scoped dataset. In connected mode this is replaced by RLS-filtered Supabase queries. */
export function merchantContext(merchantId: string | undefined) {
  const merchant = DEMO_MERCHANTS.find((item) => item.id === merchantId) ?? DEMO_MERCHANTS[0];
  const products = PRODUCTS.filter((product) => product.storeId === merchant.storeId);
  const orders = DEMO_ORDERS.filter((order) => order.storeId === merchant.storeId);
  return { merchant, products, orders };
}

export function mergeOrders(remote: Order[], local: Order[]): Order[] {
  const seen = new Set<string>();
  return [...local, ...remote].filter((order) => {
    if (seen.has(order.id)) return false;
    seen.add(order.id);
    return true;
  });
}

export function summarizeOrders(orders: Order[]) {
  const completed = orders.filter((order) => order.status === "delivered");
  const revenue = completed.reduce((sum, order) => sum + order.total, 0);
  const open = orders.filter((order) => !["delivered", "cancelled"].includes(order.status));
  const cancelled = orders.filter((order) => order.status === "cancelled");
  return {
    revenue,
    completedCount: completed.length,
    openCount: open.length,
    cancelledCount: cancelled.length,
    averageOrder: completed.length ? Math.round(revenue / completed.length) : 0,
    total: orders.length,
  };
}

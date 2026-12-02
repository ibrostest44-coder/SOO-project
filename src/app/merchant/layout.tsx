"use client";

import { BarChart3, LayoutGrid, Percent, Settings, UtensilsCrossed } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { useSession } from "@/lib/store/session";
import { useOrders } from "@/lib/store/orders";
import { DEMO_MERCHANTS } from "@/lib/data/operations";

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const { orders } = useOrders();
  const merchant = DEMO_MERCHANTS.find((item) => item.id === user?.merchantId) ?? DEMO_MERCHANTS[0];
  const incoming = orders.filter(
    (order) => order.storeId === merchant.storeId && ["pending", "confirmed", "preparing"].includes(order.status),
  ).length;

  const nav = [
    { href: "/merchant", label: "Overview", icon: BarChart3 },
    { href: "/merchant/orders", label: "Orders", icon: LayoutGrid, badge: incoming ? String(incoming) : undefined },
    { href: "/merchant/menu", label: "Menu & products", icon: UtensilsCrossed },
    { href: "/merchant/promotions", label: "Promotions", icon: Percent },
    { href: "/merchant/settings", label: "Business settings", icon: Settings },
  ];

  return <DashboardShell role="merchant" nav={nav}>{children}</DashboardShell>;
}

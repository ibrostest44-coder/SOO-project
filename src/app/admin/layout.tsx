"use client";

import {
  BarChart3,
  Bike,
  Building2,
  LifeBuoy,
  MapPinned,
  Package,
  Percent,
  ReceiptText,
  Settings,
  Store,
  Tags,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";

const nav = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/riders", label: "Riders", icon: Bike },
  { href: "/admin/merchants", label: "Merchants", icon: Store },
  { href: "/admin/catalog", label: "Catalog", icon: Package },
  { href: "/admin/cities", label: "Cities", icon: Building2 },
  { href: "/admin/pricing", label: "Delivery & fees", icon: MapPinned },
  { href: "/admin/promotions", label: "Promotions", icon: Percent },
  { href: "/admin/support", label: "Support", icon: LifeBuoy },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/catalog#categories", label: "Categories", icon: Tags },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="admin" nav={nav}>{children}</DashboardShell>;
}

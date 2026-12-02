"use client";

import { BadgeDollarSign, Bike, History, UserRound } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";

const nav = [
  { href: "/rider", label: "Deliveries", icon: Bike },
  { href: "/rider/history", label: "Delivery history", icon: History },
  { href: "/rider/earnings", label: "Earnings", icon: BadgeDollarSign },
  { href: "/rider/profile", label: "Rider profile", icon: UserRound },
];

export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="rider" nav={nav}>{children}</DashboardShell>;
}

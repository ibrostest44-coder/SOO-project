"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader, Panel, DataTable } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { DEMO_ORDERS } from "@/lib/data/operations";
import { CITIES } from "@/lib/cities";
import { clock, money, relativeTime } from "@/lib/format";
import { mergeOrders } from "@/lib/dashboard";
import { useOrders } from "@/lib/store/orders";
import { useToast } from "@/lib/store/toast";
import type { OrderStatus } from "@/lib/types";

const STATUSES: (OrderStatus | "all")[] = ["all", "pending", "confirmed", "preparing", "ready_for_pickup", "rider_assigned", "picked_up", "on_the_way", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const { orders: localOrders } = useOrders();
  const { toast } = useToast();
  const [status, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [query, setQuery] = useState("");

  const orders = mergeOrders(localOrders, DEMO_ORDERS);
  const filtered = useMemo(
    () =>
      orders.filter((order) => {
        const matchesStatus = status === "all" || order.status === status;
        const matchesQuery = !query || [order.code, order.storeName, order.customerName, order.customerPhone].join(" ").toLowerCase().includes(query.toLowerCase());
        return matchesStatus && matchesQuery;
      }),
    [orders, status, query],
  );

  return (
    <div>
      <PageHeader title="Orders" description={`${orders.length} orders across all cities · ${filtered.length} shown`} />
      <Panel
        title="All orders"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search code, shop, customer"
              className="h-8 w-52 rounded-lg border border-line px-2.5 text-[11.5px] focus:border-green focus:outline-none"
            />
            <select
              value={status}
              onChange={(event) => setStatusFilter(event.target.value as OrderStatus | "all")}
              className="h-8 rounded-lg border border-line bg-white px-2 text-[11.5px] focus:border-green focus:outline-none"
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>{value === "all" ? "All statuses" : value.replace(/_/g, " ")}</option>
              ))}
            </select>
          </div>
        }
      >
        <DataTable
          columns={["Order", "Customer", "Merchant", "City", "Zone", "Status", "Payment", "Total", "Placed"]}
          empty="No orders match those filters."
          rows={filtered.map((order) => [
            <Link key="code" href={`/orders/${order.id}`} className="font-semibold text-forest hover:underline">{order.code}</Link>,
            <span key="customer" className="block">
              <span className="block">{order.customerName}</span>
              <span className="block text-[10.5px] text-muted">{order.customerPhone}</span>
            </span>,
            <span key="merchant">{order.storeName}</span>,
            <span key="city" className="text-[11.5px] text-muted">{CITIES.find((city) => city.id === order.cityId)?.name ?? "—"}</span>,
            <span key="zone" className="text-[11.5px] text-muted">{order.zoneName}</span>,
            <button key="status" type="button" onClick={() => { setStatusFilter(order.status); toast({ title: `Filtered by ${order.status.replace(/_/g, " ")}`, tone: "info" }); }} className="text-left">
              <StatusPill status={order.status} />
            </button>,
            <span key="payment" className="block text-[11px] capitalize text-muted">{order.paymentMethod.replace(/_/g, " ")}<span className="block font-semibold text-forest/70">{order.paymentStatus}</span></span>,
            <span key="total" className="font-semibold">{money(order.total, order.currency)}</span>,
            <span key="placed" className="block text-[11px] text-muted">{clock(order.createdAt)}<span className="block">{relativeTime(order.createdAt)}</span></span>,
          ])}
        />
      </Panel>
      <p className="mt-3 px-1 text-[11px] text-muted">
        Operators can override status for support cases. Every transition is written to the order timeline and audited.
      </p>
    </div>
  );
}

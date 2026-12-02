"use client";

import { DataTable, PageHeader, Panel } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { DEMO_ORDERS } from "@/lib/data/operations";
import { dayLabel, money } from "@/lib/format";
import { mergeOrders } from "@/lib/dashboard";
import { useOrders } from "@/lib/store/orders";

export default function RiderHistoryPage() {
  const { orders: localOrders } = useOrders();
  const orders = mergeOrders(localOrders, DEMO_ORDERS).filter((order) => order.status === "delivered" || order.status === "cancelled");

  return (
    <div>
      <PageHeader title="Delivery history" description="Every delivery you have completed, newest first." />
      <Panel>
        <DataTable
          columns={["Order", "Merchant", "Zone", "Delivered", "Payout", "Status"]}
          empty="No completed deliveries yet."
          rows={orders.map((order) => [
            <span key="code" className="font-semibold text-forest">{order.code}</span>,
            <span key="store">{order.storeName}</span>,
            <span key="zone" className="text-[11.5px] text-muted">{order.zoneName}</span>,
            <span key="date" className="text-[11.5px] text-muted">{dayLabel(order.createdAt)}</span>,
            <span key="payout" className="font-semibold">{money(150)}</span>,
            <StatusPill key="status" status={order.status} />,
          ])}
        />
      </Panel>
      <p className="mt-3 px-1 text-[11px] text-muted">
        Payouts shown are the rider fee for each completed delivery, excluding tips. Rider earnings are stored per
        delivery in the <code className="rounded bg-white px-1">deliveries</code> table.
      </p>
    </div>
  );
}

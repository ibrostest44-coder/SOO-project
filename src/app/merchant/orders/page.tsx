"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Check, ChefHat, PackageCheck } from "lucide-react";
import { DataTable, PageHeader, Panel } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { clock, money, relativeTime } from "@/lib/format";
import { merchantContext, mergeOrders } from "@/lib/dashboard";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { OrderStatus } from "@/lib/types";

const FILTERS: { key: "all" | "live" | "done" | "cancelled"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "live", label: "Live" },
  { key: "done", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export default function MerchantOrdersPage() {
  const { user } = useSession();
  const { orders: localOrders, setStatus, advanceOrder } = useOrders();
  const { toast } = useToast();
  const { merchant, orders: remoteOrders } = merchantContext(user?.merchantId);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");

  const orders = mergeOrders(localOrders.filter((order) => order.storeId === merchant.storeId), remoteOrders);
  const filtered = useMemo(() => {
    if (filter === "live") return orders.filter((order) => !["delivered", "cancelled"].includes(order.status));
    if (filter === "done") return orders.filter((order) => order.status === "delivered");
    if (filter === "cancelled") return orders.filter((order) => order.status === "cancelled");
    return orders;
  }, [orders, filter]);

  const update = (orderId: string, status: OrderStatus, message: string) => {
    setStatus(orderId, status);
    toast({ title: message });
  };

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Accept, prepare and hand off every order from one board."
        actions={
          <div className="flex gap-1 rounded-xl border border-line bg-white p-1">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={clsx("rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition", filter === item.key ? "bg-forest text-white" : "text-forest/60 hover:bg-cream")}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      <Panel>
        <DataTable
          columns={["Order", "Customer", "Items", "Placed", "Status", "Total", "Actions"]}
          empty="No orders in this view."
          rows={filtered.map((order) => [
            <span key="code" className="font-semibold text-forest">{order.code}</span>,
            <span key="customer" className="block">
              <span className="block text-forest">{order.customerName}</span>
              <span className="block text-[10.5px] text-muted">{order.customerPhone}</span>
            </span>,
            <span key="items" className="block max-w-[14rem]">
              <span className="line-clamp-2 text-[11.5px] text-muted">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</span>
            </span>,
            <span key="placed" className="block text-[11px] text-muted">
              {clock(order.createdAt)}
              <span className="block">{relativeTime(order.createdAt)}</span>
            </span>,
            <StatusPill key="status" status={order.status} />,
            <span key="total" className="font-semibold">{money(order.total, order.currency)}</span>,
            <span key="actions" className="flex flex-wrap gap-1.5">
              {order.status === "pending" ? (
                <Button size="sm" onClick={() => update(order.id, "confirmed", `${order.code} accepted`)}>
                  <Check className="size-3.5" /> Accept
                </Button>
              ) : null}
              {["confirmed", "preparing"].includes(order.status) ? (
                <Button size="sm" variant="secondary" onClick={() => update(order.id, order.status === "confirmed" ? "preparing" : "ready_for_pickup", "Status updated")}>
                  <ChefHat className="size-3.5" /> {order.status === "confirmed" ? "Preparing" : "Ready"}
                </Button>
              ) : null}
              {!["delivered", "cancelled", "pending"].includes(order.status) ? (
                <Button size="sm" variant="ghost" onClick={() => advanceOrder(order.id)}>
                  <PackageCheck className="size-3.5" /> Next step
                </Button>
              ) : null}
            </span>,
          ])}
        />
      </Panel>

      <p className="mt-3 px-1 text-[11px] text-muted">
        In connected mode, order transitions write to the <code className="rounded bg-white px-1">orders</code> table and
        are protected by row-level security so merchants only see their own store's orders.
      </p>
    </div>
  );
}

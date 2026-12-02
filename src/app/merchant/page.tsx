"use client";

import Link from "next/link";
import { Bike, CheckCircle2, Clock3, Package, TrendingUp, X } from "lucide-react";
import { DataTable, PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { PRODUCTS } from "@/lib/data/products";
import { money, relativeTime } from "@/lib/format";
import { merchantContext, mergeOrders, summarizeOrders } from "@/lib/dashboard";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";

export default function MerchantOverview() {
  const { user } = useSession();
  const { orders: localOrders, setStatus, advanceOrder } = useOrders();
  const { toast } = useToast();
  const { merchant, orders: remoteOrders } = merchantContext(user?.merchantId);
  const orders = mergeOrders(localOrders.filter((order) => order.storeId === merchant.storeId), remoteOrders);
  const stats = summarizeOrders(orders);
  const incoming = orders.filter((order) => order.status === "pending");
  const active = orders.filter((order) => !["delivered", "cancelled"].includes(order.status));
  const topProducts = PRODUCTS.filter((product) => product.storeId === merchant.storeId).slice(0, 4);

  return (
    <div>
      <PageHeader
        title={merchant.name}
        description={`Storefront performance for ${merchant.name} · commission ${merchant.commission}%`}
        actions={
          <>
            <Link href="/" className="inline-flex h-9 items-center rounded-xl border border-line bg-white px-3.5 text-[12px] font-semibold text-forest">View storefront</Link>
            <Link href="/merchant/orders" className="inline-flex h-9 items-center rounded-xl bg-forest px-3.5 text-[12px] font-semibold text-white">Open order board</Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue (30d)" value={money(stats.revenue)} delta="+12.4%" hint="vs last month" icon={<TrendingUp className="size-4" />} />
        <StatCard label="Orders today" value={orders.length} delta={`${stats.openCount} live`} icon={<Package className="size-4" />} />
        <StatCard label="Avg. order" value={money(stats.averageOrder)} hint={`${stats.completedCount} completed`} icon={<Clock3 className="size-4" />} />
        <StatCard label="Rating" value={merchant.rating ? merchant.rating.toFixed(1) : "New"} hint={`${merchant.ordersThisMonth} orders this month`} icon={<CheckCircle2 className="size-4" />} />
      </div>

      {incoming.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-green/25 bg-green/5 p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold text-forest">
              {incoming.length} new {incoming.length === 1 ? "order" : "orders"} waiting for confirmation
            </p>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wide text-green-600">
              <span className="size-1.5 animate-pulse rounded-full bg-green" /> Live
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {incoming.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-forest">{order.code} · {money(order.total, order.currency)}</p>
                  <p className="truncate text-[11px] text-muted">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => { setStatus(order.id, "confirmed"); toast({ title: `${order.code} accepted`, description: "Start preparing when you are ready." }); }}>
                    <CheckCircle2 className="size-3.5" /> Accept
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { setStatus(order.id, "preparing"); toast({ title: `${order.code} in preparation` }); }}>
                    Preparing
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => { setStatus(order.id, "cancelled"); toast({ title: `${order.code} rejected`, tone: "info" }); }}>
                    <X className="size-3.5" /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Active orders"
          description="Everything currently in the kitchen or with a rider"
          actions={<Link href="/merchant/orders" className="text-[11.5px] font-semibold text-green-600 hover:underline">All orders</Link>}
        >
          <DataTable
            columns={["Order", "Items", "Status", "Total", ""]}
            empty="No active orders right now."
            rows={active.slice(0, 6).map((order) => [
              <span key="code" className="block">
                <span className="block font-semibold text-forest">{order.code}</span>
                <span className="block text-[10.5px] text-muted">{relativeTime(order.createdAt)}</span>
              </span>,
              <span key="items" className="text-[11.5px] text-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {order.zoneName}</span>,
              <StatusPill key="status" status={order.status} />,
              <span key="total" className="font-semibold">{money(order.total, order.currency)}</span>,
              <Button key="action" size="sm" variant="secondary" onClick={() => advanceOrder(order.id)}>
                <Bike className="size-3.5" /> Advance
              </Button>,
            ])}
          />
        </Panel>

        <div className="space-y-4">
          <Panel title="Top products" description="By orders this month">
            <ul className="divide-y divide-line">
              {topProducts.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-4 py-2.5">
                  <img src={product.image} alt="" className="size-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold text-forest">{product.name}</p>
                    <p className="text-[10.5px] text-muted">{money(product.price)}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-forest/60">{product.isPopular ? "★ Popular" : "—"}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Store status">
            <div className="space-y-2.5 p-4">
              {[
                { label: "Accepting orders", value: "On", tone: "text-green-600" },
                { label: "Preparation time", value: "25 min", tone: "text-forest" },
                { label: "Delivery", value: `Own fleet · ${money(merchant.revenueThisMonth ? 100 : 100)}`, tone: "text-forest" },
                { label: "Commission", value: `${merchant.commission}%`, tone: "text-forest" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-[12px]">
                  <span className="text-muted">{row.label}</span>
                  <span className={`font-semibold ${row.tone}`}>{row.value}</span>
                </div>
              ))}
              <Link href="/merchant/settings" className="mt-1 block rounded-lg bg-cream px-3 py-2 text-center text-[11.5px] font-semibold text-forest">
                Edit business settings
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

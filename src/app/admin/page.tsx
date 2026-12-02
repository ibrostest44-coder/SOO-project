"use client";

import Link from "next/link";
import { ArrowUpRight, Bike, Building2, CircleDollarSign, ShoppingBag, Users } from "lucide-react";
import { DataTable, MiniBarChart, PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { CITIES } from "@/lib/cities";
import { DEMO_CUSTOMERS, DEMO_MERCHANTS, DEMO_ORDERS, DEMO_RIDERS, REVENUE_SERIES, SUPPORT_TICKETS } from "@/lib/data/operations";
import { money, relativeTime } from "@/lib/format";
import { useCity } from "@/lib/store/city";

export default function AdminOverviewPage() {
  const { cities } = useCity();
  const activeCities = cities.filter((city) => city.status === "active");
  const gmv = REVENUE_SERIES.reduce((sum, day) => sum + day.revenue, 0);
  const orders = REVENUE_SERIES.reduce((sum, day) => sum + day.orders, 0);
  const commission = Math.round(gmv * 0.15);

  return (
    <div>
      <PageHeader
        title="Platform overview"
        description={`${activeCities.length} active ${activeCities.length === 1 ? "city" : "cities"} · ${cities.length - activeCities.length} awaiting activation`}
        actions={
          <>
            <Link href="/admin/cities" className="inline-flex h-9 items-center rounded-xl border border-line bg-white px-3.5 text-[12px] font-semibold text-forest">Manage cities</Link>
            <Link href="/admin/orders" className="inline-flex h-9 items-center rounded-xl bg-forest px-3.5 text-[12px] font-semibold text-white">Live orders</Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="GMV (14 days)" value={money(gmv)} delta="+14.8%" hint="vs previous period" icon={<CircleDollarSign className="size-4" />} />
        <StatCard label="Orders" value={orders.toLocaleString()} delta="+11.2%" icon={<ShoppingBag className="size-4" />} />
        <StatCard label="Commission earned" value={money(commission)} hint="blended 15%" />
        <StatCard label="Active riders" value={DEMO_RIDERS.filter((rider) => rider.status !== "offline").length} hint={`${DEMO_RIDERS.length} registered`} icon={<Bike className="size-4" />} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <Panel title="Gross merchandise value" description="Daily GMV across all active cities">
          <MiniBarChart data={REVENUE_SERIES.map((day) => ({ label: day.label, value: day.revenue }))} format={(value) => money(value)} />
        </Panel>

        <div className="space-y-4">
          <Panel title="City performance" description="Revenue split by city">
            <ul className="divide-y divide-line">
              {cities.map((city) => (
                <li key={city.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-cream text-forest"><Building2 className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-forest">{city.name}</p>
                    <p className="text-[10.5px] text-muted">{city.country} · {city.zones.length} zones</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${city.status === "active" ? "bg-green/10 text-green-600" : "bg-forest/5 text-muted"}`}>
                    {city.status === "active" ? "Live" : "Soon"}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Operations snapshot">
            <div className="grid grid-cols-2 gap-3 p-4">
              {[
                { label: "Customers", value: DEMO_CUSTOMERS.length, icon: Users },
                { label: "Merchants", value: DEMO_MERCHANTS.length, icon: StoreIcon },
                { label: "Live orders", value: DEMO_ORDERS.filter((order) => !["delivered", "cancelled"].includes(order.status)).length, icon: ShoppingBag },
                { label: "Open tickets", value: SUPPORT_TICKETS.filter((ticket) => ticket.status !== "resolved").length, icon: Building2 },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-cream p-3">
                  <item.icon className="size-4 text-forest/60" />
                  <p className="mt-1.5 font-display text-lg font-semibold text-forest">{item.value}</p>
                  <p className="text-[10.5px] text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent orders" actions={<Link href="/admin/orders" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-green-600">All orders <ArrowUpRight className="size-3" /></Link>}>
          <DataTable
            columns={["Order", "Merchant", "City", "Status", "Total", "Placed"]}
            rows={DEMO_ORDERS.slice(0, 6).map((order) => [
              <Link key="code" href={`/orders/${order.id}`} className="font-semibold text-forest hover:underline">{order.code}</Link>,
              <span key="store">{order.storeName}</span>,
              <span key="city" className="text-[11.5px] text-muted">{CITIES.find((city) => city.id === order.cityId)?.name ?? "—"}</span>,
              <StatusPill key="status" status={order.status} />,
              <span key="total" className="font-semibold">{money(order.total, order.currency)}</span>,
              <span key="placed" className="text-[11.5px] text-muted">{relativeTime(order.createdAt)}</span>,
            ])}
          />
        </Panel>

        <Panel title="Support queue" actions={<Link href="/admin/support" className="text-[11.5px] font-semibold text-green-600">Open</Link>}>
          <ul className="divide-y divide-line">
            {SUPPORT_TICKETS.slice(0, 4).map((ticket) => (
              <li key={ticket.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[12px] font-semibold text-forest">{ticket.subject}</p>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${ticket.status === "open" ? "bg-amber-50 text-amber-700" : ticket.status === "pending" ? "bg-sky-50 text-sky-700" : "bg-green/10 text-green-600"}`}>
                    {ticket.status}
                  </span>
                </div>
                <p className="text-[10.5px] text-muted">{ticket.id} · {ticket.customer} · {ticket.openedAt}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

const StoreIcon = Building2;

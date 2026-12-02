"use client";

import Link from "next/link";
import { useState } from "react";
import { Bike, CheckCircle2, MapPin, MessageSquare, Navigation, Phone, PackageCheck, Power } from "lucide-react";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { StatusPill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { DEMO_ORDERS, DEMO_RIDERS } from "@/lib/data/operations";
import { clock, money, relativeTime } from "@/lib/format";
import { mergeOrders } from "@/lib/dashboard";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { OrderStatus } from "@/lib/types";

export default function RiderDeliveriesPage() {
  const { user } = useSession();
  const { orders: localOrders, setStatus } = useOrders();
  const { toast } = useToast();
  const rider = DEMO_RIDERS.find((item) => item.id === user?.riderId) ?? DEMO_RIDERS[0];
  const [online, setOnline] = useState(true);

  const orders = mergeOrders(localOrders, DEMO_ORDERS);
  const assigned = orders.filter((order) => ["rider_assigned", "picked_up", "on_the_way", "ready_for_pickup"].includes(order.status));
  const currentJob = assigned.find((order) => !["delivered", "cancelled"].includes(order.status)) ?? null;
  const availablePool = orders.filter((order) => order.status === "confirmed" || order.status === "preparing");
  const todayDone = orders.filter((order) => order.status === "delivered").length;

  const update = (orderId: string, status: OrderStatus, message: string) => {
    setStatus(orderId, status);
    toast({ title: message });
  };

  return (
    <div>
      <PageHeader
        title="My deliveries"
        description={`${rider.vehicle} · ${rider.zone} · ${rider.rating.toFixed(1)} rider rating`}
        actions={
          <button
            type="button"
            onClick={() => {
              setOnline((value) => !value);
              toast({ title: online ? "You are offline" : "You are online", description: online ? "You will not receive new offers." : "New delivery offers will arrive here.", tone: "info" });
            }}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-[12px] font-semibold transition ${online ? "bg-green text-white" : "border border-line bg-white text-forest"}`}
          >
            <Power className="size-4" /> {online ? "Online" : "Go online"}
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Completed today" value={todayDone} delta="+2" hint="vs yesterday" icon={<CheckCircle2 className="size-4" />} />
        <StatCard label="Active job" value={currentJob ? "1" : "0"} hint={currentJob ? currentJob.zoneName : "Waiting for offers"} icon={<Bike className="size-4" />} />
        <StatCard label="Today's earnings" value={money(1840)} delta="+$4.20 tips" icon={<PackageCheck className="size-4" />} />
        <StatCard label="Acceptance rate" value="96%" hint="Last 30 days" icon={<CheckCircle2 className="size-4" />} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr] xl:items-start">
        <div className="space-y-4">
          <Panel title="Current delivery" description="Update each step so the customer can follow you">
            {currentJob ? (
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-semibold text-forest">{currentJob.code} · {currentJob.storeName}</p>
                    <p className="text-[11.5px] text-muted">{currentJob.items.reduce((sum, item) => sum + item.quantity, 0)} items · {currentJob.zoneName} · ETA {currentJob.etaMinutes} min</p>
                  </div>
                  <StatusPill status={currentJob.status} />
                </div>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-line p-3">
                    <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-muted">
                      <span className="size-2 rounded-full bg-green" /> Pickup
                    </p>
                    <p className="mt-1 text-[12.5px] font-semibold text-forest">{currentJob.storeName}</p>
                    <p className="text-[11.5px] text-muted">{currentJob.storeName}, {currentJob.zoneName}, Borama</p>
                  </div>
                  <div className="rounded-xl border border-line p-3">
                    <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-muted">
                      <span className="size-2 rounded-full bg-forest" /> Drop-off
                    </p>
                    <p className="mt-1 text-[12.5px] font-semibold text-forest">{currentJob.customerName}</p>
                    <p className="text-[11.5px] text-muted">{currentJob.address}</p>
                    {currentJob.note ? <p className="mt-1 rounded-lg bg-cream px-2 py-1 text-[11px] text-forest/70">Note: {currentJob.note}</p> : null}
                  </div>
                </div>

                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  <a href={`tel:${currentJob.customerPhone}`} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest text-[11.5px] font-semibold text-white">
                    <Phone className="size-3.5" /> Call customer
                  </a>
                  <a href={`sms:${currentJob.customerPhone}`} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line text-[11.5px] font-semibold text-forest">
                    <MessageSquare className="size-3.5" /> Message
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${currentJob.address}, Borama, Somaliland`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-line text-[11.5px] font-semibold text-forest"
                  >
                    <Navigation className="size-3.5" /> Navigate
                  </a>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  {currentJob.status === "ready_for_pickup" || currentJob.status === "rider_assigned" ? (
                    <Button size="sm" onClick={() => update(currentJob.id, "picked_up", "Marked as picked up")}>Mark picked up</Button>
                  ) : null}
                  {currentJob.status === "picked_up" ? (
                    <Button size="sm" onClick={() => update(currentJob.id, "on_the_way", "Marked on the way")}>Start delivery</Button>
                  ) : null}
                  {currentJob.status === "on_the_way" ? (
                    <Button size="sm" onClick={() => update(currentJob.id, "delivered", "Delivery completed")}>Mark delivered</Button>
                  ) : null}
                  <Link href={`/orders/${currentJob.id}`} className="inline-flex h-9 items-center rounded-xl border border-line px-3 text-[11.5px] font-semibold text-forest">
                    Customer view
                  </Link>
                </div>
              </div>
            ) : (
              <div className="px-4 py-12 text-center">
                <Bike className="mx-auto size-6 text-muted" />
                <p className="mt-2 text-[12.5px] font-semibold text-forest">No active delivery</p>
                <p className="text-[11.5px] text-muted">{online ? "New offers will appear below." : "Go online to receive offers."}</p>
              </div>
            )}
          </Panel>

          <Panel title="Available offers" description={`${availablePool.length} jobs waiting for a rider`}>
            <ul className="divide-y divide-line">
              {availablePool.length === 0 ? (
                <li className="px-4 py-10 text-center text-[12px] text-muted">No offers right now.</li>
              ) : (
                availablePool.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-forest">{order.storeName} → {order.zoneName}</p>
                      <p className="text-[11px] text-muted">{order.code} · {money(150)} payout · {order.etaMinutes} min · placed {relativeTime(order.createdAt)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => { setStatus(order.id, "rider_assigned"); toast({ title: "Delivery accepted", description: "Pickup details are now in your active job." }); }}>Accept</Button>
                      <Button size="sm" variant="secondary" onClick={() => toast({ title: "Offer declined", tone: "info" })}>Decline</Button>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="This week" description="Deliveries per day">
            <ul className="divide-y divide-line">
              {[
                { day: "Monday", count: 9 },
                { day: "Tuesday", count: 12 },
                { day: "Wednesday", count: 7 },
                { day: "Thursday", count: 14 },
                { day: "Friday", count: 18 },
                { day: "Saturday", count: 21 },
                { day: "Sunday", count: 11 },
              ].map((row) => (
                <li key={row.day} className="flex items-center gap-3 px-4 py-2">
                  <span className="w-20 text-[11.5px] text-forest/70">{row.day}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream">
                    <span className="block h-full rounded-full bg-green" style={{ width: `${(row.count / 21) * 100}%` }} />
                  </span>
                  <span className="w-6 text-right text-[11.5px] font-semibold text-forest">{row.count}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Rider checklist">
            <ul className="space-y-2.5 p-4">
              {[
                { label: "Delivery bag", done: true },
                { label: "Phone charged", done: true },
                { label: "Helmet & vest", done: true },
                { label: "Fuel for today", done: false },
              ].map((item) => (
                <li key={item.label} className="flex items-center justify-between text-[12px]">
                  <span className="text-forest/80">{item.label}</span>
                  {item.done ? <CheckCircle2 className="size-4 text-green-600" /> : <span className="size-4 rounded-full border border-line" />}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Shift">
            <div className="space-y-2 p-4 text-[11.5px]">
              <div className="flex justify-between"><span className="text-muted">Started</span><span className="font-semibold text-forest">{clock(new Date(Date.now() - 3 * 3600_000).toISOString())}</span></div>
              <div className="flex justify-between"><span className="text-muted">Zone</span><span className="font-semibold text-forest">{rider.zone}</span></div>
              <div className="flex justify-between"><span className="text-muted">Vehicle</span><span className="font-semibold text-forest">{rider.vehicle}</span></div>
              <div className="flex items-center justify-between border-t border-line pt-2"><span className="text-muted">Location</span><span className="inline-flex items-center gap-1 font-semibold text-forest"><MapPin className="size-3 text-green-600" /> Borama Centre</span></div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

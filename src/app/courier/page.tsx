"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bike, FileText, MapPin, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Badge } from "@/components/ui/primitives";
import { money } from "@/lib/format";
import { resolveDeliveryFee } from "@/lib/pricing";
import { PROMOS } from "@/lib/data";
import { useCity } from "@/lib/store/city";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Order } from "@/lib/types";

const PACKAGE_TYPES = [
  { key: "document", label: "Document", copy: "Envelopes and papers", icon: FileText },
  { key: "parcel", label: "Parcel", copy: "Up to 5 kg", icon: Package },
  { key: "other", label: "Anything else", copy: "Tell us in the notes", icon: Bike },
];

export default function CourierPage() {
  const router = useRouter();
  const { city } = useCity();
  const { user } = useSession();
  const { placeOrder, orders } = useOrders();
  const { toast } = useToast();

  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [zoneId, setZoneId] = useState(city.zones[0]?.id ?? "");
  const [packageType, setPackageType] = useState("document");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [notes, setNotes] = useState("");

  const promo = useMemo(() => PROMOS.find((item) => item.service === "courier" && item.cityIds.includes(city.id)), [city.id]);
  const quote = useMemo(() => {
    const base = resolveDeliveryFee({ city, zoneId });
    const fee = Math.max(0, base.fee - (promo?.kind === "amount" ? promo.value : 0));
    return { base, fee };
  }, [city, zoneId, promo]);

  const submit = () => {
    if (!pickup.trim() || !dropoff.trim()) {
      toast({ title: "Add pickup and drop-off", description: "Both addresses are needed for a quote.", tone: "error" });
      return;
    }
    if (!phone.trim()) {
      toast({ title: "Add a phone number", description: "The rider calls you at pickup.", tone: "error" });
      return;
    }
    const now = new Date();
    const order: Order = {
      id: `order_courier_${now.getTime()}`,
      code: `SOO-C${400 + orders.length}`,
      cityId: city.id,
      storeId: "soo_courier",
      storeName: "SOO Courier",
      storeImage: "/images/courier.jpg",
      items: [
        {
          productId: "courier_job",
          name: `${PACKAGE_TYPES.find((type) => type.key === packageType)?.label ?? "Parcel"} · ${pickup.slice(0, 28)} → ${dropoff.slice(0, 28)}`,
          price: quote.fee,
          quantity: 1,
        },
      ],
      subtotal: quote.fee,
      deliveryFee: 0,
      discount: 0,
      total: quote.fee,
      currency: city.currency.code,
      status: "pending",
      paymentMethod: "cash",
      paymentStatus: "pending",
      address: `Pickup: ${pickup} · Drop-off: ${dropoff}`,
      zoneName: quote.base.zoneName ?? city.name,
      note: notes || undefined,
      createdAt: now.toISOString(),
      etaMinutes: quote.base.etaMinutes,
      customerName: user?.name ?? "SOO customer",
      customerPhone: phone,
      timeline: [{ status: "pending", at: now.toISOString() }],
    };
    placeOrder(order);
    toast({ title: "Courier requested", description: `A rider will be assigned in ${quote.base.etaMinutes} min.` });
    router.push(`/orders/${order.id}?new=1`);
  };

  if (!city.delivery.supportsCourier) {
    return (
      <div className="container-page py-12">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h1 className="font-display text-xl font-semibold text-forest">Courier is not live in {city.name} yet</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-forest/70">SOO courier launches city by city. Try Borama, or check back soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-lime">
            <Bike className="size-3" /> SOO Courier
          </span>
          <h1 className="mt-4 font-display text-[32px] font-semibold leading-tight text-forest md:text-[42px]">
            Send anything across {city.name}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Documents, parcels or a forgotten key. A verified rider picks up from your door and delivers the same day,
            with live status at each step.
          </p>

          <div className="mt-6 space-y-4">
            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-semibold text-forest">Route</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Pickup address" hint="Where we collect">
                  <Input value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="Iskaashi Street, house 12" />
                </Field>
                <Field label="Drop-off address" hint="Where it goes">
                  <Input value={dropoff} onChange={(event) => setDropoff(event.target.value)} placeholder="Amoud Road, office 3" />
                </Field>
                <Field label="Your phone">
                  <Input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+252 63 000 0000" />
                </Field>
                <Field label="Delivery zone">
                  <select
                    value={zoneId}
                    onChange={(event) => setZoneId(event.target.value)}
                    className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
                  >
                    {city.zones.map((zone) => (
                      <option key={zone.id} value={zone.id}>{zone.name} · {zone.etaMinutes} min</option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-semibold text-forest">What are we sending?</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {PACKAGE_TYPES.map((type) => {
                  const active = packageType === type.key;
                  return (
                    <button
                      key={type.key}
                      type="button"
                      onClick={() => setPackageType(type.key)}
                      className={`rounded-xl border p-3.5 text-left transition ${active ? "border-green bg-green/5" : "border-line hover:border-forest/20"}`}
                    >
                      <type.icon className={`size-4 ${active ? "text-green-600" : "text-forest/60"}`} />
                      <span className="mt-2 block text-[12.5px] font-semibold text-forest">{type.label}</span>
                      <span className="block text-[10.5px] text-muted">{type.copy}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3">
                <Field label="Notes for the rider" hint="Optional">
                  <Textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Fragile, call on arrival, gate code…" />
                </Field>
              </div>
            </section>
          </div>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Quote</h2>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-cream px-3 py-2.5">
              <span className="flex items-center gap-1.5 text-[11.5px] text-forest/70">
                <MapPin className="size-3.5 text-green-600" /> {quote.base.zoneName ?? city.name}
              </span>
              <Badge tone="neutral">{quote.base.etaMinutes} min</Badge>
            </div>
            <dl className="mt-3 space-y-2 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-muted">Base courier fee</dt><dd className="font-semibold text-forest">{money(quote.base.fee)}</dd></div>
              {promo && quote.base.fee !== quote.fee ? (
                <div className="flex justify-between"><dt className="text-muted">Promo · {promo.code}</dt><dd className="font-semibold text-green-600">−{money(quote.base.fee - quote.fee)}</dd></div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <dt className="font-semibold text-forest">Total</dt>
                <dd className="font-display text-lg font-semibold text-forest">{money(quote.fee)}</dd>
              </div>
            </dl>
            <Button size="lg" className="mt-4 w-full" onClick={submit}>Request courier</Button>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
              Payment is collected from the sender in cash on pickup. Insured courier and same-day intercity runs are on
              the roadmap.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

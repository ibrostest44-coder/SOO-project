"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Check, CreditCard, MapPin, Plus, ShieldCheck, Smartphone, Tag } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { OrderSummary } from "@/components/site/order-summary";
import { promosForCity } from "@/lib/data";
import { money } from "@/lib/format";
import { priceOrder } from "@/lib/pricing";
import { useAddresses } from "@/lib/store/addresses";
import { useCart } from "@/lib/store/cart";
import { useCity } from "@/lib/store/city";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Order, PaymentMethod } from "@/lib/types";

const PAYMENTS: { key: PaymentMethod; title: string; copy: string; icon: typeof Banknote; available: boolean }[] = [
  { key: "cash", title: "Cash on delivery", copy: "Pay the rider when your order arrives.", icon: Banknote, available: true },
  { key: "mobile_money", title: "Mobile money", copy: "EVC Plus / eDahab — demo authorisation only.", icon: Smartphone, available: true },
  { key: "card", title: "Card", copy: "No card provider configured for this city yet.", icon: CreditCard, available: false },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { city } = useCity();
  const { lines, store, subtotal, note, zoneId, setNote, setZone, clearCart } = useCart();
  const { addresses, addAddress } = useAddresses();
  const { placeOrder, orders } = useOrders();
  const { user } = useSession();
  const { toast } = useToast();

  const cityAddresses = addresses.filter((address) => address.cityId === city.id);
  const [addressId, setAddressId] = useState<string>("");
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: "Home", line1: "", landmark: "", phone: user?.phone ?? "" });
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromoId, setAppliedPromoId] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [customerNote, setCustomerNote] = useState(note);

  const selectedAddress =
    cityAddresses.find((address) => address.id === addressId) ?? cityAddresses[0] ?? null;

  const selectedZoneId = zoneId ?? selectedAddress?.zoneId ?? city.zones[0]?.id ?? null;
  const promo = useMemo(
    () => promosForCity(city.id).find((candidate) => candidate.id === appliedPromoId) ?? null,
    [appliedPromoId, city.id],
  );

  const pricing = priceOrder({
    city,
    subtotal,
    zoneId: selectedZoneId,
    store: store ?? undefined,
    promo,
  });

  if (!store || lines.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          title="Nothing to check out"
          description="Your cart is empty. Add a few items from a local shop first."
          action={<ButtonLink href="/restaurants">Browse shops</ButtonLink>}
        />
      </div>
    );
  }

  const applyPromo = () => {
    const match = promosForCity(city.id).find((candidate) => candidate.code.toLowerCase() === promoCode.trim().toLowerCase());
    if (!match) {
      setAppliedPromoId(null);
      setPromoError("That code is not valid in your city.");
      return;
    }
    if (subtotal < match.minOrder) {
      setAppliedPromoId(null);
      setPromoError(`Add ${money(match.minOrder - subtotal)} more to use ${match.code}.`);
      return;
    }
    setAppliedPromoId(match.id);
    setPromoError(null);
    toast({ title: `${match.code} applied`, description: match.title });
  };

  const place = () => {
    if (!selectedAddress) {
      toast({ title: "Choose a delivery address", description: "Add an address so the rider knows where to go.", tone: "error" });
      return;
    }
    if (!pricing.meetsMinOrder) {
      toast({ title: "Minimum order not met", description: `Add ${money(pricing.minOrderGap)} more to continue.`, tone: "error" });
      return;
    }

    setPlacing(true);
    const zone = city.zones.find((candidate) => candidate.id === selectedZoneId);
    const now = new Date();
    const code = `SOO-${1050 + orders.length}`;

    const order: Order = {
      id: `order_${now.getTime()}`,
      code,
      cityId: city.id,
      storeId: store.id,
      storeName: store.name,
      storeImage: store.image,
      items: lines.map((line) => ({ productId: line.productId, name: line.name, price: line.price, quantity: line.quantity })),
      subtotal: pricing.subtotal,
      deliveryFee: pricing.deliveryFee,
      discount: pricing.discount,
      total: pricing.total,
      currency: city.currency.code,
      status: "pending",
      paymentMethod: payment,
      paymentStatus: "pending",
      address: `${selectedAddress.line1}, ${selectedAddress.district}${selectedAddress.landmark ? ` (${selectedAddress.landmark})` : ""}`,
      zoneName: zone?.name ?? city.name,
      note: customerNote || undefined,
      createdAt: now.toISOString(),
      etaMinutes: pricing.etaMinutes,
      customerName: user?.name ?? "SOO customer",
      customerPhone: selectedAddress.phone || user?.phone || "",
      timeline: [{ status: "pending", at: now.toISOString() }],
    };

    placeOrder(order);
    clearCart();
    toast({ title: "Order placed", description: `${code} · arriving in about ${pricing.etaMinutes} min` });
    router.push(`/orders/${order.id}?new=1`);
  };

  return (
    <div className="container-page py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-forest md:text-[34px]">Checkout</h1>
          <p className="mt-1 text-sm text-muted">Delivering from {store.name} in {city.name}.</p>
        </div>
        <Link href="/cart" className="text-[12px] font-semibold text-forest/60 hover:text-forest">Edit cart</Link>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-forest">Delivery address</h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((value) => !value)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-green-600 hover:underline"
              >
                <Plus className="size-3.5" /> New address
              </button>
            </div>

            <div className="mt-3 grid gap-2">
              {cityAddresses.map((address) => {
                const active = selectedAddress?.id === address.id;
                return (
                  <button
                    key={address.id}
                    type="button"
                    onClick={() => {
                      setAddressId(address.id);
                      setZone(address.zoneId);
                    }}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${active ? "border-green bg-green/5" : "border-line hover:border-forest/20"}`}
                  >
                    <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${active ? "bg-green text-white" : "bg-cream text-forest"}`}>
                      <MapPin className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[13px] font-semibold text-forest">
                        {address.label}
                        {address.isDefault ? <span className="rounded-full bg-forest/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">Default</span> : null}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted">{address.line1}, {address.district}</span>
                      {address.landmark ? <span className="block text-[11px] text-muted">{address.landmark}</span> : null}
                      <span className="mt-1 block text-[11px] font-medium text-forest/60">{address.phone}</span>
                    </span>
                    {active ? <Check className="mt-1 size-4 shrink-0 text-green-600" /> : null}
                  </button>
                );
              })}
            </div>

            {showNewAddress ? (
              <div className="mt-3 rounded-xl border border-dashed border-line p-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="addr-label">Label</Label>
                    <Input id="addr-label" value={newAddress.label} onChange={(event) => setNewAddress({ ...newAddress, label: event.target.value })} placeholder="Home, Work…" />
                  </div>
                  <div>
                    <Label htmlFor="addr-phone">Phone</Label>
                    <Input id="addr-phone" value={newAddress.phone} onChange={(event) => setNewAddress({ ...newAddress, phone: event.target.value })} placeholder="+252 …" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="addr-line">Street and house</Label>
                    <Input id="addr-line" value={newAddress.line1} onChange={(event) => setNewAddress({ ...newAddress, line1: event.target.value })} placeholder="Iskaashi Street, house 12" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="addr-landmark" hint="Helps the rider find you">Landmark</Label>
                    <Input id="addr-landmark" value={newAddress.landmark} onChange={(event) => setNewAddress({ ...newAddress, landmark: event.target.value })} placeholder="Near the central mosque" />
                  </div>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setShowNewAddress(false)}>Cancel</Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!newAddress.line1.trim()) {
                        toast({ title: "Street and house is required", tone: "error" });
                        return;
                      }
                      const zone = city.zones.find((candidate) => candidate.id === selectedZoneId) ?? city.zones[0];
                      const created = addAddress({
                        label: newAddress.label || "Home",
                        line1: newAddress.line1,
                        district: zone?.name ?? city.name,
                        cityId: city.id,
                        zoneId: zone?.id ?? "",
                        landmark: newAddress.landmark,
                        phone: newAddress.phone,
                      });
                      setAddressId(created.id);
                      setShowNewAddress(false);
                      setNewAddress({ label: "Home", line1: "", landmark: "", phone: user?.phone ?? "" });
                      toast({ title: "Address saved" });
                    }}
                  >
                    Save address
                  </Button>
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Delivery zone</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {city.zones.map((zone) => {
                const active = selectedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setZone(zone.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-[12px] transition ${active ? "border-green bg-green/5" : "border-line hover:border-forest/20"}`}
                  >
                    <span>
                      <span className="block font-semibold text-forest">{zone.name}</span>
                      <span className="block text-[10.5px] text-muted">{zone.etaMinutes} min · min {money(zone.minOrder)}</span>
                    </span>
                    <span className="font-semibold text-forest">{money(zone.fee)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Payment method</h2>
            <div className="mt-3 grid gap-2">
              {PAYMENTS.map((option) => {
                const active = payment === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    disabled={!option.available}
                    onClick={() => setPayment(option.key)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${active ? "border-green bg-green/5" : "border-line"} ${option.available ? "hover:border-forest/20" : "cursor-not-allowed opacity-55"}`}
                  >
                    <span className={`flex size-9 items-center justify-center rounded-lg ${active ? "bg-green text-white" : "bg-cream text-forest"}`}>
                      <option.icon className="size-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[13px] font-semibold text-forest">{option.title}</span>
                      <span className="block text-[11.5px] text-muted">{option.copy}</span>
                    </span>
                    {option.key === "mobile_money" ? <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">Demo</span> : null}
                    {active ? <Check className="size-4 text-green-600" /> : null}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-cream px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-green-600" />
              No payment is captured in this demo build. In production, mobile money is authorised server-side by the
              configured provider for your city and settled to the merchant's account.
            </p>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-forest"><Tag className="size-4 text-green-600" /> Promo code</h2>
            <div className="mt-3 flex gap-2">
              <Input
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
                placeholder="SOO10"
                aria-label="Promo code"
                className={promoError ? "border-red-300" : ""}
              />
              <Button variant="secondary" onClick={applyPromo}>Apply</Button>
            </div>
            {promoError ? <p className="mt-2 text-[11.5px] text-red-600">{promoError}</p> : null}
            {promo ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-green/8 px-2.5 py-1.5 text-[11.5px] font-semibold text-green-600">
                <Check className="size-3.5" /> {promo.code} · {promo.title}
              </p>
            ) : null}
            <p className="mt-2 text-[11px] text-muted">Available in {city.name}: {promosForCity(city.id).map((item) => item.code).join(", ")}</p>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <Label htmlFor="checkout-note">Note for the rider</Label>
            <textarea
              id="checkout-note"
              value={customerNote}
              onChange={(event) => setCustomerNote(event.target.value)}
              rows={2}
              maxLength={240}
              placeholder="Anything the merchant or rider should know?"
              className="mt-1.5 w-full resize-none rounded-xl border border-line bg-cream px-3 py-2.5 text-[13px] text-forest placeholder:text-muted/70 focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
            />
          </section>
        </div>

        <div className="lg:sticky lg:top-28">
          <OrderSummary pricing={pricing} promoLabel={promo?.code}>
            <Button size="lg" className="mt-4 w-full" onClick={place} disabled={placing || !pricing.meetsMinOrder}>
              {placing ? "Placing order…" : `Place order · ${money(pricing.total)}`}
            </Button>
            {!pricing.meetsMinOrder ? (
              <p className="mt-2 text-center text-[11px] font-medium text-amber-800">
                Add {money(pricing.minOrderGap)} more to reach the minimum.
              </p>
            ) : null}
            <p className="mt-3 text-center text-[10.5px] leading-relaxed text-muted">
              By placing this order you agree to SOO's terms and the merchant's preparation policy.
            </p>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}

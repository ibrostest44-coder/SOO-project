"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { OrderSummary } from "@/components/site/order-summary";
import { money } from "@/lib/format";
import { priceOrder } from "@/lib/pricing";
import { useCart } from "@/lib/store/cart";
import { useCity } from "@/lib/store/city";

export default function CartPage() {
  const { city } = useCity();
  const { lines, store, subtotal, count, setQuantity, removeItem, clearCart, note, setNote, zoneId, setZone, isHydrated } = useCart();

  const pricing = priceOrder({
    city,
    subtotal,
    zoneId: zoneId ?? city.zones[0]?.id ?? null,
    store: store ?? undefined,
  });

  if (!isHydrated) {
    return (
      <div className="container-page py-10">
        <div className="skeleton h-8 w-40 rounded-lg" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="skeleton h-24 rounded-2xl" />)}</div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!store || lines.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={<ShoppingBag className="size-5" />}
          title="Your cart is empty"
          description="Find something you love from a local kitchen or shop, and it will show up here."
          action={<ButtonLink href="/restaurants">Start shopping</ButtonLink>}
        />
        <p className="mt-4 text-center text-[12px] text-muted">
          Looking for something specific? <Link href="/search" className="font-semibold text-green-600 hover:underline">Search all of SOO</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-forest md:text-[34px]">Your cart</h1>
          <p className="mt-1 text-sm text-muted">
            {count} {count === 1 ? "item" : "items"} from{" "}
            <Link href={`/stores/${store.slug}`} className="font-semibold text-green-600 hover:underline">{store.name}</Link>
          </p>
        </div>
        <button type="button" onClick={clearCart} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[12px] font-semibold text-forest/70 transition hover:border-red-200 hover:text-red-600">
          <Trash2 className="size-3.5" /> Clear cart
        </button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="space-y-3">
          {lines.map((line) => (
            <div key={line.productId} className="flex gap-3 rounded-2xl border border-line bg-white p-3.5">
              <Link href={`/products/${line.productId.replace(/^prod_/, "")}`} className="shrink-0 overflow-hidden rounded-xl bg-cream">
                <img src={line.image} alt={line.name} className="size-20 object-cover md:size-24" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-forest">{line.name}</p>
                    <p className="text-[11.5px] text-muted">{money(line.price)} each</p>
                  </div>
                  <button type="button" aria-label={`Remove ${line.name}`} onClick={() => removeItem(line.productId)} className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="inline-flex h-9 items-center gap-1 rounded-xl border border-line p-0.5">
                    <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.productId, line.quantity - 1)} className="flex size-8 items-center justify-center rounded-lg text-forest transition hover:bg-cream">
                      <Minus className="size-3.5" />
                    </button>
                    <span className="min-w-6 text-center text-[13px] font-bold text-forest">{line.quantity}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(line.productId, line.quantity + 1)} className="flex size-8 items-center justify-center rounded-lg text-forest transition hover:bg-cream">
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-bold text-forest">{money(line.price * line.quantity)}</span>
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-line bg-white p-4">
            <label htmlFor="order-note" className="text-[12.5px] font-semibold text-forest">Order note <span className="font-normal text-muted">(optional)</span></label>
            <textarea
              id="order-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={240}
              placeholder="Ring the bell twice, no onions, leave at the gate…"
              className="mt-2 w-full resize-none rounded-xl border border-line bg-cream px-3 py-2.5 text-[13px] text-forest placeholder:text-muted/70 focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
            />
            <p className="mt-1 text-right text-[10.5px] text-muted">{note.length}/240</p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4">
            <h2 className="text-[12.5px] font-semibold text-forest">Delivery zone in {city.name}</h2>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {city.zones.map((zone) => {
                const active = (zoneId ?? city.zones[0]?.id) === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setZone(zone.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-[12px] transition ${active ? "border-green bg-green/5" : "border-line hover:border-forest/20"}`}
                  >
                    <span>
                      <span className="block font-semibold text-forest">{zone.name}</span>
                      <span className="block text-[10.5px] text-muted">{zone.etaMinutes} min · within {zone.radiusKm} km</span>
                    </span>
                    <span className="font-semibold text-forest">{money(zone.fee)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-28">
          <OrderSummary pricing={pricing}>
            {!pricing.meetsMinOrder ? (
              <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11.5px] font-medium text-amber-800">
                Add {money(pricing.minOrderGap)} more to reach the {money(city.delivery.minOrder)} minimum order.
              </p>
            ) : null}
            <ButtonLink
              href="/checkout"
              className={`mt-4 w-full ${pricing.meetsMinOrder ? "" : "pointer-events-none opacity-50"}`}
              size="lg"
            >
              Checkout <ArrowRight className="size-4" />
            </ButtonLink>
            <Link href={`/stores/${store.slug}`} className="mt-3 block text-center text-[12px] font-semibold text-forest/60 hover:text-forest">
              Add more items
            </Link>
          </OrderSummary>
          <p className="mt-3 px-1 text-[11px] leading-relaxed text-muted">
            Prices include merchant fees. Delivery is calculated from your zone. Cash and mobile money are settled on
            delivery.
          </p>
        </div>
      </div>
    </div>
  );
}

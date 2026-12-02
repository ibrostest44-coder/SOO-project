"use client";

import Link from "next/link";
import { Copy, Tag, Ticket } from "lucide-react";
import { StoreCard } from "@/components/site/store-card";
import { ProductCard } from "@/components/site/product-card";
import { EmptyState, SectionHeader } from "@/components/ui/primitives";
import { PRODUCTS, promosForCity, storeById, storesByCity } from "@/lib/data";
import { money } from "@/lib/format";
import { useCity } from "@/lib/store/city";
import { useToast } from "@/lib/store/toast";

export default function DealsPage() {
  const { city } = useCity();
  const { toast } = useToast();
  const promos = promosForCity(city.id);
  const discounted = PRODUCTS.filter(
    (product) =>
      product.compareAtPrice &&
      (storeById(product.storeId)?.cityIds.includes(city.id) ?? false),
  );
  const promoStores = storesByCity(city.id).filter((store) => store.promo);

  return (
    <div className="container-page py-8">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-forest">
          <Ticket className="size-3" /> Deals in {city.name}
        </span>
        <h1 className="mt-4 font-display text-[32px] font-semibold leading-tight text-forest md:text-[42px]">
          Save on your next order
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Live promotions from SOO and local merchants. Tap a code to copy it, then paste it at checkout.
        </p>
      </header>

      {promos.length === 0 ? (
        <EmptyState className="mt-8" title="No active deals in this city" description="Check back soon, or order without a code." />
      ) : (
        <div className="mt-7 grid gap-3 md:grid-cols-3">
          {promos.map((promo) => (
            <div
              key={promo.id}
              className={`relative overflow-hidden rounded-2xl p-6 ${
                promo.tone === "forest" ? "bg-forest text-white" : promo.tone === "green" ? "bg-green text-white" : "bg-lime text-forest"
              }`}
            >
              <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/10" />
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] opacity-70">
                {promo.service === "all" ? "All services" : promo.service}
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold leading-tight">{promo.title}</h2>
              <p className={`mt-1.5 text-[12.5px] ${promo.tone === "lime" ? "text-forest/70" : "text-white/70"}`}>{promo.subtitle}</p>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard
                    .writeText(promo.code)
                    .then(() => toast({ title: `${promo.code} copied`, description: "Paste it in the promo field at checkout." }))
                    .catch(() => toast({ title: `Code: ${promo.code}`, tone: "info" }))
                }
                className={`mt-5 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  promo.tone === "lime" ? "border-forest/20 hover:bg-forest/5" : "border-white/25 hover:bg-white/10"
                }`}
              >
                <Tag className="size-3.5" /> {promo.code} <Copy className="size-3" />
              </button>
              {promo.minOrder > 0 ? (
                <p className="mt-2 text-[10.5px] opacity-70">Min order {money(promo.minOrder)}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {promoStores.length > 0 ? (
        <section className="mt-12">
          <SectionHeader eyebrow="Merchant offers" title="Shops with running promotions" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promoStores.map((store) => <StoreCard key={store.id} store={store} />)}
          </div>
        </section>
      ) : null}

      {discounted.length > 0 ? (
        <section className="mt-12">
          <SectionHeader eyebrow="Price drops" title="Discounted products" description="These items are currently below their usual price." />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {discounted.map((product) => {
              const store = storeById(product.storeId);
              if (!store) return null;
              return <ProductCard key={product.id} product={product} store={store} />;
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-12 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-forest">How offers are applied</h2>
        <ul className="mt-3 grid gap-2 text-[12.5px] leading-relaxed text-muted md:grid-cols-3">
          <li className="rounded-xl bg-cream p-4">One promo code per order. Codes are validated against your city and basket minimum.</li>
          <li className="rounded-xl bg-cream p-4">Free delivery applies automatically above {city.delivery.freeDeliveryOver ? money(city.delivery.freeDeliveryOver) : "the city threshold"}.</li>
          <li className="rounded-xl bg-cream p-4">Merchant offers are shown on the shop page and folded into product pricing.</li>
        </ul>
        <Link href="/restaurants" className="mt-4 inline-block text-[12.5px] font-semibold text-green-600 hover:underline">Start an order →</Link>
      </section>
    </div>
  );
}

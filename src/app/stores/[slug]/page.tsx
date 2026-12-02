"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import clsx from "clsx";
import { ArrowLeft, Bike, Clock3, MapPin, Phone, Star, UtensilsCrossed, X } from "lucide-react";
import { ProductCard } from "@/components/site/product-card";
import { FavoriteButton } from "@/components/site/favorite-button";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES, productsByStore, storeBySlug } from "@/lib/data";
import { money } from "@/lib/format";
import { useCart } from "@/lib/store/cart";
import { useCity } from "@/lib/store/city";

export default function StorePage() {
  const params = useParams<{ slug: string }>();
  const store = storeBySlug(params.slug);
  const { city } = useCity();
  const { lines, subtotal, count, store: cartStore, setQuantity } = useCart();
  const [menuQuery, setMenuQuery] = useState("");

  const products = store ? productsByStore(store.id) : [];

  const filtered = useMemo(() => {
    const needle = menuQuery.trim().toLowerCase();
    if (!needle) return products;
    return products.filter((product) =>
      [product.name, product.description].join(" ").toLowerCase().includes(needle),
    );
  }, [products, menuQuery]);

  const groups = CATEGORIES.filter((category) => filtered.some((product) => product.categoryId === category.id));

  if (!store || !store.cityIds.includes(city.id)) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="This shop is not available here"
          description={`This merchant is not delivering in ${city.name} right now. Browse what is available in your city.`}
          action={<ButtonLink href="/restaurants" size="sm">Browse shops</ButtonLink>}
        />
      </div>
    );
  }

  const isThisStoreCart = cartStore?.id === store.id;
  const backHref = store.service === "food" ? "/restaurants" : store.service === "grocery" ? "/grocery" : "/shops";
  const backLabel = store.service === "food" ? "restaurants" : store.service === "grocery" ? "groceries" : "shops";

  return (
    <div>
      <section className="relative h-64 overflow-hidden bg-forest md:h-80">
        <img src={store.cover} alt={store.name} className="size-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/50 to-forest/10" />
        <div className="container-page relative flex h-full flex-col justify-end pb-7">
          <Link
            href={backHref}
            className="mb-auto mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-[11.5px] font-semibold text-white backdrop-blur transition hover:bg-black/30"
          >
            <ArrowLeft className="size-3.5" /> Back to {backLabel}
          </Link>

          <div className="flex flex-wrap items-end gap-4 text-white">
            <div className="size-16 overflow-hidden rounded-2xl border-2 border-white/80 bg-cream shadow-soft md:size-20">
              <img src={store.logo} alt="" className="size-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-forest">
                  {store.cuisine}
                </span>
                {store.isFeatured ? (
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/85">
                    Featured
                  </span>
                ) : null}
                <span
                  className={clsx(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold",
                    store.isOpen ? "bg-green/25 text-lime" : "bg-black/35 text-white/75",
                  )}
                >
                  <span className={clsx("size-1.5 rounded-full", store.isOpen ? "bg-lime" : "bg-white/60")} />
                  {store.isOpen ? "Open now" : `Closed · opens ${store.opensAt}`}
                </span>
              </div>
              <h1 className="mt-2 font-display text-[28px] font-semibold leading-tight md:text-[40px]">{store.name}</h1>
              <p className="mt-1 max-w-xl text-[13px] text-white/70">{store.tagline}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 backdrop-blur">
                <Star className="size-4 fill-lime text-lime" strokeWidth={1.5} />
                <span className="text-sm font-bold">{store.rating.toFixed(1)}</span>
                <span className="text-[11px] text-white/60">{store.reviews} reviews</span>
              </div>
              <FavoriteButton kind="store" id={store.id} name={store.name} className="size-10 bg-white/15 text-white hover:bg-white/25" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-page">
        <div className="grid gap-8 py-7 lg:grid-cols-[1fr_21rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {[
                { icon: Clock3, label: `${store.prepMinutes}–${store.prepMinutes + 10} min` },
                { icon: Bike, label: store.deliveryFee === 0 ? "Free delivery" : `${money(store.deliveryFee)} delivery` },
                { icon: MapPin, label: store.address },
                { icon: Clock3, label: `${store.opensAt} – ${store.closesAt}` },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-medium text-forest/75"
                >
                  <item.icon className="size-3.5 text-green-600" /> {item.label}
                </span>
              ))}
              <a
                href={`tel:${store.phone}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-medium text-forest/75 transition hover:border-forest/25"
              >
                <Phone className="size-3.5 text-green-600" /> {store.phone}
              </a>
            </div>

            <p className="mt-5 max-w-2xl text-[13.5px] leading-relaxed text-muted">{store.description}</p>

            <div className="sticky top-[68px] z-20 -mx-4 mt-6 border-y border-line bg-cream/95 px-4 py-2.5 backdrop-blur md:top-[104px] md:mx-0 md:rounded-xl md:border md:px-3">
              <div className="flex flex-col gap-2 md:flex-row md:items-center">
                <div className="relative md:w-64">
                  <UtensilsCrossed className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
                  <input
                    value={menuQuery}
                    onChange={(event) => setMenuQuery(event.target.value)}
                    placeholder={store.service === "food" ? "Search this menu" : "Search this shop"}
                    aria-label="Search this menu"
                    className="h-9 w-full rounded-lg border border-line bg-white pl-9 pr-9 text-[12px] text-forest placeholder:text-muted/70 focus:border-green focus:outline-none"
                  />
                  {menuQuery ? (
                    <button
                      type="button"
                      onClick={() => setMenuQuery("")}
                      aria-label="Clear menu search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-forest"
                    >
                      <X className="size-3" />
                    </button>
                  ) : null}
                </div>
                <nav className="no-scrollbar flex gap-1.5 overflow-x-auto">
                  {groups.map((category) => (
                    <a
                      key={category.id}
                      href={`#${category.slug}`}
                      className="whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-forest/65 transition hover:bg-white hover:text-forest"
                    >
                      {category.name}
                    </a>
                  ))}
                </nav>
              </div>
            </div>

            {groups.length === 0 ? (
              <EmptyState
                className="mt-8"
                icon={<UtensilsCrossed className="size-5" />}
                title={`Nothing matches “${menuQuery}”`}
                description="Try another dish name, or clear the search to see the full menu."
                action={
                  <button
                    type="button"
                    onClick={() => setMenuQuery("")}
                    className="inline-flex h-9 items-center rounded-xl bg-forest px-4 text-[12px] font-semibold text-white"
                  >
                    Clear search
                  </button>
                }
              />
            ) : (
              <div className="mt-8 space-y-9">
                {groups.map((category) => (
                  <section key={category.id} id={category.slug} className="scroll-mt-36">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="font-display text-lg font-semibold text-forest">{category.name}</h2>
                      <Badge tone="neutral">
                        {filtered.filter((product) => product.categoryId === category.id).length} items
                      </Badge>
                    </div>
                    <div className="grid gap-2.5">
                      {filtered
                        .filter((product) => product.categoryId === category.id)
                        .map((product) => (
                          <ProductCard key={product.id} product={product} store={store} layout="row" />
                        ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-forest">Your basket</h2>
                <span className="text-[11px] text-muted">{isThisStoreCart ? `${count} items` : "Empty"}</span>
              </div>

              {!isThisStoreCart || lines.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center">
                  <p className="text-[12.5px] text-muted">
                    Add items from {store.name} to start a basket. One shop per order keeps delivery fast.
                  </p>
                </div>
              ) : (
                <>
                  <ul className="mt-3 divide-y divide-line">
                    {lines.map((line) => (
                      <li key={line.productId} className="flex items-start gap-2.5 py-2.5">
                        <img src={line.image} alt="" className="size-11 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[12.5px] font-semibold text-forest">{line.name}</p>
                          <p className="text-[11px] text-muted">{money(line.price * line.quantity)}</p>
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-line p-0.5">
                          <button
                            type="button"
                            aria-label="Decrease"
                            onClick={() => setQuantity(line.productId, line.quantity - 1)}
                            className="flex size-6 items-center justify-center rounded-md text-forest hover:bg-cream"
                          >
                            −
                          </button>
                          <span className="min-w-4 text-center text-[11px] font-bold">{line.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase"
                            onClick={() => setQuantity(line.productId, line.quantity + 1)}
                            className="flex size-6 items-center justify-center rounded-md text-forest hover:bg-cream"
                          >
                            +
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-bold text-forest">{money(subtotal)}</span>
                  </div>
                  <ButtonLink href="/cart" className="mt-4 w-full" size="md">Go to cart</ButtonLink>
                </>
              )}

              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[11.5px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery fee</dt>
                  <dd className="font-semibold text-forest">{money(store.deliveryFee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Estimated time</dt>
                  <dd className="font-semibold text-forest">{store.prepMinutes}–{store.prepMinutes + 10} min</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Opening hours</dt>
                  <dd className="font-semibold text-forest">{store.opensAt} – {store.closesAt}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivering in</dt>
                  <dd className="font-semibold text-forest">{city.name}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-3 rounded-2xl border border-line bg-white p-4">
              <p className="text-[11.5px] leading-relaxed text-muted">
                Fees are calculated at checkout using your delivery zone in {city.name}. Free delivery over{" "}
                {city.delivery.freeDeliveryOver ? money(city.delivery.freeDeliveryOver) : "—"}.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, Bike, Clock3, Minus, Plus, ShieldCheck, ShoppingBag, Star, Store as StoreIcon } from "lucide-react";
import { ProductCard } from "@/components/site/product-card";
import { FavoriteButton } from "@/components/site/favorite-button";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { categoryById, productBySlug, relatedProducts, storeById } from "@/lib/data";
import { money } from "@/lib/format";
import { useCart } from "@/lib/store/cart";
import { useCity } from "@/lib/store/city";
import { useToast } from "@/lib/store/toast";

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const product = productBySlug(params.slug);
  const { city } = useCity();
  const { addItem, qtyOf } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  const store = product ? storeById(product.storeId) : undefined;

  if (!product || !store) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Product not found"
          description="It may have been removed by the merchant."
          action={<ButtonLink href="/search" size="sm">Browse products</ButtonLink>}
        />
      </div>
    );
  }

  const category = categoryById(product.categoryId);
  const related = relatedProducts(product);
  const inCart = qtyOf(product.id);
  const discount = product.compareAtPrice ? Math.round(100 - (product.price / product.compareAtPrice) * 100) : null;

  const add = () => {
    const outcome = addItem(product, store, quantity);
    toast({
      title: outcome === "switched" ? "New cart started" : `${product.name} added`,
      description:
        outcome === "switched"
          ? `Your cart is now from ${store.name}.`
          : `${quantity} × ${product.name} · ${store.name}`,
    });
    setQuantity(1);
  };

  return (
    <div className="container-page py-6 md:py-10">
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted">
        <Link href="/" className="transition hover:text-forest">Home</Link>
        <span>/</span>
        <Link href={store.service === "food" ? "/restaurants" : store.service === "grocery" ? "/grocery" : "/shops"} className="transition hover:text-forest">
          {store.service === "food" ? "Restaurants" : store.service === "grocery" ? "Grocery" : "Shops"}
        </Link>
        {category ? (
          <>
            <span>/</span>
            <Link
              href={`/search?q=${encodeURIComponent(category.name)}`}
              className="transition hover:text-forest"
            >
              {category.name}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="font-semibold text-forest">{product.name}</span>
      </div>

      <Link
        href={`/stores/${store.slug}`}
        className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted transition hover:text-forest"
      >
        <ArrowLeft className="size-3.5" /> {store.name}
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-white">
          <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          <div className="absolute right-3 top-3">
            <FavoriteButton kind="product" id={product.id} name={product.name} variant="inline" className="shadow-soft" />
          </div>
          {!product.isAvailable ? (
            <div className="absolute inset-x-0 bottom-0 bg-forest/85 py-2 text-center text-[11.5px] font-bold uppercase tracking-wide text-white">
              Currently sold out
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">{store.name}</Badge>
            {category ? <Badge tone="neutral">{category.name}</Badge> : null}
            {product.isPopular ? <Badge tone="lime">Popular</Badge> : null}
            {product.unit ? <Badge tone="neutral">{product.unit}</Badge> : null}
            {discount ? <Badge tone="red">{discount}% off</Badge> : null}
          </div>

          <div className="mt-3 flex items-start justify-between gap-3">
            <h1 className="font-display text-[28px] font-semibold leading-tight text-forest md:text-[36px]">{product.name}</h1>
            <span className="mt-2 inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-forest">
              <Star className="size-4 fill-lime text-lime" strokeWidth={1.5} />
              {product.rating.toFixed(1)}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{product.description}</p>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-display text-3xl font-semibold text-forest">{money(product.price)}</span>
            {product.compareAtPrice ? (
              <>
                <span className="text-sm text-muted line-through">{money(product.compareAtPrice)}</span>
                <Badge tone="red">Save {money(product.compareAtPrice - product.price)}</Badge>
              </>
            ) : null}
          </div>
          <p className="mt-1 text-[11.5px] text-muted">
            {product.isAvailable ? "In stock" : "Out of stock"} · {product.unit ?? "per item"}
          </p>

          <div className="mt-4 flex flex-wrap gap-2 text-[11.5px]">
            {[
              { icon: Clock3, label: `${store.prepMinutes} min prep` },
              { icon: Bike, label: `${money(store.deliveryFee)} delivery` },
              { icon: ShieldCheck, label: "Freshness guaranteed" },
            ].map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 font-medium text-forest/75"
              >
                <item.icon className="size-3.5 text-green-600" /> {item.label}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-white p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                disabled={quantity <= 1}
                className="flex size-9 items-center justify-center rounded-lg text-forest transition hover:bg-cream disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span aria-live="polite" className="min-w-7 text-center text-sm font-bold text-forest">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                className="flex size-9 items-center justify-center rounded-lg text-forest transition hover:bg-cream"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={add}
              disabled={!product.isAvailable}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-green px-6 text-sm font-semibold text-white transition hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <ShoppingBag className="size-4" />
              {product.isAvailable ? `Add ${quantity} to cart · ${money(product.price * quantity)}` : "Sold out"}
            </button>
            {inCart > 0 ? (
              <span className="text-[11.5px] font-medium text-green-600">{inCart} already in your basket</span>
            ) : null}
          </div>

          <Link
            href={`/stores/${store.slug}`}
            className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-forest/20"
          >
            <img src={store.logo} alt="" className="size-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                <StoreIcon className="size-3" /> Sold by
              </p>
              <p className="truncate text-sm font-semibold text-forest">{store.name}</p>
              <p className="truncate text-[11.5px] text-muted">{store.address} · delivering in {city.name}</p>
            </div>
            <span className="text-[12px] font-semibold text-green-600">View shop</span>
          </Link>

          <div className="mt-4 rounded-2xl bg-cream p-4 text-[11.5px] leading-relaxed text-muted">
            Payments are settled with the merchant through SOO. Cash on delivery is available; mobile money is shown at
            checkout when a provider is configured for {city.name}.
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="mb-4 font-display text-xl font-semibold text-forest">More from {store.name}</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} store={store} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

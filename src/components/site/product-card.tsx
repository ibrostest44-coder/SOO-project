import Link from "next/link";
import { money } from "@/lib/format";
import type { Product, Store } from "@/lib/types";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { FavoriteButton } from "@/components/site/favorite-button";
import { categoryById } from "@/lib/data";

function discountPercent(product: Product): number | null {
  if (!product.compareAtPrice || product.compareAtPrice <= product.price) return null;
  return Math.round(100 - (product.price / product.compareAtPrice) * 100);
}

export function ProductCard({
  product,
  store,
  layout = "grid",
  showDescription = true,
}: {
  product: Product;
  store: Store;
  layout?: "grid" | "row";
  showDescription?: boolean;
}) {
  const discount = discountPercent(product);
  const category = categoryById(product.categoryId)?.name ?? store.cuisine;

  if (layout === "row") {
    return (
      <article className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3 transition hover:border-forest/15">
        <Link href={`/products/${product.slug}`} className="relative shrink-0 overflow-hidden rounded-xl bg-cream">
          <img src={product.image} alt={product.name} loading="lazy" className="size-20 object-cover" />
          {!product.isAvailable ? (
            <span className="absolute inset-0 flex items-center justify-center bg-forest/60 text-[10px] font-bold uppercase tracking-wide text-white">
              Sold out
            </span>
          ) : null}
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-semibold text-forest hover:underline">
            {product.name}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-muted">{product.description}</p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-sm font-bold text-forest">{money(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-[11px] text-muted line-through">{money(product.compareAtPrice)}</span>
            ) : null}
            <span className="text-[10.5px] text-muted">{product.unit ?? category}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <FavoriteButton kind="product" id={product.id} name={product.name} variant="inline" className="hidden sm:inline-flex" />
          <AddToCartButton product={product} store={store} />
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:shadow-lift">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden bg-cream">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        {discount ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-lime">
            {discount}% off
          </span>
        ) : null}
        <span className="absolute right-2 top-2" onClick={(event) => event.preventDefault()}>
          <FavoriteButton kind="product" id={product.id} name={product.name} />
        </span>
        {!product.isAvailable ? (
          <span className="absolute inset-x-0 bottom-0 bg-forest/85 py-1.5 text-center text-[10.5px] font-bold uppercase tracking-wide text-white">
            Sold out
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${product.slug}`} className="line-clamp-1 text-[13.5px] font-semibold text-forest hover:underline">
            {product.name}
          </Link>
          <span className="shrink-0 text-[10.5px] font-semibold text-muted">{product.rating.toFixed(1)} ★</span>
        </div>
        {showDescription ? <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-muted">{product.description}</p> : null}
        <p className="mt-1 line-clamp-1 text-[10.5px] font-medium text-forest/55">
          {store.name} · {category}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <div>
            <span className="text-[15px] font-bold text-forest">{money(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="ml-1.5 text-[11px] text-muted line-through">{money(product.compareAtPrice)}</span>
            ) : null}
            <p className="text-[10.5px] text-muted">{product.unit ?? (product.isAvailable ? "In stock" : "Unavailable")}</p>
          </div>
          <AddToCartButton product={product} store={store} />
        </div>
      </div>
    </article>
  );
}

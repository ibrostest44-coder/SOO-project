import Link from "next/link";
import { Bike, Clock, Star } from "lucide-react";
import { money } from "@/lib/format";
import type { Store } from "@/lib/types";
import { Badge } from "@/components/ui/primitives";
import { FavoriteButton } from "@/components/site/favorite-button";

export function StoreCard({ store, priority = false }: { store: Store; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden bg-cream">
        <Link href={`/stores/${store.slug}`} aria-label={store.name} className="block size-full">
          <img
            src={store.cover}
            alt={store.name}
            loading={priority ? "eager" : "lazy"}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
          <div className="flex flex-col items-start gap-1.5">
            {store.isFeatured ? (
              <span className="rounded-full bg-lime px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-forest">
                Featured
              </span>
            ) : null}
            {store.promo ? (
              <span className="rounded-full bg-forest/90 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
                {store.promo}
              </span>
            ) : null}
          </div>
          <div className="pointer-events-auto">
            <FavoriteButton kind="store" id={store.id} name={store.name} />
          </div>
        </div>

        {!store.isOpen ? (
          <div className="absolute inset-0 flex items-center justify-center bg-forest/65 backdrop-blur-[1px]">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-[11.5px] font-bold text-forest">
              Closed · opens {store.opensAt}
            </span>
          </div>
        ) : (
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-[10.5px] font-bold text-forest backdrop-blur">
            <Clock className="size-3 text-green-600" /> {store.prepMinutes} min
          </span>
        )}

        <Link
          href={`/stores/${store.slug}`}
          aria-label={`Open ${store.name}`}
          className="absolute -bottom-6 left-3 size-12 overflow-hidden rounded-2xl border-2 border-white bg-cream shadow-soft"
        >
          <img src={store.logo} alt="" className="size-full object-cover" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col pl-[4.4rem] pr-4 pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/stores/${store.slug}`} className="line-clamp-1 text-[14.5px] font-semibold leading-tight text-forest hover:underline">
            {store.name}
          </Link>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-bold text-forest">
            <Star className="size-3.5 fill-lime text-lime" strokeWidth={1.5} />
            {store.rating.toFixed(1)}
            <span className="font-normal text-muted">({store.reviews})</span>
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-[12px] text-muted">{store.cuisine} · {store.tagline}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-2.5">
        {store.tags.slice(0, 2).map((tag) => (
          <Badge key={tag} tone="neutral">{tag}</Badge>
        ))}
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-forest/70">
          <Bike className="size-3.5 text-green-600" />
          {store.deliveryFee === 0 ? "Free" : money(store.deliveryFee)}
        </span>
      </div>
    </article>
  );
}

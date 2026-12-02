"use client";

import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { Heart, ShoppingBag, Store as StoreIcon } from "lucide-react";
import { StoreCard } from "@/components/site/store-card";
import { ProductCard } from "@/components/site/product-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { PRODUCTS, STORES, storeById } from "@/lib/data";
import { useFavorites } from "@/lib/store/favorites";
import { useCity } from "@/lib/store/city";

type Tab = "all" | "places" | "products";

export default function FavoritesPage() {
  const { stores: favoriteStoreIds, products: favoriteProductIds, count, clearFavorites, isHydrated } = useFavorites();
  const { city } = useCity();
  const [tab, setTab] = useState<Tab>("all");

  const favoriteStores = STORES.filter((store) => favoriteStoreIds.includes(store.id) && store.cityIds.includes(city.id));
  const favoriteProducts = PRODUCTS.filter(
    (product) => favoriteProductIds.includes(product.id) && (storeById(product.storeId)?.cityIds.includes(city.id) ?? false),
  );

  if (!isHydrated) {
    return (
      <div className="container-page py-10">
        <div className="skeleton h-9 w-48 rounded-lg" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-green-600">Saved for later</p>
          <h1 className="mt-1.5 font-display text-[30px] font-semibold text-forest md:text-[38px]">Favourites</h1>
          <p className="mt-1.5 text-sm text-muted">
            {count} saved {count === 1 ? "item" : "items"} in {city.name}. Stored on this device until you sign in.
          </p>
        </div>
        {count > 0 ? (
          <button
            type="button"
            onClick={clearFavorites}
            className="inline-flex h-9 items-center rounded-xl border border-line bg-white px-3.5 text-[11.5px] font-semibold text-forest/70 transition hover:border-red-200 hover:text-red-600"
          >
            Clear all
          </button>
        ) : null}
      </div>

      {count === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<Heart className="size-5" />}
          title="No favourites yet"
          description="Tap the heart on any restaurant, shop or product to keep it here for your next order."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/restaurants">Browse restaurants</ButtonLink>
              <ButtonLink href="/grocery" variant="secondary">Browse groceries</ButtonLink>
            </div>
          }
        />
      ) : (
        <>
          <div className="mt-6 flex gap-1 rounded-xl border border-line bg-white p-1 w-fit">
            {(
              [
                { key: "all", label: `All (${count})` },
                { key: "places", label: `Places (${favoriteStores.length})` },
                { key: "products", label: `Products (${favoriteProducts.length})` },
              ] as { key: Tab; label: string }[]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={clsx(
                  "rounded-lg px-3.5 py-1.5 text-[11.5px] font-semibold transition",
                  tab === item.key ? "bg-forest text-white" : "text-forest/60 hover:bg-cream",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {favoriteStores.length === 0 && favoriteProducts.length === 0 ? (
            <EmptyState
              className="mt-6"
              icon={<ShoppingBag className="size-5" />}
              title={`Nothing saved in ${city.name}`}
              description="Your favourites are in another city. Switch city to see them, or save something new."
            />
          ) : null}

          {tab !== "products" && favoriteStores.length > 0 ? (
            <section className="mt-8">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-forest">
                <StoreIcon className="size-4 text-green-600" /> Saved places
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {favoriteStores.map((store) => (
                  <StoreCard key={store.id} store={store} />
                ))}
              </div>
            </section>
          ) : null}

          {tab !== "places" && favoriteProducts.length > 0 ? (
            <section className="mt-10">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-forest">
                <ShoppingBag className="size-4 text-green-600" /> Saved products
              </h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                {favoriteProducts.map((product) => {
                  const store = storeById(product.storeId);
                  if (!store) return null;
                  return <ProductCard key={product.id} product={product} store={store} />;
                })}
              </div>
            </section>
          ) : null}

          <p className="mt-10 text-[11.5px] text-muted">
            Favourites are local to this browser.{" "}
            <Link href="/login" className="font-semibold text-green-600 hover:underline">Sign in</Link> and they will sync
            to your account once the backend is connected.
          </p>
        </>
      )}
    </div>
  );
}

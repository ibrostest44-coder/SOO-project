"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search as SearchIcon, X } from "lucide-react";
import { StoreCard } from "@/components/site/store-card";
import { ProductCard } from "@/components/site/product-card";
import { CategoryGrid } from "@/components/discovery/category-grid";
import { EmptyState, SectionHeader, Skeleton } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES, searchCatalog, storeById } from "@/lib/data";
import { useCity } from "@/lib/store/city";
import type { Category } from "@/lib/types";

const POPULAR = ["Burgers", "Pizza", "Water", "Coffee", "Mango", "Chicken", "Phones", "Gifts"];

function categoryHref(category: Category): string {
  switch (category.id) {
    case "dept_restaurants":
      return "/restaurants";
    case "dept_groceries":
      return "/grocery";
    case "dept_general":
      return "/shops";
    default:
      return `/c/${category.service}?category=${category.slug}`;
  }
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { city } = useCity();
  const initial = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const trimmed = query.trim();
  const results = useMemo(() => searchCatalog(trimmed, city.id), [trimmed, city.id]);
  const total = results.stores.length + results.products.length + results.categories.length;

  // Keep the URL shareable without adding history entries on every keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search", { scroll: false });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [trimmed, router]);

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-[30px] font-semibold text-forest md:text-[36px]">Search SOO</h1>
      <p className="mt-1.5 text-sm text-muted">Restaurants, products, categories and shops delivering in {city.name}.</p>

      <div className="relative mt-5 max-w-2xl">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search in ${city.name} — restaurants, products, categories`}
          aria-label="Search SOO"
          autoFocus
          className="h-14 w-full rounded-2xl border border-line bg-white pl-12 pr-12 text-[15px] text-forest placeholder:text-muted/80 transition focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted transition hover:bg-cream hover:text-forest"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      {!trimmed ? (
        <div className="mt-10 space-y-8">
          <div>
            <SectionHeader eyebrow="Start here" title="Popular searches" />
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-forest/70 transition hover:border-forest/25 hover:text-forest"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div>
            <SectionHeader eyebrow="Shortcuts" title="Browse a category" />
            <CategoryGrid categories={CATEGORIES.filter((category) => category.group === "department")} hrefFor={categoryHref} />
          </div>
        </div>
      ) : total === 0 ? (
        <EmptyState
          className="mt-10"
          icon={<SearchIcon className="size-5" />}
          title={`No results for “${trimmed}”`}
          description="Check the spelling, try a broader term, or browse a category instead."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/categories" size="sm">Browse categories</ButtonLink>
              <ButtonLink href="/restaurants" size="sm" variant="secondary">Restaurants</ButtonLink>
            </div>
          }
        />
      ) : (
        <div className="mt-8 space-y-10">
          <p className="text-[12px] text-muted">
            {total} {total === 1 ? "result" : "results"} for <span className="font-semibold text-forest">“{trimmed}”</span>
          </p>

          {results.categories.length > 0 ? (
            <section>
              <SectionHeader eyebrow="Categories" title={`${results.categories.length} matching`} />
              <div className="flex flex-wrap gap-2">
                {results.categories.map((category) => (
                  <Link
                    key={category.id}
                    href={categoryHref(category)}
                    className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-forest transition hover:border-green/40"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {results.stores.length > 0 ? (
            <section>
              <SectionHeader
                eyebrow="Places"
                title={`${results.stores.length} ${results.stores.length === 1 ? "shop" : "shops"} found`}
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {results.stores.map((store) => (
                  <StoreCard key={store.id} store={store} />
                ))}
              </div>
            </section>
          ) : null}

          {results.products.length > 0 ? (
            <section>
              <SectionHeader eyebrow="Products" title={`${results.products.length} items`} />
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {results.products.map((product) => {
                  const store = storeById(product.storeId);
                  if (!store) return null;
                  return <ProductCard key={product.id} product={product} store={store} />;
                })}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="mt-6 h-14 w-full max-w-2xl" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

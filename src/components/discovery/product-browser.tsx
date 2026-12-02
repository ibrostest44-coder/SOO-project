"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/site/product-card";
import { EmptyState, SectionHeader } from "@/components/ui/primitives";
import {
  DEFAULT_FILTERS,
  FilterPanel,
  FilterSheet,
  MobileFilterButton,
  SortControl,
  activeFilterCount,
  type FilterSection,
  type FilterState,
  type SortKey,
} from "@/components/discovery/filters";
import { storeById } from "@/lib/data";
import type { Product } from "@/lib/types";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "Popular" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rating", label: "Highest rated" },
  { key: "discount", label: "Biggest discount" },
];

export function ProductBrowser({
  products,
  categories,
  title,
  description,
  eyebrow,
  sections = ["price", "rating", "availability", "discount"],
  columns = 4,
  showSearch = true,
  initialCategoryId = null,
}: {
  products: Product[];
  categories: { id: string; name: string }[];
  title: string;
  description?: string;
  eyebrow?: string;
  sections?: FilterSection[];
  columns?: 2 | 3 | 4;
  showSearch?: boolean;
  initialCategoryId?: string | null;
}) {
  const [filters, setFilters] = useState<FilterState>({ ...DEFAULT_FILTERS, categoryId: initialCategoryId });
  const [sort, setSort] = useState<SortKey>("popular");
  const [sheetOpen, setSheetOpen] = useState(false);

  const results = useMemo(() => {
    const needle = filters.query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      if (needle) {
        const store = storeById(product.storeId);
        const blob = [product.name, product.description, store?.name, store?.cuisine].join(" ").toLowerCase();
        if (!blob.includes(needle)) return false;
      }
      if (filters.categoryId && product.categoryId !== filters.categoryId) return false;
      if (filters.minRating && product.rating < filters.minRating) return false;
      if (filters.priceMax && product.price > filters.priceMax) return false;
      if (filters.inStock && !product.isAvailable) return false;
      if (filters.discounted && !product.compareAtPrice) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        sorted.sort(
          (a, b) =>
            (b.compareAtPrice ? b.compareAtPrice - b.price : 0) - (a.compareAtPrice ? a.compareAtPrice - a.price : 0),
        );
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isPopular) - Number(a.isPopular) || b.rating - a.rating || a.price - b.price,
        );
    }
    return sorted;
  }, [products, filters, sort]);

  const count = activeFilterCount(filters);

  const panel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      sections={sections}
      resultCount={results.length}
      onReset={() => setFilters(DEFAULT_FILTERS)}
    />
  );

  return (
    <section>
      {title ? (
        <SectionHeader eyebrow={eyebrow} title={title} description={description} />
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {showSearch ? (
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={filters.query}
              onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
              placeholder="Search products or shops"
              aria-label="Search products"
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-10 text-[13px] text-forest placeholder:text-muted/70 focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
            />
            {filters.query ? (
              <button
                type="button"
                onClick={() => setFilters((current) => ({ ...current, query: "" }))}
                aria-label="Clear product search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-cream hover:text-forest"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        ) : (
          <div className="flex-1" />
        )}
        <div className="flex items-center gap-2">
          <MobileFilterButton count={count} onClick={() => setSheetOpen(true)} />
          <SortControl value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilters((current) => ({ ...current, categoryId: null }))}
          className={clsx(
            "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition",
            !filters.categoryId ? "border-forest bg-forest text-white" : "border-line bg-white text-forest/60 hover:border-forest/25",
          )}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() =>
              setFilters((current) => ({
                ...current,
                categoryId: current.categoryId === category.id ? null : category.id,
              }))
            }
            className={clsx(
              "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition",
              filters.categoryId === category.id
                ? "border-forest bg-forest text-white"
                : "border-line bg-white text-forest/60 hover:border-forest/25",
            )}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[15rem_1fr] lg:items-start">
        <aside className="hidden rounded-2xl border border-line bg-white p-4 lg:sticky lg:top-28 lg:block">{panel}</aside>

        <div>
          <p className="mb-3 text-[11.5px] text-muted">
            {results.length} {results.length === 1 ? "product" : "products"}
            {filters.categoryId ? ` in ${categories.find((category) => category.id === filters.categoryId)?.name}` : ""}
          </p>

          {results.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="size-5" />}
              title="No products match those filters"
              description="Try a different category, raise the price limit, or clear the filters."
              action={
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-4 text-[12px] font-semibold text-white"
                >
                  <SlidersHorizontal className="size-3.5" /> Clear filters
                </button>
              }
            />
          ) : (
            <div
              className={clsx(
                "grid gap-3",
                columns === 2 && "grid-cols-2",
                columns === 3 && "grid-cols-2 md:grid-cols-3",
                columns === 4 && "grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
              )}
            >
              {results.map((product) => {
                const store = storeById(product.storeId);
                if (!store) return null;
                return <ProductCard key={product.id} product={product} store={store} />;
              })}
            </div>
          )}
        </div>
      </div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
        {panel}
      </FilterSheet>
    </section>
  );
}

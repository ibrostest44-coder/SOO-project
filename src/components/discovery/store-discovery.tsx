"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { Search, SlidersHorizontal, Store as StoreIcon, X } from "lucide-react";
import { StoreCard } from "@/components/site/store-card";
import { EmptyState } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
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
import type { Store } from "@/lib/types";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "popular", label: "Popular" },
  { key: "fastest", label: "Fast delivery" },
  { key: "rating", label: "Top rated" },
  { key: "fee", label: "Low delivery fee" },
];

export function StoreDiscovery({
  stores,
  title,
  eyebrow,
  description,
  categories,
  categoryLabel = "Category",
  sections,
  emptyTitle,
  emptyDescription,
  columns = 4,
}: {
  stores: Store[];
  title: string;
  eyebrow: string;
  description: string;
  categories: { id: string; name: string }[];
  categoryLabel?: string;
  sections: FilterSection[];
  emptyTitle?: string;
  emptyDescription?: string;
  columns?: 3 | 4;
}) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortKey>("popular");
  const [sheetOpen, setSheetOpen] = useState(false);

  const results = useMemo(() => {
    const needle = filters.query.trim().toLowerCase();
    const filtered = stores.filter((store) => {
      if (needle) {
        const blob = [store.name, store.cuisine, store.tagline, store.description, ...store.tags].join(" ").toLowerCase();
        if (!blob.includes(needle)) return false;
      }
      if (filters.categoryId) {
        const isCuisineFacet = filters.categoryId.startsWith("cuisine:");
        if (isCuisineFacet) {
          if (store.cuisine !== filters.categoryId.slice("cuisine:".length)) return false;
        } else if (!store.categoryIds.includes(filters.categoryId)) {
          return false;
        }
      }
      if (filters.minRating && store.rating < filters.minRating) return false;
      if (filters.maxMinutes && store.prepMinutes > filters.maxMinutes) return false;
      if (filters.maxFee && store.deliveryFee > filters.maxFee) return false;
      if (filters.openNow && !store.isOpen) return false;
      return true;
    });

    const sorted = [...filtered];
    switch (sort) {
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "fastest":
        sorted.sort((a, b) => a.prepMinutes - b.prepMinutes);
        break;
      case "fee":
        sorted.sort((a, b) => a.deliveryFee - b.deliveryFee || a.prepMinutes - b.prepMinutes);
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating || a.prepMinutes - b.prepMinutes,
        );
    }
    return sorted;
  }, [stores, filters, sort]);

  const count = activeFilterCount(filters);
  const quick = [
    { key: "popular" as SortKey, label: "Popular", active: sort === "popular" && !filters.openNow, onClick: () => { setSort("popular"); setFilters((current) => ({ ...current, openNow: false })); } },
    { key: "fastest" as SortKey, label: "Fast delivery", active: sort === "fastest", onClick: () => setSort("fastest") },
    { key: "rating" as SortKey, label: "Top rated", active: sort === "rating", onClick: () => setSort("rating") },
    { key: "fee" as SortKey, label: "Low fee", active: sort === "fee", onClick: () => setSort("fee") },
    { key: "open" as const, label: "Open now", active: filters.openNow, onClick: () => setFilters((current) => ({ ...current, openNow: !current.openNow })) },
  ];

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
      <header className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-green-600">{eyebrow}</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight text-forest md:text-[38px]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      </header>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={filters.query}
            onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            placeholder="Search by name, cuisine or dish"
            aria-label="Search results"
            className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-10 text-[13px] text-forest placeholder:text-muted/70 focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
          />
          {filters.query ? (
            <button
              type="button"
              onClick={() => setFilters((current) => ({ ...current, query: "" }))}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-cream hover:text-forest"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <MobileFilterButton count={count} onClick={() => setSheetOpen(true)} />
          <SortControl value={sort} onChange={setSort} options={SORTS} />
        </div>
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {quick.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            className={clsx(
              "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition",
              item.active ? "border-forest bg-forest text-white" : "border-line bg-white text-forest/70 hover:border-forest/25",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {categories.length > 1 ? (
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilters((current) => ({ ...current, categoryId: null }))}
            className={clsx(
              "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition",
              !filters.categoryId ? "border-green bg-green/10 text-forest" : "border-line bg-white text-forest/60 hover:border-forest/25",
            )}
          >
            All {categoryLabel.toLowerCase()}s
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
                  ? "border-green bg-green/10 text-forest"
                  : "border-line bg-white text-forest/60 hover:border-forest/25",
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-[15rem_1fr] lg:items-start">
        <aside className="hidden rounded-2xl border border-line bg-white p-4 lg:sticky lg:top-28 lg:block">
          {panel}
        </aside>

        <div>
          <p className="mb-3 text-[11.5px] text-muted">
            {results.length} {results.length === 1 ? "place" : "places"} delivering
            {filters.categoryId ? ` in ${categories.find((category) => category.id === filters.categoryId)?.name}` : ""}
          </p>

          {results.length === 0 ? (
            <EmptyState
              icon={<StoreIcon className="size-5" />}
              title={emptyTitle ?? "Nothing matches those filters"}
              description={emptyDescription ?? "Try widening your filters, or clear your search to see everything nearby."}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setFilters(DEFAULT_FILTERS);
                    setSort("popular");
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-4 text-[12px] font-semibold text-white"
                >
                  <SlidersHorizontal className="size-3.5" /> Clear filters
                </button>
              }
            />
          ) : (
            <div className={clsx("grid gap-4 sm:grid-cols-2", columns === 4 ? "xl:grid-cols-3" : "xl:grid-cols-3")}>
              {results.map((store, index) => (
                <StoreCard key={store.id} store={store} priority={index < 3} />
              ))}
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-dashed border-line bg-white/60 p-4 text-center text-[11.5px] text-muted">
            Not seeing your favourite place?{" "}
            <ButtonLink href="/merchant" variant="ghost" size="sm" className="h-7 px-2 text-green-600">
              Add your business to SOO
            </ButtonLink>
          </div>
        </div>
      </div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)}>
        {panel}
      </FilterSheet>
    </section>
  );
}

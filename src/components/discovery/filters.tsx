"use client";

import clsx from "clsx";
import { SlidersHorizontal, Star, X } from "lucide-react";
import { useState } from "react";

export type SortKey = "popular" | "rating" | "fastest" | "fee" | "price-asc" | "price-desc" | "discount";

export interface FilterState {
  query: string;
  categoryId: string | null;
  minRating: number;
  maxMinutes: number;
  maxFee: number;
  priceMax: number;
  openNow: boolean;
  inStock: boolean;
  discounted: boolean;
}

export const DEFAULT_FILTERS: FilterState = {
  query: "",
  categoryId: null,
  minRating: 0,
  maxMinutes: 0,
  maxFee: 0,
  priceMax: 0,
  openNow: false,
  inStock: false,
  discounted: false,
};

export type FilterSection = "rating" | "delivery" | "fee" | "price" | "availability" | "openNow" | "discount";

export const STORE_SECTIONS: FilterSection[] = ["rating", "delivery", "fee", "openNow"];
export const PRODUCT_SECTIONS: FilterSection[] = ["price", "rating", "availability", "discount"];

const RATING_OPTIONS = [4.5, 4, 3.5, 0];
const DELIVERY_OPTIONS = [15, 20, 30, 45, 0];
const FEE_OPTIONS = [100, 150, 200, 0];

export function activeFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.categoryId) count += 1;
  if (filters.minRating > 0) count += 1;
  if (filters.maxMinutes > 0) count += 1;
  if (filters.maxFee > 0 && filters.maxFee < 200) count += 1;
  if (filters.priceMax > 0) count += 1;
  if (filters.openNow) count += 1;
  if (filters.inStock) count += 1;
  if (filters.discounted) count += 1;
  return count;
}

function Row({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[12px] transition",
        active ? "border-green bg-green/5 font-semibold text-forest" : "border-line text-forest/70 hover:border-forest/20 hover:text-forest",
      )}
    >
      <span className="flex items-center gap-1.5">{children ?? label}</span>
      <span
        className={clsx(
          "flex size-4 items-center justify-center rounded-full border",
          active ? "border-green bg-green text-white" : "border-line",
        )}
        aria-hidden
      >
        {active ? <span className="size-1.5 rounded-full bg-white" /> : null}
      </span>
    </button>
  );
}

export function FilterPanel({
  filters,
  onChange,
  sections,
  resultCount,
  onReset,
}: {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  sections: FilterSection[];
  resultCount: number;
  onReset: () => void;
}) {
  const patch = (next: Partial<FilterState>) => onChange({ ...filters, ...next });
  const count = activeFilterCount(filters);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold text-forest">
          Filters {count > 0 ? <span className="ml-1 rounded-full bg-forest px-1.5 py-0.5 text-[10px] font-bold text-lime">{count}</span> : null}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-semibold text-muted transition hover:text-forest disabled:opacity-40"
          disabled={count === 0}
        >
          Reset
        </button>
      </div>

      {sections.includes("rating") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Rating</h3>
          <div className="space-y-1.5">
            {RATING_OPTIONS.map((value) => (
              <Row key={value} label="" active={filters.minRating === value} onClick={() => patch({ minRating: value })}>
                {value === 0 ? (
                  <span>Any rating</span>
                ) : (
                  <>
                    <Star className="size-3.5 fill-lime text-lime" strokeWidth={1.5} />
                    <span>{value}+ and up</span>
                  </>
                )}
              </Row>
            ))}
          </div>
        </section>
      ) : null}

      {sections.includes("delivery") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Delivery time</h3>
          <div className="flex flex-wrap gap-1.5">
            {DELIVERY_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => patch({ maxMinutes: value })}
                className={clsx(
                  "rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition",
                  filters.maxMinutes === value ? "border-forest bg-forest text-white" : "border-line text-forest/70 hover:border-forest/25",
                )}
              >
                {value === 0 ? "Any" : `≤ ${value} min`}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {sections.includes("fee") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Delivery fee</h3>
          <div className="flex flex-wrap gap-1.5">
            {FEE_OPTIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => patch({ maxFee: value })}
                className={clsx(
                  "rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition",
                  filters.maxFee === value ? "border-forest bg-forest text-white" : "border-line text-forest/70 hover:border-forest/25",
                )}
              >
                {value === 0 ? "Any" : `≤ $${(value / 100).toFixed(2)}`}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {sections.includes("price") ? (
        <section>
          <h3 className="mb-2 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">
            <span>Max price</span>
            <span className="font-semibold text-forest">{filters.priceMax > 0 ? `$${(filters.priceMax / 100).toFixed(2)}` : "Any"}</span>
          </h3>
          <input
            type="range"
            min={200}
            max={4000}
            step={100}
            value={filters.priceMax || 4000}
            onChange={(event) => patch({ priceMax: Number(event.target.value) })}
            className="w-full accent-[#20B875]"
            aria-label="Maximum price"
          />
          <div className="mt-1 flex justify-between text-[10px] text-muted">
            <span>$2</span>
            <span>$40</span>
          </div>
        </section>
      ) : null}

      {sections.includes("availability") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Availability</h3>
          <Row label="In stock only" active={filters.inStock} onClick={() => patch({ inStock: !filters.inStock })} />
        </section>
      ) : null}

      {sections.includes("openNow") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Status</h3>
          <Row label="Open now" active={filters.openNow} onClick={() => patch({ openNow: !filters.openNow })} />
        </section>
      ) : null}

      {sections.includes("discount") ? (
        <section>
          <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted">Offers</h3>
          <Row label="On sale only" active={filters.discounted} onClick={() => patch({ discounted: !filters.discounted })} />
        </section>
      ) : null}

      <p className="border-t border-line pt-3 text-[10.5px] text-muted">
        {resultCount} {resultCount === 1 ? "result" : "results"} match your filters
      </p>
    </div>
  );
}

export function MobileFilterButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-forest lg:hidden"
    >
      <SlidersHorizontal className="size-3.5" /> Filters
      {count > 0 ? <span className="rounded-full bg-forest px-1.5 text-[10px] font-bold text-lime">{count}</span> : null}
    </button>
  );
}

export function FilterSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <button type="button" aria-label="Close filters" onClick={onClose} className="absolute inset-0 bg-forest/40 backdrop-blur-sm" />
      <div className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-3xl bg-white p-5 animate-pop">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-base font-semibold text-forest">Refine results</p>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-cream">
            <X className="size-4" />
          </button>
        </div>
        {children}
        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-11 w-full rounded-xl bg-forest text-sm font-semibold text-white"
        >
          Show results
        </button>
      </div>
    </div>
  );
}

export function SortControl<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { key: T; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.key === value) ?? options[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-forest"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <SlidersHorizontal className="size-3.5 text-muted" />
        <span className="text-muted">Sort:</span> {current.label}
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute right-0 top-[calc(100%+6px)] z-30 w-52 overflow-hidden rounded-xl border border-line bg-white p-1 shadow-lift animate-pop"
        >
          {options.map((option) => (
            <li key={option.key}>
              <button
                type="button"
                role="option"
                aria-selected={option.key === value}
                onMouseDown={() => {
                  onChange(option.key);
                  setOpen(false);
                }}
                className={clsx(
                  "w-full rounded-lg px-3 py-2 text-left text-[12px] transition",
                  option.key === value ? "bg-cream font-semibold text-forest" : "text-forest/70 hover:bg-cream",
                )}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

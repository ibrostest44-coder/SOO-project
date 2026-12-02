"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Search, Store as StoreIcon, Tag, UtensilsCrossed, X } from "lucide-react";
import { searchCatalog } from "@/lib/data";
import { money } from "@/lib/format";
import { useCity } from "@/lib/store/city";
import type { Category } from "@/lib/types";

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

export function SearchField({
  size = "md",
  placeholder = "Search restaurants, shops, products",
  initialValue = "",
  className,
  showSuggestions = true,
}: {
  size?: "md" | "lg";
  placeholder?: string;
  initialValue?: string;
  className?: string;
  showSuggestions?: boolean;
}) {
  const router = useRouter();
  const { city } = useCity();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = useMemo(() => (value.trim().length >= 2 ? searchCatalog(value, city.id) : null), [value, city.id]);

  const suggestions = useMemo(() => {
    if (!results) return [];
    return [
      ...results.stores.slice(0, 3).map((store) => ({
        key: `store-${store.id}`,
        href: `/stores/${store.slug}`,
        icon: <StoreIcon className="size-3.5" />,
        label: store.name,
        meta: `${store.cuisine} · ${store.prepMinutes} min`,
        image: store.logo,
      })),
      ...results.products.slice(0, 3).map((product) => ({
        key: `product-${product.id}`,
        href: `/products/${product.slug}`,
        icon: <Tag className="size-3.5" />,
        label: product.name,
        meta: money(product.price),
        image: product.image,
      })),
      ...(results.categories.length > 0
        ? [
            {
              key: `category-${results.categories[0].id}`,
              href: categoryHref(results.categories[0]),
              icon: <UtensilsCrossed className="size-3.5" />,
              label: results.categories[0].name,
              meta: "Category",
              image: results.categories[0].image,
            },
          ]
        : []),
    ];
  }, [results]);

  const go = (query: string) => {
    const next = query.trim();
    setOpen(false);
    inputRef.current?.blur();
    router.push(next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      router.push(suggestions[active].href);
      setOpen(false);
    }
  };

  const isOpen = open && showSuggestions && !!results && suggestions.length > 0;

  return (
    <div className={clsx("relative w-full", className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          go(value);
        }}
      >
        <Search
          className={clsx("pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted", size === "lg" ? "size-5" : "size-4")}
        />
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Search SOO"
          aria-expanded={isOpen}
          autoComplete="off"
          className={clsx(
            "w-full rounded-2xl border border-line bg-white text-forest placeholder:text-muted/80 transition focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10",
            size === "lg" ? "h-14 pl-12 pr-32 text-[15px]" : "h-11 pl-11 pr-24 text-sm",
          )}
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setActive(-1);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-[5.5rem] top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-cream hover:text-forest"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
        <button
          type="submit"
          className={clsx(
            "absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-green px-4 font-semibold text-white transition hover:bg-green-600",
            size === "lg" ? "h-11 text-sm" : "h-8 text-xs",
          )}
        >
          Search
        </button>
      </form>

      {isOpen ? (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift animate-pop">
          <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
            Suggestions
          </p>
          <ul>
            {suggestions.map((item, index) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition",
                    index === active ? "bg-cream" : "hover:bg-cream",
                  )}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream text-forest">
                    {item.image ? <img src={item.image} alt="" className="size-full object-cover" /> : item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-semibold text-forest">{item.label}</span>
                    <span className="block truncate text-[10.5px] text-muted">{item.meta}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => go(value)}
            className="mt-1 flex w-full items-center justify-between rounded-xl bg-forest px-3 py-2 text-[11.5px] font-semibold text-white"
          >
            See all results for “{value.trim()}”
            <ArrowRight className="size-3.5 text-lime" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bike, Heart, HelpCircle, LayoutGrid, Menu, Search, Tag, User, X, Zap } from "lucide-react";
import clsx from "clsx";
import { SooLogo } from "@/components/brand";
import { CitySelector } from "@/components/site/city-selector";
import { SearchField } from "@/components/site/search-field";
import { CartButton } from "@/components/site/cart-button";
import { AccountButton } from "@/components/site/account-button";
import { useCity } from "@/lib/store/city";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/restaurants", label: "Restaurants" },
  { href: "/grocery", label: "Grocery" },
  { href: "/shops", label: "Shops" },
  { href: "/categories", label: "Categories" },
];

const DRAWER = [
  { href: "/restaurants", label: "Restaurants", icon: Bike, hint: "Local kitchens, all day" },
  { href: "/grocery", label: "Grocery", icon: LayoutGrid, hint: "Fresh produce and essentials" },
  { href: "/shops", label: "Shops", icon: Tag, hint: "Electronics, fashion, pharmacy" },
  { href: "/categories", label: "All categories", icon: LayoutGrid, hint: "Twelve departments" },
  { href: "/favorites", label: "Favourites", icon: Heart, hint: "Saved places and products" },
  { href: "/deals", label: "Deals", icon: Zap, hint: "Live offers in your city" },
  { href: "/courier", label: "Courier", icon: Bike, hint: "Send a package across town" },
  { href: "/help", label: "Help centre", icon: HelpCircle, hint: "Delivery and payment questions" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { city } = useCity();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    setMobileSearch(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Dashboards own their own chrome.
  if (pathname.startsWith("/merchant") || pathname.startsWith("/rider") || pathname.startsWith("/admin")) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/85 backdrop-blur-xl">
      <div className="hidden bg-forest text-white md:block">
        <div className="container-page flex h-9 items-center justify-between text-[11.5px]">
          <p className="flex items-center gap-2 font-medium tracking-wide">
            <Zap className="size-3.5 text-lime" strokeWidth={2.5} />
            Dalbo. Soo gaar. — free delivery over $25 in {city.name}
          </p>
          <div className="flex items-center gap-5 text-white/70">
            <Link href="/help" className="transition hover:text-lime">Help centre</Link>
            <Link href="/merchant" className="transition hover:text-lime">Merchant portal</Link>
            <Link href="/rider" className="transition hover:text-lime">Become a rider</Link>
          </div>
        </div>
      </div>

      <div className="container-page">
        <div className="flex h-16 items-center gap-3 md:h-[72px]">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="flex size-9 items-center justify-center rounded-xl border border-line bg-white text-forest md:hidden"
          >
            <Menu className="size-4" />
          </button>

          <div className="hidden md:block">
            <SooLogo />
          </div>
          <div className="md:hidden">
            <SooLogo compact />
          </div>

          <div className="ml-3 hidden lg:block">
            <CitySelector />
          </div>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "rounded-lg px-3 py-2 text-[13.5px] font-semibold transition",
                    active ? "bg-forest text-white" : "text-forest/70 hover:bg-forest/5 hover:text-forest",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden flex-1 justify-end md:flex md:max-w-md lg:max-w-sm">
            <SearchField placeholder="Search SOO" />
          </div>

          <div className="ml-auto flex items-center gap-2 md:ml-3">
            <button
              type="button"
              onClick={() => setMobileSearch((open) => !open)}
              aria-label={mobileSearch ? "Close search" : "Open search"}
              className="flex size-9 items-center justify-center rounded-xl border border-line bg-white text-forest md:hidden"
            >
              {mobileSearch ? <X className="size-4" /> : <Search className="size-4" />}
            </button>
            <div className="lg:hidden">
              <CitySelector />
            </div>
            <CartButton />
            <div className="hidden md:block">
              <AccountButton />
            </div>
          </div>
        </div>

        {mobileSearch ? (
          <div className="pb-3 md:hidden">
            <SearchField placeholder={`Search in ${city.name}`} />
          </div>
        ) : null}

        <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pb-3 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                isActive(item.href) ? "border-forest bg-forest text-white" : "border-line bg-white text-forest/75",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-[70] md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-forest/45 backdrop-blur-sm" />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-lift animate-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <SooLogo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-2 text-muted transition hover:bg-cream hover:text-forest"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="border-b border-line px-5 py-4">
              <CitySelector />
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3">
              {DRAWER.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-cream"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-cream text-forest">
                    <item.icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold text-forest">{item.label}</span>
                    <span className="block truncate text-[11px] text-muted">{item.hint}</span>
                  </span>
                </Link>
              ))}
            </nav>

            <div className="border-t border-line p-4">
              <Link
                href="/account"
                className="flex items-center justify-center gap-2 rounded-xl bg-forest py-3 text-[13px] font-semibold text-white"
              >
                <User className="size-4" /> Your account
              </Link>
              <p className="mt-2.5 text-center text-[10.5px] text-muted">
                Dalbo. Soo gaar. · {city.name}, {city.country}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ReceiptText, Search, ShoppingBag, User } from "lucide-react";
import clsx from "clsx";
import { useCart } from "@/lib/store/cart";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/orders", label: "Orders", icon: ReceiptText },
  { href: "/account", label: "Account", icon: User },
];

export function MobileTabBar() {
  const pathname = usePathname();
  const { count } = useCart();
  if (pathname.startsWith("/merchant") || pathname.startsWith("/rider") || pathname.startsWith("/admin")) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="flex items-stretch">
        {TABS.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                className={clsx(
                  "relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition",
                  active ? "text-forest" : "text-muted",
                )}
              >
                <span className={clsx("relative flex size-9 items-center justify-center rounded-xl transition", active && "bg-lime/60")}>
                  <Icon className="size-[18px]" strokeWidth={active ? 2.4 : 1.9} />
                  {tab.href === "/cart" && count > 0 ? (
                    <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[9px] font-bold leading-4 text-lime">
                      {count}
                    </span>
                  ) : null}
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X, type LucideIcon } from "lucide-react";
import clsx from "clsx";
import { SooLogo } from "@/components/brand";
import { DemoBadge } from "@/components/ui/primitives";
import { useSession } from "@/lib/store/session";
import { useCity } from "@/lib/store/city";
import type { Role } from "@/lib/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export function DashboardShell({
  role,
  nav,
  children,
}: {
  role: Role;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut, isDemo } = useSession();
  const { city } = useCity();
  const [open, setOpen] = useState(false);

  const active = (href: string) => (href === nav[0]?.href ? pathname === href : pathname.startsWith(href));
  const current = nav.find((item) => active(item.href));

  const sidebar = (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex items-center justify-between px-5 py-5">
        <SooLogo tone="white" />
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-white/60 lg:hidden" aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>

      <div className="mx-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/40">{role} workspace</p>
        <p className="mt-0.5 truncate text-[12.5px] font-semibold">{user?.name ?? "Guest"}</p>
        <p className="truncate text-[10.5px] text-white/45">{city.name}, {city.country}</p>
      </div>

      <nav className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={clsx(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-medium transition",
              active(item.href) ? "bg-lime text-forest" : "text-white/65 hover:bg-white/8 hover:text-white",
            )}
          >
            <item.icon className="size-4" strokeWidth={1.9} />
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className={clsx("rounded-full px-1.5 py-0.5 text-[10px] font-bold", active(item.href) ? "bg-forest text-lime" : "bg-white/10 text-white/70")}>
                {item.badge}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link href="/" className="flex items-center justify-center rounded-xl border border-white/12 px-3 py-2 text-[11.5px] font-semibold text-white/70 transition hover:bg-white/10">
          Back to storefront
        </Link>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11.5px] font-semibold text-white/50 transition hover:text-white"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-cream">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 lg:block">{sidebar}</aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-forest/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative h-full w-64 animate-pop">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-cream/90 px-4 backdrop-blur-xl">
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-line bg-white p-2 lg:hidden" aria-label="Open menu">
            <Menu className="size-4 text-forest" />
          </button>
          <p className="text-[12.5px] font-semibold text-forest lg:hidden">{current?.label ?? "Dashboard"}</p>
          <div className="ml-auto flex items-center gap-2">
            {isDemo ? <DemoBadge label="Demo data" /> : null}
            <span className="hidden rounded-lg border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-forest/70 sm:block">
              {role === "admin" ? "All cities" : city.name}
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-forest text-[11px] font-bold text-lime">
              {(user?.name ?? "SOO").split(" ").map((part) => part[0]).slice(0, 2).join("")}
            </span>
          </div>
        </header>

        {isDemo ? (
          <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] text-amber-900">
            Demo workspace — actions update local state only. Connect Supabase to persist merchants, riders and orders.
          </p>
        ) : null}

        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}

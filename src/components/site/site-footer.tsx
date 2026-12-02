"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Apple, ArrowUpRight, Facebook, Instagram, Play } from "lucide-react";
import { SooLogo } from "@/components/brand";
import { CITIES } from "@/lib/cities";

const COLUMNS = [
  {
    title: "Order",
    links: [
      { label: "Restaurants", href: "/restaurants" },
      { label: "Groceries", href: "/grocery" },
      { label: "Shopping", href: "/shops" },
      { label: "Courier", href: "/courier" },
      { label: "Deals", href: "/deals" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About SOO", href: "/help#about" },
      { label: "Become a merchant", href: "/merchant" },
      { label: "Become a rider", href: "/rider" },
      { label: "Careers", href: "/help#careers" },
      { label: "Contact", href: "/help#contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", href: "/help" },
      { label: "How it works", href: "/help#how-it-works" },
      { label: "Track an order", href: "/orders" },
      { label: "Delivery zones", href: "/help#zones" },
      { label: "Frequently asked", href: "/help#faq" },
    ],
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/merchant") || pathname.startsWith("/rider") || pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 bg-forest text-white">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <SooLogo tone="white" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              SOO connects you to restaurants, shops and couriers in your city. One app, every errand — delivered.
            </p>
            <p className="mt-5 font-display text-lg font-semibold text-lime">Dalbo. Soo gaar.</p>
            <div className="mt-6 flex gap-2">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs text-white/70">
                <Apple className="size-4" /> App Store
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs text-white/70">
                <Play className="size-4" /> Google Play
              </span>
            </div>
            <p className="mt-2 text-[11px] text-white/40">Mobile apps are in development.</p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">{column.title}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/70 transition hover:text-lime">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-2">
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Cities</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <span
                  key={city.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-xs text-white/70"
                >
                  {city.name}, {city.country}
                  {city.status === "active" ? (
                    <span className="size-1.5 rounded-full bg-green" />
                  ) : (
                    <span className="text-[10px] uppercase tracking-wide text-white/35">soon</span>
                  )}
                </span>
              ))}
            </div>
          </div>
          <div className="md:text-right">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Follow</h3>
            <div className="mt-3 flex gap-2 md:justify-end">
              {[Instagram, Facebook].map((Icon, index) => (
                <span key={index} className="inline-flex size-9 items-center justify-center rounded-xl border border-white/12 text-white/70">
                  <Icon className="size-4" />
                </span>
              ))}
              <Link href="/help#contact" className="inline-flex items-center gap-1 rounded-xl border border-white/12 px-3 text-xs text-white/70 transition hover:text-lime">
                Talk to us <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11.5px] text-white/40 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} SOO Delivery Technologies. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/help#terms" className="transition hover:text-white/70">Terms</Link>
            <Link href="/help#privacy" className="transition hover:text-white/70">Privacy</Link>
            <Link href="/help#zones" className="transition hover:text-white/70">Delivery zones</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

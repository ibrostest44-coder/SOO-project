"use client";

import Link from "next/link";
import { ArrowRight, Bike, Clock3, MapPin, ShieldCheck, Star } from "lucide-react";
import { SearchField } from "@/components/site/search-field";
import { useCity } from "@/lib/store/city";

const SERVICES = [
  { label: "Food", slug: "food", emoji: "🍽️" },
  { label: "Groceries", slug: "grocery", emoji: "🥬" },
  { label: "Shopping", slug: "shopping", emoji: "🛍️" },
  { label: "Courier", slug: "courier", emoji: "📦" },
];

export function Hero() {
  const { city } = useCity();

  return (
    <section className="relative overflow-hidden bg-forest text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          background:
            "radial-gradient(60% 60% at 85% 10%, rgba(32,184,117,.35) 0%, transparent 60%), radial-gradient(40% 50% at 10% 90%, rgba(217,255,114,.16) 0%, transparent 65%)",
        }}
      />
      <div className="container-page relative">
        <div className="grid items-center gap-12 py-12 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11.5px] font-semibold text-lime">
              <MapPin className="size-3.5" /> Now delivering in {city.name} · {city.launchNote}
            </span>

            <h1 className="mt-5 font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[52px] lg:text-[60px]">
              Everything you need,
              <br />
              <span className="text-lime">delivered</span> in minutes.
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/65">
              Restaurants, groceries, shops and courier runs — from the places you love in {city.name}. One order,
              tracked from kitchen to your door.
            </p>

            <div className="mt-7 max-w-xl">
              <SearchField
                size="lg"
                placeholder={`Search food, groceries or a shop in ${city.name}`}
                className="[&_input]:border-white/15 [&_input]:bg-white/95 [&_input]:text-forest"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SERVICES.map((service) => (
                <Link
                  key={service.slug}
                  href={`/c/${service.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/80 transition hover:border-lime/40 hover:bg-white/10 hover:text-white"
                >
                  <span aria-hidden>{service.emoji}</span>
                  {service.label}
                </Link>
              ))}
            </div>

            <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-4">
              {[
                { label: "Average delivery", value: `${city.etaMinutes} min`, icon: Clock3 },
                { label: "Live merchants", value: "120+", icon: Bike },
                { label: "Orders delivered", value: "48k", icon: ShieldCheck },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-white/8 text-lime">
                    <stat.icon className="size-4" />
                  </span>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wide text-white/45">{stat.label}</dt>
                    <dd className="text-sm font-semibold">{stat.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-rise [animation-delay:120ms]">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10">
              <img
                src="/images/hero.jpg"
                alt="A SOO courier delivering a warm meal"
                className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent" />

              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-forest/80 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-lime text-forest">
                    <Bike className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/55">Order SOO-1042</p>
                    <p className="truncate text-sm font-semibold">Rider on the way · 9 min</p>
                    <div className="mt-2 flex gap-1">
                      {[1, 1, 1, 1, 0].map((filled, index) => (
                        <span
                          key={index}
                          className={`h-1 flex-1 rounded-full ${filled ? "bg-lime" : "bg-white/20"}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-2 top-6 rounded-2xl bg-white p-3 shadow-lift sm:-left-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-green/10">
                    <Star className="size-4 fill-green text-green" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-forest">4.9 average rating</p>
                    <p className="text-[10px] text-muted">2,400+ reviews</p>
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/deals"
              className="absolute -bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2.5 text-xs font-bold text-forest shadow-lift transition hover:brightness-95"
            >
              Today&apos;s deals <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

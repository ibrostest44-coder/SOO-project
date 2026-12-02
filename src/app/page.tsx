"use client";

import Link from "next/link";
import { ArrowRight, Clock3, MapPin, Sparkles } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { ServiceStrip } from "@/components/home/service-strip";
import { CategoryRail } from "@/components/home/category-rail";
import { PromoBanners } from "@/components/home/promo-banners";
import { HowItWorks } from "@/components/home/how-it-works";
import { PartnerCta } from "@/components/home/partner-cta";
import { StoreCard } from "@/components/site/store-card";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeader, Skeleton } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES, featuredStores, popularProducts, promosForCity, storeById } from "@/lib/data";
import { useCity } from "@/lib/store/city";

export default function HomePage() {
  const { city, isHydrated } = useCity();
  const foodCategories = CATEGORIES.filter((category) => category.service === "food").slice(0, 7);
  const featured = featuredStores(city.id).slice(0, 4);
  const popular = popularProducts(city.id, 8);
  const promos = promosForCity(city.id);

  return (
    <>
      <Hero />
      <ServiceStrip available={city.services} />

      {!isHydrated ? (
        <section className="container-page mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-2xl" />
          ))}
        </section>
      ) : city.status !== "active" ? (
        <section className="container-page mt-14">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <h2 className="font-display text-xl font-semibold text-forest">SOO is coming to {city.name}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-forest/70">
              We are onboarding merchants and riders in {city.name} right now. Switch to Borama to order today, or
              register your business to be first in line.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <ButtonLink href="/merchant" variant="dark" size="sm">Register a business</ButtonLink>
              <ButtonLink href="/restaurants" variant="secondary" size="sm">Order in Borama</ButtonLink>
            </div>
          </div>
        </section>
      ) : (
        <>
          <CategoryRail categories={foodCategories} />

          <section className="container-page mt-14">
            <SectionHeader
              eyebrow={`Featured in ${city.name}`}
              title="Local favourites, delivered fast"
              description="Hand-picked kitchens and shops with the best ratings this week."
              action={
                <Link href="/restaurants" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[13px] font-semibold text-forest transition hover:border-forest/20">
                  View all <ArrowRight className="size-3.5" />
                </Link>
              }
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((store, index) => (
                <StoreCard key={store.id} store={store} priority={index < 2} />
              ))}
            </div>
          </section>

          <PromoBanners promos={promos} />

          <section className="container-page mt-14">
            <SectionHeader
              eyebrow="Popular right now"
              title="Trending products"
              description="What people in your city are ordering today."
              action={
                <Link href="/search" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-green-600 hover:underline">
                  Browse everything <ArrowRight className="size-3.5" />
                </Link>
              }
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {popular.map((product) => {
                const store = storeById(product.storeId);
                if (!store) return null;
                return <ProductCard key={product.id} product={product} store={store} />;
              })}
            </div>
          </section>

          <HowItWorks />

          <section className="container-page mt-14 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Clock3, title: `${city.etaMinutes} minute average`, copy: `Median delivery time across ${city.zones.length} zones in ${city.name}.` },
              { icon: MapPin, title: "Zone-based pricing", copy: `Delivery from $${(city.delivery.baseFee / 100).toFixed(2)}. Fees are set per city by the operator.` },
              { icon: Sparkles, title: "Free delivery over $25", copy: "Pan-city offer on grocery and restaurant orders. Applied automatically." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-line bg-white p-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-cream text-forest">
                  <item.icon className="size-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-forest">{item.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{item.copy}</p>
              </div>
            ))}
          </section>

          <PartnerCta />
        </>
      )}
    </>
  );
}

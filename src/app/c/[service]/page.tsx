"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Bike } from "lucide-react";
import { StoreDiscovery } from "@/components/discovery/store-discovery";
import { ProductBrowser } from "@/components/discovery/product-browser";
import { STORE_SECTIONS } from "@/components/discovery/filters";
import { ButtonLink } from "@/components/ui/button";
import { CATEGORIES, productsByCategory, productsForStores, storesByCity } from "@/lib/data";
import { useCity } from "@/lib/store/city";
import type { ServiceKey } from "@/lib/types";

const META: Record<string, { title: string; copy: string; eyebrow: string }> = {
  food: { title: "Food delivery", copy: "Local kitchens, from breakfast to late-night grills.", eyebrow: "Order food" },
  grocery: { title: "Groceries", copy: "Fresh produce, water and household essentials, delivered.", eyebrow: "Grocery" },
  shopping: { title: "Shop local", copy: "Clothing, electronics and accessories from local shops.", eyebrow: "Shopping" },
};

function ServiceContent() {
  const params = useParams<{ service: string }>();
  const searchParams = useSearchParams();
  const { city } = useCity();
  const service = (params.service ?? "food") as ServiceKey;
  const categorySlug = searchParams.get("category");
  const category = CATEGORIES.find((item) => item.slug === categorySlug || item.id === categorySlug);

  if (service === "courier") {
    return (
      <div className="container-page py-16">
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <Bike className="mx-auto size-6 text-green-600" />
          <h1 className="mt-3 font-display text-2xl font-semibold text-forest">Send a package with SOO</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Courier runs have their own flow — pickup, drop-off and a live status trail.
          </p>
          <ButtonLink href="/courier" className="mt-5">Open courier</ButtonLink>
        </div>
      </div>
    );
  }

  const meta = META[service] ?? META.food;
  const stores = storesByCity(city.id, { service });
  const facets = CATEGORIES.filter((item) => item.service === service && item.group !== "department").map((item) => ({
    id: item.id,
    name: item.name,
  }));
  const products = category && category.group !== "department"
    ? productsByCategory(category.id, city.id)
    : productsForStores(stores);

  return (
    <div className="container-page py-8">
      <StoreDiscovery
        stores={stores}
        title={meta.title}
        eyebrow={meta.eyebrow}
        description={meta.copy}
        categories={facets}
        sections={STORE_SECTIONS}
      />

      <div className="mt-12">
        <ProductBrowser
          products={products}
          categories={facets}
          eyebrow="Individual items"
          title={`${category ? category.name : "Order by item"}`}
          description="Add products straight to your basket from any shop in your city."
          initialCategoryId={category && category.group !== "department" ? category.id : null}
        />
      </div>

      <p className="mt-8 text-center text-[11.5px] text-muted">
        Looking for something else? <Link href="/categories" className="font-semibold text-green-600 hover:underline">Browse all categories</Link>
      </p>
    </div>
  );
}

export default function ServicePage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="skeleton h-64 rounded-2xl" /></div>}>
      <ServiceContent />
    </Suspense>
  );
}

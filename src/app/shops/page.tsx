"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StoreDiscovery } from "@/components/discovery/store-discovery";
import { ProductBrowser } from "@/components/discovery/product-browser";
import { STORE_SECTIONS } from "@/components/discovery/filters";
import { DEPARTMENTS, productsForStores, shopsFor } from "@/lib/data";
import { useCity } from "@/lib/store/city";

const SHOP_DEPARTMENTS = DEPARTMENTS.filter((category) =>
  ["dept_electronics", "dept_fashion", "dept_beauty", "dept_pharmacy", "dept_gifts"].includes(category.id),
);

function ShopsContent() {
  const { city } = useCity();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const stores = shopsFor(city.id);
  const products = productsForStores(stores);

  return (
    <div className="container-page py-8">
      <StoreDiscovery
        stores={stores}
        title="Shops in your city"
        eyebrow={`Local shopping in ${city.name}`}
        description="Electronics, fashion, beauty, pharmacy and gifts from shops that deliver to your door."
        categories={SHOP_DEPARTMENTS.map((item) => ({ id: item.id, name: item.name }))}
        categoryLabel="Shop type"
        sections={STORE_SECTIONS}
        emptyTitle="No shops match those filters"
      />

      <div className="mt-12">
        <ProductBrowser
          products={products}
          categories={SHOP_DEPARTMENTS.map((item) => ({ id: item.id, name: item.name }))}
          eyebrow="Shop products"
          title="Everything in stock"
          description="Browse products across every SOO shop. Filter by price, rating and availability."
          initialCategoryId={category}
        />
      </div>
    </div>
  );
}

export default function ShopsPage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="skeleton h-64 rounded-2xl" /></div>}>
      <ShopsContent />
    </Suspense>
  );
}

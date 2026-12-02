"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock3, ShoppingBasket, Sparkles } from "lucide-react";
import { StoreDiscovery } from "@/components/discovery/store-discovery";
import { ProductBrowser } from "@/components/discovery/product-browser";
import { STORE_SECTIONS } from "@/components/discovery/filters";
import { GROCERY_CATEGORIES, groceriesFor, productsForStores } from "@/lib/data";
import { useCity } from "@/lib/store/city";

function GroceryContent() {
  const { city } = useCity();
  const searchParams = useSearchParams();
  const aisle = searchParams.get("aisle");
  const stores = groceriesFor(city.id);
  const products = productsForStores(stores);
  const aisles = GROCERY_CATEGORIES.map((category) => ({ id: category.id, name: category.name }));

  return (
    <div className="container-page py-8">
      <header className="rounded-[1.75rem] bg-forest px-6 py-8 text-white md:px-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-lime">Groceries in {city.name}</p>
        <h1 className="mt-2 font-display text-[30px] font-semibold leading-tight md:text-[40px]">
          The weekly shop, without the queue
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">
          Fresh produce, rice and grains, cooking essentials and household basics from {stores.length} stores — picked,
          packed and delivered in about 30 minutes.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Clock3 className="size-3.5 text-lime" /> {city.etaMinutes} min average</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><ShoppingBasket className="size-3.5 text-lime" /> {products.length} products</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"><Sparkles className="size-3.5 text-lime" /> Free delivery over $25</span>
        </div>
      </header>

      <div className="mt-8">
        <StoreDiscovery
          stores={stores}
          title="Grocery stores"
          eyebrow="Shop by store"
          description="Pick a store to browse its full range, or filter by what you need below."
          categories={[
            { id: "aisle_fruits", name: "Fruit & veg" },
            { id: "aisle_rice", name: "Rice & grains" },
            { id: "aisle_dairy", name: "Dairy" },
            { id: "aisle_drinks", name: "Drinks" },
            { id: "dept_bakery", name: "Bakery" },
            { id: "aisle_household", name: "Household" },
          ]}
          categoryLabel="Aisle"
          sections={STORE_SECTIONS}
          emptyTitle="No grocery stores match those filters"
        />
      </div>

      <div id="aisles" className="mt-12 scroll-mt-28">
        <ProductBrowser
          products={products}
          categories={aisles}
          eyebrow="Every aisle"
          title="Grocery products"
          description="Search across all stores or tap an aisle. Prices update live as you filter."
          initialCategoryId={aisle}
        />
      </div>

      <p className="mt-8 text-center text-[11.5px] text-muted">
        Buying for a business?{" "}
        <Link href="/help#contact" className="font-semibold text-green-600 hover:underline">Talk to our team</Link> about bulk orders.
      </p>
    </div>
  );
}

export default function GroceryPage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="skeleton h-64 rounded-2xl" /></div>}>
      <GroceryContent />
    </Suspense>
  );
}

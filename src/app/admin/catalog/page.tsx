"use client";

import { useState } from "react";
import { PageHeader, Panel, DataTable } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { CATEGORIES, STORES } from "@/lib/data/catalog";
import { PRODUCTS } from "@/lib/data/products";
import { money } from "@/lib/format";
import { useToast } from "@/lib/store/toast";

export default function AdminCatalogPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"products" | "stores" | "categories">("products");

  return (
    <div>
      <PageHeader title="Catalog" description={`${PRODUCTS.length} products · ${STORES.length} merchants · ${CATEGORIES.length} categories`} />

      <div className="mb-4 flex gap-1 rounded-xl border border-line bg-white p-1">
        {(["products", "stores", "categories"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-lg px-3 py-1.5 text-[11.5px] font-semibold capitalize transition ${tab === value ? "bg-forest text-white" : "text-forest/60 hover:bg-cream"}`}
          >
            {value}
          </button>
        ))}
      </div>

      {tab === "products" ? (
        <Panel title="All products">
          <DataTable
            columns={["Product", "Merchant", "Category", "Price", "Availability"]}
            rows={PRODUCTS.map((product) => [
              <span key="name" className="flex items-center gap-2.5">
                <img src={product.image} alt="" className="size-8 rounded-lg object-cover" />
                <span className="font-medium text-forest">{product.name}</span>
              </span>,
              <span key="store" className="text-[11.5px] text-muted">{STORES.find((store) => store.id === product.storeId)?.name}</span>,
              <Badge key="cat" tone="neutral">{CATEGORIES.find((category) => category.id === product.categoryId)?.name}</Badge>,
              <span key="price" className="font-semibold">{money(product.price)}</span>,
              <Badge key="avail" tone={product.isAvailable ? "green" : "red"}>{product.isAvailable ? "Available" : "Hidden"}</Badge>,
            ])}
          />
        </Panel>
      ) : null}

      {tab === "stores" ? (
        <Panel title="Merchants & shops">
          <DataTable
            columns={["Store", "Service", "City", "Rating", "Delivery", "Status"]}
            rows={STORES.map((store) => [
              <span key="name" className="flex items-center gap-2.5">
                <img src={store.image} alt="" className="size-8 rounded-lg object-cover" />
                <span>
                  <span className="block font-medium text-forest">{store.name}</span>
                  <span className="block text-[10.5px] text-muted">{store.address}</span>
                </span>
              </span>,
              <span key="service" className="capitalize text-[11.5px]">{store.service}</span>,
              <span key="city" className="text-[11.5px] text-muted">Borama</span>,
              <span key="rating" className="font-semibold">{store.rating.toFixed(1)}</span>,
              <span key="delivery" className="text-[11.5px]">{money(store.deliveryFee)} · {store.prepMinutes}m</span>,
              <Badge key="status" tone={store.isOpen ? "green" : "neutral"}>{store.isOpen ? "Open" : "Closed"}</Badge>,
            ])}
          />
        </Panel>
      ) : null}

      {tab === "categories" ? (
        <div id="categories">
          <Panel title="Categories" description="Ordering within a service">
            <ul className="grid gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((category) => (
                <li key={category.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[12.5px] font-semibold text-forest">{category.name}</p>
                    <Badge tone="neutral">{category.service}</Badge>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-muted">{category.description}</p>
                  <button type="button" onClick={() => toast({ title: `${category.name} updated`, description: "Category write requires admin role in connected mode.", tone: "info" })} className="mt-2 text-[10.5px] font-semibold text-green-600">
                    Edit category
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}

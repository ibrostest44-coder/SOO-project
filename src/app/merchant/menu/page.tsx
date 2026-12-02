"use client";

import { useMemo, useState } from "react";
import { Plus, Save, Search } from "lucide-react";
import { DataTable, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { MENU_CATEGORIES } from "@/lib/data/catalog";
import { PRODUCTS } from "@/lib/data/products";
import { merchantContext } from "@/lib/dashboard";
import { money } from "@/lib/format";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Product } from "@/lib/types";

export default function MerchantMenuPage() {
  const { user } = useSession();
  const { toast } = useToast();
  const { merchant, products } = merchantContext(user?.merchantId);
  const [items, setItems] = useState<Product[]>(products);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState({ name: "", price: "", category: MENU_CATEGORIES[0].id });

  const categorised = useMemo(() => {
    return items
      .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
      .map((item) => ({ ...item }));
  }, [items, query]);

  const updateItem = (id: string, patch: Partial<Product>) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addProduct = () => {
    const price = Math.round(Number(draft.price.replace(/[^0-9.]/g, "")) * 100);
    if (!draft.name.trim() || !price) {
      toast({ title: "Add a name and price", tone: "error" });
      return;
    }
    const product: Product = {
      id: `prod_new_${Date.now()}`,
      slug: `new-${Date.now()}`,
      storeId: merchant.storeId,
      name: draft.name,
      description: "Newly added by the merchant.",
      categoryId: draft.category,
      price,
      image: PRODUCTS.find((item) => item.storeId === merchant.storeId)?.image ?? "/images/restaurant-grill.jpg",
      isPopular: false,
      isAvailable: true,
      rating: 4.5,
    };
    setItems((current) => [product, ...current]);
    setDraft({ name: "", price: "", category: MENU_CATEGORIES[0].id });
    toast({ title: `${product.name} added`, description: "Visible on your storefront immediately in demo mode." });
  };

  return (
    <div>
      <PageHeader
        title="Menu & products"
        description={`${items.length} products · prices shown to customers in USD`}
        actions={
          <Button size="sm" onClick={() => toast({ title: "Menu saved", description: "Connected mode writes to the products table." })}>
            <Save className="size-3.5" /> Save changes
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr] xl:items-start">
        <Panel
          title="Products"
          actions={
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search menu"
                className="h-8 w-40 rounded-lg border border-line bg-white pl-8 pr-2 text-[11.5px] focus:border-green focus:outline-none"
              />
            </div>
          }
        >
          <DataTable
            columns={["Product", "Category", "Price", "Available", ""]}
            empty="No products match your search."
            rows={categorised.map((product) => [
              <span key="name" className="flex items-center gap-2.5">
                <img src={product.image} alt="" className="size-8 rounded-lg object-cover" />
                <span>
                  <span className="block font-semibold text-forest">{product.name}</span>
                  <span className="block text-[10.5px] text-muted">{product.isPopular ? "Popular" : product.unit ?? "Unit"}</span>
                </span>
              </span>,
              <Badge key="cat" tone="neutral">{MENU_CATEGORIES.find((category) => category.id === product.categoryId)?.name ?? "Other"}</Badge>,
              <span key="price" className="flex items-center gap-1">
                <span className="text-[11px] text-muted">$</span>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={(product.price / 100).toString()}
                  onChange={(event) => updateItem(product.id, { price: Math.round(Number(event.target.value || 0) * 100) })}
                  className="h-8 w-20 rounded-lg border border-line px-2 text-[12px] focus:border-green focus:outline-none"
                  aria-label={`Price for ${product.name}`}
                />
              </span>,
              <button
                key="available"
                type="button"
                onClick={() => updateItem(product.id, { isAvailable: !product.isAvailable })}
                className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${product.isAvailable ? "bg-green" : "bg-line"}`}
                aria-label={`Toggle availability for ${product.name}`}
              >
                <span className={`size-5 rounded-full bg-white transition ${product.isAvailable ? "translate-x-5" : ""}`} />
              </button>,
              <span key="status" className="text-[11px] font-semibold text-forest/50">{product.isAvailable ? "On sale" : "Hidden"}</span>,
            ])}
          />
        </Panel>

        <Panel title="Add a product" description="Creates a draft item on your menu">
          <div className="space-y-3 p-4">
            <div>
              <label htmlFor="product-name" className="mb-1 block text-[11.5px] font-semibold text-forest">Name</label>
              <input
                id="product-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Chicken suqaar"
                className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
              />
            </div>
            <div>
              <label htmlFor="product-price" className="mb-1 block text-[11.5px] font-semibold text-forest">Price (USD)</label>
              <input
                id="product-price"
                value={draft.price}
                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                placeholder="7.50"
                inputMode="decimal"
                className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
              />
            </div>
            <div>
              <label htmlFor="product-category" className="mb-1 block text-[11.5px] font-semibold text-forest">Category</label>
              <select
                id="product-category"
                value={draft.category}
                onChange={(event) => setDraft({ ...draft, category: event.target.value })}
                className="h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] focus:border-green focus:outline-none"
              >
                {MENU_CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <Button className="w-full" onClick={addProduct}>
              <Plus className="size-4" /> Add product
            </Button>
            <p className="text-[10.5px] leading-relaxed text-muted">
              Upload logos and product photos from the settings page. Demo edits live in this session; connect Supabase
              to persist them.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

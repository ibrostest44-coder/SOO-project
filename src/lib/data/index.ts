import type { Category, Product, ServiceKey, Store } from "../types";
import { CATEGORIES, DEPARTMENTS, GROCERY_CATEGORIES, MENU_CATEGORIES } from "./categories";
import { STORES } from "./catalog";
import { PRODUCTS } from "./products";
import { PROMOS, promosForCity } from "./promos";

export { CATEGORIES, DEPARTMENTS, GROCERY_CATEGORIES, MENU_CATEGORIES, STORES, PRODUCTS, PROMOS, promosForCity };

// ---------- categories ----------
export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug || category.id === slug);
}

export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

/** Menu sections for restaurants (excludes the browse departments). */
export function categoriesForService(service: ServiceKey): Category[] {
  return CATEGORIES.filter((category) => category.service === service && category.group !== "department").sort(
    (a, b) => a.order - b.order,
  );
}

export function departmentCount(categoryId: string, cityId?: string): number {
  const stores = STORES.filter(
    (store) => store.categoryIds.includes(categoryId) && (!cityId || store.cityIds.includes(cityId)),
  );
  return stores.length;
}

// ---------- stores ----------
export function storesByCity(cityId: string, options: { service?: ServiceKey; categoryId?: string } = {}): Store[] {
  return STORES.filter(
    (store) =>
      store.cityIds.includes(cityId) &&
      (!options.service || store.service === options.service) &&
      (!options.categoryId || store.categoryIds.includes(options.categoryId)),
  );
}

export const restaurantsFor = (cityId: string) => storesByCity(cityId, { service: "food" });
export const groceriesFor = (cityId: string) => storesByCity(cityId, { service: "grocery" });
export const shopsFor = (cityId: string) => storesByCity(cityId, { service: "shopping" });

export function cuisinesFor(cityId: string, service?: ServiceKey): string[] {
  const values = storesByCity(cityId, { service }).map((store) => store.cuisine);
  return Array.from(new Set(values)).sort();
}

export function storeBySlug(slug: string): Store | undefined {
  return STORES.find((store) => store.slug === slug || store.id === slug);
}

export function storeById(id: string): Store | undefined {
  return STORES.find((store) => store.id === id);
}

export function featuredStores(cityId: string): Store[] {
  return storesByCity(cityId).filter((store) => store.isFeatured);
}

// ---------- products ----------
export function productsByStore(storeId: string): Product[] {
  return PRODUCTS.filter((product) => product.storeId === storeId);
}

export function productsByCategory(categoryId: string, cityId?: string): Product[] {
  return PRODUCTS.filter((product) => {
    if (product.categoryId !== categoryId) return false;
    if (!cityId) return true;
    return storeById(product.storeId)?.cityIds.includes(cityId) ?? false;
  });
}

export function productBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug || product.id === slug);
}

export function productById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function productsForCity(cityId: string): Product[] {
  return PRODUCTS.filter((product) => storeById(product.storeId)?.cityIds.includes(cityId));
}

export function popularProducts(cityId: string, limit = 8): Product[] {
  return productsForCity(cityId)
    .filter((product) => product.isPopular)
    .slice(0, limit);
}

export function relatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter((candidate) => candidate.storeId === product.storeId && candidate.id !== product.id).slice(0, limit);
}

/** Products for a list of stores, used by the grocery and shopping browsers. */
export function productsForStores(stores: Store[]): Product[] {
  const ids = new Set(stores.map((store) => store.id));
  return PRODUCTS.filter((product) => ids.has(product.storeId));
}

// ---------- search ----------
export interface SearchResults {
  stores: Store[];
  products: Product[];
  categories: Category[];
}

const haystack = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ").toLowerCase();

/**
 * Single search entry point for the header suggestions and the results page.
 * Ranks exact name matches first, then prefix matches, then description hits.
 */
export function searchCatalog(query: string, cityId: string): SearchResults {
  const needle = query.trim().toLowerCase();
  if (!needle) return { stores: [], products: [], categories: [] };

  const cityStores = storesByCity(cityId);
  const cityStoreIds = new Set(cityStores.map((store) => store.id));

  const score = (blob: string, name: string) => {
    if (name.toLowerCase() === needle) return 3;
    if (name.toLowerCase().startsWith(needle)) return 2;
    if (blob.includes(needle)) return 1;
    return 0;
  };

  const stores = cityStores
    .map((store) => ({
      store,
      score: score(haystack(store.name, store.tagline, store.description, store.cuisine, ...store.tags), store.name),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.store.rating - a.store.rating)
    .map((entry) => entry.store);

  const products = PRODUCTS.filter((product) => cityStoreIds.has(product.storeId))
    .map((product) => {
      const store = storeById(product.storeId);
      return {
        product,
        score: score(
          haystack(product.name, product.description, store?.name, store?.cuisine, categoryById(product.categoryId)?.name),
          product.name,
        ),
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.product.isPopular) - Number(a.product.isPopular))
    .slice(0, 24)
    .map((entry) => entry.product);

  const categories = CATEGORIES.filter((category) =>
    haystack(category.name, category.description).includes(needle),
  ).slice(0, 8);

  return { stores, products, categories };
}

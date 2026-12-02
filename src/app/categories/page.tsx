"use client";

import { CategoryGrid } from "@/components/discovery/category-grid";
import { DEPARTMENTS, departmentCount, STORES } from "@/lib/data";
import { useCity } from "@/lib/store/city";
import type { Category } from "@/lib/types";

function hrefFor(category: Category): string {
  switch (category.id) {
    case "dept_restaurants":
      return "/restaurants";
    case "dept_groceries":
      return "/grocery";
    case "dept_electrics":
      return "/shops?category=dept_electronics";
    case "dept_electronics":
      return "/shops?category=dept_electronics";
    case "dept_fashion":
    case "dept_beauty":
    case "dept_pharmacy":
    case "dept_gifts":
      return `/shops?category=${category.id}`;
    case "dept_fruits":
      return "/grocery?aisle=aisle_fruits";
    case "dept_drinks":
      return "/grocery?aisle=aisle_drinks";
    case "dept_bakery":
      return "/grocery?aisle=dept_bakery";
    case "dept_household":
      return "/grocery?aisle=aisle_household";
    default:
      return "/shops";
  }
}

export default function CategoriesPage() {
  const { city } = useCity();
  const counts = Object.fromEntries(
    DEPARTMENTS.map((category) => {
      const direct = departmentCount(category.id, city.id);
      if (direct > 0) return [category.id, direct];
      // Department tiles that map to a whole service show the service count.
      if (category.id === "dept_restaurants") return [category.id, STORES.filter((store) => store.service === "food" && store.cityIds.includes(city.id)).length];
      if (category.id === "dept_groceries" || category.id.startsWith("dept_fruits") || category.id === "dept_drinks" || category.id === "dept_bakery" || category.id === "dept_household") {
        return [category.id, STORES.filter((store) => store.service === "grocery" && store.cityIds.includes(city.id)).length];
      }
      if (category.id === "dept_general") {
        return [category.id, STORES.filter((store) => store.service === "shopping" && store.cityIds.includes(city.id)).length];
      }
      return [category.id, 0];
    }),
  );

  return (
    <div className="container-page py-8">
      <header className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-green-600">Browse everything</p>
        <h1 className="mt-1.5 font-display text-[30px] font-semibold leading-tight text-forest md:text-[40px]">
          What do you need today?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Twelve departments, one delivery network. Pick a category to see the shops and products delivering in {city.name}.
        </p>
      </header>

      <div className="mt-7">
        <CategoryGrid categories={DEPARTMENTS} counts={counts} hrefFor={hrefFor} />
      </div>

      <section className="mt-12 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-forest">Looking for something specific?</h2>
        <p className="mt-1 text-[12.5px] text-muted">
          Search across every shop, restaurant and product. Results filter as you type.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            { label: "Burgers & pizza", href: "/search?q=burger" },
            { label: "Fresh fruit", href: "/search?q=fruit" },
            { label: "Phone accessories", href: "/search?q=phone" },
            { label: "Baby & pharmacy", href: "/shops?category=dept_pharmacy" },
            { label: "Birthday gifts", href: "/shops?category=dept_gifts" },
            { label: "Water delivery", href: "/search?q=water" },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-xl border border-line px-3 py-2.5 text-[12px] font-semibold text-forest transition hover:border-green/40 hover:bg-green/5"
            >
              {link.label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

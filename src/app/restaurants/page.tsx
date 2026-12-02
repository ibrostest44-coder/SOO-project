"use client";

import { Sparkles, Utensils } from "lucide-react";
import { StoreDiscovery } from "@/components/discovery/store-discovery";
import { STORE_SECTIONS } from "@/components/discovery/filters";
import { cuisinesFor, restaurantsFor, STORES } from "@/lib/data";
import { useCity } from "@/lib/store/city";

export default function RestaurantsPage() {
  const { city } = useCity();
  const restaurants = restaurantsFor(city.id);
  const cuisines = cuisinesFor(city.id, "food");

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-stretch gap-3 rounded-2xl border border-line bg-white p-4">
        <div className="flex flex-1 items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-green/10 text-green-600">
            <Utensils className="size-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-semibold text-forest">{restaurants.length} restaurants in {city.name}</p>
            <p className="text-[11px] text-muted">Average delivery {city.etaMinutes} min · {cuisines.length} cuisines</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-cream px-3 py-2 text-[11px] text-forest/70">
          <Sparkles className="size-3.5 text-green-600" />
          Featured kitchens are ranked first
        </div>
      </div>

      <StoreDiscovery
        stores={STORES.filter((store) => store.service === "food" && store.cityIds.includes(city.id))}
        title="Restaurants near you"
        eyebrow={`Order food in ${city.name}`}
        description="Every kitchen on SOO, filtered by cuisine, rating, delivery time and fee. Open a restaurant to browse its full menu."
        categories={cuisines.map((cuisine) => ({ id: `cuisine:${cuisine}`, name: cuisine }))}
        categoryLabel="Cuisine"
        sections={STORE_SECTIONS}
        emptyTitle="No restaurants match those filters"
        emptyDescription="Try a different cuisine, allow a longer delivery time, or clear the filters."
      />
    </div>
  );
}

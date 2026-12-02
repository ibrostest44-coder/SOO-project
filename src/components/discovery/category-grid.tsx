import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/site/category-icon";
import type { Category } from "@/lib/types";

export function CategoryGrid({
  categories,
  counts,
  hrefFor,
}: {
  categories: Category[];
  counts?: Record<string, number>;
  hrefFor: (category: Category) => string;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={hrefFor(category)}
          className="group relative overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:shadow-lift"
        >
          <div className="relative aspect-[5/3] overflow-hidden bg-cream">
            {category.image ? (
              <img
                src={category.image}
                alt=""
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
              />
            ) : (
              <div className="size-full bg-gradient-to-br from-forest to-forest-700" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-forest/75 via-forest/15 to-transparent" />
            <span className="absolute left-3 top-3 flex size-8 items-center justify-center rounded-lg bg-white/95 text-forest backdrop-blur">
              <CategoryIcon name={category.icon} className="size-4" />
            </span>
            <div className="absolute inset-x-3 bottom-3 text-white">
              <h3 className="text-[13.5px] font-semibold leading-tight">{category.name}</h3>
              <p className="text-[10.5px] text-white/70">
                {counts && counts[category.id] !== undefined
                  ? `${counts[category.id]} ${counts[category.id] === 1 ? "shop" : "shops"}`
                  : category.description}
              </p>
            </div>
            <ArrowUpRight className="absolute right-3 top-3 size-4 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime" />
          </div>
        </Link>
      ))}
    </div>
  );
}

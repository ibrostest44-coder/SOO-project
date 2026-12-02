import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/site/category-icon";
import { SectionHeader } from "@/components/ui/primitives";
import type { Category } from "@/lib/types";

export function CategoryRail({ categories }: { categories: Category[] }) {
  return (
    <section className="container-page mt-14">
      <SectionHeader
        eyebrow="Browse by mood"
        title="What are you craving?"
        description="Every category is served by local kitchens and shops, ranked by rating and speed."
      />
      <div className="no-scrollbar -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2 md:grid md:grid-cols-4 md:gap-3 lg:grid-cols-7">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/c/${category.service}?category=${category.slug}`}
            className="group flex min-w-[8.5rem] flex-col items-center gap-2.5 rounded-2xl border border-line bg-white px-3 py-5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-green/40 hover:shadow-soft md:min-w-0"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-cream text-forest transition group-hover:bg-lime">
              <CategoryIcon name={category.icon} className="size-5" />
            </span>
            <span className="text-[12.5px] font-semibold text-forest">{category.name}</span>
            <span className="text-[10.5px] leading-tight text-muted">{category.description}</span>
          </Link>
        ))}
      </div>
      <Link href="/restaurants" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-green-600 hover:underline">
        See all categories <ArrowRight className="size-3.5" />
      </Link>
    </section>
  );
}

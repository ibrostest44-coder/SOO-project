import Link from "next/link";
import { ArrowUpRight, Bike, Package, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { ServiceKey } from "@/lib/types";

const SERVICES: { key: ServiceKey; title: string; copy: string; href: string; icon: typeof Bike; tint: string }[] = [
  {
    key: "food",
    title: "Food delivery",
    copy: "Breakfast, lunch, dinner and late-night cravings from local kitchens.",
    href: "/restaurants",
    icon: UtensilsCrossed,
    tint: "bg-green/10 text-green-600",
  },
  {
    key: "grocery",
    title: "Groceries",
    copy: "Fresh produce, water, and household essentials to your door.",
    href: "/grocery",
    icon: ShoppingBag,
    tint: "bg-lime/40 text-forest",
  },
  {
    key: "shopping",
    title: "Shop local",
    copy: "Clothing, electronics and accessories from Borama's best shops.",
    href: "/shops",
    icon: Package,
    tint: "bg-forest/8 text-forest",
  },
  {
    key: "courier",
    title: "Courier",
    copy: "Send a package or document across the city, tracked end to end.",
    href: "/courier",
    icon: Bike,
    tint: "bg-sky-50 text-sky-700",
  },
];

export function ServiceStrip({ available }: { available: ServiceKey[] }) {
  return (
    <section className="container-page -mt-8 md:-mt-10">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.filter((service) => available.includes(service.key)).map((service) => (
          <Link
            key={service.key}
            href={service.href}
            className="group flex flex-col rounded-2xl border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-forest/15 hover:shadow-soft"
          >
            <div className="flex items-start justify-between">
              <span className={`flex size-11 items-center justify-center rounded-xl ${service.tint}`}>
                <service.icon className="size-5" strokeWidth={1.8} />
              </span>
              <ArrowUpRight className="size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
            </div>
            <h3 className="mt-4 text-[15px] font-semibold text-forest">{service.title}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{service.copy}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

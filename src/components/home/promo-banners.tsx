import Link from "next/link";
import { ArrowUpRight, Ticket } from "lucide-react";
import type { Promo } from "@/lib/types";

const TONES: Record<Promo["tone"], string> = {
  forest: "bg-forest text-white",
  green: "bg-green text-white",
  lime: "bg-lime text-forest",
};

export function PromoBanners({ promos }: { promos: Promo[] }) {
  if (!promos.length) return null;
  return (
    <section className="container-page mt-14">
      <div className="grid gap-3 md:grid-cols-3">
        {promos.slice(0, 3).map((promo, index) => (
          <Link
            key={promo.id}
            href={promo.service === "courier" ? "/courier" : `/deals`}
            className={`group relative overflow-hidden rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1 ${TONES[promo.tone]}`}
          >
            <div className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-12 right-10 size-24 rounded-full bg-white/5" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em]">
                <Ticket className="size-3" /> {promo.code}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold leading-tight">{promo.title}</h3>
              <p className={`mt-1.5 text-[12.5px] ${index === 2 ? "text-forest/70" : "text-white/70"}`}>{promo.subtitle}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold">
                Order now <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

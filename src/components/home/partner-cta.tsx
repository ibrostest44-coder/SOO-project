import Link from "next/link";
import { ArrowRight, Store, Bike } from "lucide-react";

export function PartnerCta() {
  return (
    <section className="container-page mt-16 grid gap-4 md:grid-cols-2">
      <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-white p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-green/8" />
        <span className="flex size-11 items-center justify-center rounded-xl bg-green/10 text-green-600">
          <Store className="size-5" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-forest">Grow your restaurant or shop</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
          Join SOO's merchant network and reach thousands of customers. Manage your menu, orders and payouts from one
          dashboard.
        </p>
        <Link
          href="/merchant"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
        >
          Open merchant dashboard <ArrowRight className="size-4" />
        </Link>
      </div>

      <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-lime p-8">
        <div className="pointer-events-none absolute -bottom-12 -left-10 size-40 rounded-full bg-forest/5" />
        <span className="flex size-11 items-center justify-center rounded-xl bg-forest text-lime">
          <Bike className="size-5" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-forest">Earn on your own schedule</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-forest/70">
          Riders keep 100% of tips and get paid weekly. Accept deliveries in your zone, navigate with maps and track
          your earnings live.
        </p>
        <Link
          href="/rider"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
        >
          Rider dashboard <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

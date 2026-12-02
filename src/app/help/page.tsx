"use client";

import Link from "next/link";
import { ChevronDown, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { money } from "@/lib/format";
import { useCity } from "@/lib/store/city";

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Most orders arrive in 20–35 minutes depending on the shop and your zone. The exact ETA is shown before you pay and is tracked live on the order page.",
  },
  {
    q: "What does delivery cost?",
    a: "Each city has its own base fee, per-kilometre rate and zones. You will always see the delivery fee for your zone at checkout before confirming. Orders above the free-delivery threshold ship free.",
  },
  {
    q: "Which payment methods can I use?",
    a: "Cash on delivery is always available. Mobile money appears automatically once a provider is configured for your city. Card payments are shown only when a card provider is active.",
  },
  {
    q: "Can I cancel an order?",
    a: "Yes — while the order is pending, confirmed or being prepared. Once a rider is assigned, contact support and we will help you arrange a return.",
  },
  {
    q: "How do I become a merchant?",
    a: "Open the merchant portal and register your business. Our city team verifies your licence and menu, then activates your storefront. You keep control of products, prices and availability.",
  },
  {
    q: "How do I become a rider?",
    a: "Apply from the rider page with your ID and vehicle details. After approval you can go online, accept deliveries in your zone and track your earnings.",
  },
  {
    q: "Is SOO available outside Borama?",
    a: "Borama is live today. Hargeisa, Berbera and Mogadishu are configured and awaiting activation. Every city has its own zones, fees and merchant list — no rebuild required.",
  },
  {
    q: "What if my order is wrong or cold?",
    a: "Report it from the order page or contact support within two hours. Refunds are issued to the original payment method, or as a SOO credit for cash orders.",
  },
];

export default function HelpPage() {
  const { city } = useCity();

  return (
    <div className="container-page py-8">
      <header className="rounded-[1.75rem] bg-forest px-6 py-10 text-white md:px-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-lime">Help centre</p>
        <h1 className="mt-2 max-w-2xl font-display text-[30px] font-semibold leading-tight md:text-[40px]">
          How can we help you today?
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">
          Answers about delivery, payments, merchant onboarding and rider payouts — plus a human on WhatsApp during
          opening hours.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="#faq" className="rounded-xl bg-lime px-4 py-2.5 text-xs font-bold text-forest">Browse FAQ</Link>
          <Link href="#contact" className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white/80 transition hover:bg-white/10">Contact support</Link>
          <ButtonLink href="/orders" variant="ghost" size="sm" className="text-white/80 hover:bg-white/10">Track an order</ButtonLink>
        </div>
      </header>

      <section id="how-it-works" className="mt-10 grid gap-3 md:grid-cols-3">
        {[
          { title: "Order", copy: "Choose a shop in your city, add items and confirm your zone." },
          { title: "Track", copy: "Follow preparation, rider assignment and the live ETA." },
          { title: "Receive", copy: "Pay cash or mobile money on delivery, then rate the order." },
        ].map((step, index) => (
          <div key={step.title} className="rounded-2xl border border-line bg-white p-5">
            <Badge tone="lime">Step {index + 1}</Badge>
            <h3 className="mt-3 text-sm font-semibold text-forest">{step.title}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{step.copy}</p>
          </div>
        ))}
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <section id="faq">
          <h2 className="font-display text-2xl font-semibold text-forest">Frequently asked questions</h2>
          <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13.5px] font-semibold text-forest">
                  {faq.q}
                  <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 pr-8 text-[12.5px] leading-relaxed text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <aside className="space-y-3 lg:sticky lg:top-28">
          <section id="contact" className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Contact us</h2>
            <p className="mt-1 text-[11.5px] text-muted">Support runs 08:00–22:00, seven days a week.</p>
            <div className="mt-3 space-y-2">
              <a href="https://wa.me/252630000000" className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-forest/20">
                <MessageCircle className="size-4 text-green-600" />
                <span className="text-[12.5px] font-semibold text-forest">WhatsApp support</span>
              </a>
              <a href="tel:+252630000000" className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-forest/20">
                <Phone className="size-4 text-green-600" />
                <span className="text-[12.5px] font-semibold text-forest">+252 63 000 0000</span>
              </a>
              <a href="mailto:support@soo.app" className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-forest/20">
                <Mail className="size-4 text-green-600" />
                <span className="text-[12.5px] font-semibold text-forest">support@soo.app</span>
              </a>
            </div>
          </section>

          <section id="zones" className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Delivery zones in {city.name}</h2>
            <table className="mt-3 w-full text-[11.5px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-muted">
                  <th className="pb-1.5 font-semibold">Zone</th>
                  <th className="pb-1.5 font-semibold">Fee</th>
                  <th className="pb-1.5 font-semibold">ETA</th>
                  <th className="pb-1.5 font-semibold">Min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {city.zones.map((zone) => (
                  <tr key={zone.id}>
                    <td className="py-2 font-medium text-forest">{zone.name}</td>
                    <td className="py-2 text-forest/75">{money(zone.fee)}</td>
                    <td className="py-2 text-forest/75">{zone.etaMinutes}m</td>
                    <td className="py-2 text-forest/75">{money(zone.minOrder)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
              Free delivery over {city.delivery.freeDeliveryOver ? money(city.delivery.freeDeliveryOver) : "—"}. Fees are
              configured per city by SOO operators.
            </p>
          </section>

          <section id="about" className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">About SOO</h2>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              SOO is a delivery and commerce platform built in Somaliland for local businesses. Our name comes from the
              Somali word for "come" — and our promise is simple: order, and it arrives.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-forest">
              <MapPin className="size-3.5 text-green-600" /> Headquartered in Borama, Somaliland
            </p>
            <div id="careers" className="mt-3 rounded-xl bg-cream p-3 text-[11.5px] leading-relaxed text-muted">
              <strong className="text-forest">Careers:</strong> we hire city managers, rider leads and engineers.
              Email careers@soo.app.
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-10 grid gap-3 md:grid-cols-2">
        <section id="terms" className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-semibold text-forest">Terms of service (summary)</h2>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            SOO is a marketplace connecting customers, merchants and independent riders. Merchants set product prices;
            SOO sets delivery fees per city. Orders may be cancelled before pickup. Cash payments are collected on
            delivery. Disputes are handled by SOO support within 48 hours.
          </p>
        </section>
        <section id="privacy" className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-semibold text-forest">Privacy (summary)</h2>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            We store the minimum needed to deliver: your name, phone, address and order history. Riders only see the
            address for an active delivery. Data is protected with row-level security so merchants only see their own
            orders and you only see yours.
          </p>
        </section>
      </div>
    </div>
  );
}

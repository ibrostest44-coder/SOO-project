"use client";

import { useState } from "react";
import { Percent, Plus, Ticket } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { PROMOS } from "@/lib/data/promos";
import { useToast } from "@/lib/store/toast";
import { useCity } from "@/lib/store/city";

interface Offer {
  id: string;
  title: string;
  code: string;
  kind: "percent" | "amount" | "free_delivery";
  value: number;
  minOrder: number;
  active: boolean;
}

export default function MerchantPromotionsPage() {
  const { toast } = useToast();
  const { city } = useCity();
  const [offers, setOffers] = useState<Offer[]>(
    PROMOS.slice(0, 2).map((promo, index) => ({
      id: promo.id,
      title: promo.title,
      code: promo.code,
      kind: promo.kind,
      value: promo.value,
      minOrder: promo.minOrder,
      active: index === 0,
    })),
  );
  const [draft, setDraft] = useState<{ title: string; code: string; kind: Offer["kind"]; value: string; minOrder: string }>({
    title: "",
    code: "",
    kind: "percent",
    value: "10",
    minOrder: "5",
  });

  const create = () => {
    if (!draft.title.trim() || !draft.code.trim()) {
      toast({ title: "Add a title and code", tone: "error" });
      return;
    }
    const offer: Offer = {
      id: `offer_${Date.now()}`,
      title: draft.title,
      code: draft.code.toUpperCase(),
      kind: draft.kind,
      value: draft.kind === "free_delivery" ? 0 : draft.kind === "percent" ? Number(draft.value) || 0 : Math.round(Number(draft.value) * 100),
      minOrder: Math.round(Number(draft.minOrder) * 100) || 0,
      active: true,
    };
    setOffers((current) => [offer, ...current]);
    setDraft({ title: "", code: "", kind: "percent", value: "10", minOrder: "5" });
    toast({ title: `${offer.code} created`, description: "Customers in your city can use it at checkout." });
  };

  return (
    <div>
      <PageHeader title="Promotions" description={`Offers apply to ${city.name} customers only.`} />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr] xl:items-start">
        <Panel title="Your offers" description="Toggle an offer off to pause it instantly">
          <ul className="divide-y divide-line">
            {offers.map((offer) => (
              <li key={offer.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-cream text-forest">
                  {offer.kind === "free_delivery" ? <Ticket className="size-4" /> : <Percent className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-forest">{offer.title}</p>
                  <p className="text-[10.5px] text-muted">
                    {offer.code} · min {money(offer.minOrder)} ·{" "}
                    {offer.kind === "percent" ? `${offer.value}% off` : offer.kind === "amount" ? `${money(offer.value)} off` : "Free delivery"}
                  </p>
                </div>
                <Badge tone={offer.active ? "green" : "neutral"}>{offer.active ? "Active" : "Paused"}</Badge>
                <button
                  type="button"
                  onClick={() =>
                    setOffers((current) => current.map((item) => (item.id === offer.id ? { ...item, active: !item.active } : item)))
                  }
                  className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${offer.active ? "bg-green" : "bg-line"}`}
                  aria-label={`Toggle ${offer.code}`}
                >
                  <span className={`size-5 rounded-full bg-white transition ${offer.active ? "translate-x-5" : ""}`} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="New offer" description="Create a promo code for your storefront">
          <div className="space-y-3 p-4">
            <div>
              <label htmlFor="offer-title" className="mb-1 block text-[11.5px] font-semibold text-forest">Title</label>
              <input id="offer-title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Lunch rush 15% off" className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="offer-code" className="mb-1 block text-[11.5px] font-semibold text-forest">Code</label>
                <input id="offer-code" value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })} placeholder="LUNCH15" className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] uppercase focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10" />
              </div>
              <div>
                <label htmlFor="offer-kind" className="mb-1 block text-[11.5px] font-semibold text-forest">Type</label>
                <select id="offer-kind" value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as Offer["kind"] })} className="h-10 w-full rounded-xl border border-line bg-white px-2 text-[12px] focus:border-green focus:outline-none">
                  <option value="percent">Percent off</option>
                  <option value="amount">Amount off</option>
                  <option value="free_delivery">Free delivery</option>
                </select>
              </div>
              <div>
                <label htmlFor="offer-value" className="mb-1 block text-[11.5px] font-semibold text-forest">{draft.kind === "percent" ? "Percent" : "Amount ($)"}</label>
                <input id="offer-value" value={draft.value} onChange={(event) => setDraft({ ...draft, value: event.target.value })} inputMode="decimal" className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10" />
              </div>
              <div>
                <label htmlFor="offer-min" className="mb-1 block text-[11.5px] font-semibold text-forest">Min order ($)</label>
                <input id="offer-min" value={draft.minOrder} onChange={(event) => setDraft({ ...draft, minOrder: event.target.value })} inputMode="decimal" className="h-10 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10" />
              </div>
            </div>
            <Button className="w-full" onClick={create}><Plus className="size-4" /> Create offer</Button>
            <p className="text-[10.5px] leading-relaxed text-muted">
              Merchant-funded offers are deducted from your payout. Platform-funded campaigns are managed by SOO
              operators in the admin console.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

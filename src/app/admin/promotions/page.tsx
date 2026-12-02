"use client";

import { useState } from "react";
import { PageHeader, Panel, DataTable } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { PROMOS } from "@/lib/data/promos";
import { money } from "@/lib/format";
import { useToast } from "@/lib/store/toast";

export default function AdminPromotionsPage() {
  const { toast } = useToast();
  const [promos, setPromos] = useState(PROMOS);
  const [draft, setDraft] = useState({ title: "", code: "", kind: "percent" as "percent" | "amount" | "free_delivery", value: "10", minOrder: "5" });

  return (
    <div>
      <PageHeader title="Promotions" description="Platform-funded campaigns across cities and services." />
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <Panel title="Campaigns">
          <DataTable
            columns={["Code", "Title", "Type", "Value", "Min order", "Cities", "Status", ""]}
            rows={promos.map((promo) => [
              <span key="code" className="font-semibold text-forest">{promo.code}</span>,
              <span key="title" className="block max-w-[12rem] text-[11.5px]">{promo.title}</span>,
              <span key="kind" className="text-[11.5px] capitalize">{promo.kind.replace(/_/g, " ")}</span>,
              <span key="value" className="font-semibold">{promo.kind === "percent" ? `${promo.value}%` : promo.kind === "amount" ? money(promo.value) : "—"}</span>,
              <span key="min" className="text-[11.5px]">{money(promo.minOrder)}</span>,
              <span key="cities" className="text-[11.5px] text-muted">{promo.service === "all" ? "All services" : promo.service}</span>,
              <Badge key="status" tone={promo.isActive ? "green" : "neutral"}>{promo.isActive ? "Active" : "Paused"}</Badge>,
              <Button
                key="action"
                size="sm"
                variant="secondary"
                onClick={() => {
                  setPromos((current) => current.map((item) => (item.id === promo.id ? { ...item, isActive: !item.isActive } : item)));
                  toast({ title: `${promo.code} ${promo.isActive ? "paused" : "activated"}` });
                }}
              >
                {promo.isActive ? "Pause" : "Activate"}
              </Button>,
            ])}
          />
        </Panel>

        <Panel title="New campaign" description="Applies to the selected services and cities">
          <div className="space-y-3 p-4">
            <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Weekend free delivery" className="h-9 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <input value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })} placeholder="WEEKEND" className="h-9 w-full rounded-xl border border-line px-3 text-[12.5px] uppercase focus:border-green focus:outline-none" />
              <select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as typeof draft.kind })} className="h-9 w-full rounded-xl border border-line bg-white px-2 text-[12px] focus:border-green focus:outline-none">
                <option value="percent">Percent off</option>
                <option value="amount">Amount off</option>
                <option value="free_delivery">Free delivery</option>
              </select>
              <input value={draft.value} onChange={(event) => setDraft({ ...draft, value: event.target.value })} placeholder="Value" className="h-9 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none" />
              <input value={draft.minOrder} onChange={(event) => setDraft({ ...draft, minOrder: event.target.value })} placeholder="Min order" className="h-9 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none" />
            </div>
            <Button
              className="w-full"
              onClick={() => {
                if (!draft.title.trim() || !draft.code.trim()) {
                  toast({ title: "Title and code required", tone: "error" });
                  return;
                }
                setPromos((current) => [
                  {
                    id: `promo_${Date.now()}`,
                    code: draft.code,
                    title: draft.title,
                    subtitle: "Created by the SOO operations team.",
                    kind: draft.kind,
                    value: draft.kind === "free_delivery" ? 0 : draft.kind === "percent" ? Number(draft.value) || 0 : Math.round(Number(draft.value) * 100),
                    minOrder: Math.round(Number(draft.minOrder) * 100) || 0,
                    cityIds: ["city_borama"],
                    service: "all",
                    expiresAt: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
                    isActive: true,
                    tone: "forest",
                  },
                  ...current,
                ]);
                toast({ title: `${draft.code} created`, description: "Live in Borama immediately." });
                setDraft({ title: "", code: "", kind: "percent", value: "10", minOrder: "5" });
              }}
            >
              Create campaign
            </Button>
            <p className="text-[10.5px] leading-relaxed text-muted">Platform campaigns are funded by SOO; merchant offers are funded by the merchant and deducted from payouts.</p>
          </div>
        </Panel>
      </div>
    </div>
  );
}

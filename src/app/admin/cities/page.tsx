"use client";

import { useState } from "react";
import { Building2, Globe2, Plus, RotateCcw } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { useCity } from "@/lib/store/city";
import { useToast } from "@/lib/store/toast";

export default function AdminCitiesPage() {
  const { cities, addCity, updateCity, removeCity, resetCities } = useCity();
  const { toast } = useToast();
  const [draft, setDraft] = useState({ name: "", country: "Somaliland", currencyCode: "USD" as "USD" | "SLSH", baseFee: "1.00", perKmFee: "0.25" });

  return (
    <div>
      <PageHeader
        title="Cities"
        description="Activate a city, set its currency and delivery pricing — no code changes required."
        actions={<Button size="sm" variant="secondary" onClick={() => { resetCities(); toast({ title: "City configuration reset" }); }}><RotateCcw className="size-3.5" /> Reset defaults</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <div className="space-y-3">
          {cities.map((city) => (
            <div key={city.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-start gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-cream text-forest"><Building2 className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[14px] font-semibold text-forest">{city.name}</h2>
                    <Badge tone={city.status === "active" ? "green" : "neutral"}>{city.status === "active" ? "Live" : "Inactive"}</Badge>
                    <Badge tone="neutral">{city.currency.code}</Badge>
                    <Badge tone="neutral">{city.zones.length} zones</Badge>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-muted">{city.country} · {city.launchNote}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={city.status === "active" ? "secondary" : "primary"}
                    onClick={() => {
                      updateCity(city.id, { status: city.status === "active" ? "coming_soon" : "active" });
                      toast({ title: `${city.name} ${city.status === "active" ? "deactivated" : "activated"}`, description: city.status === "active" ? "Customers can no longer order here." : "The city is now bookable across the platform." });
                    }}
                  >
                    {city.status === "active" ? "Deactivate" : "Activate city"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { removeCity(city.id); toast({ title: `${city.name} removed`, tone: "info" }); }}>
                    Remove
                  </Button>
                </div>
              </div>

              <div className="mt-3 grid gap-2 border-t border-line pt-3 sm:grid-cols-4">
                {[
                  { label: "Base fee", value: city.delivery.baseFee, key: "baseFee" as const },
                  { label: "Per km", value: city.delivery.perKmFee, key: "perKmFee" as const },
                  { label: "Min order", value: city.delivery.minOrder, key: "minOrder" as const },
                ].map((field) => (
                  <label key={field.key} className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                    {field.label}
                    <input
                      type="number"
                      step="0.25"
                      value={(field.value / 100).toString()}
                      onChange={(event) =>
                        updateCity(city.id, {
                          delivery: { ...city.delivery, [field.key]: Math.round(Number(event.target.value || 0) * 100) },
                        })
                      }
                      className="mt-1 h-8 w-full rounded-lg border border-line px-2 text-[12px] font-medium text-forest focus:border-green focus:outline-none"
                    />
                  </label>
                ))}
                <label className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
                  Free over
                  <input
                    type="number"
                    step="1"
                    value={city.delivery.freeDeliveryOver ? (city.delivery.freeDeliveryOver / 100).toString() : "0"}
                    onChange={(event) =>
                      updateCity(city.id, {
                        delivery: { ...city.delivery, freeDeliveryOver: Math.round(Number(event.target.value || 0) * 100) || null },
                      })
                    }
                    className="mt-1 h-8 w-full rounded-lg border border-line px-2 text-[12px] font-medium text-forest focus:border-green focus:outline-none"
                  />
                </label>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {city.zones.map((zone) => (
                  <span key={zone.id} className="rounded-lg border border-line px-2 py-1 text-[10.5px] text-forest/70">
                    {zone.name} · {money(zone.fee)} · {zone.etaMinutes}m
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <Panel title="Add a city" description="Creates an inactive city with one default zone">
            <div className="space-y-3 p-4">
              {[
                { key: "name", label: "City name", placeholder: "Burao" },
                { key: "country", label: "Country", placeholder: "Somaliland" },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`city-${field.key}`} className="mb-1 block text-[11.5px] font-semibold text-forest">{field.label}</label>
                  <input
                    id={`city-${field.key}`}
                    value={draft[field.key as "name" | "country"]}
                    onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
                    placeholder={field.placeholder}
                    className="h-9 w-full rounded-xl border border-line px-3 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
                  />
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label htmlFor="city-currency" className="mb-1 block text-[11.5px] font-semibold text-forest">Currency</label>
                  <select id="city-currency" value={draft.currencyCode} onChange={(event) => setDraft({ ...draft, currencyCode: event.target.value as "USD" | "SLSH" })} className="h-9 w-full rounded-xl border border-line bg-white px-2 text-[12px] focus:border-green focus:outline-none">
                    <option value="USD">USD</option>
                    <option value="SLSH">SLSH</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="city-fee" className="mb-1 block text-[11.5px] font-semibold text-forest">Base fee</label>
                  <input id="city-fee" value={draft.baseFee} onChange={(event) => setDraft({ ...draft, baseFee: event.target.value })} className="h-9 w-full rounded-xl border border-line px-2 text-[12px] focus:border-green focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="city-perkm" className="mb-1 block text-[11.5px] font-semibold text-forest">Per km</label>
                  <input id="city-perkm" value={draft.perKmFee} onChange={(event) => setDraft({ ...draft, perKmFee: event.target.value })} className="h-9 w-full rounded-xl border border-line px-2 text-[12px] focus:border-green focus:outline-none" />
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  if (!draft.name.trim()) {
                    toast({ title: "Add a city name", tone: "error" });
                    return;
                  }
                  const created = addCity({
                    name: draft.name,
                    country: draft.country,
                    currencyCode: draft.currencyCode,
                    baseFee: Math.round(Number(draft.baseFee) * 100) || 100,
                    perKmFee: Math.round(Number(draft.perKmFee) * 100) || 25,
                  });
                  setDraft({ name: "", country: "Somaliland", currencyCode: "USD", baseFee: "1.00", perKmFee: "0.25" });
                  toast({ title: `${created.name} added`, description: "Activate it when merchants and riders are ready." });
                }}
              >
                <Plus className="size-4" /> Create city
              </Button>
            </div>
          </Panel>

          <Panel title="Expansion model">
            <div className="space-y-2.5 p-4 text-[11.5px] leading-relaxed text-muted">
              <p className="flex items-start gap-2"><Globe2 className="mt-0.5 size-3.5 shrink-0 text-green-600" /> Every city owns its currency, zones, fees, merchants and riders.</p>
              <p className="flex items-start gap-2"><Building2 className="mt-0.5 size-3.5 shrink-0 text-green-600" /> Activating a city enables ordering, merchant onboarding and rider dispatch without a deployment.</p>
              <p>In connected mode these edits write to the <code className="rounded bg-white px-1">cities</code> and <code className="rounded bg-white px-1">delivery_zones</code> tables and are restricted to the admin role.</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

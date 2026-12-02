"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { useCity } from "@/lib/store/city";
import { useToast } from "@/lib/store/toast";
import type { City } from "@/lib/types";

export default function AdminPricingPage() {
  const { cities, updateCity } = useCity();
  const { toast } = useToast();
  const [cityId, setCityId] = useState(cities[0]?.id ?? "");
  const city: City | undefined = cities.find((candidate) => candidate.id === cityId) ?? cities[0];
  const [zoneDraft, setZoneDraft] = useState({ name: "", fee: "1.50", eta: "30", radius: "5" });
  const [commission, setCommission] = useState("15");

  if (!city) return null;

  const patchZone = (zoneId: string, patch: Partial<City["zones"][number]>) => {
    updateCity(city.id, {
      zones: city.zones.map((zone) => (zone.id === zoneId ? { ...zone, ...patch } : zone)),
    });
  };

  return (
    <div>
      <PageHeader
        title="Delivery & fees"
        description="Zone pricing, minimum orders, distance rates and commissions."
        actions={
          <select value={city.id} onChange={(event) => setCityId(event.target.value)} className="h-9 rounded-xl border border-line bg-white px-3 text-[12px] font-semibold text-forest focus:border-green focus:outline-none">
            {cities.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>{candidate.name}</option>
            ))}
          </select>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <Panel title={`${city.name} delivery zones`} description="Fees update instantly at checkout for this city">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[10.5px] uppercase tracking-wide text-muted">
                  <th className="px-4 py-2.5">Zone</th>
                  <th className="px-4 py-2.5">Fee ($)</th>
                  <th className="px-4 py-2.5">Min order ($)</th>
                  <th className="px-4 py-2.5">ETA (min)</th>
                  <th className="px-4 py-2.5">Radius (km)</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {city.zones.map((zone) => (
                  <tr key={zone.id}>
                    <td className="px-4 py-2.5 text-[12.5px] font-semibold text-forest">{zone.name}</td>
                    {([
                      { key: "fee", value: zone.fee },
                      { key: "minOrder", value: zone.minOrder },
                      { key: "etaMinutes", value: zone.etaMinutes },
                      { key: "radiusKm", value: zone.radiusKm },
                    ] as const).map((field) => (
                      <td key={field.key} className="px-4 py-2.5">
                        <input
                          type="number"
                          step={field.key === "radiusKm" || field.key === "etaMinutes" ? "1" : "0.5"}
                          value={field.key === "fee" || field.key === "minOrder" ? (field.value / 100).toString() : field.value.toString()}
                          onChange={(event) =>
                            patchZone(zone.id, {
                              [field.key]:
                                field.key === "fee" || field.key === "minOrder"
                                  ? Math.round(Number(event.target.value || 0) * 100)
                                  : Number(event.target.value || 0),
                            })
                          }
                          className="h-8 w-20 rounded-lg border border-line px-2 text-[12px] focus:border-green focus:outline-none"
                          aria-label={`${zone.name} ${field.key}`}
                        />
                      </td>
                    ))}
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        aria-label={`Remove ${zone.name}`}
                        onClick={() => {
                          updateCity(city.id, { zones: city.zones.filter((candidate) => candidate.id !== zone.id) });
                          toast({ title: `${zone.name} removed`, tone: "info" });
                        }}
                        className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-2 border-t border-line p-4 sm:grid-cols-5">
            <input value={zoneDraft.name} onChange={(event) => setZoneDraft({ ...zoneDraft, name: event.target.value })} placeholder="New zone name" className="h-9 rounded-lg border border-line px-2 text-[12px] sm:col-span-2 focus:border-green focus:outline-none" />
            <input value={zoneDraft.fee} onChange={(event) => setZoneDraft({ ...zoneDraft, fee: event.target.value })} placeholder="Fee" inputMode="decimal" className="h-9 rounded-lg border border-line px-2 text-[12px] focus:border-green focus:outline-none" />
            <input value={zoneDraft.eta} onChange={(event) => setZoneDraft({ ...zoneDraft, eta: event.target.value })} placeholder="ETA" inputMode="numeric" className="h-9 rounded-lg border border-line px-2 text-[12px] focus:border-green focus:outline-none" />
            <Button
              size="sm"
              onClick={() => {
                if (!zoneDraft.name.trim()) {
                  toast({ title: "Name the zone", tone: "error" });
                  return;
                }
                updateCity(city.id, {
                  zones: [
                    ...city.zones,
                    {
                      id: `zone_${Date.now()}`,
                      name: zoneDraft.name,
                      fee: Math.round(Number(zoneDraft.fee) * 100) || 100,
                      minOrder: city.delivery.minOrder,
                      etaMinutes: Number(zoneDraft.eta) || 30,
                      radiusKm: Number(zoneDraft.radius) || 5,
                    },
                  ],
                });
                setZoneDraft({ name: "", fee: "1.50", eta: "30", radius: "5" });
                toast({ title: "Zone added", description: "Customers in this area can now order." });
              }}
            >
              <Plus className="size-3.5" /> Add
            </Button>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Distance pricing">
            <div className="grid gap-3 p-4">
              {[
                { label: "Base fee ($)", key: "baseFee" as const, value: city.delivery.baseFee },
                { label: "Per km ($)", key: "perKmFee" as const, value: city.delivery.perKmFee },
                { label: "Max radius (km)", key: "maxRadiusKm" as const, value: city.delivery.maxRadiusKm },
              ].map((field) => (
                <label key={field.key} className="text-[11.5px] font-semibold text-forest">
                  {field.label}
                  <input
                    type="number"
                    step="0.25"
                    value={field.key === "maxRadiusKm" ? field.value : (field.value / 100).toString()}
                    onChange={(event) =>
                      updateCity(city.id, {
                        delivery: { ...city.delivery, [field.key]: Math.round(Number(event.target.value || 0) * 100) },
                      })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-line px-2.5 text-[12px] font-medium focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
                  />
                </label>
              ))}
              <label className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5 text-[11.5px] font-medium text-forest">
                Distance-based fees
                <button
                  type="button"
                  onClick={() => updateCity(city.id, { delivery: { ...city.delivery, supportsDistancePricing: !city.delivery.supportsDistancePricing } })}
                  className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${city.delivery.supportsDistancePricing ? "bg-green" : "bg-line"}`}
                  aria-label="Toggle distance pricing"
                >
                  <span className={`size-5 rounded-full bg-white transition ${city.delivery.supportsDistancePricing ? "translate-x-5" : ""}`} />
                </button>
              </label>
            </div>
          </Panel>

          <Panel title="Commission" description="Platform share of each order">
            <div className="space-y-3 p-4">
              <label className="text-[11.5px] font-semibold text-forest">
                Default commission (%)
                <input
                  type="number"
                  value={commission}
                  onChange={(event) => setCommission(event.target.value)}
                  className="mt-1 h-9 w-full rounded-xl border border-line px-2.5 text-[12px] font-medium focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
                />
              </label>
              <div className="rounded-xl bg-cream p-3 text-[11px] leading-relaxed text-muted">
                On a {money(2000)} order, SOO keeps {money(Math.round(2000 * (Number(commission) || 0) / 100))} and the
                merchant receives {money(2000 - Math.round(2000 * (Number(commission) || 0) / 100))}. Per-merchant overrides
                live in the merchants table.
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

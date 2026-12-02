"use client";

import { useState } from "react";
import { Save, ShieldCheck } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge, DemoBadge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useToast } from "@/lib/store/toast";

const PERMISSIONS = [
  { role: "Customer", scope: "Own orders, addresses, profile", canWrite: ["orders (own)", "addresses", "reviews"] },
  { role: "Rider", scope: "Assigned deliveries", canWrite: ["delivery status", "availability"] },
  { role: "Merchant", scope: "Own store data", canWrite: ["products", "order status", "promotions"] },
  { role: "Admin", scope: "Whole platform", canWrite: ["cities", "zones", "pricing", "users", "refunds"] },
];

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    platformName: "SOO",
    supportPhone: "+252 63 000 0000",
    supportEmail: "support@soo.app",
    defaultCity: "Borama",
    currency: "USD",
    commission: "15",
    autoAssign: true,
    cashEnabled: true,
    mobileMoneyEnabled: false,
    cardEnabled: false,
  });

  return (
    <div>
      <PageHeader
        title="Platform settings"
        description="Brand, payments, dispatch defaults and role permissions."
        actions={<Button size="sm" onClick={() => toast({ title: "Settings saved", description: "Connected mode writes to platform_settings." })}><Save className="size-3.5" /> Save</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr] xl:items-start">
        <div className="space-y-4">
          <Panel title="General">
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <Field label="Platform name"><Input value={form.platformName} onChange={(event) => setForm({ ...form, platformName: event.target.value })} /></Field>
              <Field label="Default city"><Input value={form.defaultCity} onChange={(event) => setForm({ ...form, defaultCity: event.target.value })} /></Field>
              <Field label="Support phone"><Input value={form.supportPhone} onChange={(event) => setForm({ ...form, supportPhone: event.target.value })} /></Field>
              <Field label="Support email"><Input value={form.supportEmail} onChange={(event) => setForm({ ...form, supportEmail: event.target.value })} /></Field>
              <Field label="Settlement currency"><Input value={form.currency} readOnly /></Field>
              <Field label="Default commission (%)"><Input value={form.commission} onChange={(event) => setForm({ ...form, commission: event.target.value })} /></Field>
            </div>
          </Panel>

          <Panel title="Payments" description="Only enabled methods appear at checkout">
            <div className="divide-y divide-line">
              {[
                { key: "cashEnabled" as const, label: "Cash on delivery", copy: "Always available in every city", provider: "Built in" },
                { key: "mobileMoneyEnabled" as const, label: "Mobile money (EVC Plus / eDahab)", copy: "Requires a provider integration and merchant wallet", provider: "Not configured" },
                { key: "cardEnabled" as const, label: "Card payments", copy: "Requires a card acquirer for Somaliland", provider: "Not configured" },
              ].map((method) => (
                <label key={method.key} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex-1">
                    <span className="block text-[12.5px] font-semibold text-forest">{method.label}</span>
                    <span className="block text-[10.5px] text-muted">{method.copy}</span>
                  </span>
                  <Badge tone={form[method.key] ? "green" : "neutral"}>{form[method.key] ? "Enabled" : method.provider}</Badge>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, [method.key]: !form[method.key] })}
                    className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${form[method.key] ? "bg-green" : "bg-line"}`}
                    aria-label={`Toggle ${method.label}`}
                  >
                    <span className={`size-5 rounded-full bg-white transition ${form[method.key] ? "translate-x-5" : ""}`} />
                  </button>
                </label>
              ))}
            </div>
          </Panel>

          <Panel title="Dispatch">
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-[12.5px] font-semibold text-forest">Auto-assign nearest rider</p>
                <p className="text-[10.5px] text-muted">Offers go to the closest online rider in the delivery zone</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, autoAssign: !form.autoAssign })}
                className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${form.autoAssign ? "bg-green" : "bg-line"}`}
                aria-label="Toggle auto assignment"
              >
                <span className={`size-5 rounded-full bg-white transition ${form.autoAssign ? "translate-x-5" : ""}`} />
              </button>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Backend connection">
            <div className="space-y-2.5 p-4 text-[11.5px] leading-relaxed">
              <div className="flex items-center justify-between">
                <span className="text-muted">Mode</span>
                {isSupabaseConfigured ? <Badge tone="green">Supabase connected</Badge> : <DemoBadge label="Demo (local state)" />}
              </div>
              <p className="text-muted">
                {isSupabaseConfigured
                  ? "Auth, catalogue and orders are served from Postgres with row-level security."
                  : "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then run the SQL in supabase/schema.sql to go live."}
              </p>
              <p className="rounded-xl bg-cream px-3 py-2">
                Service-role keys are server-only and never imported into client components.
              </p>
            </div>
          </Panel>

          <Panel title="Roles & permissions" description="Enforced by Supabase RLS">
            <ul className="divide-y divide-line">
              {PERMISSIONS.map((permission) => (
                <li key={permission.role} className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-3.5 text-green-600" />
                    <p className="text-[12px] font-semibold text-forest">{permission.role}</p>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-muted">{permission.scope}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {permission.canWrite.map((action) => (
                      <span key={action} className="rounded-md bg-cream px-1.5 py-0.5 text-[10px] font-medium text-forest/70">{action}</span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Cities live">
            <div className="space-y-1.5 p-4 text-[11.5px] text-muted">
              <p>Borama is the launch city. Activate additional cities from the Cities page — merchant lists, zones and pricing are already scoped per city.</p>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

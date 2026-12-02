"use client";

import { useState } from "react";
import { ImagePlus, Save, Store } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { merchantContext } from "@/lib/dashboard";
import { storeById } from "@/lib/data";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";

const HOURS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function MerchantSettingsPage() {
  const { user } = useSession();
  const { merchant } = merchantContext(user?.merchantId);
  const store = storeById(merchant.storeId);
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: store?.name ?? merchant.name,
    tagline: store?.tagline ?? "",
    phone: store?.phone ?? merchant.phone,
    address: store?.address ?? "",
    description: store?.description ?? "",
    prepMinutes: String(store?.prepMinutes ?? 25),
    minOrder: ((store?.minOrder ?? 500) / 100).toString(),
    deliveryFee: ((store?.deliveryFee ?? 100) / 100).toString(),
    accepting: store?.isOpen ?? true,
    ownFleet: true,
  });
  const [hours, setHours] = useState(
    HOURS.map((day) => ({ day, open: "08:00", close: day === "Friday" ? "22:30" : "23:00", closed: false })),
  );

  return (
    <div>
      <PageHeader
        title="Business settings"
        description="Your public storefront details, hours and delivery options."
        actions={<Button size="sm" onClick={() => toast({ title: "Settings saved", description: "Connected mode writes to the merchants and stores tables." })}><Save className="size-3.5" /> Save</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr] xl:items-start">
        <div className="space-y-4">
          <Panel title="Business profile">
            <div className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Business name"><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Tagline"><Input value={form.tagline} onChange={(event) => setForm({ ...form, tagline: event.target.value })} /></Field>
              </div>
              <Field label="Phone"><Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
              <Field label="Address"><Input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Field>
              <div className="sm:col-span-2">
                <Field label="Description" hint="Shown on your storefront">
                  <Textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                </Field>
              </div>
            </div>
          </Panel>

          <Panel title="Delivery & preparation">
            <div className="grid gap-3 p-4 sm:grid-cols-3">
              <Field label="Prep time (min)"><Input value={form.prepMinutes} onChange={(event) => setForm({ ...form, prepMinutes: event.target.value })} inputMode="numeric" /></Field>
              <Field label="Min order ($)"><Input value={form.minOrder} onChange={(event) => setForm({ ...form, minOrder: event.target.value })} inputMode="decimal" /></Field>
              <Field label="Delivery fee ($)"><Input value={form.deliveryFee} onChange={(event) => setForm({ ...form, deliveryFee: event.target.value })} inputMode="decimal" /></Field>
              <label className="flex items-center justify-between rounded-xl border border-line px-3 py-2.5 text-[12px] font-medium text-forest sm:col-span-3">
                Use my own delivery fleet
                <button
                  type="button"
                  onClick={() => setForm({ ...form, ownFleet: !form.ownFleet })}
                  className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${form.ownFleet ? "bg-green" : "bg-line"}`}
                  aria-label="Toggle own fleet"
                >
                  <span className={`size-5 rounded-full bg-white transition ${form.ownFleet ? "translate-x-5" : ""}`} />
                </button>
              </label>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Store images" description="Logo and cover photo">
            <div className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <img src={store?.image ?? "/images/restaurant-grill.jpg"} alt="" className="size-16 rounded-xl object-cover" />
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line px-3 text-[11.5px] font-semibold text-forest transition hover:border-forest/25">
                  <ImagePlus className="size-3.5" /> Replace logo
                  <input type="file" accept="image/*" className="sr-only" onChange={() => toast({ title: "Upload needs storage", description: "Connect Supabase Storage to persist image uploads.", tone: "info" })} />
                </label>
              </div>
              <p className="text-[10.5px] leading-relaxed text-muted">
                Images upload to a Supabase Storage bucket with merchant-scoped policies. In demo mode nothing is
                uploaded.
              </p>
            </div>
          </Panel>

          <Panel title="Opening hours">
            <ul className="divide-y divide-line">
              {hours.map((entry, index) => (
                <li key={entry.day} className="flex items-center gap-2 px-4 py-2.5">
                  <span className="w-20 text-[11.5px] font-semibold text-forest">{entry.day}</span>
                  <input
                    type="time"
                    value={entry.open}
                    onChange={(event) => setHours((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, open: event.target.value } : row)))}
                    className="h-8 rounded-lg border border-line px-1.5 text-[11px]"
                    aria-label={`${entry.day} opening time`}
                  />
                  <span className="text-[10px] text-muted">to</span>
                  <input
                    type="time"
                    value={entry.close}
                    onChange={(event) => setHours((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, close: event.target.value } : row)))}
                    className="h-8 rounded-lg border border-line px-1.5 text-[11px]"
                    aria-label={`${entry.day} closing time`}
                  />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Storefront status">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-cream text-forest"><Store className="size-4" /></span>
                <div>
                  <p className="text-[12px] font-semibold text-forest">{form.accepting ? "Accepting orders" : "Paused"}</p>
                  <p className="text-[10.5px] text-muted">Customers can {form.accepting ? "" : "not "}order from you</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, accepting: !form.accepting })}
                className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${form.accepting ? "bg-green" : "bg-line"}`}
                aria-label="Toggle accepting orders"
              >
                <span className={`size-5 rounded-full bg-white transition ${form.accepting ? "translate-x-5" : ""}`} />
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

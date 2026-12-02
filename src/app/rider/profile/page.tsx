"use client";

import { useState } from "react";
import { CheckCircle2, FileCheck2, Save, Upload } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { DEMO_RIDERS } from "@/lib/data/operations";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";

export default function RiderProfilePage() {
  const { user } = useSession();
  const rider = DEMO_RIDERS.find((item) => item.id === user?.riderId) ?? DEMO_RIDERS[0];
  const { toast } = useToast();
  const [form, setForm] = useState<{ name: string; phone: string; vehicle: string; zone: string; plate: string }>({
    name: rider.name,
    phone: rider.phone,
    vehicle: rider.vehicle,
    zone: rider.zone,
    plate: "BRM-4821",
  });

  return (
    <div>
      <PageHeader
        title="Rider profile"
        description="Your details, vehicle and compliance documents."
        actions={<Button size="sm" onClick={() => toast({ title: "Profile saved", description: "Connected mode updates the riders table." })}><Save className="size-3.5" /> Save</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr] xl:items-start">
        <Panel title="Personal details">
          <div className="grid gap-3 p-4 sm:grid-cols-2">
            <Field label="Full name"><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
            <Field label="Vehicle">
              <Select value={form.vehicle} onChange={(event) => setForm({ ...form, vehicle: event.target.value })}>
                <option>Motorbike</option>
                <option>Bicycle</option>
                <option>Car</option>
              </Select>
            </Field>
            <Field label="Home zone">
              <Select value={form.zone} onChange={(event) => setForm({ ...form, zone: event.target.value })}>
                <option>Borama Centre</option>
                <option>Hawada</option>
                <option>Sheikh Ali</option>
                <option>Amoud</option>
              </Select>
            </Field>
            <Field label="Plate number"><Input value={form.plate} onChange={(event) => setForm({ ...form, plate: event.target.value })} /></Field>
            <Field label="Payment account" hint="Payouts"><Input defaultValue="EVC Plus · 63 400 7788" readOnly /></Field>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Documents" description="Verified by the SOO city team">
            <ul className="divide-y divide-line">
              {[
                { label: "National ID", status: "Verified" },
                { label: "Driving licence", status: "Verified" },
                { label: "Vehicle registration", status: "Verified" },
                { label: "Police clearance", status: "Pending review" },
              ].map((doc) => (
                <li key={doc.label} className="flex items-center justify-between gap-2 px-4 py-3">
                  <span className="flex items-center gap-2 text-[12px] text-forest"><FileCheck2 className="size-4 text-muted" /> {doc.label}</span>
                  <Badge tone={doc.status === "Verified" ? "green" : "amber"}>{doc.status}</Badge>
                </li>
              ))}
            </ul>
            <div className="p-4">
              <label className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-line text-[11.5px] font-semibold text-forest transition hover:border-forest/25">
                <Upload className="size-3.5" /> Upload document
                <input type="file" className="sr-only" onChange={() => toast({ title: "Uploads need storage", description: "Connect Supabase Storage to keep document uploads private.", tone: "info" })} />
              </label>
            </div>
          </Panel>

          <Panel title="Performance">
            <div className="space-y-2.5 p-4 text-[12px]">
              {[
                { label: "Rating", value: rider.rating.toFixed(2) },
                { label: "Completed deliveries", value: rider.deliveries.toLocaleString() },
                { label: "Member since", value: new Date(rider.joinedAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) },
                { label: "On-time rate", value: "97.4%" },
              ].map((row) => (
                <div key={row.label} className="flex justify-between">
                  <span className="text-muted">{row.label}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-forest">{row.value}{row.label === "On-time rate" ? <CheckCircle2 className="size-3.5 text-green-600" /> : null}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { SUPPORT_TICKETS } from "@/lib/data/operations";
import { useToast } from "@/lib/store/toast";

const TONES = { open: "amber", pending: "blue", resolved: "green" } as const;

export default function AdminSupportPage() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState(SUPPORT_TICKETS);
  const [selected, setSelected] = useState(tickets[0]?.id ?? "");

  const ticket = tickets.find((item) => item.id === selected) ?? tickets[0];

  return (
    <div>
      <PageHeader title="Support" description="Customer and merchant tickets across all channels." />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Open" value={tickets.filter((item) => item.status === "open").length} />
        <StatCard label="Awaiting reply" value={tickets.filter((item) => item.status === "pending").length} />
        <StatCard label="Resolved (7d)" value={tickets.filter((item) => item.status === "resolved").length} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.2fr] xl:items-start">
        <Panel title="Inbox">
          <ul className="divide-y divide-line">
            {tickets.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelected(item.id)}
                  className={`w-full px-4 py-3 text-left transition ${selected === item.id ? "bg-cream" : "hover:bg-cream/50"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[12px] font-semibold text-forest">{item.subject}</p>
                    <Badge tone={TONES[item.status as keyof typeof TONES] ?? "neutral"}>{item.status}</Badge>
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-muted">{item.id} · {item.customer} · {item.channel} · {item.openedAt}</p>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        {ticket ? (
          <Panel title={`${ticket.id} · ${ticket.subject}`} description={`${ticket.customer} · ${ticket.channel} · priority ${ticket.priority}`}>
            <div className="space-y-3 p-4">
              <div className="rounded-xl bg-cream p-3 text-[12px] leading-relaxed text-forest/80">
                <p className="font-semibold text-forest">{ticket.customer}</p>
                <p className="mt-1">
                  My order arrived late and one item was missing. Could you check with the merchant and refund the
                  difference?
                </p>
              </div>
              <textarea
                rows={4}
                placeholder="Write a reply…"
                className="w-full resize-none rounded-xl border border-line px-3 py-2.5 text-[12.5px] focus:border-green focus:outline-none focus:ring-4 focus:ring-green/10"
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { setTickets((current) => current.map((item) => (item.id === ticket.id ? { ...item, status: "resolved" } : item))); toast({ title: `${ticket.id} resolved` }); }} className="inline-flex h-9 items-center rounded-xl bg-green px-4 text-[11.5px] font-semibold text-white">
                  Reply &amp; resolve
                </button>
                <button type="button" onClick={() => { setTickets((current) => current.map((item) => (item.id === ticket.id ? { ...item, status: "pending" } : item))); toast({ title: `${ticket.id} marked pending` }); }} className="inline-flex h-9 items-center rounded-xl border border-line px-4 text-[11.5px] font-semibold text-forest">
                  Mark pending
                </button>
                <button type="button" onClick={() => toast({ title: "Refund started", description: "Refunds post to the original payment method within 3 days." })} className="inline-flex h-9 items-center rounded-xl border border-line px-4 text-[11.5px] font-semibold text-forest">
                  Issue refund
                </button>
              </div>
            </div>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}

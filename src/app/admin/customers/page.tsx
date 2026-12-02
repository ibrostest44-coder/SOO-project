"use client";

import { useState } from "react";
import { PageHeader, Panel, DataTable } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { DEMO_CUSTOMERS } from "@/lib/data/operations";
import { CITIES } from "@/lib/cities";
import { money } from "@/lib/format";

export default function AdminCustomersPage() {
  const [query, setQuery] = useState("");
  const customers = DEMO_CUSTOMERS.filter((customer) => [customer.name, customer.email, customer.phone].join(" ").toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <PageHeader title="Customers" description={`${DEMO_CUSTOMERS.length} registered customers in Borama`} />
      <Panel
        title="Customer directory"
        actions={<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers" className="h-8 w-48 rounded-lg border border-line px-2.5 text-[11.5px] focus:border-green focus:outline-none" />}
      >
        <DataTable
          columns={["Customer", "Contact", "City", "Orders", "Lifetime spend", "Joined", "Tier"]}
          rows={customers.map((customer) => [
            <span key="name" className="font-semibold text-forest">{customer.name}</span>,
            <span key="contact" className="block text-[11px] text-muted">{customer.email}<span className="block">{customer.phone}</span></span>,
            <span key="city" className="text-[11.5px] text-muted">{CITIES.find((city) => city.id === customer.cityId)?.name ?? "—"}</span>,
            <span key="orders" className="font-semibold">{customer.orders}</span>,
            <span key="spend" className="font-semibold">{money(customer.spend)}</span>,
            <span key="joined" className="text-[11.5px] text-muted">{new Date(customer.joinedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>,
            <Badge key="tier" tone={customer.orders > 15 ? "green" : customer.orders > 6 ? "lime" : "neutral"}>{customer.orders > 15 ? "Loyal" : customer.orders > 6 ? "Regular" : "New"}</Badge>,
          ])}
        />
      </Panel>
    </div>
  );
}

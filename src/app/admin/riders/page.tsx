"use client";

import { useState } from "react";
import { PageHeader, Panel, DataTable, StatCard } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { DEMO_RIDERS } from "@/lib/data/operations";
import { money } from "@/lib/format";
import { useToast } from "@/lib/store/toast";

export default function AdminRidersPage() {
  const { toast } = useToast();
  const [riders, setRiders] = useState(DEMO_RIDERS);

  return (
    <div>
      <PageHeader
        title="Riders"
        description="Fleet status, verification and payouts."
        actions={<Button size="sm" onClick={() => toast({ title: "Invite sent", description: "New riders complete onboarding from the rider app." })}>Invite rider</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Online now" value={riders.filter((rider) => rider.status === "online").length} />
        <StatCard label="On delivery" value={riders.filter((rider) => rider.status === "busy").length} />
        <StatCard label="Avg. rating" value={(riders.reduce((sum, rider) => sum + rider.rating, 0) / riders.length).toFixed(2)} />
      </div>

      <Panel className="mt-4" title="Fleet">
        <DataTable
          columns={["Rider", "Zone", "Vehicle", "Status", "Deliveries", "Rating", "Earnings", "Action"]}
          rows={riders.map((rider) => [
            <span key="name" className="block">
              <span className="font-semibold text-forest">{rider.name}</span>
              <span className="block text-[10.5px] text-muted">{rider.phone}</span>
            </span>,
            <span key="zone" className="text-[11.5px] text-muted">{rider.zone}</span>,
            <span key="vehicle" className="text-[11.5px]">{rider.vehicle}</span>,
            <Badge key="status" tone={rider.status === "online" ? "green" : rider.status === "busy" ? "lime" : "neutral"}>{rider.status}</Badge>,
            <span key="deliveries">{rider.deliveries.toLocaleString()}</span>,
            <span key="rating" className="font-semibold">{rider.rating.toFixed(1)}</span>,
            <span key="earnings" className="font-semibold">{money(rider.earnings)}</span>,
            <Button
              key="action"
              size="sm"
              variant="secondary"
              onClick={() => {
                setRiders((current) => current.map((item) => (item.id === rider.id ? { ...item, status: item.status === "offline" ? "online" : "offline" } : item)));
                toast({ title: `${rider.name} ${rider.status === "offline" ? "set online" : "set offline"}` });
              }}
            >
              {rider.status === "offline" ? "Activate" : "Pause"}
            </Button>,
          ])}
        />
      </Panel>
    </div>
  );
}

"use client";

import { useState } from "react";
import { PageHeader, Panel, DataTable } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { DEMO_MERCHANTS } from "@/lib/data/operations";
import { STORES } from "@/lib/data/catalog";
import { money } from "@/lib/format";
import { useToast } from "@/lib/store/toast";

export default function AdminMerchantsPage() {
  const { toast } = useToast();
  const [merchants, setMerchants] = useState(DEMO_MERCHANTS);

  return (
    <div>
      <PageHeader title="Merchants" description="Applications, commissions and store performance." />
      <Panel title="Merchant directory">
        <DataTable
          columns={["Business", "Owner", "Status", "Commission", "Orders (30d)", "Revenue (30d)", "Rating", "Action"]}
          rows={merchants.map((merchant) => {
            const store = STORES.find((item) => item.id === merchant.storeId);
            return [
              <span key="name" className="flex items-center gap-2.5">
                <img src={store?.image ?? "/images/restaurant-grill.jpg"} alt="" className="size-9 rounded-lg object-cover" />
                <span>
                  <span className="block font-semibold text-forest">{merchant.name}</span>
                  <span className="block text-[10.5px] text-muted">{store?.address}</span>
                </span>
              </span>,
              <span key="owner" className="block">
                <span className="block">{merchant.owner}</span>
                <span className="block text-[10.5px] text-muted">{merchant.phone}</span>
              </span>,
              <Badge key="status" tone={merchant.status === "active" ? "green" : merchant.status === "pending" ? "amber" : "red"}>{merchant.status}</Badge>,
              <span key="commission">{merchant.commission}%</span>,
              <span key="orders">{merchant.ordersThisMonth}</span>,
              <span key="revenue" className="font-semibold">{money(merchant.revenueThisMonth)}</span>,
              <span key="rating">{merchant.rating ? merchant.rating.toFixed(1) : "—"}</span>,
              <Button
                key="action"
                size="sm"
                variant={merchant.status === "active" ? "secondary" : "primary"}
                onClick={() => {
                  setMerchants((current) =>
                    current.map((item) =>
                      item.id === merchant.id ? { ...item, status: item.status === "active" ? "suspended" : "active" } : item,
                    ),
                  );
                  toast({ title: `${merchant.name} ${merchant.status === "active" ? "suspended" : "activated"}` });
                }}
              >
                {merchant.status === "active" ? "Suspend" : "Activate"}
              </Button>,
            ];
          })}
        />
      </Panel>
      <p className="mt-3 px-1 text-[11px] text-muted">
        Merchants can only read their own orders and products. Commission is applied per merchant and settles weekly.
      </p>
    </div>
  );
}

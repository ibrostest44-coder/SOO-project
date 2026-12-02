"use client";

import { Wallet } from "lucide-react";
import { MiniBarChart, PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { DataTable } from "@/components/dashboard/ui";
import { money } from "@/lib/format";
import { DEMO_RIDERS } from "@/lib/data/operations";
import { useSession } from "@/lib/store/session";

const WEEK = [
  { label: "Mon", value: 1840 },
  { label: "Tue", value: 2260 },
  { label: "Wed", value: 1520 },
  { label: "Thu", value: 2740 },
  { label: "Fri", value: 3180 },
  { label: "Sat", value: 3640 },
  { label: "Sun", value: 2110 },
];

const PAYOUTS = [
  { id: "PO-1043", period: "24 – 30 Nov", amount: 17290, status: "Paid", method: "EVC Plus" },
  { id: "PO-1039", period: "17 – 23 Nov", amount: 15980, status: "Paid", method: "EVC Plus" },
  { id: "PO-1035", period: "10 – 16 Nov", amount: 14820, status: "Paid", method: "Cash" },
  { id: "PO-1031", period: "3 – 9 Nov", amount: 13640, status: "Paid", method: "EVC Plus" },
];

export default function RiderEarningsPage() {
  const { user } = useSession();
  const rider = DEMO_RIDERS.find((item) => item.id === user?.riderId) ?? DEMO_RIDERS[0];
  const weekTotal = WEEK.reduce((sum, day) => sum + day.value, 0);

  return (
    <div>
      <PageHeader title="Earnings" description="Weekly payouts, delivery fees and tips." actions={<span className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-3.5 text-[12px] font-semibold text-white"><Wallet className="size-3.5" /> Next payout Friday</span>} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="This week" value={money(weekTotal)} delta="+8.2%" hint="vs last week" />
        <StatCard label="Lifetime earnings" value={money(rider.earnings)} hint={`${rider.deliveries} deliveries`} />
        <StatCard label="Avg. per delivery" value={money(Math.round(rider.earnings / rider.deliveries))} />
        <StatCard label="Tips this week" value={money(1260)} delta="+18%" hint="100% yours" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr] xl:items-start">
        <Panel title="Daily earnings" description="This week, including tips">
          <MiniBarChart data={WEEK} format={(value) => money(value)} />
        </Panel>
        <Panel title="Payout history">
          <DataTable
            columns={["Reference", "Period", "Amount", "Method", "Status"]}
            rows={PAYOUTS.map((payout) => [
              <span key="id" className="font-semibold text-forest">{payout.id}</span>,
              <span key="period" className="text-[11.5px] text-muted">{payout.period}</span>,
              <span key="amount" className="font-semibold">{money(payout.amount)}</span>,
              <span key="method" className="text-[11.5px]">{payout.method}</span>,
              <span key="status" className="text-[11.5px] font-semibold text-green-600">{payout.status}</span>,
            ])}
          />
        </Panel>
      </div>
    </div>
  );
}

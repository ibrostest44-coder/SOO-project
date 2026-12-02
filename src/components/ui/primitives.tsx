import clsx from "clsx";
import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { money } from "@/lib/format";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "lime" | "forest" | "amber" | "red" | "blue";
  className?: string;
}) {
  const tones = {
    neutral: "bg-forest/5 text-forest/70",
    green: "bg-green/12 text-green-600",
    lime: "bg-lime text-forest",
    forest: "bg-forest text-white",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    blue: "bg-sky-50 text-sky-700",
  } as const;
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-tight",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Card({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div id={id} className={clsx("rounded-2xl border border-line bg-white", className)}>{children}</div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("mb-5 flex items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-green-600">{eyebrow}</p>
        ) : null}
        <h2 className="text-xl font-semibold text-forest md:text-[26px]">{title}</h2>
        {description ? <p className="mt-1.5 text-sm text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-1 text-xs font-semibold text-forest", className)}>
      <Star className="size-3.5 fill-lime text-lime" strokeWidth={1.5} />
      {value.toFixed(1)}
      {typeof count === "number" ? <span className="font-normal text-muted">({count})</span> : null}
    </span>
  );
}

const STATUS_TONES: Record<OrderStatus, "neutral" | "green" | "lime" | "forest" | "amber" | "red" | "blue"> = {
  pending: "amber",
  confirmed: "blue",
  preparing: "blue",
  ready_for_pickup: "lime",
  rider_assigned: "lime",
  picked_up: "lime",
  on_the_way: "green",
  delivered: "green",
  cancelled: "red",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return <Badge tone={STATUS_TONES[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center", className)}>
      {icon ? <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-cream text-forest">{icon}</div> : null}
      <h3 className="text-base font-semibold text-forest">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function DemoBadge({ label = "Demo mode" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
      <span className="size-1.5 rounded-full bg-amber-500" />
      {label}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("skeleton rounded-xl", className)} />;
}

export function Divider({ className }: { className?: string }) {
  return <hr className={clsx("border-line", className)} />;
}

export function Money({ amount, currency = "USD", className }: { amount: number; currency?: "USD" | "SLSH"; className?: string }) {
  return <span className={className}>{money(amount, currency)}</span>;
}

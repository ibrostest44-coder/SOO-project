import clsx from "clsx";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  delta,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  delta?: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
        {icon ? <span className="flex size-8 items-center justify-center rounded-lg bg-cream text-forest">{icon}</span> : null}
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-forest">{value}</p>
      <div className="mt-1 flex items-center gap-2">
        {delta ? (
          <span className={clsx("text-[11px] font-semibold", delta.startsWith("-") ? "text-red-600" : "text-green-600")}>{delta}</span>
        ) : null}
        {hint ? <span className="text-[11px] text-muted">{hint}</span> : null}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-[26px] font-semibold text-forest">{title}</h1>
        {description ? <p className="mt-1 text-[12.5px] text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ title, description, actions, children, className }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-2xl border border-line bg-white", className)}>
      {title ? (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5">
          <div>
            <h2 className="text-[13px] font-semibold text-forest">{title}</h2>
            {description ? <p className="text-[11px] text-muted">{description}</p> : null}
          </div>
          {actions}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function DataTable({ columns, rows, empty }: { columns: string[]; rows: ReactNode[][]; empty?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-left">
        <thead>
          <tr className="border-b border-line bg-cream/60">
            {columns.map((column) => (
              <th key={column} className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-[12px] text-muted">{empty ?? "Nothing here yet."}</td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="transition hover:bg-cream/40">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3 text-[12.5px] text-forest/85">{cell}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function MiniBarChart({ data, format }: { data: { label: string; value: number }[]; format?: (value: number) => string }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  return (
    <div className="flex items-end gap-1.5 px-4 pb-4 pt-5" style={{ height: 180 }}>
      {data.map((item, index) => (
        <div key={`${item.label}-${index}`} className="group relative flex flex-1 flex-col items-center justify-end gap-1.5">
          <span className="pointer-events-none absolute -top-6 whitespace-nowrap rounded-md bg-forest px-1.5 py-0.5 text-[9.5px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
            {format ? format(item.value) : item.value}
          </span>
          <div
            className="w-full rounded-t-md bg-green/25 transition group-hover:bg-green"
            style={{ height: `${Math.max(6, (item.value / max) * 120)}px` }}
          />
          <span className="text-[9px] text-muted">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

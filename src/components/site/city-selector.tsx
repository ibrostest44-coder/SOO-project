"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MapPin } from "lucide-react";
import clsx from "clsx";
import { useCity } from "@/lib/store/city";

export function CitySelector({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { cities, city, setCity } = useCity();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={clsx(
          "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition",
          tone === "dark"
            ? "border-white/15 bg-white/5 text-white hover:bg-white/10"
            : "border-line bg-white text-forest hover:border-forest/20",
        )}
      >
        <MapPin className={clsx("size-4", tone === "dark" ? "text-lime" : "text-green-600")} />
        <span className="max-w-[7rem] truncate">{city.name}</span>
        <ChevronDown className={clsx("size-3.5 transition-transform", open && "rotate-180", tone === "dark" ? "text-white/60" : "text-muted")} />
      </button>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-lift animate-pop"
        >
          <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Delivering to</p>
          {cities.map((candidate) => {
            const active = candidate.id === city.id;
            const available = candidate.status === "active";
            return (
              <button
                key={candidate.id}
                type="button"
                role="option"
                aria-selected={active}
                disabled={!available}
                onClick={() => {
                  setCity(candidate.slug);
                  setOpen(false);
                }}
                className={clsx(
                  "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition",
                  available ? "hover:bg-cream" : "cursor-not-allowed opacity-60",
                  active && "bg-cream",
                )}
              >
                <span>
                  <span className="block text-sm font-semibold text-forest">{candidate.name}</span>
                  <span className="block text-[11px] text-muted">
                    {candidate.country}
                    {available ? ` · ${candidate.launchNote}` : " · Coming soon"}
                  </span>
                </span>
                {active ? (
                  <Check className="size-4 text-green-600" />
                ) : !available ? (
                  <span className="rounded-full bg-forest/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">Soon</span>
                ) : null}
              </button>
            );
          })}
          <p className="border-t border-line px-3 py-2 text-[11px] leading-relaxed text-muted">
            More cities open as SOO expands. Every city has its own delivery zones and pricing.
          </p>
        </div>
      ) : null}
    </div>
  );
}

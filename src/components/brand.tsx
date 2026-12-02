import Link from "next/link";
import clsx from "clsx";

export function SooMark({ className, tone = "green" }: { className?: string; tone?: "green" | "forest" | "white" }) {
  const background = tone === "green" ? "#20B875" : tone === "forest" ? "#102E26" : "#FFFFFF";
  const foreground = tone === "green" ? "#102E26" : tone === "forest" ? "#D9FF72" : "#102E26";
  return (
    <span
      className={clsx("inline-flex items-center justify-center rounded-xl", className)}
      style={{ background }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-[62%]" fill="none">
        <path
          d="M16.8 6.6c-1.2-1.4-3-2.2-5-2.2-2.6 0-4.4 1.3-4.4 3.2 0 1.8 1.5 2.6 4.2 3.2 3.4.8 5.6 2 5.6 5 0 2.6-2.3 4.4-5.7 4.4-2.4 0-4.5-.9-5.8-2.6"
          stroke={foreground}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function SooLogo({ tone = "forest", compact = false }: { tone?: "forest" | "white"; compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="SOO home">
      <SooMark className="size-9 transition-transform duration-300 group-hover:-rotate-6" tone={tone === "white" ? "white" : "green"} />
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span
            className="font-display text-xl font-bold tracking-[-0.04em]"
            style={{ color: tone === "white" ? "#FFFFFF" : "#102E26" }}
          >
            SOO
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em]" style={{ color: tone === "white" ? "rgba(255,255,255,.6)" : "#8B9490" }}>
            Dalbo · Soo gaar
          </span>
        </span>
      )}
    </Link>
  );
}

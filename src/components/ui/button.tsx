import Link from "next/link";
import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "lime" | "dark" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-green text-white shadow-[0_10px_24px_-12px_rgba(32,184,117,.9)] hover:bg-green-600 active:translate-y-px",
  secondary: "bg-white text-forest border border-line hover:border-forest/25 hover:bg-cream active:translate-y-px",
  ghost: "bg-transparent text-forest hover:bg-forest/5",
  lime: "bg-lime text-forest hover:brightness-95 active:translate-y-px",
  dark: "bg-forest text-white hover:bg-forest-800 active:translate-y-px",
  danger: "bg-red-50 text-red-700 border border-red-100 hover:bg-red-100",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px] gap-1.5 rounded-xl",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",
  lg: "h-13 px-7 text-[15px] gap-2.5 rounded-2xl",
};

const BASE =
  "inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; children: ReactNode }) {
  return (
    <button className={clsx(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={clsx(BASE, VARIANTS[variant], SIZES[size], className)}>
      {children}
    </Link>
  );
}

"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/store/cart";

export function CartButton({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      aria-label={`Cart with ${count} item${count === 1 ? "" : "s"}`}
      className={`relative inline-flex size-10 items-center justify-center rounded-xl border border-line bg-white text-forest transition hover:border-forest/20 ${className ?? ""}`}
    >
      <ShoppingBag className="size-[18px]" />
      {count > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-forest px-1.5 text-[10px] font-bold leading-5 text-lime">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

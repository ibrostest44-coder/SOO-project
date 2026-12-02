"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import clsx from "clsx";
import { useCart } from "@/lib/store/cart";
import { useToast } from "@/lib/store/toast";
import type { Product, Store } from "@/lib/types";

export function AddToCartButton({
  product,
  store,
  variant = "compact",
  className,
}: {
  product: Product;
  store: Store;
  variant?: "compact" | "full";
  className?: string;
}) {
  const { addItem, qtyOf, setQuantity } = useCart();
  const { toast } = useToast();
  const quantity = qtyOf(product.id);

  const add = () => {
    const outcome = addItem(product, store, 1);
    toast({
      title: outcome === "switched" ? "New cart started" : `${product.name} added`,
      description: outcome === "switched" ? `Your cart is now from ${store.name}.` : `${store.name} · ready in about ${store.prepMinutes} min`,
    });
  };

  if (!product.isAvailable) {
    return (
      <span className={clsx("text-[11px] font-semibold text-muted", className)}>Sold out</span>
    );
  }

  if (variant === "full") {
    return (
      <div className={clsx("flex items-center gap-3", className)}>
        {quantity > 0 ? (
          <div className="inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-white p-1">
            <button
              type="button"
              aria-label={`Remove one ${product.name}`}
              onClick={() => setQuantity(product.id, quantity - 1)}
              className="flex size-9 items-center justify-center rounded-lg text-forest transition hover:bg-cream"
            >
              <Minus className="size-4" />
            </button>
            <span className="min-w-6 text-center text-sm font-bold text-forest">{quantity}</span>
            <button
              type="button"
              aria-label={`Add one ${product.name}`}
              onClick={() => setQuantity(product.id, quantity + 1)}
              className="flex size-9 items-center justify-center rounded-lg text-forest transition hover:bg-cream"
            >
              <Plus className="size-4" />
            </button>
          </div>
        ) : null}
        <button
          type="button"
          onClick={add}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-green px-6 text-sm font-semibold text-white transition hover:bg-green-600"
        >
          <ShoppingBag className="size-4" /> Add to cart
        </button>
      </div>
    );
  }

  if (quantity > 0) {
    return (
      <div className={clsx("inline-flex h-8 items-center gap-0.5 rounded-lg border border-forest/10 bg-white p-0.5", className)}>
        <button
          type="button"
          aria-label={`Remove one ${product.name}`}
          onClick={() => setQuantity(product.id, quantity - 1)}
          className="flex size-7 items-center justify-center rounded-md text-forest transition hover:bg-cream"
        >
          <Minus className="size-3.5" />
        </button>
        <span className="min-w-5 text-center text-xs font-bold text-forest">{quantity}</span>
        <button
          type="button"
          aria-label={`Add one ${product.name}`}
          onClick={() => setQuantity(product.id, quantity + 1)}
          className="flex size-7 items-center justify-center rounded-md text-forest transition hover:bg-cream"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={add}
      aria-label={`Add ${product.name} to cart`}
      className={clsx(
        "flex size-8 items-center justify-center rounded-lg bg-forest text-white transition hover:bg-forest-800",
        className,
      )}
    >
      <Plus className="size-4" />
    </button>
  );
}

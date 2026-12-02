"use client";

import Link from "next/link";
import { ArrowRight, ReceiptText, RotateCcw } from "lucide-react";
import { EmptyState, StatusPill } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { dayLabel, money, relativeTime } from "@/lib/format";
import { productBySlug } from "@/lib/data";
import { storeById } from "@/lib/data";
import { useCart } from "@/lib/store/cart";
import { useOrders } from "@/lib/store/orders";
import { useToast } from "@/lib/store/toast";
import type { Order } from "@/lib/types";

const CANCELLABLE = ["pending", "confirmed", "preparing"];

export default function OrdersPage() {
  const { orders, isHydrated, cancelOrder } = useOrders();
  const { addItem } = useCart();
  const { toast } = useToast();

  const reorder = (order: Order) => {
    const store = storeById(order.storeId);
    if (!store) {
      toast({ title: "This merchant is no longer available", tone: "error" });
      return;
    }
    let added = 0;
    order.items.forEach((item) => {
      const slug = item.productId.replace(/^prod_/, "");
      const product = productBySlug(slug);
      if (product) {
        addItem(product, store, item.quantity);
        added += 1;
      }
    });
    toast({ title: added ? "Items added to your cart" : "Items are no longer available", description: added ? `From ${order.storeName}` : undefined, tone: added ? "success" : "error" });
  };

  if (!isHydrated) {
    return (
      <div className="container-page py-10">
        <div className="skeleton h-8 w-40 rounded-lg" />
        <div className="mt-6 space-y-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="skeleton h-32 rounded-2xl" />)}</div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-semibold text-forest md:text-[34px]">Your orders</h1>
          <p className="mt-1 text-sm text-muted">Track live deliveries and reorder your favourites.</p>
        </div>
        <ButtonLink href="/restaurants" variant="secondary" size="sm">Order again</ButtonLink>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<ReceiptText className="size-5" />}
          title="No orders yet"
          description="When you place your first SOO order, it will appear here with live tracking."
          action={<ButtonLink href="/restaurants">Browse restaurants</ButtonLink>}
        />
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => {
            const active = !["delivered", "cancelled"].includes(order.status);
            return (
              <article key={order.id} className="rounded-2xl border border-line bg-white p-4 md:p-5">
                <div className="flex flex-wrap items-start gap-4">
                  <img src={order.storeImage} alt="" className="size-14 rounded-xl object-cover md:size-16" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[15px] font-semibold text-forest">{order.storeName}</h2>
                      <StatusPill status={order.status} />
                      {active ? <span className="text-[11px] font-semibold text-green-600">ETA {order.etaMinutes} min</span> : null}
                    </div>
                    <p className="mt-1 text-[12px] text-muted">
                      {order.code} · {dayLabel(order.createdAt)} · {relativeTime(order.createdAt)}
                    </p>
                    <p className="mt-1.5 line-clamp-1 text-[12px] text-forest/70">
                      {order.items.map((item) => `${item.quantity}× ${item.name}`).join(", ")}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Link href={`/orders/${order.id}`} className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-[11.5px] font-semibold text-white transition hover:bg-forest-800">
                        {active ? "Track order" : "View details"} <ArrowRight className="size-3" />
                      </Link>
                      <button type="button" onClick={() => reorder(order)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-[11.5px] font-semibold text-forest transition hover:border-forest/25">
                        <RotateCcw className="size-3" /> Reorder
                      </button>
                      {CANCELLABLE.includes(order.status) ? (
                        <button
                          type="button"
                          onClick={() => {
                            const ok = cancelOrder(order.id);
                            toast({ title: ok ? "Order cancelled" : "Too late to cancel", description: ok ? "Any payment will be refunded." : "This order is already with the merchant.", tone: ok ? "success" : "error" });
                          }}
                          className="rounded-lg border border-line px-3 py-1.5 text-[11.5px] font-semibold text-forest/60 transition hover:border-red-200 hover:text-red-600"
                        >
                          Cancel
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="font-display text-lg font-semibold text-forest">{money(order.total, order.currency)}</p>
                    <p className="text-[11px] uppercase tracking-wide text-muted">{order.paymentMethod.replace("_", " ")}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

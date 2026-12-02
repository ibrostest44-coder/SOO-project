"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Bike,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import clsx from "clsx";
import { EmptyState, StatusPill } from "@/components/ui/primitives";
import { Button, ButtonLink } from "@/components/ui/button";
import { productBySlug, storeById } from "@/lib/data";
import { clock, dayLabel, money } from "@/lib/format";
import { useCart } from "@/lib/store/cart";
import { useOrders } from "@/lib/store/orders";
import { useToast } from "@/lib/store/toast";
import { ORDER_FLOW, ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";

const CANCELLABLE: OrderStatus[] = ["pending", "confirmed", "preparing"];

function TrackingContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { getOrder, isHydrated, advanceOrder, cancelOrder, rateOrder } = useOrders();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const isNew = searchParams.get("new") === "1";

  const order = getOrder(params.id);

  if (!isHydrated) {
    return (
      <div className="container-page py-10 space-y-4">
        <div className="skeleton h-40 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container-page py-12">
        <EmptyState
          title="Order not found"
          description="This order may belong to another device or was removed from local history."
          action={<ButtonLink href="/orders">Back to orders</ButtonLink>}
        />
      </div>
    );
  }

  const currentIndex = ORDER_FLOW.indexOf(order.status);
  const cancelled = order.status === "cancelled";
  const delivered = order.status === "delivered";
  const store = storeById(order.storeId);

  const reorder = () => {
    if (!store) return;
    order.items.forEach((item) => {
      const product = productBySlug(item.productId.replace(/^prod_/, ""));
      if (product) addItem(product, store, item.quantity);
    });
    toast({ title: "Items added to your cart" });
  };

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/orders" className="text-[12px] font-semibold text-muted hover:text-forest">← All orders</Link>
          <h1 className="mt-1.5 font-display text-[26px] font-semibold text-forest md:text-[32px]">
            {order.storeName}
          </h1>
          <p className="mt-1 text-[12.5px] text-muted">
            {order.code} · placed {dayLabel(order.createdAt)} at {clock(order.createdAt)}
          </p>
        </div>
        <StatusPill status={order.status} />
      </div>

      {isNew ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-green/20 bg-green/8 p-4">
          <CheckCircle2 className="mt-0.5 size-5 text-green-600" />
          <div>
            <p className="text-sm font-semibold text-forest">Order received</p>
            <p className="text-[12.5px] text-forest/70">
              {order.storeName} has your order. We will notify you as soon as it is confirmed and a rider is assigned.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-forest">Delivery progress</h2>
              {!delivered && !cancelled ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-2.5 py-1 text-[11px] font-bold text-lime">
                  <Clock3 className="size-3" /> {order.etaMinutes} min
                </span>
              ) : null}
            </div>

            {cancelled ? (
              <div className="mt-4 rounded-xl bg-red-50 p-4 text-[12.5px] text-red-700">
                This order was cancelled. {order.paymentStatus === "refunded" ? "Any payment made has been refunded." : "No payment was taken."}
              </div>
            ) : (
              <ol className="mt-5 space-y-0">
                {ORDER_FLOW.map((status, index) => {
                  const reached = index <= currentIndex;
                  const isCurrent = index === currentIndex;
                  const event = order.timeline.find((entry) => entry.status === status);
                  return (
                    <li key={status} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={clsx(
                            "flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition",
                            reached ? "border-green bg-green text-white" : "border-line bg-white text-muted",
                          )}
                        >
                          {reached ? <CheckCircle2 className="size-3.5" /> : <span className="size-1.5 rounded-full bg-line" />}
                        </span>
                        {index < ORDER_FLOW.length - 1 ? (
                          <span className={clsx("my-1 w-0.5 flex-1 rounded-full", index < currentIndex ? "bg-green" : "bg-line")} style={{ minHeight: 22 }} />
                        ) : null}
                      </div>
                      <div className={clsx("pb-4", !reached && "opacity-55")}>
                        <p className={clsx("text-[13px] font-semibold", isCurrent ? "text-green-600" : "text-forest")}>
                          {ORDER_STATUS_LABEL[status]}
                          {isCurrent ? <span className="ml-2 rounded-full bg-green/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">Now</span> : null}
                        </p>
                        <p className="text-[11px] text-muted">
                          {event ? clock(event.at) : index <= currentIndex ? "Completed" : "Pending"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {!delivered && !cancelled ? (
              <button
                type="button"
                onClick={() => {
                  advanceOrder(order.id);
                  toast({ title: "Status advanced (demo)", description: "Production updates come from the merchant and rider apps." });
                }}
                className="mt-2 w-full rounded-xl border border-dashed border-line px-3 py-2 text-[11px] font-semibold text-muted transition hover:border-forest/20 hover:text-forest"
              >
                Demo: advance delivery status
              </button>
            ) : null}
          </section>

          <section className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="relative h-52 bg-[#e8ece5]">
              <svg viewBox="0 0 400 200" className="absolute inset-0 size-full" aria-hidden>
                <path d="M0 140 C60 140 80 60 150 60 S260 150 400 120" stroke="#cfd7cf" strokeWidth="16" fill="none" strokeLinecap="round" />
                <path d="M0 140 C60 140 80 60 150 60 S260 150 400 120" stroke="#20B875" strokeWidth="3.5" fill="none" strokeDasharray="8 8" strokeLinecap="round" />
                <circle cx="150" cy="60" r="9" fill="#102E26" />
                <circle cx="300" cy="96" r="7" fill="#20B875" />
                <circle cx="300" cy="96" r="14" fill="#20B875" opacity="0.18" />
              </svg>
              <div className="absolute left-3 top-3 rounded-xl bg-white/95 px-2.5 py-1.5 text-[10.5px] font-semibold text-forest backdrop-blur">
                <span className="flex items-center gap-1.5"><MapPin className="size-3 text-green-600" /> {order.zoneName}</span>
              </div>
              <div className="absolute bottom-3 right-3 rounded-xl bg-forest/90 px-2.5 py-1.5 text-[10.5px] text-white backdrop-blur">
                <span className="flex items-center gap-1.5"><Bike className="size-3 text-lime" /> Rider GPS map</span>
              </div>
            </div>
            <p className="border-t border-line px-4 py-2.5 text-[10.5px] text-muted">
              Map preview. Live rider GPS and turn-by-turn navigation are provided by the delivery API in production.
            </p>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Your order</h2>
            <ul className="mt-3 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <span className="flex items-center gap-2 text-forest">
                    <span className="flex size-6 items-center justify-center rounded-md bg-cream text-[11px] font-bold">{item.quantity}</span>
                    {item.name}
                  </span>
                  <span className="font-semibold text-forest">{money(item.price * item.quantity, order.currency)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="text-forest">{money(order.subtotal, order.currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="text-forest">{order.deliveryFee === 0 ? "Free" : money(order.deliveryFee, order.currency)}</dd></div>
              {order.discount > 0 ? <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="text-green-600">−{money(order.discount, order.currency)}</dd></div> : null}
              <div className="flex justify-between border-t border-line pt-2 text-sm font-semibold"><dt className="text-forest">Total</dt><dd className="text-forest">{money(order.total, order.currency)}</dd></div>
            </dl>
          </section>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-semibold text-forest">Delivery details</h2>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-forest/75">{order.address}</p>
            <p className="mt-1 text-[11.5px] text-muted">{order.zoneName} · {order.customerPhone}</p>
            {order.note ? (
              <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-[11.5px] text-muted">Note: {order.note}</p>
            ) : null}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-line px-3 py-2 text-[11.5px]">
              <span className="text-muted">Payment</span>
              <span className="font-semibold capitalize text-forest">{order.paymentMethod.replace("_", " ")} · {order.paymentStatus}</span>
            </div>
          </div>

          {order.riderName ? (
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-semibold text-forest">Your rider</h2>
              <div className="mt-3 flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-forest text-sm font-bold text-lime">
                  {order.riderName.split(" ").map((part) => part[0]).join("")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-forest">{order.riderName}</p>
                  <p className="text-[11px] text-muted">Motorbike · SOO certified</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href={`tel:${order.riderPhone}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-forest text-[11.5px] font-semibold text-white transition hover:bg-forest-800">
                  <Phone className="size-3.5" /> Call
                </a>
                <a href={`sms:${order.riderPhone}`} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-line text-[11.5px] font-semibold text-forest transition hover:border-forest/25">
                  <MessageSquare className="size-3.5" /> Message
                </a>
              </div>
            </div>
          ) : null}

          {delivered ? (
            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-sm font-semibold text-forest">Rate this order</h2>
              <p className="mt-1 text-[11.5px] text-muted">Your feedback helps the merchant improve.</p>
              <div className="mt-3 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    onClick={() => {
                      setRating(value);
                      rateOrder(order.id, value);
                      toast({ title: "Thanks for the rating" });
                    }}
                    className="transition hover:scale-110"
                  >
                    <Star className={clsx("size-6", (order.rating ?? rating) >= value ? "fill-lime text-lime" : "text-line")} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border border-line bg-white p-4">
            <Button variant="secondary" size="sm" className="w-full" onClick={reorder}>
              <RotateCcw className="size-3.5" /> Reorder items
            </Button>
            {CANCELLABLE.includes(order.status) ? (
              <Button
                variant="danger"
                size="sm"
                className="mt-2 w-full"
                onClick={() => {
                  const ok = cancelOrder(order.id);
                  toast({ title: ok ? "Order cancelled" : "Too late to cancel", tone: ok ? "success" : "error" });
                }}
              >
                <X className="size-3.5" /> Cancel order
              </Button>
            ) : null}
            <Link href="/help" className="mt-3 block text-center text-[11.5px] font-semibold text-forest/60 hover:text-forest">
              Need help with this order?
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="skeleton h-40 rounded-2xl" /></div>}>
      <TrackingContent />
    </Suspense>
  );
}

import type { PricingResult } from "@/lib/pricing";
import { money } from "@/lib/format";

export function OrderSummary({
  pricing,
  promoLabel,
  children,
}: {
  pricing: PricingResult;
  promoLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h2 className="text-sm font-semibold text-forest">Order summary</h2>
      <dl className="mt-4 space-y-2.5 text-[13px]">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="font-semibold text-forest">{money(pricing.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">
            Delivery {pricing.zoneName ? <span className="text-[11px]">· {pricing.zoneName}</span> : null}
          </dt>
          <dd className="font-semibold text-forest">
            {pricing.freeDelivery ? <span className="text-green-600">Free</span> : money(pricing.deliveryFee)}
          </dd>
        </div>
        {pricing.discount > 0 ? (
          <div className="flex justify-between">
            <dt className="text-muted">Discount {promoLabel ? `· ${promoLabel}` : ""}</dt>
            <dd className="font-semibold text-green-600">−{money(pricing.discount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between border-t border-line pt-3 text-base">
          <dt className="font-semibold text-forest">Total</dt>
          <dd className="font-display text-lg font-semibold text-forest">{money(pricing.total)}</dd>
        </div>
        <div className="flex justify-between text-[11.5px]">
          <dt className="text-muted">Estimated arrival</dt>
          <dd className="font-semibold text-forest">{pricing.etaMinutes} min</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}

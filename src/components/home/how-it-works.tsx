import { Bike, MapPin, ReceiptText } from "lucide-react";

const STEPS = [
  {
    icon: MapPin,
    title: "Set your location",
    copy: "Choose your city and delivery zone. We show the fee and ETA before you order — no surprises.",
  },
  {
    icon: ReceiptText,
    title: "Order what you need",
    copy: "Food, groceries, a new shirt or a courier run. Pay with cash on delivery or your mobile wallet.",
  },
  {
    icon: Bike,
    title: "Track to your door",
    copy: "Follow every status from confirmation to delivery, with your rider's name and live ETA.",
  },
];

export function HowItWorks() {
  return (
    <section className="container-page mt-16">
      <div className="overflow-hidden rounded-[1.75rem] bg-forest px-6 py-12 text-white md:px-12">
        <div className="grid gap-10 md:grid-cols-[0.85fr_1.15fr] md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-lime">How SOO works</p>
            <h2 className="mt-2 font-display text-2xl font-semibold leading-tight md:text-[32px]">
              Three steps from tap to doorstep.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
              Built for Somaliland's streets, designed for scale. One platform for customers, merchants and riders.
            </p>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-lime text-forest">
                    <step.icon className="size-5" strokeWidth={1.9} />
                  </span>
                  <span className="font-display text-2xl font-semibold text-white/15">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-sm font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-white/55">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

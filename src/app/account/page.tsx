"use client";

import Link from "next/link";
import { Bike, LogOut, MapPin, ReceiptText, ShieldCheck, Store, Trash2, User as UserIcon } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, Card, DemoBadge, EmptyState } from "@/components/ui/primitives";
import { initials, money } from "@/lib/format";
import { useAddresses } from "@/lib/store/addresses";
import { useCity } from "@/lib/store/city";
import { useOrders } from "@/lib/store/orders";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Role } from "@/lib/types";

const ROLE_LINKS: { role: Role; label: string; href: string; icon: typeof UserIcon }[] = [
  { role: "merchant", label: "Merchant dashboard", href: "/merchant", icon: Store },
  { role: "rider", label: "Rider dashboard", href: "/rider", icon: Bike },
  { role: "admin", label: "Admin console", href: "/admin", icon: ShieldCheck },
];

export default function AccountPage() {
  const { user, signOut, setRole, isLoading, isDemo } = useSession();
  const { orders } = useOrders();
  const { addresses, removeAddress, setDefault } = useAddresses();
  const { city } = useCity();
  const { toast } = useToast();

  if (isLoading) {
    return <div className="container-page py-10"><div className="skeleton h-64 rounded-2xl" /></div>;
  }

  if (!user) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={<UserIcon className="size-5" />}
          title="Sign in to your SOO account"
          description="Track orders, save addresses and reorder in one tap."
          action={<ButtonLink href="/login">Sign in or create account</ButtonLink>}
        />
      </div>
    );
  }

  const myOrders = orders;
  const spend = myOrders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0);
  const cityAddresses = addresses.filter((address) => address.cityId === city.id);

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-forest text-xl font-bold text-lime">
            {initials(user.name)}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold text-forest">{user.name}</h1>
              {user.demo ? <DemoBadge label="Demo account" /> : null}
            </div>
            <p className="mt-0.5 text-[12.5px] text-muted">{user.email}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted">
              <MapPin className="size-3.5 text-green-600" /> {city.name}, {city.country} · <span className="capitalize">{user.role}</span>
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            await signOut();
            toast({ title: "Signed out" });
          }}
        >
          <LogOut className="size-3.5" /> Sign out
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Orders placed", value: myOrders.length, href: "/orders" },
          { label: "Total spent", value: money(spend), href: "/orders" },
          { label: "Saved addresses", value: cityAddresses.length, href: "/account#addresses" },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-forest/20">
            <p className="text-[11.5px] font-medium uppercase tracking-wide text-muted">{stat.label}</p>
            <p className="mt-1.5 font-display text-2xl font-semibold text-forest">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1fr] lg:items-start">
        <Card className="p-5" >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-forest">Recent orders</h2>
            <Link href="/orders" className="text-[11.5px] font-semibold text-green-600 hover:underline">View all</Link>
          </div>
          {myOrders.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center text-[12px] text-muted">No orders yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {myOrders.slice(0, 4).map((order) => (
                <li key={order.id}>
                  <Link href={`/orders/${order.id}`} className="flex items-center gap-3 py-3">
                    <img src={order.storeImage} alt="" className="size-10 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-semibold text-forest">{order.storeName}</span>
                      <span className="block text-[11px] capitalize text-muted">{order.status.replace(/_/g, " ")} · {order.code}</span>
                    </span>
                    <span className="text-[12.5px] font-semibold text-forest">{money(order.total, order.currency)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5" id="addresses">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-forest">Saved addresses</h2>
            <Link href="/checkout" className="text-[11.5px] font-semibold text-green-600 hover:underline">Add at checkout</Link>
          </div>
          {cityAddresses.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center text-[12px] text-muted">No addresses saved for {city.name}.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {cityAddresses.map((address) => (
                <li key={address.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-2 text-[12.5px] font-semibold text-forest">
                        {address.label}
                        {address.isDefault ? <Badge tone="green">Default</Badge> : null}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-muted">{address.line1}, {address.district}</p>
                      <p className="text-[11px] text-muted">{address.phone}</p>
                    </div>
                    <div className="flex gap-1">
                      {!address.isDefault ? (
                        <button type="button" onClick={() => setDefault(address.id)} className="rounded-lg border border-line px-2 py-1 text-[10.5px] font-semibold text-forest/70 transition hover:border-forest/25">
                          Set default
                        </button>
                      ) : null}
                      <button type="button" aria-label="Remove address" onClick={() => removeAddress(address.id)} className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {ROLE_LINKS.map((link) => (
          <Link key={link.role} href={link.href} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-forest/20">
            <span className="flex size-10 items-center justify-center rounded-xl bg-cream text-forest"><link.icon className="size-4" /></span>
            <span className="flex-1">
              <span className="block text-[12.5px] font-semibold text-forest">{link.label}</span>
              <span className="block text-[11px] text-muted">{user.role === link.role ? "Your workspace" : "Preview"}</span>
            </span>
          </Link>
        ))}
      </div>

      {isDemo ? (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-[12.5px] font-semibold text-amber-900">Demo mode is on</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800">
            Supabase credentials are not configured, so accounts, orders and addresses are stored in this browser only.
            Add <code className="rounded bg-white/70 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-white/70 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to switch to the connected backend.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["customer", "merchant", "rider", "admin"] as Role[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setRole(role);
                  toast({ title: `Now viewing as ${role}` });
                }}
                className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold capitalize transition ${user.role === role ? "border-amber-400 bg-white text-amber-900" : "border-amber-200 text-amber-800 hover:bg-white/60"}`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/orders" variant="secondary" size="sm"><ReceiptText className="size-3.5" /> Order history</ButtonLink>
        <ButtonLink href="/help" variant="secondary" size="sm">Support &amp; FAQ</ButtonLink>
      </div>
    </div>
  );
}

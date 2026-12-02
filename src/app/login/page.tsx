"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bike, ShieldCheck, Store, User } from "lucide-react";
import { SooLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { DemoBadge } from "@/components/ui/primitives";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Role } from "@/lib/types";

const ROLES: { role: Role; title: string; copy: string; icon: typeof User; href: string }[] = [
  { role: "customer", title: "Customer", copy: "Order food, groceries and more.", icon: User, href: "/orders" },
  { role: "merchant", title: "Merchant", copy: "Manage your shop and orders.", icon: Store, href: "/merchant" },
  { role: "rider", title: "Rider", copy: "Accept deliveries and earn.", icon: Bike, href: "/rider" },
  { role: "admin", title: "Operator", copy: "Run cities, pricing and support.", icon: ShieldCheck, href: "/admin" },
];

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useSession();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (role: Role = "customer", target?: string) => {
    setPending(true);
    setError(null);
    const result = await signIn({ email: email || `${role}@soo.app`, password, role });
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast({ title: "Signed in", description: isSupabaseConfigured ? "Welcome back to SOO." : `Demo mode · signed in as ${role}.` });
    router.push(target ?? "/account");
  };

  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_26rem] lg:items-center">
      <div className="hidden lg:block">
        <SooLogo />
        <h1 className="mt-8 font-display text-[44px] font-semibold leading-[1.05] text-forest">
          Welcome back to <span className="text-green-600">SOO</span>.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          Sign in to reorder your favourites, track deliveries in real time and manage saved addresses.
        </p>
        <div className="mt-8 rounded-2xl border border-line bg-white p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Try the demo</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {ROLES.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => submit(item.role, item.href)}
                className="group flex items-start gap-2.5 rounded-xl border border-line p-3 text-left transition hover:border-green/40 hover:bg-green/5"
              >
                <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-cream text-forest group-hover:bg-lime">
                  <item.icon className="size-4" />
                </span>
                <span>
                  <span className="block text-[12.5px] font-semibold text-forest">{item.title}</span>
                  <span className="block text-[11px] leading-snug text-muted">{item.copy}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-forest">Sign in</h2>
          {!isSupabaseConfigured ? <DemoBadge /> : null}
        </div>
        <p className="mt-1 text-[12.5px] text-muted">
          {isSupabaseConfigured ? "Use your SOO account credentials." : "Demo mode: any email and password works. Nothing is sent to a server."}
        </p>

        <form
          className="mt-5 space-y-3.5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div>
            <Label htmlFor="login-email">Email or phone</Label>
            <Input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="login-password" hint="Demo accepts any value">Password</Label>
            <Input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </div>
          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-[11.5px] text-red-700">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"} <ArrowRight className="size-4" />
          </Button>
        </form>

        <p className="mt-4 text-center text-[12px] text-muted">
          New to SOO?{" "}
          <Link href="/register" className="font-semibold text-green-600 hover:underline">Create an account</Link>
        </p>

        <div className="mt-5 border-t border-line pt-4 lg:hidden">
          <p className="text-[10.5px] font-bold uppercase tracking-wide text-muted">Demo accounts</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ROLES.map((item) => (
              <button key={item.role} type="button" onClick={() => submit(item.role, item.href)} className="rounded-lg border border-line px-2.5 py-2 text-[11.5px] font-semibold text-forest transition hover:border-green/40">
                {item.title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

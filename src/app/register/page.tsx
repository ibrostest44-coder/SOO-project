"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { DemoBadge } from "@/components/ui/primitives";
import { SooLogo } from "@/components/brand";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useSession } from "@/lib/store/session";
import { useToast } from "@/lib/store/toast";
import type { Role } from "@/lib/types";

const ROLE_OPTIONS: { role: Role; label: string; copy: string }[] = [
  { role: "customer", label: "I want to order", copy: "Food, groceries, shopping and courier." },
  { role: "merchant", label: "I own a business", copy: "Restaurants, shops and grocery stores." },
  { role: "rider", label: "I want to deliver", copy: "Earn per delivery on your own schedule." },
];

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useSession();
  const { toast } = useToast();
  const [role, setRole] = useState<Role>("customer");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async () => {
    setError(null);
    if (!form.name.trim()) return setError("Please enter your full name.");
    if (!form.email.includes("@")) return setError("Enter a valid email address.");
    setPending(true);
    const result = await signUp({ ...form, role });
    setPending(false);
    if (result.error) return setError(result.error);
    toast({
      title: "Account created",
      description: isSupabaseConfigured ? "Check your email to confirm your account." : "Demo mode · your account lives on this device.",
    });
    router.push(role === "merchant" ? "/merchant" : role === "rider" ? "/rider" : "/account");
  };

  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_26rem] lg:items-center">
      <div className="hidden lg:block">
        <SooLogo />
        <h1 className="mt-8 font-display text-[44px] font-semibold leading-[1.05] text-forest">
          Join SOO and get <span className="text-green-600">delivering</span>.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          One account for ordering, selling and delivering. Set up your city, add an address and order in under a minute.
        </p>
        <div className="mt-8 grid gap-2">
          {ROLE_OPTIONS.map((option) => (
            <button
              key={option.role}
              type="button"
              onClick={() => setRole(option.role)}
              className={`rounded-xl border p-4 text-left transition ${role === option.role ? "border-green bg-green/5" : "border-line bg-white hover:border-forest/20"}`}
            >
              <p className="text-sm font-semibold text-forest">{option.label}</p>
              <p className="text-[11.5px] text-muted">{option.copy}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-forest">Create account</h2>
          {!isSupabaseConfigured ? <DemoBadge /> : null}
        </div>

        <form
          className="mt-5 space-y-3.5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div>
            <Label htmlFor="reg-name">Full name</Label>
            <Input id="reg-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Amina Farah" autoComplete="name" />
          </div>
          <div>
            <Label htmlFor="reg-email">Email</Label>
            <Input id="reg-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div>
            <Label htmlFor="reg-phone">Phone</Label>
            <Input id="reg-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+252 63 000 0000" autoComplete="tel" />
          </div>
          <div>
            <Label htmlFor="reg-password" hint="6+ characters">Password</Label>
            <Input id="reg-password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="••••••••" autoComplete="new-password" />
          </div>

          <div className="lg:hidden">
            <Label>Account type</Label>
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.role}
                  type="button"
                  onClick={() => setRole(option.role)}
                  className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${role === option.role ? "border-green bg-green/5 text-forest" : "border-line text-muted"}`}
                >
                  {option.label.replace("I ", "")}
                </button>
              ))}
            </div>
          </div>

          {error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-[11.5px] text-red-700">{error}</p> : null}

          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Creating account…" : "Create account"} <ArrowRight className="size-4" />
          </Button>
          <p className="text-center text-[10.5px] leading-relaxed text-muted">
            By continuing you agree to SOO's terms of service and privacy policy. {isSupabaseConfigured ? "" : "This demo stores your account on this device only."}
          </p>
        </form>

        <p className="mt-4 text-center text-[12px] text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-green-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

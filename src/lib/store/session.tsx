"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Role, SessionUser } from "@/lib/types";

const STORAGE_KEY = "soo.session.v1";

interface SignInInput {
  email: string;
  password?: string;
  name?: string;
  role?: Role;
}

interface SessionContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  isDemo: boolean;
  signIn: (input: SignInInput) => Promise<{ error?: string }>;
  signUp: (input: Required<Pick<SignInInput, "email" | "password" | "name">> & { role?: Role; phone?: string }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  setRole: (role: Role) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

const DEMO_NAMES: Record<Role, string> = {
  customer: "Hamza Ali",
  merchant: "Amina Farah",
  rider: "Abdi Warsame",
  admin: "SOO Operator",
};

/**
 * Role lives in public.profiles (never trusted from user metadata). The profile
 * row is protected by RLS and only writable by the owner or an admin.
 */
async function hydrateProfile(
  supabase: NonNullable<ReturnType<typeof getSupabaseBrowserClient>>,
  user: User,
): Promise<SessionUser> {
  const base = toSessionUser(user);
  const { data } = await supabase
    .from("profiles")
    .select("role, full_name, phone, city_id")
    .eq("id", user.id)
    .single();
  if (!data) return base;
  const profile = data as { role?: Role; full_name?: string | null; phone?: string | null; city_id?: string | null };
  return {
    ...base,
    role: profile.role ?? base.role,
    name: profile.full_name || base.name,
    phone: profile.phone ?? base.phone,
    cityId: profile.city_id ?? base.cityId,
  };
}

function toSessionUser(user: User): SessionUser {
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    name: (metadata.full_name as string) || user.email?.split("@")[0] || "SOO user",
    email: user.email ?? "",
    phone: (metadata.phone as string) || undefined,
    role: ((metadata.role as Role) || "customer") satisfies Role,
    cityId: (metadata.city_id as string) || "city_borama",
    merchantId: (metadata.merchant_id as string) || undefined,
    riderId: (metadata.rider_id as string) || undefined,
    demo: false,
  };
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setLoading] = useState(true);
  const isDemo = !isSupabaseConfigured;

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setUser(JSON.parse(raw) as SessionUser);
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getUser().then(async ({ data }: { data: { user: User | null } }) => {
      if (!active) return;
      setUser(data.user ? await hydrateProfile(supabase, data.user) : null);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event: string, session: { user: User | null } | null) => {
        if (!session?.user) {
          setUser(null);
          return;
        }
        void hydrateProfile(supabase, session.user).then((next) => {
          if (active) setUser(next);
        });
      },
    );

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const persist = useCallback((next: SessionUser | null) => {
    setUser(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const signIn = useCallback<SessionContextValue["signIn"]>(
    async ({ email, password, role = "customer" }) => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: password ?? "" });
        if (error) return { error: error.message };
        if (data.user) setUser(await hydrateProfile(supabase, data.user));
        return {};
      }
      if (!email.includes("@")) return { error: "Enter a valid email address." };
      persist({
        id: `demo_${role}`,
        name: DEMO_NAMES[role],
        email,
        role,
        cityId: "city_borama",
        merchantId: role === "merchant" ? "merchant_amoud" : undefined,
        riderId: role === "rider" ? "rider_1" : undefined,
        demo: true,
      });
      return {};
    },
    [persist],
  );

  const signUp = useCallback<SessionContextValue["signUp"]>(
    async ({ email, password, name, role = "customer", phone }) => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name, role, phone, city_id: "city_borama" } },
        });
        return error ? { error: error.message } : {};
      }
      if (!email.includes("@")) return { error: "Enter a valid email address." };
      if ((password ?? "").length < 6) return { error: "Use at least 6 characters for your password." };
      persist({
        id: `demo_${role}`,
        name: name || DEMO_NAMES[role],
        email,
        phone,
        role,
        cityId: "city_borama",
        merchantId: role === "merchant" ? "merchant_amoud" : undefined,
        riderId: role === "rider" ? "rider_1" : undefined,
        demo: true,
      });
      return {};
    },
    [persist],
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    persist(null);
  }, [persist]);

  const setRole = useCallback(
    (role: Role) => {
      if (!user) return;
      persist({ ...user, role, name: user.demo ? DEMO_NAMES[role] : user.name });
    },
    [user, persist],
  );

  const value = useMemo<SessionContextValue>(
    () => ({ user, isLoading, isDemo, signIn, signUp, signOut, setRole }),
    [user, isLoading, isDemo, signIn, signUp, signOut, setRole],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside SessionProvider");
  return context;
}

"use client";

import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

let cached: ReturnType<typeof createBrowserClient> | null = null;

/** Browser Supabase client. Returns null in demo mode so callers can fall back. */
export function getSupabaseBrowserClient() {
  if (!isSupabaseConfigured) return null;
  if (!cached) cached = createBrowserClient(supabaseUrl, supabaseAnonKey);
  return cached;
}

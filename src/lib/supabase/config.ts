export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * SOO runs in two clearly separated modes:
 *  - connected: Supabase credentials are present, auth and data come from Postgres
 *  - demo: no credentials, the app reads seeded catalogue data and keeps state locally
 * Every surface that fakes data shows a "Demo mode" badge.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

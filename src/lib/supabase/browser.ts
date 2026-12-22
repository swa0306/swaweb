import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser client using only the PUBLIC anon key. It is used for exactly one thing: uploading a file to a
 * one-time signed URL that the server issued. It cannot read or list anything (RLS + private bucket).
 */
let cached: SupabaseClient | null = null;

export function browserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!url || !key) return null;
  cached ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}

"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let c: SupabaseClient | null = null;
/** Client navigateur : clé anonyme publique uniquement, la RLS fait foi. */
export function browserDb(url: string, anon: string) {
  if (!c) c = createClient(url, anon, { auth: { persistSession: true, storageKey: "vl-web-auth" } });
  return c;
}

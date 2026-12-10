import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { need } from "./env.ts";

let admin: SupabaseClient | null = null;

/** Client service_role : uniquement côté serveur, jamais transmis au navigateur. */
export function adminDb(): SupabaseClient {
  if (!admin) {
    const e = need("SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY");
    admin = createClient(e.SUPABASE_URL, e.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return admin;
}

/** Client agissant avec le JWT de l'utilisateur : la RLS s'applique comme dans l'app mobile. */
export function userDb(jwt: string): SupabaseClient {
  const e = need("SUPABASE_URL", "SUPABASE_ANON_KEY");
  return createClient(e.SUPABASE_URL, e.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
}

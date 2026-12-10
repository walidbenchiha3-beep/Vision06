import { adminDb } from "./supabase.ts";

export interface PassData {
  card: { id: string; serial: string; scan_code: string; wallet_auth_token: string; google_object_id: string | null; balance: number; lifetime_points: number;
    rewards_redeemed: number; status: string; updated_at: string; wallet_message: string | null; merchant_id: string };
  customer: { first_name: string; last_name: string };
  program: { type: "points" | "stamps" | "amount"; threshold: number; reward_label: string; earn_rule: string; terms: string; business_name: string; address: string;
    contact: string; hours: string; color_bg: string; color_fg: string; color_accent: string; logo_path: string | null; updated_at: string };
  noBranding: boolean;
}

export async function loadPass(where: { serial: string } | { id: string }): Promise<PassData | null> {
  const db = adminDb();
  const q = db.from("cards").select("id,serial,scan_code,wallet_auth_token,google_object_id,balance,lifetime_points,rewards_redeemed,status,updated_at,wallet_message,merchant_id," +
    "customer:customers(first_name,last_name), program:programs(type,threshold,reward_label,earn_rule,terms,business_name,address,contact,hours,color_bg,color_fg,color_accent,logo_path,updated_at)");
  const { data, error } = await ("serial" in where ? q.eq("serial", where.serial) : q.eq("id", where.id)).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as PassData["card"] & { customer: PassData["customer"]; program: PassData["program"] };
  const { data: nb } = await db.rpc("plan_has", { m: row.merchant_id, feature: "no_branding" });
  const { customer, program, ...card } = row;
  return { card, customer, program, noBranding: !!nb };
}

export const unitLabel = (t: PassData["program"]["type"]) => (t === "stamps" ? "Tampons" : "Points");
export const lastModified = (p: PassData) => new Date(Math.max(Date.parse(p.card.updated_at), Date.parse(p.program.updated_at)));

/** Logo du commerce (bucket « branding ») ou logo Vision Loyalty par défaut. */
export async function merchantLogo(logoPath: string | null): Promise<Buffer | null> {
  if (!logoPath) return null;
  if (/^https:\/\//.test(logoPath)) {
    // URL publique du bucket (enregistrée par l'app) : uniquement notre propre stockage Supabase
    const base = process.env.SUPABASE_URL ?? "";
    if (!base || !logoPath.startsWith(`${base}/storage/v1/object/public/branding/`)) return null;
    const r = await fetch(logoPath);
    return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
  }
  const { data } = await adminDb().storage.from("branding").download(logoPath);
  return data ? Buffer.from(await data.arrayBuffer()) : null;
}

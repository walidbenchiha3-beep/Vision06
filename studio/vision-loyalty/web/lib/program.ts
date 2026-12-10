import { integrations } from "./env.ts";
import { adminDb } from "./supabase.ts";

export interface PublicProgram { business_name: string; reward_label: string; threshold: number; earn_rule: string; terms: string; color_bg: string; color_fg: string; color_accent: string; type: string; merchant_id: string }

/** Programme de démonstration Classic Burger 06 (affiché comme tel, jamais enregistré). */
export const DEMO_CODE = "classicburger06demo";
export const DEMO_PROGRAM: PublicProgram = {
  business_name: "Classic Burger 06", reward_label: "1 burger offert", threshold: 10, earn_rule: "1 burger ou crousty acheté = 1 point",
  terms: "Carte de démonstration.", color_bg: "#120A06", color_fg: "#FFF6E8", color_accent: "#FFB020", type: "points", merchant_id: "demo",
};

export async function programByCode(code: string): Promise<{ program: PublicProgram | null; demo: boolean }> {
  if (!integrations().supabase) return code === DEMO_CODE ? { program: DEMO_PROGRAM, demo: true } : { program: null, demo: false };
  if (!/^[a-z0-9]{6,64}$/i.test(code)) return { program: null, demo: false };
  const { data } = await adminDb().from("programs").select("business_name,reward_label,threshold,earn_rule,terms,color_bg,color_fg,color_accent,type,merchant_id,active").eq("enrollment_code", code).maybeSingle();
  return { program: data && data.active ? (data as PublicProgram) : null, demo: false };
}

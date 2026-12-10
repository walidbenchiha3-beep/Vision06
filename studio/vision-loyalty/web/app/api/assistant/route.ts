import Anthropic from "@anthropic-ai/sdk";
import { adminDb, userDb } from "@/lib/supabase";
import { env, need } from "@/lib/env";
import { handler, HttpError, json, rateLimit, requireFeature, requireStaff, requireUser } from "@/lib/http";

export const maxDuration = 60;

const SYSTEM = `Tu es l'assistant marketing de Vision Loyalty pour un commerce de proximité français.
Réponds en français, de façon concrète et brève (180 mots maximum), avec des idées directement applicables :
textes de notification Wallet (moins de 120 caractères), offres, récompenses, timing.
Appuie-toi uniquement sur les statistiques fournies ; si elles sont vides, dis-le et propose des actions de lancement.
N'invente jamais de chiffres. Ne promets rien d'illégal ou de trompeur.`;

/** Assistant IA (Elite) : quota mensuel décompté en base, statistiques agrégées uniquement (aucune donnée nominative). */
export const POST = handler(async (req: Request) => {
  const { user, token } = await requireUser(req);
  rateLimit(`ai:${user.id}`, 10, 60_000);
  const { merchantId, prompt } = (await req.json().catch(() => ({}))) as { merchantId?: string; prompt?: string };
  if (!merchantId || !prompt || prompt.trim().length < 5) throw new HttpError(400, "REQUETE_INVALIDE");
  await requireStaff(user.id, merchantId, ["owner", "manager"]);
  await requireFeature(merchantId, "ai_assistant");
  if (!env("ANTHROPIC_API_KEY")) throw new HttpError(503, "IA_NON_CONFIGUREE");
  need("ANTHROPIC_API_KEY");
  const { data: stats, error: se } = await userDb(token).rpc("merchant_stats", { p_merchant: merchantId, p_days: 30 });
  if (se) throw new Error(se.message);
  const { data: prog } = await adminDb().from("programs").select("business_name,reward_label,threshold,earn_rule").eq("merchant_id", merchantId).single();
  const { data: remaining, error: qe } = await adminDb().rpc("ai_consume", { p_merchant: merchantId });
  if (qe) throw new Error(qe.message);
  try {
    const client = new Anthropic();
    const s = stats as Record<string, unknown>;
    const response = await client.beta.messages.create({
      model: env("ANTHROPIC_MODEL") ?? "claude-opus-5-5",
      max_tokens: 2000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      messages: [{
        role: "user",
        content: `Commerce : ${prog?.business_name}. Programme : ${prog?.earn_rule}, ${prog?.reward_label} à ${prog?.threshold} points.
Statistiques réelles sur 30 jours : ${JSON.stringify({ clients: s.customers, nouveaux: s.new_customers, actifs: s.active_customers, visites: s.visits, recompenses: s.rewards_redeemed, taux_retour: s.retention_rate, frequence: s.visit_frequency })}.
Demande : ${prompt.trim().slice(0, 600)}`,
      }],
    });
    if (response.stop_reason === "refusal") throw new HttpError(422, "IA_REFUS");
    const answer = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    if (!answer) throw new HttpError(502, "IA_INDISPONIBLE");
    return json({ answer, remaining });
  } catch (e) {
    await adminDb().rpc("ai_refund", { p_merchant: merchantId });
    if (e instanceof HttpError) throw e;
    if (e instanceof Anthropic.RateLimitError) throw new HttpError(429, "IA_SATUREE");
    if (e instanceof Anthropic.AuthenticationError) throw new HttpError(503, "IA_NON_CONFIGUREE");
    if (e instanceof Anthropic.APIError) throw new HttpError(502, "IA_INDISPONIBLE");
    throw e;
  }
});

import { adminDb } from "@/lib/supabase";
import { env, need } from "@/lib/env";
import { mapEvent, type RcEvent } from "@/lib/revenuecat";
import { handler, HttpError, json, safeEqual } from "@/lib/http";

/**
 * Webhook RevenueCat : seule source de vérité des abonnements (aucune écriture possible depuis l'app).
 * Authentification par en-tête Authorization partagé, idempotence par identifiant d'événement.
 */
export const POST = handler(async (req: Request) => {
  const { REVENUECAT_WEBHOOK_SECRET } = need("REVENUECAT_WEBHOOK_SECRET");
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${REVENUECAT_WEBHOOK_SECRET}`)) throw new HttpError(401, "NON_AUTORISE");
  const body = (await req.json().catch(() => null)) as { event?: RcEvent } | null;
  const e = body?.event;
  if (!e?.id || !e.type) throw new HttpError(400, "EVENEMENT_INVALIDE");
  if (e.environment === "SANDBOX" && env("REVENUECAT_ALLOW_SANDBOX") !== "1") return json({ ignored: "sandbox" });
  const mapped = mapEvent(e);
  if (!mapped) return json({ ignored: e.type });
  const db = adminDb();
  const { data: sub } = await db.from("subscriptions").select("merchant_id").eq("rc_app_user_id", e.app_user_id).maybeSingle();
  if (!sub) return json({ ignored: "utilisateur_inconnu" }); // 200 pour éviter les relances infinies ; visible dans les logs
  const { data: applied, error } = await db.rpc("apply_billing_event", {
    p_event_id: e.id, p_merchant: sub.merchant_id, p_type: e.type, p_plan: mapped.plan, p_status: mapped.status, p_store: mapped.store,
    p_period_end: mapped.periodEnd, p_trial: mapped.trial, p_payload: body,
  });
  if (error) throw error;
  return json({ applied });
});

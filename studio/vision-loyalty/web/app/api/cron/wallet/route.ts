import { adminDb } from "@/lib/supabase";
import { processQueue, sendCampaign } from "@/lib/wallet";
import { need } from "@/lib/env";
import { handler, HttpError, json, safeEqual } from "@/lib/http";

export const maxDuration = 300;

/** Tâche planifiée (Vercel Cron) : relance de la file Wallet + campagnes automatiques Elite (anniversaires, relances). */
export const GET = handler(async (req: Request) => {
  const { CRON_SECRET } = need("CRON_SECRET");
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${CRON_SECRET}`)) throw new HttpError(401, "NON_AUTORISE");
  const db = adminDb();
  const queue = await processQueue(undefined, 1000);
  const automated: unknown[] = [];
  if (new URL(req.url).searchParams.get("daily") === "1") {
    const { data: camps } = await db.from("campaigns").select("id,merchant_id").eq("automated", true).eq("status", "scheduled");
    for (const c of camps ?? []) {
      const { data: ok } = await db.rpc("plan_has", { m: c.merchant_id, feature: "automations" });
      if (ok) automated.push({ id: c.id, ...(await sendCampaign(c.id)) });
    }
  }
  return json({ queue, automated });
});

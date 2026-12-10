import { adminDb } from "@/lib/supabase";
import { sendCampaign } from "@/lib/wallet";
import { handler, HttpError, json, rateLimit, requireFeature, requireStaff, requireUser } from "@/lib/http";

export const maxDuration = 300;

export const POST = handler(async (req: Request) => {
  const { user } = await requireUser(req);
  const { campaignId } = (await req.json().catch(() => ({}))) as { campaignId?: string };
  if (!campaignId || !/^[0-9a-f-]{36}$/.test(campaignId)) throw new HttpError(400, "CAMPAGNE_INCONNUE");
  const { data: c } = await adminDb().from("campaigns").select("merchant_id,kind,status").eq("id", campaignId).maybeSingle();
  if (!c) throw new HttpError(404, "CAMPAGNE_INCONNUE");
  await requireStaff(user.id, c.merchant_id, ["owner", "manager"]);
  await requireFeature(c.merchant_id, "wallet_notifications");
  if (c.kind === "birthday") await requireFeature(c.merchant_id, "birthday");
  if (c.status === "sent") throw new HttpError(409, "CAMPAGNE_DEJA_ENVOYEE");
  // Limite anti-spam : 1 campagne manuelle par commerce toutes les 6 heures
  rateLimit(`campaign:${c.merchant_id}`, 1, 6 * 3600_000);
  return json(await sendCampaign(campaignId));
});

import { adminDb } from "@/lib/supabase";
import { processQueue } from "@/lib/wallet";
import { handler, HttpError, json, rateLimit, requireStaff, requireUser } from "@/lib/http";

/** Appelé par l'app après une opération : pousse la mise à jour du pass de cette carte. */
export const POST = handler(async (req: Request) => {
  const { user } = await requireUser(req);
  rateLimit(`notify:${user.id}`, 120, 60_000);
  const { cardId } = (await req.json().catch(() => ({}))) as { cardId?: string };
  if (!cardId || !/^[0-9a-f-]{36}$/.test(cardId)) throw new HttpError(400, "CARTE_INCONNUE");
  const { data: card } = await adminDb().from("cards").select("merchant_id").eq("id", cardId).maybeSingle();
  if (!card) throw new HttpError(404, "CARTE_INCONNUE");
  await requireStaff(user.id, card.merchant_id);
  return json(await processQueue([cardId], 20));
});

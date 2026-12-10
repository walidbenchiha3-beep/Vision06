import { NextResponse } from "next/server";
import { googleConfig, objectId, saveUrl } from "@/lib/google";
import { loadPass } from "@/lib/passdata";
import { adminDb } from "@/lib/supabase";
import { clientIp, handler, HttpError, rateLimit } from "@/lib/http";

export const GET = handler(async (req: Request, ctx: { params: Promise<{ serial: string }> }) => {
  rateLimit(`gsave:${clientIp(req)}`, 30, 60_000);
  const { serial } = await ctx.params;
  if (!/^[a-f0-9]{24}$/.test(serial)) throw new HttpError(404, "CARTE_INCONNUE");
  const p = await loadPass({ serial });
  if (!p) throw new HttpError(404, "CARTE_INCONNUE");
  const url = await saveUrl(p);
  if (!p.card.google_object_id) await adminDb().from("cards").update({ google_object_id: objectId(googleConfig().issuer, serial) }).eq("id", p.card.id);
  return NextResponse.redirect(url, 302);
});

import { adminDb } from "@/lib/supabase";
import { clientIp, handler, HttpError, json, rateLimit } from "@/lib/http";

export const POST = handler(async (req: Request) => {
  rateLimit(`contact:${clientIp(req)}`, 3, 3600_000);
  const b = (await req.json().catch(() => ({}))) as Record<string, string>;
  if (b.website) throw new HttpError(400, "REQUETE_INVALIDE");
  const name = (b.name ?? "").trim().slice(0, 80), email = (b.email ?? "").trim().slice(0, 160), message = (b.message ?? "").trim().slice(0, 3500);
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) throw new HttpError(400, "CHAMPS_INVALIDES");
  const { error } = await adminDb().from("support_tickets").insert({ subject: `Contact site — ${name}`.slice(0, 120), body: `${email}\n\n${message}` });
  if (error) throw error;
  return json({ ok: true }, 201);
});

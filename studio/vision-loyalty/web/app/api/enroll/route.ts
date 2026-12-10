import { adminDb } from "@/lib/supabase";
import { clientIp, handler, HttpError, json, rateLimit } from "@/lib/http";

/** Inscription d'un client depuis le QR code du commerce. Le client ne reçoit jamais de points ici. */
export const POST = handler(async (req: Request) => {
  rateLimit(`enroll:${clientIp(req)}`, 8, 10 * 60_000);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) throw new HttpError(400, "REQUETE_INVALIDE"); // pot de miel anti-robot
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const code = str(b.code, 64), first = str(b.firstName, 60), last = str(b.lastName, 60), email = str(b.email, 160);
  const birthday = typeof b.birthday === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.birthday) ? b.birthday : null;
  if (!/^[a-z0-9]{6,64}$/i.test(code)) throw new HttpError(400, "PROGRAMME_INCONNU");
  if (first.length < 1 || last.length < 1) throw new HttpError(400, "NOM_REQUIS");
  if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "EMAIL_INVALIDE");
  if (b.accept !== true) throw new HttpError(400, "CONSENTEMENT_REQUIS");
  rateLimit(`enroll-code:${code}`, 300, 60 * 60_000);
  const { data, error } = await adminDb().rpc("enroll_customer", {
    p_enrollment_code: code, p_first: first, p_last: last, p_email: email || null, p_birthday: birthday,
    p_consent: b.marketing === true, p_referrer_serial: str(b.ref, 64) || null,
  });
  if (error) throw new Error(error.message);
  const r = data as { serial: string };
  return json({ serial: r.serial, cardUrl: `/carte/${r.serial}` }, 201);
});

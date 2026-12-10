import { adminDb } from "@/lib/supabase";
import { handler, HttpError, json, rateLimit, requireFeature, requireStaff, requireUser } from "@/lib/http";

const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // neutralise l'injection de formules dans Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export const POST = handler(async (req: Request) => {
  const { user } = await requireUser(req);
  rateLimit(`export:${user.id}`, 10, 3600_000);
  const { merchantId } = (await req.json().catch(() => ({}))) as { merchantId?: string };
  if (!merchantId) throw new HttpError(400, "REQUETE_INVALIDE");
  await requireStaff(user.id, merchantId, ["owner", "manager"]);
  await requireFeature(merchantId, "csv_export");
  const db = adminDb();
  const { data, error } = await db.from("customers")
    .select("first_name,last_name,email,birthday,vip,marketing_consent,created_at,last_visit_at,card:cards(balance,lifetime_points,rewards_redeemed)")
    .eq("merchant_id", merchantId).eq("archived", false).order("created_at");
  if (error) throw error;
  const head = ["prenom", "nom", "email", "anniversaire", "vip", "consentement_marketing", "solde", "points_cumules", "recompenses", "inscription", "derniere_visite"];
  const rows = (data ?? []).map((c) => {
    const k = (Array.isArray(c.card) ? c.card[0] : c.card) as { balance: number; lifetime_points: number; rewards_redeemed: number } | null;
    return [c.first_name, c.last_name, c.email, c.birthday, c.vip ? "oui" : "non", c.marketing_consent ? "oui" : "non", k?.balance, k?.lifetime_points, k?.rewards_redeemed, c.created_at, c.last_visit_at];
  });
  await db.from("audit_log").insert({ merchant_id: merchantId, actor_id: user.id, action: "customers.export", entity: "customers", data: { rows: rows.length } });
  return json({ csv: [head.join(";"), ...rows.map((r) => r.map(cell).join(";"))].join("\n") });
});

import { adminDb, userDb } from "@/lib/supabase";
import { processQueue } from "@/lib/wallet";
import { handler, json, rateLimit, requireUser } from "@/lib/http";

export const maxDuration = 120;

/** Suppression définitive du compte (App Store 5.1.1(v), Google Play) : commerce, clients, cartes, fichiers, utilisateur. */
export const POST = handler(async (req: Request) => {
  const { user, token } = await requireUser(req);
  rateLimit(`delete:${user.id}`, 3, 3600_000);
  const db = adminDb();
  const { error: e1 } = await userDb(token).rpc("delete_my_account");
  if (e1) throw new Error(e1.message);
  const { data: owned } = await db.from("merchants").select("id").eq("owner_id", user.id);
  for (const m of owned ?? []) {
    // désactive les passes Wallet des clients avant suppression
    const { data: cards } = await db.from("cards").update({ status: "blocked" }).eq("merchant_id", m.id).select("id");
    await processQueue((cards ?? []).map((c) => c.id), 5000).catch(() => null);
    const { data: files } = await db.storage.from("branding").list(m.id);
    if (files?.length) await db.storage.from("branding").remove(files.map((f) => `${m.id}/${f.name}`));
    await db.from("merchants").delete().eq("id", m.id);
  }
  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) throw error;
  return json({ deleted: true });
});

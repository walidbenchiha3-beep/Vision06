import { adminDb } from "./supabase.ts";
import { integrations } from "./env.ts";
import { loadPass } from "./passdata.ts";
import { pushPassUpdate } from "./apple.ts";
import { addMessage, updateClass, updateObject } from "./google.ts";

export interface QueueReport { cards: number; apple: { sent: number; removed: number; failed: number }; google: { updated: number; failed: number }; skipped: string[] }

/**
 * Traite la file wallet_updates : push APNs (l'appareil récupère ensuite le pass à jour via le service web)
 * et mise à jour des objets Google. Une intégration non configurée est signalée, jamais simulée.
 */
export async function processQueue(cardIds?: string[], limit = 300): Promise<QueueReport> {
  const db = adminDb();
  const cfg = integrations();
  const rep: QueueReport = { cards: 0, apple: { sent: 0, removed: 0, failed: 0 }, google: { updated: 0, failed: 0 }, skipped: [] };
  if (!cfg.apple) rep.skipped.push("apple");
  if (!cfg.google) rep.skipped.push("google");
  let q = db.from("wallet_updates").select("id,card_id,reason").is("processed_at", null).order("id").limit(limit);
  if (cardIds?.length) q = q.in("card_id", cardIds);
  const { data: rows, error } = await q;
  if (error) throw error;
  if (!rows?.length) return rep;
  const byCard = new Map<string, Set<string>>();
  for (const r of rows) (byCard.get(r.card_id) ?? byCard.set(r.card_id, new Set()).get(r.card_id)!).add(r.reason);
  const designDone = new Set<string>();
  for (const [cardId, reasons] of byCard) {
    const p = await loadPass({ id: cardId });
    if (!p) continue;
    rep.cards++;
    if (cfg.apple) {
      const { data: regs } = await db.from("wallet_registrations").select("push_token,device_library_id").eq("serial", p.card.serial);
      const tokens = [...new Set((regs ?? []).map((r) => r.push_token as string))];
      for (const r of await pushPassUpdate(tokens)) {
        if (r.status === 200) rep.apple.sent++;
        else if (r.status === 410) { rep.apple.removed++; await db.from("wallet_registrations").delete().eq("push_token", r.token); }
        else rep.apple.failed++;
      }
    }
    if (cfg.google && p.card.google_object_id) {
      try {
        if (reasons.has("design") && !designDone.has(p.card.merchant_id)) { await updateClass(p); designDone.add(p.card.merchant_id); }
        const s = await updateObject(p);
        if (s === 200) rep.google.updated++; else if (s !== 404) rep.google.failed++;
      } catch { rep.google.failed++; }
    }
  }
  await db.from("wallet_updates").update({ processed_at: new Date().toISOString() }).in("id", rows.map((r) => r.id));
  return rep;
}

/** Envoie une campagne : message posé sur chaque carte ciblée (notification Apple via changeMessage, Google via addMessage). */
export async function sendCampaign(campaignId: string) {
  const db = adminDb();
  const { data: c, error } = await db.from("campaigns").select("id,merchant_id,name,kind,message,status,automated").eq("id", campaignId).single();
  if (error || !c) throw new Error("CAMPAGNE_INCONNUE");
  const { data: prog } = await db.from("programs").select("business_name").eq("merchant_id", c.merchant_id).single();
  let cq = db.from("customers").select("id, vip, birthday, last_visit_at, created_at, card:cards(id)").eq("merchant_id", c.merchant_id).eq("archived", false).eq("marketing_consent", true);
  if (c.kind === "vip") cq = cq.eq("vip", true);
  const { data: customers } = await cq;
  const now = new Date();
  const md = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const targets = (customers ?? []).filter((x) => {
    if (c.kind === "birthday") return !!x.birthday && String(x.birthday).slice(5) === md;
    if (c.kind === "winback") {
      const idle = (Date.now() - Date.parse(String(x.last_visit_at ?? x.created_at))) / 86400000;
      // automatique (quotidien) : uniquement le jour où le client atteint 30 jours d'absence, pour ne jamais relancer en boucle
      return c.automated ? idle >= 30 && idle < 31 : idle >= 30;
    }
    return true;
  });
  const cardIds = targets.flatMap((t) => (Array.isArray(t.card) ? t.card : t.card ? [t.card] : []).map((k: { id: string }) => k.id));
  const cfg = integrations();
  let googleSent = 0;
  for (let i = 0; i < cardIds.length; i += 200) {
    const chunk = cardIds.slice(i, i + 200);
    await db.from("cards").update({ wallet_message: c.message, wallet_message_at: now.toISOString() }).in("id", chunk);
    await db.from("wallet_updates").insert(chunk.map((id) => ({ card_id: id, reason: "message" })));
    await db.from("notifications").insert(chunk.map((id) => ({ merchant_id: c.merchant_id, campaign_id: c.id, card_id: id, title: prog?.business_name ?? c.name, body: c.message,
      status: cfg.apple || cfg.google ? "queued" : "failed" })));
  }
  if (cfg.google) {
    for (const id of cardIds) {
      const p = await loadPass({ id });
      if (p?.card.google_object_id) { try { if ((await addMessage(p, prog?.business_name ?? "Message", c.message)) === 200) googleSent++; } catch { /* compté comme non envoyé */ } }
    }
  }
  const report = await processQueue(cardIds, cardIds.length + 10);
  await db.from("notifications").update({ status: "sent", sent_at: now.toISOString() }).eq("campaign_id", c.id).eq("status", "queued");
  await db.from("campaigns").update({ status: c.status === "scheduled" ? "scheduled" : "sent" }).eq("id", c.id);
  return { targeted: cardIds.length, googleMessages: googleSent, ...report };
}

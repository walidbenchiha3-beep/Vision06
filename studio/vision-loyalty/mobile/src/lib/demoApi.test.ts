import { test } from "node:test";
import assert from "node:assert/strict";
import { DemoApi, type KV } from "./demoApi.ts";

const mem = (): KV => { const m = new Map<string, string>(); return { get: async (k) => m.get(k) ?? null, set: async (k, v) => { m.set(k, v); }, remove: async (k) => { m.delete(k); } }; };
const fail = async (p: Promise<unknown>, code: string) => assert.rejects(p, (e: Error) => e.message.startsWith(code));

test("Classic Burger 06 : 1 burger = 1 point, 10 points = 1 burger offert", async () => {
  let now = Date.UTC(2026, 11, 10, 12);
  const api = new DemoApi(mem(), () => now);
  await api.signIn();
  const p = await api.program();
  assert.equal(p.threshold, 10);
  assert.equal(p.reward_label, "1 burger offert");
  const card = await api.lookup("VL1-DEMO-1000");
  const start = card.balance;
  const r = await api.operate(card.card_id, "earn", 1, "cle-test-0001");
  assert.equal(r.balance, start + 1);
  // rejeu idempotent : aucun double crédit
  const replay = await api.operate(card.card_id, "earn", 1, "cle-test-0001");
  assert.equal(replay.replayed, true);
  assert.equal((await api.lookup("VL1-DEMO-1000")).balance, start + 1);
  // anti double scan
  await fail(api.operate(card.card_id, "earn", 1, "cle-test-0002"), "SCAN_TROP_RAPPROCHE");
  // plafond par scan
  now += 3600_000;
  await fail(api.operate(card.card_id, "earn", 999, "cle-test-0003"), "POINTS_INVALIDES");
  // retrait sans justification refusé
  await fail(api.operate(card.card_id, "adjust", -1, "cle-test-0004"), "JUSTIFICATION_REQUISE");
  // atteindre 10 points puis valider la récompense
  let bal = (await api.lookup("VL1-DEMO-1000")).balance;
  if (bal < 10) { await api.operate(card.card_id, "adjust", 10 - bal, "cle-test-0005", { reason: "test" }); bal = 10; }
  const red = await api.operate(card.card_id, "redeem", null, "cle-test-0006");
  assert.equal(red.balance, bal - 10);
  if (red.balance < 10) await fail(api.operate(card.card_id, "redeem", null, "cle-test-0007"), "SOLDE_INSUFFISANT");
});

test("verrouillage par offre", async () => {
  const api = new DemoApi(mem());
  await api.signIn();
  await api.setDemoPlan("starter");
  await fail(api.savePromotion({ title: "x", multiplier: 2 }), "OFFRE_INSUFFISANTE");
  await fail(api.exportCsv(), "OFFRE_INSUFFISANTE");
  await fail(api.askAssistant(), "OFFRE_INSUFFISANTE");
  await api.setDemoPlan("elite");
  await fail(api.askAssistant(), "IA_NON_DISPONIBLE_DEMO");
  assert.match(await api.exportCsv(), /^prenom;nom/);
});

test("statistiques calculées à partir des transactions", async () => {
  const api = new DemoApi(mem());
  await api.signIn();
  const s = await api.stats(30);
  assert.equal(s.customers, 12);
  assert.ok(s.visits >= 0 && s.daily.length > 0);
});

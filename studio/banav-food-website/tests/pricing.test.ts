import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CONFIG as cfg } from "../lib/default-config.ts";
import { priceLine, priceProduct, priceTacos, totals } from "../lib/pricing.ts";
import { orderMessage, whatsappUrl } from "../lib/whatsapp.ts";
import type { TacosSelection } from "../lib/types.ts";

const tacos = (p: Partial<TacosSelection>): TacosSelection => ({ type: "tacos", size: "M", meats: ["escalope"], garnishes: [], sauces: [], supplements: [], gratinage: false, menu: false, note: "", ...p });

test("prix des tailles de tacos (carte)", () => {
  const prix = Object.fromEntries(cfg.tacos.sizes.map((s) => [s.label, [s.price, s.meats]]));
  assert.deepEqual(prix, { M: [850, 1], L: [1150, 2], XL: [1350, 3] });
});

test("tacos : limites de viandes et suppléments", () => {
  const [m, l] = cfg.tacos.sizes;
  const v = cfg.tacos.meats.map((x) => x.id);
  assert.equal(priceTacos(cfg, tacos({ size: m.id, meats: [v[0]] })).unit, 850);
  assert.ok(priceTacos(cfg, tacos({ size: m.id, meats: [v[0], v[1]] })).error);
  assert.ok(priceTacos(cfg, tacos({ size: m.id, meats: [] })).error);
  const r = priceTacos(cfg, tacos({ size: l.id, meats: [v[0], v[1]], gratinage: true, menu: true, supplements: ["bacon"] }));
  assert.equal(r.unit, 1150 + 350 + 250 + 250);
});

test("burger seul / menu et pizza sans prix", () => {
  const b = cfg.products.find((p) => p.slug === "triple-cheese")!;
  assert.equal(priceProduct(cfg, { type: "product", productId: b.id, format: "seul", drink: null, removed: [], extras: [], note: "" }).unit, 1100);
  assert.equal(priceProduct(cfg, { type: "product", productId: b.id, format: "menu", drink: null, removed: [], extras: [], note: "" }).unit, 1350);
  const pz = cfg.products.find((p) => p.slug === "pizza-boisee")!;
  assert.ok(priceProduct(cfg, { type: "product", productId: pz.id, format: "seul", drink: null, removed: [], extras: [], note: "" }).error);
});

test("message WhatsApp complet", () => {
  const lignes = [priceLine(cfg, { id: "a", qty: 2, selection: tacos({ size: "L", meats: ["escalope", "tenders"], sauces: ["algerienne"], gratinage: true }) })];
  const t = totals(cfg, lignes, "livraison", "06400");
  assert.equal(t.deliveryKnown, false);
  const msg = orderMessage({ firstName: "Test", phone: "0600000000", mode: "livraison", address: "1 rue X", city: "Cannes", postalCode: "06400", time: "", notes: "" }, lignes, t);
  for (const s of ["NOUVELLE COMMANDE — BANAV' FOOD", "Client : Test", "Téléphone :", "Adresse : 1 rue X, 06400 Cannes", "DÉTAIL DE LA COMMANDE", "2 × Tacos L", "Viandes :", "Sauces :", "TOTAL :", "Instructions complémentaires", "à confirmer"]) assert.ok(msg.includes(s), s);
  assert.equal(whatsappUrl("", msg), null);
  assert.ok(whatsappUrl("33600000000", msg)!.startsWith("https://wa.me/33600000000?text="));
});

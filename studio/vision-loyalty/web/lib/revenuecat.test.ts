import { test } from "node:test";
import assert from "node:assert/strict";
import { mapEvent, planFromProduct } from "./revenuecat.ts";

test("produits -> offres", () => {
  assert.equal(planFromProduct("vl_pro_monthly"), "pro");
  assert.equal(planFromProduct("com.visionloyalty.elite.mensuel"), "elite");
  assert.equal(planFromProduct("vl_starter_monthly"), "starter");
  assert.equal(planFromProduct("autre"), null);
});

test("événements -> statuts", () => {
  const base = { id: "e", app_user_id: "m", product_id: "vl_pro_monthly", store: "APP_STORE", expiration_at_ms: 1_800_000_000_000 };
  assert.deepEqual(mapEvent({ ...base, type: "INITIAL_PURCHASE", period_type: "TRIAL" })?.status, "trialing");
  assert.equal(mapEvent({ ...base, type: "RENEWAL", period_type: "NORMAL" })?.status, "active");
  assert.equal(mapEvent({ ...base, type: "CANCELLATION", period_type: "NORMAL" })?.status, "active");
  assert.equal(mapEvent({ ...base, type: "BILLING_ISSUE" })?.status, "grace");
  assert.equal(mapEvent({ ...base, type: "EXPIRATION" })?.status, "expired");
  assert.equal(mapEvent({ ...base, type: "PRODUCT_CHANGE", new_product_id: "vl_elite_monthly" })?.plan, "elite");
  assert.equal(mapEvent({ ...base, type: "TEST" }), null);
  assert.equal(mapEvent({ ...base, type: "RENEWAL" })?.store, "app_store");
});

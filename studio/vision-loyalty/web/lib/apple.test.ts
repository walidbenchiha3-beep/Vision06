/**
 * Test de bout en bout de la génération du .pkpass avec un certificat de TEST auto-signé
 * (prouve le code de signature ; un vrai certificat Pass Type ID Apple reste nécessaire en production).
 * Usage : PK_DIR=<dossier contenant wwdr.pem signer.pem signer.key> npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";

const dir = process.env.PK_DIR;

test("pass.json : champs, couleurs, service web", { skip: !dir && "PK_DIR non défini" }, async () => {
  const b64 = (f: string) => readFileSync(path.join(dir!, f)).toString("base64");
  Object.assign(process.env, { APPLE_PASS_TYPE_ID: "pass.com.visionloyalty.test", APPLE_TEAM_ID: "TEAMID1234", APPLE_PASS_CERT_PEM_B64: b64("signer.pem"),
    APPLE_PASS_KEY_PEM_B64: b64("signer.key"), APPLE_WWDR_PEM_B64: b64("wwdr.pem"), PUBLIC_URL: "https://visionloyalty.app" });
  const { buildPkpass, passJson } = await import("./apple.ts");
  const p = {
    card: { id: "c1", serial: "a1b2c3d4e5f6a1b2c3d4e5f6", scan_code: "VL1-0123456789abcdef0123456789abcdef", wallet_auth_token: "f".repeat(40), google_object_id: null, balance: 7,
      lifetime_points: 17, rewards_redeemed: 1, status: "active", updated_at: new Date().toISOString(), wallet_message: "Double points ce week-end !", merchant_id: "m1" },
    customer: { first_name: "Sarah", last_name: "Martin" },
    program: { type: "points" as const, threshold: 10, reward_label: "1 burger offert", earn_rule: "1 burger ou crousty acheté = 1 point", terms: "", business_name: "Classic Burger 06",
      address: "Nice", contact: "", hours: "11h30 – 23h", color_bg: "#120A06", color_fg: "#FFF6E8", color_accent: "#FFB020", logo_path: null, updated_at: new Date().toISOString() },
    noBranding: false,
  };
  const j = passJson(p, "pass.com.visionloyalty.test", "TEAMID1234");
  assert.equal(j.backgroundColor, "rgb(18, 10, 6)");
  assert.equal(j.webServiceURL, "https://visionloyalty.app/api/passkit");
  assert.equal(j.storeCard.headerFields[0].value, 7);
  assert.match(j.storeCard.headerFields[0].changeMessage, /%@/);
  assert.equal(j.barcodes[0].message, p.card.scan_code);

  const buf = await buildPkpass(p);
  const out = mkdtempSync(path.join(os.tmpdir(), "pk-"));
  writeFileSync(path.join(out, "carte.pkpass"), buf);
  execFileSync("unzip", ["-o", "-q", "carte.pkpass", "-d", "x"], { cwd: out });
  const manifest = JSON.parse(readFileSync(path.join(out, "x", "manifest.json"), "utf8"));
  for (const f of ["pass.json", "icon.png", "logo.png"]) assert.ok(manifest[f], `${f} dans le manifeste`);
  const inner = JSON.parse(readFileSync(path.join(out, "x", "pass.json"), "utf8"));
  assert.equal(inner.serialNumber, p.card.serial);
  // Vérifie la signature PKCS#7 détachée du manifeste avec la chaîne de test
  execFileSync("openssl", ["smime", "-verify", "-binary", "-inform", "DER", "-in", "x/signature", "-content", "x/manifest.json", "-CAfile", path.join(dir!, "wwdr.pem"), "-purpose", "any", "-out", "/dev/null"], { cwd: out, stdio: "pipe" });
  console.log("pkpass", buf.length, "octets, signature vérifiée :", out);
});

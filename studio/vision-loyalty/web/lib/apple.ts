import { readFile } from "node:fs/promises";
import path from "node:path";
import http2 from "node:http2";
import { PKPass } from "passkit-generator";
import sharp from "sharp";
import { env, need, publicUrl } from "./env.ts";
import { type PassData, merchantLogo, unitLabel } from "./passdata.ts";

const b64 = (v: string) => Buffer.from(v, "base64").toString("utf8");
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; };

export function appleConfig() {
  const e = need("APPLE_PASS_TYPE_ID", "APPLE_TEAM_ID", "APPLE_PASS_CERT_PEM_B64", "APPLE_PASS_KEY_PEM_B64", "APPLE_WWDR_PEM_B64");
  return {
    passTypeId: e.APPLE_PASS_TYPE_ID, teamId: e.APPLE_TEAM_ID,
    signerCert: b64(e.APPLE_PASS_CERT_PEM_B64), signerKey: b64(e.APPLE_PASS_KEY_PEM_B64), wwdr: b64(e.APPLE_WWDR_PEM_B64),
    passphrase: env("APPLE_PASS_KEY_PASSPHRASE"),
  };
}

/** Description JSON du pass (testable sans certificat). */
export function passJson(p: PassData, passTypeId: string, teamId: string) {
  const { card, program: pr, customer } = p;
  const unit = unitLabel(pr.type);
  const back = [
    { key: "news", label: "Message", value: card.wallet_message ?? "Aucun message pour le moment.", changeMessage: "%@" },
    { key: "rule", label: "Comment gagner", value: pr.earn_rule },
    { key: "reward", label: "Récompense", value: `${pr.reward_label} dès ${pr.threshold} ${unit.toLowerCase()}` },
    { key: "stats", label: "Votre fidélité", value: `${card.lifetime_points} ${unit.toLowerCase()} cumulés · ${card.rewards_redeemed} récompense(s) utilisée(s)` },
    ...(pr.address ? [{ key: "address", label: "Adresse", value: pr.address }] : []),
    ...(pr.hours ? [{ key: "hours", label: "Horaires", value: pr.hours }] : []),
    ...(pr.contact ? [{ key: "contact", label: "Contact", value: pr.contact }] : []),
    ...(pr.terms ? [{ key: "terms", label: "Conditions", value: pr.terms }] : []),
    ...(p.noBranding ? [] : [{ key: "brand", label: "", value: "Carte propulsée par Vision Loyalty" }]),
  ];
  return {
    formatVersion: 1,
    passTypeIdentifier: passTypeId,
    teamIdentifier: teamId,
    serialNumber: card.serial,
    authenticationToken: card.wallet_auth_token,
    webServiceURL: `${publicUrl()}/api/passkit`,
    organizationName: pr.business_name,
    description: `Carte de fidélité ${pr.business_name}`,
    logoText: pr.business_name,
    foregroundColor: rgb(pr.color_fg),
    backgroundColor: rgb(pr.color_bg),
    labelColor: rgb(pr.color_accent),
    sharingProhibited: true,
    voided: card.status !== "active",
    barcodes: [{ format: "PKBarcodeFormatQR", message: card.scan_code, messageEncoding: "iso-8859-1", altText: card.scan_code.slice(-8).toUpperCase() }],
    storeCard: {
      headerFields: [{ key: "balance", label: unit.toUpperCase(), value: card.balance, changeMessage: `Votre solde : %@ ${unit.toLowerCase()}` }],
      primaryFields: [{ key: "progress", label: "PROCHAINE RÉCOMPENSE", value: card.balance >= pr.threshold ? "Disponible !" : `${card.balance} / ${pr.threshold}` }],
      secondaryFields: [
        { key: "gift", label: "RÉCOMPENSE", value: pr.reward_label },
        { key: "member", label: "MEMBRE", value: `${customer.first_name} ${customer.last_name.charAt(0)}.`, textAlignment: "PKTextAlignmentRight" },
      ],
      backFields: back,
    },
  };
}

/** Génère et signe le fichier .pkpass (certificat Pass Type ID + WWDR). */
export async function buildPkpass(p: PassData): Promise<Buffer> {
  const c = appleConfig();
  const dir = path.join(process.cwd(), "assets", "pass");
  const files: Record<string, Buffer> = { "pass.json": Buffer.from(JSON.stringify(passJson(p, c.passTypeId, c.teamId))) };
  for (const f of ["icon.png", "icon@2x.png", "icon@3x.png", "logo.png", "logo@2x.png", "logo@3x.png"]) files[f] = await readFile(path.join(dir, f));
  const custom = await merchantLogo(p.program.logo_path).catch(() => null);
  if (custom) {
    // Apple exige du PNG : conversion et redimensionnement (zone logo 160×50 pt)
    for (const [f, k] of [["logo.png", 1], ["logo@2x.png", 2], ["logo@3x.png", 3]] as const)
      files[f] = await sharp(custom).resize({ width: 160 * k, height: 50 * k, fit: "inside", withoutEnlargement: true }).png().toBuffer().catch(() => files[f]);
  }
  const pass = new PKPass(files, { wwdr: c.wwdr, signerCert: c.signerCert, signerKey: c.signerKey, signerKeyPassphrase: c.passphrase });
  return pass.getAsBuffer();
}

/** Notifie un appareil (APNs, authentification par certificat du Pass Type ID). Retourne le statut HTTP. */
export function pushPassUpdate(pushTokens: string[]): Promise<{ token: string; status: number }[]> {
  if (!pushTokens.length) return Promise.resolve([]);
  const c = appleConfig();
  const host = env("APNS_HOST") ?? "https://api.push.apple.com";
  return new Promise((resolve) => {
    const client = http2.connect(host, { cert: c.signerCert, key: c.signerKey, passphrase: c.passphrase });
    const results: { token: string; status: number }[] = [];
    let pending = pushTokens.length;
    const done = () => { if (--pending === 0) { client.close(); resolve(results); } };
    client.on("error", () => { for (const t of pushTokens) if (!results.find((r) => r.token === t)) results.push({ token: t, status: 0 }); client.close(); resolve(results); });
    for (const token of pushTokens) {
      const req = client.request({ ":method": "POST", ":path": `/3/device/${token}`, "apns-topic": c.passTypeId, "apns-push-type": "background", "apns-priority": "5" });
      req.on("response", (h) => { results.push({ token, status: Number(h[":status"]) }); });
      req.on("end", done);
      req.on("error", () => { results.push({ token, status: 0 }); done(); });
      req.end("{}");
      req.resume();
    }
  });
}

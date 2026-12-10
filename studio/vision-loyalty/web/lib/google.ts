import { SignJWT, importPKCS8 } from "jose";
import { need, publicUrl } from "./env.ts";
import { type PassData, unitLabel } from "./passdata.ts";

interface ServiceAccount { client_email: string; private_key: string }
export function googleConfig() {
  const e = need("GOOGLE_WALLET_ISSUER_ID", "GOOGLE_SERVICE_ACCOUNT_JSON_B64");
  const sa = JSON.parse(Buffer.from(e.GOOGLE_SERVICE_ACCOUNT_JSON_B64, "base64").toString("utf8")) as ServiceAccount;
  return { issuer: e.GOOGLE_WALLET_ISSUER_ID, sa };
}

const safe = (s: string) => s.replace(/[^A-Za-z0-9_.-]/g, "_");
export const classId = (issuer: string, merchantId: string) => `${issuer}.vl_${safe(merchantId)}`;
export const objectId = (issuer: string, serial: string) => `${issuer}.card_${safe(serial)}`;

export function loyaltyClass(p: PassData, issuer: string) {
  return {
    id: classId(issuer, p.card.merchant_id),
    issuerName: p.program.business_name.slice(0, 20),
    programName: `Fidélité ${p.program.business_name}`.slice(0, 40),
    programLogo: { sourceUri: { uri: `${publicUrl()}/api/wallet/logo/${p.card.merchant_id}` }, contentDescription: { defaultValue: { language: "fr", value: p.program.business_name } } },
    hexBackgroundColor: p.program.color_bg,
    countryCode: "FR",
    reviewStatus: "UNDER_REVIEW",
    multipleDevicesAndHoldersAllowedStatus: "ONE_USER_ALL_DEVICES",
  };
}

export function loyaltyObject(p: PassData, issuer: string) {
  const unit = unitLabel(p.program.type);
  return {
    id: objectId(issuer, p.card.serial),
    classId: classId(issuer, p.card.merchant_id),
    state: p.card.status === "active" ? "ACTIVE" : "INACTIVE",
    accountId: p.card.serial,
    accountName: `${p.customer.first_name} ${p.customer.last_name}`,
    loyaltyPoints: { label: unit, balance: { int: p.card.balance } },
    secondaryLoyaltyPoints: { label: "Objectif", balance: { int: p.program.threshold } },
    barcode: { type: "QR_CODE", value: p.card.scan_code, alternateText: p.card.scan_code.slice(-8).toUpperCase() },
    textModulesData: [
      { id: "reward", header: "Récompense", body: `${p.program.reward_label} dès ${p.program.threshold} ${unit.toLowerCase()}` },
      { id: "rule", header: "Comment gagner", body: p.program.earn_rule },
      ...(p.card.wallet_message ? [{ id: "news", header: "Message", body: p.card.wallet_message }] : []),
    ],
  };
}

/** Lien « Ajouter à Google Wallet » : JWT signé par le compte de service (RS256). */
export async function saveUrl(p: PassData): Promise<string> {
  const { issuer, sa } = googleConfig();
  const key = await importPKCS8(sa.private_key, "RS256");
  const jwt = await new SignJWT({
    typ: "savetowallet",
    origins: [publicUrl()],
    payload: { loyaltyClasses: [loyaltyClass(p, issuer)], loyaltyObjects: [loyaltyObject(p, issuer)] },
  }).setProtectedHeader({ alg: "RS256", typ: "JWT" }).setIssuer(sa.client_email).setAudience("google").setIssuedAt().sign(key);
  return `https://pay.google.com/gp/v/save/${jwt}`;
}

let cached: { token: string; exp: number } | null = null;
async function accessToken() {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const { sa } = googleConfig();
  const key = await importPKCS8(sa.private_key, "RS256");
  const assertion = await new SignJWT({ scope: "https://www.googleapis.com/auth/wallet_object.issuer" })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" }).setIssuer(sa.client_email).setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt().setExpirationTime("1h").sign(key);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const j = (await r.json()) as { access_token?: string; expires_in?: number; error?: string };
  if (!r.ok || !j.access_token) throw new Error(`GOOGLE_AUTH:${j.error ?? r.status}`);
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.token;
}

const API = "https://walletobjects.googleapis.com/walletobjects/v1";
async function call(method: string, url: string, body?: unknown) {
  const r = await fetch(`${API}${url}`, { method, headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return r.status;
}

/** Met à jour l'objet Google (solde, message). 404 = carte jamais ajoutée au Wallet : rien à faire. */
export async function updateObject(p: PassData) {
  const { issuer } = googleConfig();
  return call("PUT", `/loyaltyObject/${encodeURIComponent(objectId(issuer, p.card.serial))}`, loyaltyObject(p, issuer));
}
export async function updateClass(p: PassData) {
  const { issuer } = googleConfig();
  return call("PUT", `/loyaltyClass/${encodeURIComponent(classId(issuer, p.card.merchant_id))}`, loyaltyClass(p, issuer));
}
/** Message avec notification (TEXT_AND_NOTIFY), soumis aux limites de fréquence de Google. */
export async function addMessage(p: PassData, header: string, body: string) {
  const { issuer } = googleConfig();
  return call("POST", `/loyaltyObject/${encodeURIComponent(objectId(issuer, p.card.serial))}/addMessage`, {
    message: { header: header.slice(0, 60), body: body.slice(0, 300), messageType: "TEXT_AND_NOTIFY", id: `m${Date.now()}` },
  });
}

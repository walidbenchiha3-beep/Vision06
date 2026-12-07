import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";

/** Authentification de l'espace administrateur : mot de passe défini sur l'hébergeur + session signée (HMAC). */
const COOKIE = "bf_admin";
const DUREE = 8 * 3600; // 8 h

const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
};
export const adminConfigure = () => Boolean(process.env.ADMIN_PASSWORD && secret());

const sha = (s: string) => createHash("sha256").update(s).digest();
const signe = (payload: string) => createHmac("sha256", secret()!).update(payload).digest("base64url");

export function motDePasseValide(saisie: string): boolean {
  const attendu = process.env.ADMIN_PASSWORD;
  if (!attendu) return false;
  return timingSafeEqual(sha(saisie), sha(attendu));
}

/* Limitation des tentatives (mémoire du serveur, par adresse IP) */
const essais = new Map<string, { n: number; t: number }>();
export async function tentativeAutorisee(): Promise<boolean> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const e = essais.get(ip);
  if (!e || now - e.t > 15 * 60 * 1000) {
    essais.set(ip, { n: 1, t: now });
    return true;
  }
  e.n += 1;
  return e.n <= 8;
}

export async function ouvrirSession() {
  const exp = Math.floor(Date.now() / 1000) + DUREE;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${signe(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DUREE,
  });
}

export async function fermerSession() {
  (await cookies()).delete(COOKIE);
}

export async function estAdmin(): Promise<boolean> {
  if (!adminConfigure()) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const i = v.lastIndexOf(".");
  const payload = v.slice(0, i);
  const sig = v.slice(i + 1);
  const attendu = signe(payload);
  if (sig.length !== attendu.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(attendu))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now() / 1000;
}

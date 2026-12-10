import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { NotConfigured } from "./env.ts";
import { adminDb } from "./supabase.ts";

export class HttpError extends Error {
  status: number;
  constructor(status: number, code: string) { super(code); this.status = status; }
}

export const json = (data: unknown, status = 200, headers?: HeadersInit) => NextResponse.json(data, { status, headers });

/** Enveloppe commune : erreurs métier => codes stables lisibles par l'app, configuration manquante => 503. */
export function handler<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A): Promise<Response> => {
    try { return await fn(...a); }
    catch (e) {
      if (e instanceof NotConfigured) return json({ error: "NON_CONFIGURE", missing: e.missing }, 503);
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      const msg = e instanceof Error ? e.message : String(e);
      const code = msg.match(/^[A-Z_]{4,}/)?.[0];
      if (code) return json({ error: code }, 400);
      console.error(e);
      return json({ error: "ERREUR_INTERNE" }, 500);
    }
  };
}

/** Limiteur en mémoire par instance (complété par les limites de la base). */
const buckets = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) { buckets.set(key, { n: 1, reset: now + windowMs }); return; }
  if (++b.n > max) throw new HttpError(429, "TROP_DE_REQUETES");
  if (buckets.size > 50_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "inconnu";

/** Vérifie le JWT Supabase envoyé par l'app (Authorization: Bearer). */
export async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new HttpError(401, "NON_AUTHENTIFIE");
  const { data, error } = await adminDb().auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "NON_AUTHENTIFIE");
  return { user: data.user, token };
}

export type Role = "owner" | "manager" | "cashier";
/** Vérifie l'appartenance active au commerce et le rôle. */
export async function requireStaff(userId: string, merchantId: string, roles: Role[] = ["owner", "manager", "cashier"]) {
  const { data } = await adminDb().from("staff").select("role").eq("merchant_id", merchantId).eq("user_id", userId).eq("active", true).maybeSingle();
  if (!data || !roles.includes(data.role as Role)) throw new HttpError(403, "DROITS_INSUFFISANTS");
  return data.role as Role;
}

export async function requireFeature(merchantId: string, feature: string) {
  const { data, error } = await adminDb().rpc("plan_has", { m: merchantId, feature });
  if (error) throw error;
  if (!data) throw new HttpError(403, "OFFRE_INSUFFISANTE");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  if (x.length !== y.length) return false;
  return timingSafeEqual(x, y);
}

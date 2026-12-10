/**
 * Service web Apple Wallet (PassKit Web Service, v1) :
 * enregistrement des appareils, liste des passes modifiés, récupération du pass à jour, journal.
 */
import { adminDb } from "@/lib/supabase";
import { appleConfig, buildPkpass } from "@/lib/apple";
import { lastModified, loadPass } from "@/lib/passdata";
import { safeEqual } from "@/lib/http";
import { NotConfigured } from "@/lib/env";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ path: string[] }> };
const empty = (status: number, headers?: HeadersInit) => new Response(null, { status, headers });

async function authorized(req: Request, serial: string) {
  const token = req.headers.get("authorization")?.replace(/^ApplePass\s+/i, "") ?? "";
  const p = await loadPass({ serial });
  return p && token && safeEqual(token, p.card.wallet_auth_token) ? p : null;
}

async function route(req: Request, ctx: Ctx): Promise<Response> {
  try {
    const parts = (await ctx.params).path;
    const { passTypeId } = appleConfig();
    const db = adminDb();
    // POST|DELETE devices/:device/registrations/:passType/:serial
    if (parts[0] === "devices" && parts[2] === "registrations" && parts.length === 5) {
      const [, device, , passType, serial] = parts;
      if (passType !== passTypeId) return empty(404);
      if (!(await authorized(req, serial))) return empty(401);
      if (req.method === "DELETE") {
        await db.from("wallet_registrations").delete().match({ device_library_id: device, pass_type_id: passType, serial });
        return empty(200);
      }
      if (req.method === "POST") {
        const body = (await req.json().catch(() => ({}))) as { pushToken?: string };
        if (!body.pushToken || body.pushToken.length > 200) return empty(400);
        const { data: existing } = await db.from("wallet_registrations").select("serial").match({ device_library_id: device, pass_type_id: passType, serial }).maybeSingle();
        await db.from("wallet_registrations").upsert({ device_library_id: device, pass_type_id: passType, serial, push_token: body.pushToken });
        return empty(existing ? 200 : 201);
      }
      return empty(405);
    }
    // GET devices/:device/registrations/:passType?passesUpdatedSince=tag
    if (parts[0] === "devices" && parts[2] === "registrations" && parts.length === 4 && req.method === "GET") {
      const [, device, , passType] = parts;
      if (passType !== passTypeId) return empty(404);
      const since = new URL(req.url).searchParams.get("passesUpdatedSince");
      const { data: regs } = await db.from("wallet_registrations").select("serial").match({ device_library_id: device, pass_type_id: passType });
      const serials = (regs ?? []).map((r) => r.serial as string);
      if (!serials.length) return empty(204);
      let q = db.from("cards").select("serial,updated_at").in("serial", serials);
      if (since && !Number.isNaN(Date.parse(since))) q = q.gt("updated_at", since);
      const { data: cards } = await q;
      if (!cards?.length) return empty(204);
      const last = cards.reduce((m, c) => (c.updated_at > m ? c.updated_at : m), cards[0].updated_at as string);
      return Response.json({ serialNumbers: cards.map((c) => c.serial), lastUpdated: last });
    }
    // GET passes/:passType/:serial
    if (parts[0] === "passes" && parts.length === 3 && req.method === "GET") {
      const [, passType, serial] = parts;
      if (passType !== passTypeId) return empty(404);
      const p = await authorized(req, serial);
      if (!p) return empty(401);
      const lm = lastModified(p);
      const ims = req.headers.get("if-modified-since");
      if (ims && Date.parse(ims) >= Math.floor(lm.getTime() / 1000) * 1000) return empty(304);
      const buf = await buildPkpass(p);
      return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/vnd.apple.pkpass", "Last-Modified": lm.toUTCString(), "Cache-Control": "no-cache" } });
    }
    // POST log
    if (parts[0] === "log" && req.method === "POST") {
      const body = (await req.json().catch(() => ({}))) as { logs?: string[] };
      for (const l of (body.logs ?? []).slice(0, 20)) console.warn("[PassKit]", String(l).slice(0, 500));
      return empty(200);
    }
    return empty(404);
  } catch (e) {
    if (e instanceof NotConfigured) return Response.json({ error: "NON_CONFIGURE", missing: e.missing }, { status: 503 });
    console.error(e);
    return empty(500);
  }
}

export const GET = route;
export const POST = route;
export const DELETE = route;

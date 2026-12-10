import { buildPkpass } from "@/lib/apple";
import { loadPass } from "@/lib/passdata";
import { clientIp, handler, HttpError, rateLimit } from "@/lib/http";

export const runtime = "nodejs";

export const GET = handler(async (req: Request, ctx: { params: Promise<{ serial: string }> }) => {
  rateLimit(`pkpass:${clientIp(req)}`, 30, 60_000);
  const { serial } = await ctx.params;
  if (!/^[a-f0-9]{24}$/.test(serial)) throw new HttpError(404, "CARTE_INCONNUE");
  const p = await loadPass({ serial });
  if (!p) throw new HttpError(404, "CARTE_INCONNUE");
  const buf = await buildPkpass(p);
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "application/vnd.apple.pkpass", "Content-Disposition": `attachment; filename="carte-fidelite.pkpass"`, "Cache-Control": "no-store" } });
});

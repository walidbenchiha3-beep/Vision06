import { readFile } from "node:fs/promises";
import path from "node:path";
import { adminDb } from "@/lib/supabase";
import { merchantLogo } from "@/lib/passdata";
import { handler } from "@/lib/http";

/** Logo public utilisé par Google Wallet (programLogo doit être une URL publique). */
export const GET = handler(async (_req: Request, ctx: { params: Promise<{ merchant: string }> }) => {
  const { merchant } = await ctx.params;
  let img: Buffer | null = null;
  if (/^[0-9a-f-]{36}$/.test(merchant)) {
    const { data } = await adminDb().from("programs").select("logo_path").eq("merchant_id", merchant).maybeSingle();
    img = await merchantLogo(data?.logo_path ?? null).catch(() => null);
  }
  img ??= await readFile(path.join(process.cwd(), "assets", "pass", "logo@3x.png"));
  return new Response(new Uint8Array(img), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
});

import { integrations } from "@/lib/env";

/** État des intégrations (booléens uniquement, aucun secret). */
export function GET() {
  return Response.json({ status: "ok", integrations: integrations() }, { headers: { "Cache-Control": "no-store" } });
}

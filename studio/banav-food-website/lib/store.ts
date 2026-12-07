import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import { DEFAULT_CONFIG } from "./default-config";
import { configSchema } from "./schema";
import type { SiteConfig } from "./types";

/**
 * Stockage de la configuration du site (produits, prix, horaires, livraison…).
 * - Production : Supabase (table `site_config`, une ligne id = 1, colonne jsonb `data`), via la clé
 *   service_role utilisée UNIQUEMENT côté serveur.
 * - Développement / sans Supabase : fichier local data/config.json (non versionné).
 */
const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPA_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FICHIER = path.join(process.cwd(), "data", "config.json");
export const supabaseActif = Boolean(SUPA_URL && SUPA_KEY);

async function supa(pathname: string, init?: RequestInit) {
  const r = await fetch(`${SUPA_URL}${pathname}`, {
    ...init,
    headers: { apikey: SUPA_KEY!, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Supabase ${r.status} : ${(await r.text()).slice(0, 200)}`);
  return r;
}

function fusion(data: unknown): SiteConfig {
  const r = configSchema.safeParse(data);
  return r.success ? (r.data as SiteConfig) : DEFAULT_CONFIG;
}

export const getConfig = cache(async (): Promise<SiteConfig> => {
  try {
    if (supabaseActif) {
      const r = await supa("/rest/v1/site_config?id=eq.1&select=data");
      const rows = (await r.json()) as { data: unknown }[];
      return rows[0] ? fusion(rows[0].data) : DEFAULT_CONFIG;
    }
    return fusion(JSON.parse(await fs.readFile(FICHIER, "utf8")));
  } catch {
    return DEFAULT_CONFIG;
  }
});

export async function saveConfig(cfg: SiteConfig): Promise<void> {
  const data = { ...cfg, updatedAt: new Date().toISOString() };
  if (supabaseActif) {
    await supa("/rest/v1/site_config", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ id: 1, data }),
    });
    return;
  }
  if (process.env.VERCEL || process.env.NETLIFY) throw new Error("Configurez Supabase pour enregistrer les modifications en production.");
  await fs.mkdir(path.dirname(FICHIER), { recursive: true });
  await fs.writeFile(FICHIER, JSON.stringify(data, null, 2));
}

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

export async function saveImage(file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Format accepté : JPEG, PNG, WebP ou AVIF");
  if (file.size > 4 * 1024 * 1024) throw new Error("Image trop lourde (4 Mo maximum)");
  const buf = Buffer.from(await file.arrayBuffer());
  const nom = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  if (supabaseActif) {
    await supa(`/storage/v1/object/images/${nom}`, { method: "POST", headers: { "Content-Type": file.type }, body: buf });
    return `${SUPA_URL}/storage/v1/object/public/images/${nom}`;
  }
  if (process.env.VERCEL || process.env.NETLIFY) throw new Error("Configurez Supabase pour téléverser des images en production.");
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, nom), buf);
  return `/uploads/${nom}`;
}

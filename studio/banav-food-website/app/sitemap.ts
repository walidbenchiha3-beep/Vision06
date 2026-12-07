import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cfg = await getConfig();
  const now = new Date(cfg.updatedAt || Date.now());
  const fixes = ["", "/carte", "/composer-tacos", "/specialites", "/contact", "/infos/mentions-legales", "/infos/confidentialite", "/infos/cgv", "/infos/allergenes", "/infos/livraison"];
  return [
    ...fixes.map((p, i) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: i === 0 ? 1 : p.startsWith("/infos") ? 0.3 : 0.8 })),
    ...cfg.products.filter((p) => p.kind !== "tacos").map((p) => ({ url: `${SITE_URL}/carte/${p.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}

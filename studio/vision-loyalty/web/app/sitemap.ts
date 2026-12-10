import type { MetadataRoute } from "next";
const base = (process.env.PUBLIC_URL ?? "https://visionloyalty.app").replace(/\/$/, "");
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/contact", "/connexion", "/mentions-legales", "/confidentialite", "/cgu"].map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.5 }));
}

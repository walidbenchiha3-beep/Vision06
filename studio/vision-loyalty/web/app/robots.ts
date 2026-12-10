import type { MetadataRoute } from "next";
const base = (process.env.PUBLIC_URL ?? "https://visionloyalty.app").replace(/\/$/, "");
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/c/", "/carte/"] }], sitemap: `${base}/sitemap.xml` };
}

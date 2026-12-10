import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["passkit-generator", "sharp"],
  // Démo web de l'application mobile (export Expo dans public/app) : routage côté client
  async rewrites() {
    return { beforeFiles: [], afterFiles: [], fallback: [{ source: "/app", destination: "/app/index.html" }, { source: "/app/:path*", destination: "/app/index.html" }] };
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};
export default config;

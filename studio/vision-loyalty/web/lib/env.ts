/** Configuration serveur. Aucune valeur secrète n'est exposée au navigateur (pas de préfixe NEXT_PUBLIC_). */
export class NotConfigured extends Error {
  missing: string[];
  constructor(missing: string[]) { super(`NON_CONFIGURE:${missing.join(",")}`); this.missing = missing; }
}

export function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : undefined;
}

/** Retourne les variables demandées ou lève NotConfigured (=> HTTP 503 honnête, jamais de faux succès). */
export function need<const K extends readonly string[]>(...names: K): Record<K[number], string> {
  const missing = names.filter((n) => !env(n));
  if (missing.length) throw new NotConfigured(missing);
  return Object.fromEntries(names.map((n) => [n, env(n)!])) as Record<K[number], string>;
}

export const publicUrl = () => (env("PUBLIC_URL") ?? "http://localhost:3000").replace(/\/$/, "");

export const integrations = () => ({
  supabase: !!(env("SUPABASE_URL") && env("SUPABASE_SERVICE_ROLE_KEY") && env("SUPABASE_ANON_KEY")),
  apple: !!(env("APPLE_PASS_TYPE_ID") && env("APPLE_TEAM_ID") && env("APPLE_PASS_CERT_PEM_B64") && env("APPLE_PASS_KEY_PEM_B64") && env("APPLE_WWDR_PEM_B64")),
  google: !!(env("GOOGLE_WALLET_ISSUER_ID") && env("GOOGLE_SERVICE_ACCOUNT_JSON_B64")),
  revenuecat: !!env("REVENUECAT_WEBHOOK_SECRET"),
  ai: !!env("ANTHROPIC_API_KEY"),
});

// Copie de mobile/src/lib/plans.ts : modifier les deux fichiers ensemble.
export type PlanCode = "starter" | "pro" | "elite";
export type Feature =
  | "cards" | "wallet" | "qr" | "scanner" | "rewards" | "history" | "stats_basic"
  | "wallet_notifications" | "birthday" | "referral" | "stats_advanced" | "csv_export" | "custom_advanced"
  | "promotions" | "segments" | "no_branding" | "automations" | "vip" | "personal_offers" | "ai_assistant"
  | "stats_per_location" | "priority_support";

export interface Plan {
  code: PlanCode;
  name: string;
  price: string;
  priceCents: number;
  maxCustomers: number | null;
  maxLocations: number;
  maxEmployees: number | null;
  features: Feature[];
  highlights: string[];
}

const STARTER: Feature[] = ["cards", "wallet", "qr", "scanner", "rewards", "history", "stats_basic"];
const PRO: Feature[] = [...STARTER, "wallet_notifications", "birthday", "referral", "stats_advanced", "csv_export", "custom_advanced", "promotions", "segments"];
const ELITE: Feature[] = [...PRO, "no_branding", "automations", "vip", "personal_offers", "ai_assistant", "stats_per_location", "priority_support"];

/** Miroir de la table `plans` : l'interface s'en sert pour l'affichage, le serveur reste seul juge. */
export const PLANS: Plan[] = [
  { code: "starter", name: "Starter", price: "9,99 €", priceCents: 999, maxCustomers: 100, maxLocations: 1, maxEmployees: 0, features: STARTER,
    highlights: ["1 établissement", "100 clients actifs", "Cartes personnalisées", "Apple Wallet et Google Wallet", "QR code d'inscription", "Scanner de fidélité", "Points et récompenses", "Historique des transactions", "Statistiques essentielles"] },
  { code: "pro", name: "Pro", price: "19,99 €", priceCents: 1999, maxCustomers: 1000, maxLocations: 1, maxEmployees: 2, features: PRO,
    highlights: ["Tout Starter", "1 000 clients actifs", "Notifications Wallet", "Offres d'anniversaire", "Parrainage", "Statistiques avancées", "Export CSV", "Personnalisation avancée", "2 comptes employés", "Promotions temporaires", "Segmentation"] },
  { code: "elite", name: "Elite", price: "29,99 €", priceCents: 2999, maxCustomers: null, maxLocations: 3, maxEmployees: null, features: ELITE,
    highlights: ["Tout Pro", "Clients illimités*", "Jusqu'à 3 établissements", "Employés illimités", "Sans branding Vision Loyalty", "Campagnes automatisées", "Programme VIP", "Offres personnalisées", "Assistant marketing IA", "Stats par établissement", "Support prioritaire"] },
];

export const planOf = (code: PlanCode | null | undefined) => PLANS.find((p) => p.code === code) ?? null;
export const has = (code: PlanCode | null | undefined, f: Feature) => !!planOf(code)?.features.includes(f);
export const minPlanFor = (f: Feature) => PLANS.find((p) => p.features.includes(f))!;

export const FEATURE_LABEL: Record<Feature, string> = {
  cards: "Cartes personnalisées", wallet: "Apple et Google Wallet", qr: "QR code d'inscription", scanner: "Scanner", rewards: "Récompenses",
  history: "Historique", stats_basic: "Statistiques essentielles", wallet_notifications: "Notifications Wallet", birthday: "Offres d'anniversaire",
  referral: "Parrainage", stats_advanced: "Statistiques avancées", csv_export: "Export CSV", custom_advanced: "Personnalisation avancée",
  promotions: "Promotions temporaires", segments: "Segmentation", no_branding: "Sans branding", automations: "Campagnes automatisées",
  vip: "Programme VIP", personal_offers: "Offres personnalisées", ai_assistant: "Assistant marketing IA", stats_per_location: "Stats par établissement",
  priority_support: "Support prioritaire",
};

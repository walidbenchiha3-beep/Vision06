import type { TxKind } from "./types";
export const KIND_LABEL: Record<TxKind, string> = { earn: "Points ajoutés", redeem: "Récompense", adjust: "Ajustement", bonus: "Bonus", referral: "Parrainage" };
export function timeAgo(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 7) return `il y a ${Math.floor(s / 86400)} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}
export const idemKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

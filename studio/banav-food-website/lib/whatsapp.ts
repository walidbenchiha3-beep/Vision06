import { euros } from "./pricing.ts";
import type { Totals } from "./pricing.ts";
import type { PricedLine } from "./types";

export interface Customer {
  firstName: string;
  phone: string;
  mode: "livraison" | "emporter";
  address: string;
  city: string;
  postalCode: string;
  time: string;
  notes: string;
}

/** Message prérempli envoyé au restaurant. Le client l'envoie lui-même depuis WhatsApp. */
export function orderMessage(c: Customer, lines: PricedLine[], t: Totals): string {
  const L: string[] = [];
  L.push("NOUVELLE COMMANDE — BANAV' FOOD", "");
  L.push(`Client : ${c.firstName.trim()}`);
  L.push(`Téléphone : ${c.phone.trim()}`);
  L.push(`Mode de commande : ${c.mode === "livraison" ? "Livraison" : "À emporter"}`);
  if (c.mode === "livraison") L.push(`Adresse : ${c.address.trim()}, ${c.postalCode.trim()} ${c.city.trim()}`);
  L.push(`Heure souhaitée : ${c.time.trim() || "Dès que possible"}`, "");
  L.push("DÉTAIL DE LA COMMANDE :");
  for (const p of lines.filter((x) => !x.error)) {
    L.push("", `• ${p.line.qty} × ${p.name} — ${euros(p.unit)} l'unité = ${euros(p.total)}`);
    for (const d of p.details) L.push(`   ${d.label} : ${d.value}`);
  }
  L.push("");
  L.push(`Sous-total : ${euros(t.subtotal)}`);
  if (c.mode === "livraison") L.push(`Frais de livraison : ${t.deliveryKnown ? euros(t.delivery) : "à confirmer par le restaurant"}`);
  L.push(`TOTAL : ${euros(t.total)}${c.mode === "livraison" && !t.deliveryKnown ? " (hors frais de livraison)" : ""}`);
  L.push("", `Instructions complémentaires : ${c.notes.trim() || "Aucune"}`);
  return L.join("\n");
}

export function whatsappUrl(number: string, message: string): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

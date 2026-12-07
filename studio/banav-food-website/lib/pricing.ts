import type { CartLine, Cents, DeliveryZone, PricedLine, ProductSelection, SiteConfig, TacosSelection } from "./types";

export const euros = (c: Cents | null | undefined) =>
  c == null ? "—" : (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" }).replace(/ | /g, " ");

const labels = <T extends { id: string; label: string }>(list: T[], ids: string[]) =>
  ids.map((id) => list.find((x) => x.id === id)?.label).filter(Boolean) as string[];

/** Vérifie une composition de tacos et renvoie son prix unitaire, ou une erreur. */
export function priceTacos(cfg: SiteConfig, s: TacosSelection): { unit: Cents; error?: string } {
  const t = cfg.tacos;
  const size = t.sizes.find((x) => x.id === s.size);
  if (!size) return { unit: 0, error: "Taille indisponible" };
  if (s.meats.length < 1) return { unit: 0, error: "Choisis au moins une viande" };
  if (s.meats.length > size.meats) return { unit: 0, error: `Taille ${size.label} : ${size.meats} viande(s) maximum` };
  if (s.meats.some((m) => !t.meats.find((x) => x.id === m))) return { unit: 0, error: "Viande indisponible" };
  if (t.sauceMax != null && s.sauces.length > t.sauceMax) return { unit: 0, error: `${t.sauceMax} sauce(s) maximum` };
  let unit = size.price;
  for (const id of s.supplements) {
    const sup = t.supplements.find((x) => x.id === id);
    if (!sup) return { unit: 0, error: "Supplément indisponible" };
    unit += sup.price;
  }
  if (s.gratinage) unit += t.gratinage;
  if (s.menu) unit += t.menuSupplement;
  return { unit };
}

export function priceProduct(cfg: SiteConfig, s: ProductSelection): { unit: Cents; error?: string } {
  const p = cfg.products.find((x) => x.id === s.productId);
  if (!p) return { unit: 0, error: "Produit retiré de la carte" };
  if (!p.available) return { unit: 0, error: "Produit momentanément indisponible" };
  let unit: Cents | null | undefined = s.format === "menu" ? p.priceMenu : p.price;
  if (unit == null) return { unit: 0, error: "Prix non communiqué : produit non commandable en ligne" };
  for (const id of s.extras) {
    const x = p.extras?.find((e) => e.id === id);
    if (!x) return { unit: 0, error: "Supplément indisponible" };
    unit += x.price;
  }
  if (s.format === "menu" && s.drink) {
    const d = cfg.drinks.find((x) => x.id === s.drink);
    if (!d) return { unit: 0, error: "Boisson indisponible" };
    unit += d.price;
  }
  return { unit };
}

export function priceLine(cfg: SiteConfig, line: CartLine): PricedLine {
  const s = line.selection;
  const qty = Math.max(1, Math.min(50, Math.floor(line.qty) || 1));
  if (s.type === "tacos") {
    const t = cfg.tacos;
    const tacos = cfg.products.find((p) => p.kind === "tacos");
    const size = t.sizes.find((x) => x.id === s.size);
    const r = priceTacos(cfg, s);
    const details = [
      { label: "Taille", value: size ? `${size.label} (${size.meats} viande${size.meats > 1 ? "s" : ""})` : s.size },
      { label: "Viandes", value: labels(t.meats, s.meats).join(", ") },
      { label: "Garniture", value: labels(t.garnishes, s.garnishes).join(", ") || "Sans" },
      { label: "Sauces", value: labels(t.sauces, s.sauces).join(", ") || "Sans sauce" },
      { label: "Suppléments", value: labels(t.supplements, s.supplements).join(", ") || "Aucun" },
      { label: "Gratinage", value: s.gratinage ? "Oui" : "Non" },
      { label: "Formule menu", value: s.menu ? "Oui" : "Non" },
      ...(s.note ? [{ label: "Remarque", value: s.note }] : []),
    ];
    return {
      line: { ...line, qty },
      name: `Tacos ${size?.label ?? ""}`.trim(),
      image: tacos?.image ?? "/images/tacos.webp",
      unit: r.unit,
      total: r.unit * qty,
      details,
      error: r.error ?? (tacos && !tacos.available ? "Tacos momentanément indisponible" : undefined),
    };
  }
  const p = cfg.products.find((x) => x.id === s.productId);
  const r = priceProduct(cfg, s);
  const drink = s.drink ? cfg.drinks.find((d) => d.id === s.drink)?.label : undefined;
  const details = [
    ...(p?.priceMenu != null ? [{ label: "Format", value: s.format === "menu" ? "Menu" : "Seul" }] : []),
    ...(drink ? [{ label: "Boisson", value: drink }] : []),
    ...(s.removed.length ? [{ label: "Sans", value: s.removed.join(", ") }] : []),
    ...(s.extras.length ? [{ label: "Suppléments", value: labels(p?.extras ?? [], s.extras).join(", ") }] : []),
    ...(s.note ? [{ label: "Remarque", value: s.note }] : []),
  ];
  return {
    line: { ...line, qty },
    name: p ? (s.format === "menu" ? `${p.name} · Menu` : p.name) : "Produit indisponible",
    image: p?.image ?? "/images/logo-banav-food.webp",
    unit: r.unit,
    total: r.unit * qty,
    details,
    error: r.error,
  };
}

export function findZone(zones: DeliveryZone[], postalCode: string): DeliveryZone | null {
  const cp = postalCode.replace(/\s/g, "");
  return zones.find((z) => z.postalCodes.some((c) => c.replace(/\s/g, "") === cp)) ?? null;
}

export interface Totals {
  subtotal: Cents;
  delivery: Cents | null;
  deliveryKnown: boolean;
  total: Cents;
  minimum: Cents | null;
  belowMinimum: boolean;
  outOfZone: boolean;
}

/** Totaux : les frais de livraison ne sont ajoutés que s'ils sont connus (zone configurée par le restaurant). */
export function totals(cfg: SiteConfig, priced: PricedLine[], mode: "livraison" | "emporter", postalCode = ""): Totals {
  const subtotal = priced.filter((p) => !p.error).reduce((a, p) => a + p.total, 0);
  if (mode !== "livraison") return { subtotal, delivery: 0, deliveryKnown: true, total: subtotal, minimum: null, belowMinimum: false, outOfZone: false };
  const zones = cfg.deliveryZones;
  const zone = postalCode ? findZone(zones, postalCode) : null;
  const outOfZone = zones.length > 0 && postalCode.length >= 5 && !zone;
  const fee = zone?.fee ?? null;
  const minimum = zone?.minimum ?? null;
  return {
    subtotal,
    delivery: fee,
    deliveryKnown: fee != null,
    total: subtotal + (fee ?? 0),
    minimum,
    belowMinimum: minimum != null && subtotal < minimum,
    outOfZone,
  };
}

/** Tous les montants sont en centimes d'euro (entiers) pour éviter les erreurs d'arrondi. */
export type Cents = number;

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface Extra {
  id: string;
  label: string;
  price: Cents;
}

export type ProductKind = "standard" | "tacos";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  ingredients: string[];
  image: string;
  /** Visuel provisoire (à remplacer par une photo officielle). */
  imageProvisional?: boolean;
  /** Prix « seul ». null = prix non communiqué : le produit ne peut pas être commandé. */
  price: Cents | null;
  /** Prix en formule menu, si la carte l'indique. */
  priceMenu?: Cents | null;
  available: boolean;
  popular?: boolean;
  isNew?: boolean;
  kind: ProductKind;
  /** Ingrédients que le client peut retirer. */
  removable?: string[];
  /** Suppléments payants propres au produit. */
  extras?: Extra[];
}

export interface TacosSize {
  id: string;
  label: string;
  meats: number;
  price: Cents;
}

export interface Choice {
  id: string;
  label: string;
  image?: string;
}

export interface TacosConfig {
  sizes: TacosSize[];
  meats: Choice[];
  garnishes: Choice[];
  sauces: Choice[];
  /** Nombre maximal de sauces ; null = pas de limite indiquée. */
  sauceMax: number | null;
  supplements: Extra[];
  gratinage: Cents;
  menuSupplement: Cents;
}

export interface DeliveryZone {
  id: string;
  name: string;
  postalCodes: string[];
  /** null = frais à confirmer par le restaurant */
  fee: Cents | null;
  minimum: Cents | null;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  active: boolean;
}

export interface OpeningHours {
  day: string;
  hours: string;
}

export interface Restaurant {
  name: string;
  city: string;
  address: string;
  postalCode: string;
  phone: string;
  /** Numéro WhatsApp au format international, chiffres uniquement (ex. 33612345678). Vide = non configuré. */
  whatsapp: string;
  email: string;
  snapchat: string;
  hours: OpeningHours[];
  legal: { companyName: string; siret: string; publisher: string; host: string };
}

export interface Ordering {
  closed: boolean;
  closedMessage: string;
  delivery: boolean;
  takeaway: boolean;
}

export interface SiteConfig {
  restaurant: Restaurant;
  ordering: Ordering;
  categories: Category[];
  products: Product[];
  tacos: TacosConfig;
  drinks: Extra[];
  deliveryZones: DeliveryZone[];
  promotions: Promotion[];
  updatedAt: string;
}

/* ---------- Panier ---------- */

export interface TacosSelection {
  type: "tacos";
  size: string;
  meats: string[];
  garnishes: string[];
  sauces: string[];
  supplements: string[];
  gratinage: boolean;
  menu: boolean;
  note: string;
}

export interface ProductSelection {
  type: "product";
  productId: string;
  format: "seul" | "menu";
  drink: string | null;
  removed: string[];
  extras: string[];
  note: string;
}

export type Selection = TacosSelection | ProductSelection;

export interface CartLine {
  id: string;
  selection: Selection;
  qty: number;
}

export interface PricedLine {
  line: CartLine;
  name: string;
  image: string;
  unit: Cents;
  total: Cents;
  details: { label: string; value: string }[];
  /** Raison pour laquelle la ligne n'est plus commandable (produit retiré, prix inconnu…). */
  error?: string;
}

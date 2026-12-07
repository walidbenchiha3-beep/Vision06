import type { Product, SiteConfig } from "./types";

/**
 * Configuration initiale, relevée sur la carte officielle Banav' Food (flyer « Compose ton tacos /
 * Burgers à la carte / Smash burgers ») et sur l'affiche « Livraison à domicile ».
 * Rien n'est inventé : les informations absentes des documents restent vides et se complètent
 * depuis l'espace administrateur (/admin).
 */

const e = (euros: number) => Math.round(euros * 100);

const burger = (id: string, name: string, seul: number, menu: number, popular = false): Product => ({
  id,
  slug: id,
  name,
  category: "burgers",
  description: "Burger de la carte Banav' Food, à déguster seul ou en formule menu.",
  ingredients: [],
  image: `/images/burger-${id}.webp`,
  price: e(seul),
  priceMenu: e(menu),
  available: true,
  popular,
  kind: "standard",
});

const SMASH = ["Pain brioché", "Cornichons", "Cheddar", "Oignon", "Sauce maison"];
const smash = (id: string, name: string, prix: number, ingredients: string[], popular = false): Product => ({
  id: `smash-${id}`,
  slug: `smash-burger-${id}`,
  name: `Smash ${name}`,
  category: "smash-burgers",
  description: `Smash burger ${name} : ${ingredients.join(", ").toLowerCase()}.`,
  ingredients,
  image: `/images/smash-${id}.webp`,
  price: e(prix),
  priceMenu: null,
  available: true,
  popular,
  kind: "standard",
  removable: ingredients.filter((i) => !/pain|steak/i.test(i)),
});

export const DEFAULT_CONFIG: SiteConfig = {
  restaurant: {
    name: "Banav' Food",
    city: "Cannes",
    address: "",
    postalCode: "",
    phone: "",
    whatsapp: "",
    email: "",
    snapchat: "banavfood06",
    hours: [],
    legal: { companyName: "", siret: "", publisher: "", host: "" },
  },
  ordering: {
    closed: false,
    closedMessage: "Les commandes en ligne sont momentanément fermées. Merci de votre compréhension.",
    delivery: true,
    takeaway: true,
  },
  categories: [
    { id: "pizzas", name: "Pizzas", slug: "pizzas", description: "Notre pizza boisée, la spécialité de la maison.", order: 1 },
    { id: "tacos", name: "Tacos", slug: "tacos", description: "Le tacos lyonnais à composer : taille, viandes, sauces, suppléments et gratinage.", order: 2 },
    { id: "burgers", name: "Burgers", slug: "burgers", description: "Douze burgers à la carte, seuls ou en menu.", order: 3 },
    { id: "smash-burgers", name: "Smash burgers", slug: "smash-burgers", description: "Pain brioché, steak boucher smashé, cheddar et sauce maison.", order: 4 },
    { id: "menus", name: "Menus", slug: "menus", description: "Les burgers en formule menu et le tacos en menu (+2,50 €).", order: 5 },
    { id: "accompagnements", name: "Accompagnements", slug: "accompagnements", description: "", order: 6 },
    { id: "desserts", name: "Desserts", slug: "desserts", description: "", order: 7 },
    { id: "boissons", name: "Boissons", slug: "boissons", description: "", order: 8 },
  ],
  products: [
    {
      id: "pizza-boisee",
      slug: "pizza-boisee",
      name: "Pizza boisée",
      category: "pizzas",
      description: "Notre incontournable : poulet, poivrons, fromage fondant et pâte dorée à souhait.",
      ingredients: ["Poulet", "Poivrons", "Fromage"],
      image: "/images/pizza-boisee.webp",
      price: null,
      available: true,
      popular: true,
      kind: "standard",
    },
    {
      id: "tacos",
      slug: "tacos-lyonnais",
      name: "Tacos lyonnais à composer",
      category: "tacos",
      description: "Choisis ta taille (M, L ou XL), tes viandes, ta garniture, ta sauce, tes suppléments… et le gratinage.",
      ingredients: ["Viande(s) au choix", "Garniture au choix", "Sauce au choix"],
      image: "/images/tacos.webp",
      price: e(8.5),
      available: true,
      popular: true,
      kind: "tacos",
    },
    smash("americain", "L'Américain", 12, ["Pain brioché", "2 steaks boucher", ...SMASH.slice(1)], true),
    smash("classic", "Classic", 8.5, ["Pain brioché", "Steak boucher", ...SMASH.slice(1)], true),
    smash("honey", "Honey", 12, ["Pain brioché", "2 steaks boucher", "Cheddar", "Oignon", "Miel", "Sauce maison"]),
    smash("double", "Double", 10, ["Pain brioché", "2 steaks boucher", ...SMASH.slice(1)]),
    burger("chicken-beef", "Chicken Beef", 8, 10.5, true),
    burger("chicken-b", "Chicken B", 7.5, 10),
    burger("cheese-b", "Cheese B", 7, 9.5),
    burger("chicken-lux", "Chicken Lux", 7.5, 10),
    burger("geant", "Géant", 9.5, 12, true),
    burger("double-cheese", "Double Cheese", 9.5, 12),
    burger("fish", "Fish", 7.5, 10),
    burger("the-big", "The Big", 9, 11.5),
    burger("double-cheese-bacon", "Double Cheese Bacon", 9.5, 12),
    burger("toasty", "Toasty", 7.5, 10),
    burger("bg-cheese", "BG Cheese", 8, 10.5),
    burger("triple-cheese", "Triple Cheese", 11, 13.5),
  ],
  tacos: {
    sizes: [
      { id: "M", label: "M", meats: 1, price: e(8.5) },
      { id: "L", label: "L", meats: 2, price: e(11.5) },
      { id: "XL", label: "XL", meats: 3, price: e(13.5) },
    ],
    meats: [
      { id: "escalope", label: "Escalope de poulet", image: "/images/escalope.webp" },
      { id: "viande-hachee", label: "Viande hachée", image: "/images/viande-hachee.webp" },
      { id: "cordon-bleu", label: "Cordon bleu", image: "/images/cordon-bleu.webp" },
      { id: "tenders", label: "Tenders", image: "/images/tenders.webp" },
      { id: "nuggets", label: "Nuggets", image: "/images/nuggets.webp" },
      { id: "chicken-pane", label: "Chicken pané", image: "/images/chicken-pane.webp" },
    ],
    garnishes: [
      { id: "tomate", label: "Tomate", image: "/images/tomate.webp" },
      { id: "salade", label: "Salade", image: "/images/salade.webp" },
      { id: "oignons", label: "Oignons", image: "/images/oignons.webp" },
    ],
    sauces: ["Mayonnaise", "Ketchup", "Algérienne", "Harissa", "Blanche", "BBQ", "Tartare", "Curry", "Biggy", "Andalouse"].map((l) => ({
      id: l.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""),
      label: l,
    })),
    sauceMax: null,
    supplements: [
      ["fromage", "Fromage", 1.5], ["champignons", "Champignons", 1.5], ["oeuf", "Œuf", 1.5], ["chantilly", "Chantilly", 1.5],
      ["emmental", "Emmental", 2], ["boursin", "Boursin", 2], ["raclette", "Raclette", 2], ["miel", "Miel", 2],
      ["noisette", "Noisette", 2], ["bacon", "Bacon", 2.5],
    ].map(([id, label, p]) => ({ id: id as string, label: label as string, price: e(p as number) })),
    gratinage: e(3.5),
    menuSupplement: e(2.5),
  },
  drinks: [],
  deliveryZones: [],
  promotions: [],
  updatedAt: "2026-12-07T00:00:00.000Z",
};

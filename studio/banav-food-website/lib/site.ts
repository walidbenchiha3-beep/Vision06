export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Banav' Food";
export const SITE_DESC =
  "Banav' Food Cannes (06) : spécialités lyonnaises, tacos à composer, burgers, smash burgers et la pizza boisée. Commandez en ligne, en livraison ou à emporter.";
export const SNAP_URL = (u: string) => `https://www.snapchat.com/add/${encodeURIComponent(u)}`;

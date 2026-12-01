export type Ligne = {fichier: string; perso: string; texte: string; duree: number; bouche: {o: number; w: number; s: number}[]};
export type Dialogues = Record<string, Ligne>;
export type CBProps = {dialogues: Dialogues | null};

/** Découpage (frames à 30 i/s). Un changement de plan toutes les 1 à 3 s. */
export const PLANS = {
  aerien: [0, 45],
  promenade: [45, 90],
  promenadeSerre: [90, 120],
  arrivee: [120, 180],
  logo: [180, 210],
  gpMomo1: [210, 250],
  deux: [250, 300],
  gpLina1: [300, 350],
  carte: [350, 390],
  transformation: [390, 435],
  presentation: [435, 495],
  heroHolo: [495, 565],
  gpLina2: [565, 635],
  reveur: [635, 700],
  traversee: [700, 720],
  final: [720, 900],
} as const;

/** Début de chaque réplique (frame absolue). */
export const REPLIQUES: Record<string, number> = {l1: 212, l2: 304, l3: 437, l4: 568, l5: 638};

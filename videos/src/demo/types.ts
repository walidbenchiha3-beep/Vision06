export type LigneVoix = {fichier: string; duree: number; texte: string};
export type Manifest = Record<string, LigneVoix>;

export type DemoProps = {
  manifest: Manifest | null;
  durees: Record<string, number>;
};

export const SCENES = ['intro', 'trois-d', 'motion', 'outro'] as const;
export const TRANSITION = 20; // frames
export const DEBUT_VOIX = 10; // frames de silence avant chaque réplique

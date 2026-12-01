import React from 'react';

export const CONTOUR = '#1b1022';

export type Bras = {epaule: number; coude: number}; // degrés ; 0 = bras le long du corps
export type Pose = {
  marche?: number | null; // phase de marche (radians) ; null = immobile
  brasG?: Bras;
  brasD?: Bras;
  teteIncl?: number; // degrés
  teteTourne?: number; // -1 (gauche) … 1 (droite) : décale les traits du visage
  regard?: {x: number; y: number}; // -1..1
  paupiere?: number; // 1 = ouvert, 0 = fermé
  sourcilG?: number; // -1 (froncé) … 1 (levé)
  sourcilD?: number;
  sourire?: number; // -1 … 1
  bouche?: {o: number; w: number; s: number};
  respiration?: number; // frame pour la respiration
  bave?: number; // 0..1
};

/** Membre « cartoon » : contour + remplissage, articulé (épaule → coude → poignet). */
export const Membre: React.FC<{
  pts: [number, number][];
  largeur: number;
  couleur: string;
  ombre?: string;
}> = ({pts, largeur, couleur, ombre}) => {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  return (
    <g>
      <path d={d} stroke={CONTOUR} strokeWidth={largeur + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={couleur} strokeWidth={largeur} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {ombre ? (
        <path d={d} stroke={ombre} strokeWidth={largeur * 0.35} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${largeur * 0.28},0)`} opacity={0.55} />
      ) : null}
    </g>
  );
};

const rad = (d: number) => (d * Math.PI) / 180;

/** Calcule les points épaule/coude/poignet. cote = -1 (gauche écran) ou 1 (droite écran). */
export const chaineBras = (
  epaule: [number, number],
  b: Bras,
  cote: -1 | 1,
  l1: number,
  l2: number,
): [[number, number], [number, number], [number, number]] => {
  const a1 = rad(b.epaule) * cote;
  const coude: [number, number] = [epaule[0] + Math.sin(a1) * l1, epaule[1] + Math.cos(a1) * l1];
  const a2 = a1 + rad(b.coude) * cote;
  const poignet: [number, number] = [coude[0] + Math.sin(a2) * l2, coude[1] + Math.cos(a2) * l2];
  return [epaule, coude, poignet];
};

/** Main cartoon (4 doigts), orientée selon l'angle de l'avant-bras. */
export const Main: React.FC<{x: number; y: number; angle: number; peau: string; ombre: string; taille?: number; fermee?: boolean}> = ({
  x,
  y,
  angle,
  peau,
  ombre,
  taille = 1,
  fermee = false,
}) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${taille})`}>
    {!fermee &&
      [-14, -5, 5, 14].map((dx, i) => (
        <rect key={i} x={dx - 6} y={10} width={12} height={i === 0 || i === 3 ? 22 : 28} rx={6} fill={peau} stroke={CONTOUR} strokeWidth={4} />
      ))}
    <ellipse cx={0} cy={6} rx={22} ry={20} fill={peau} stroke={CONTOUR} strokeWidth={4.5} />
    <ellipse cx={-20} cy={0} rx={8} ry={13} fill={peau} stroke={CONTOUR} strokeWidth={4} transform="rotate(-30 -20 0)" />
    <path d="M-12,14 Q0,20 12,14" stroke={ombre} strokeWidth={3} fill="none" />
  </g>
);

/** Œil cartoon avec pupille, reflet et paupière. */
export const Oeil: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  regard: {x: number; y: number};
  paupiere: number;
  peau: string;
  iris: string;
  id: string;
  cils?: boolean;
  cote: -1 | 1;
}> = ({cx, cy, rx, ry, regard, paupiere, peau, iris, id, cils, cote}) => {
  const ferme = 1 - Math.max(0, Math.min(1, paupiere));
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fffdf7" />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={cx} cy={cy + ry * 0.55} rx={rx} ry={ry * 0.5} fill="#e8e0f0" opacity={0.6} />
        <circle cx={cx + regard.x * rx * 0.42} cy={cy + regard.y * ry * 0.35} r={rx * 0.46} fill={iris} />
        <circle cx={cx + regard.x * rx * 0.42} cy={cy + regard.y * ry * 0.35} r={rx * 0.26} fill="#0b0710" />
        <circle cx={cx + regard.x * rx * 0.42 - rx * 0.16} cy={cy + regard.y * ry * 0.35 - ry * 0.18} r={rx * 0.12} fill="#fff" />
        <circle cx={cx + regard.x * rx * 0.42 + rx * 0.14} cy={cy + regard.y * ry * 0.35 + ry * 0.12} r={rx * 0.05} fill="#fff" opacity={0.8} />
        {/* paupière supérieure */}
        <rect x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={(ry * 2 + 4) * ferme} fill={peau} />
        {ferme > 0.02 ? (
          <line x1={cx - rx} x2={cx + rx} y1={cy - ry + (ry * 2 + 2) * ferme} y2={cy - ry + (ry * 2 + 2) * ferme} stroke={CONTOUR} strokeWidth={4} />
        ) : null}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={CONTOUR} strokeWidth={4.5} />
      {cils ? (
        <path
          d={`M${cx + cote * rx * 0.75},${cy - ry * 0.7 + ry * 2 * ferme * 0.9} l${cote * 14},-10 M${cx + cote * rx * 0.95},${cy - ry * 0.3 + ry * 2 * ferme * 0.6} l${cote * 15},-4`}
          stroke={CONTOUR}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
};

/** Bouche synchronisée : o = ouverture, w = largeur (rond↔large), s = sifflante (dents). */
export const Bouche: React.FC<{
  x: number;
  y: number;
  largeur: number;
  b: {o: number; w: number; s: number};
  sourire: number;
  levres?: string;
  interieur?: string;
}> = ({x, y, largeur, b, sourire, levres, interieur = '#4a0f22'}) => {
  const o = Math.max(0, Math.min(1, b.o));
  const W = largeur * (1 + 0.28 * b.w - 0.18 * Math.max(0, -b.w) * o);
  const coin = -sourire * 10; // coins vers le haut si sourire > 0
  if (o < 0.07) {
    const d = `M${x - W / 2},${y + coin} Q${x},${y + 12 * sourire + 4} ${x + W / 2},${y + coin}`;
    return (
      <g>
        {levres ? <path d={d} stroke={levres} strokeWidth={13} fill="none" strokeLinecap="round" /> : null}
        <path d={d} stroke={CONTOUR} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M${x - W / 2 - 4},${y + coin - 4} q-3,4 2,8 M${x + W / 2 + 4},${y + coin - 4} q3,4 -2,8`} stroke={CONTOUR} strokeWidth={3} fill="none" opacity={sourire > 0.3 ? 1 : 0} />
      </g>
    );
  }
  const H = 8 + 52 * o;
  const haut = y - H * 0.28;
  const bas = y + H * 0.72;
  const d = `M${x - W / 2},${y + coin} C${x - W * 0.42},${haut - 4} ${x + W * 0.42},${haut - 4} ${x + W / 2},${y + coin} C${x + W * 0.45},${bas + 6} ${x - W * 0.45},${bas + 6} ${x - W / 2},${y + coin} Z`;
  const id = `b${Math.round(x)}${Math.round(y)}`;
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={interieur} />
      <g clipPath={`url(#${id})`}>
        <rect x={x - W / 2} y={haut - 6} width={W} height={8 + 8 * (b.s > 0.3 ? 1.6 : 1)} fill="#fffaf0" />
        {b.s > 0.35 ? <rect x={x - W / 2} y={bas - 12} width={W} height={14} fill="#f4efe6" /> : null}
        <ellipse cx={x + W * 0.06} cy={bas + 2} rx={W * 0.32} ry={H * 0.32} fill="#e0566e" />
      </g>
      <path d={d} fill="none" stroke={levres ?? CONTOUR} strokeWidth={levres ? 10 : 5} strokeLinejoin="round" />
      {levres ? <path d={d} fill="none" stroke={CONTOUR} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** Calcule la pose des jambes (marche) : renvoie angles hanche (deg) et levée du pied. */
export const jambes = (phase: number | null | undefined) => {
  if (phase === null || phase === undefined) return {g: 0, d: 0, levG: 0, levD: 0, bob: 0};
  const s = Math.sin(phase);
  return {
    g: s * 16,
    d: -s * 16,
    levG: Math.max(0, Math.cos(phase)) * 18,
    levD: Math.max(0, -Math.cos(phase)) * 18,
    bob: Math.abs(Math.cos(phase)) * -9,
  };
};

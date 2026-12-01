import React from 'react';
import {Bouche, CONTOUR, Main, Membre, Oeil, chaineBras, jambes, type Pose} from './rig';

/**
 * LINA — personnage original : grande et élancée, volumineuse coiffure afro « puff »
 * avec bandeau doré, créoles dorées, veste violette néon, pantalon taille haute, baskets blanches.
 * Repère : viewBox 0 0 500 1000, pieds à y ≈ 985.
 */
const PEAU = '#9a603d';
const PEAU_OMBRE = '#7a4628';
const CHEVEUX = '#1d120d';
const OR = '#e8b54a';
const VESTE = '#7b2ff7';
const VESTE_OMBRE = '#5a1fc0';
const HAUT = '#f5f2ff';
const PANTALON = '#1b2a2a';
const LEVRES = '#7a2234';

export const Lina: React.FC<{pose: Pose; rim?: string; id?: string; brasCroises?: boolean}> = ({
  pose,
  rim = '#ff4fd8',
  id = 'lina',
  brasCroises,
}) => {
  const j = jambes(pose.marche);
  const resp = Math.sin((pose.respiration ?? 0) / 20) * 2.5;
  const tt = pose.teteTourne ?? 0;
  const regard = pose.regard ?? {x: 0, y: 0};
  const paup = pose.paupiere ?? 1;
  const sg = pose.sourcilG ?? 0;
  const sd = pose.sourcilD ?? 0;
  const bouche = pose.bouche ?? {o: 0, w: 0, s: 0};
  const bal = pose.marche != null ? Math.sin(pose.marche) * -12 : 0;
  const brasG = pose.brasG ?? (brasCroises ? {epaule: -30, coude: -105} : {epaule: 6 + bal, coude: 8});
  const brasD = pose.brasD ?? (brasCroises ? {epaule: -30, coude: -105} : {epaule: 6 - bal, coude: 8});
  const [eG, cG, pG] = chaineBras([192, 418], brasG, -1, 130, 118);
  const [eD, cD, pD] = chaineBras([308, 418], brasD, 1, 130, 118);
  const angleMain = (a: [number, number], b: [number, number]) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

  const hancheG: [number, number] = [222, 640];
  const hancheD: [number, number] = [278, 640];
  const pied = (h: [number, number], ang: number, lev: number): [number, number] => {
    const a = (ang * Math.PI) / 180;
    return [h[0] + Math.sin(a) * 320, h[1] + Math.cos(a) * 320 - lev];
  };
  const pdG = pied(hancheG, j.g, j.levG);
  const pdD = pied(hancheD, j.d, j.levD);
  const genou = (h: [number, number], p: [number, number], lev: number, s: number): [number, number] => [(h[0] + p[0]) / 2 + s, (h[1] + p[1]) / 2 - lev * 0.5];

  const Basket = ({p, cote}: {p: [number, number]; cote: -1 | 1}) => (
    <g transform={`translate(${p[0]},${p[1]}) scale(${cote},1)`}>
      <path d="M-30,-4 C-32,-30 22,-34 38,-10 L42,6 L-32,6 Z" fill="#ffffff" stroke={CONTOUR} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-34} y={2} width={78} height={10} rx={5} fill="#ff4fd8" stroke={CONTOUR} strokeWidth={4} />
    </g>
  );

  const BrasDessin = ({e, c, p}: {e: [number, number]; c: [number, number]; p: [number, number]}) => (
    <>
      <Membre pts={[e, c, p]} largeur={42} couleur={VESTE} ombre={VESTE_OMBRE} />
      <circle cx={p[0]} cy={p[1]} r={17} fill="#d8c9ff" stroke={CONTOUR} strokeWidth={4} />
      <Main x={p[0]} y={p[1] + 4} angle={angleMain(c, p)} peau={PEAU} ombre={PEAU_OMBRE} taille={0.82} />
    </>
  );

  return (
    <svg viewBox="0 0 500 1000" width="100%" height="100%" style={{overflow: 'visible', filter: `drop-shadow(5px -2px 0 ${rim}) drop-shadow(0 18px 18px rgba(0,0,0,0.45))`}}>
      <defs>
        <radialGradient id={`${id}-peau`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#b8774f" />
          <stop offset="0.75" stopColor={PEAU} />
          <stop offset="1" stopColor={PEAU_OMBRE} />
        </radialGradient>
        <radialGradient id={`${id}-cheveux`} cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#3a2418" />
          <stop offset="1" stopColor={CHEVEUX} />
        </radialGradient>
        <linearGradient id={`${id}-veste`} x1="0" x2="1">
          <stop offset="0" stopColor="#9a5cff" />
          <stop offset="1" stopColor={VESTE_OMBRE} />
        </linearGradient>
      </defs>
      <g transform={`translate(0,${j.bob})`}>
        {/* JAMBES */}
        <Membre pts={[hancheG, genou(hancheG, pdG, j.levG, -4), [pdG[0], pdG[1] - 16]]} largeur={50} couleur={PANTALON} ombre="#0d1616" />
        <Membre pts={[hancheD, genou(hancheD, pdD, j.levD, 4), [pdD[0], pdD[1] - 16]]} largeur={50} couleur={PANTALON} ombre="#0d1616" />
        <Basket p={pdG} cote={-1} />
        <Basket p={pdD} cote={1} />

        {!brasCroises ? <BrasDessin e={eG} c={cG} p={pG} /> : null}

        {/* TORSE */}
        <g transform={`translate(0,${resp * 0.3})`}>
          <path d="M200,410 C190,470 196,560 210,650 L290,650 C304,560 310,470 300,410 C270,396 230,396 200,410 Z" fill={HAUT} stroke={CONTOUR} strokeWidth={5} />
          <path d="M206,590 C230,604 270,604 294,590 L296,650 L204,650 Z" fill={PANTALON} stroke={CONTOUR} strokeWidth={5} />
          <rect x={232} y={598} width={36} height={14} rx={4} fill={OR} stroke={CONTOUR} strokeWidth={3} />
          {/* veste courte */}
          <path d="M200,410 C176,430 172,500 180,560 L222,572 L232,420 Z" fill={`url(#${id}-veste)`} stroke={CONTOUR} strokeWidth={5} strokeLinejoin="round" />
          <path d="M300,410 C324,430 328,500 320,560 L278,572 L268,420 Z" fill={`url(#${id}-veste)`} stroke={CONTOUR} strokeWidth={5} strokeLinejoin="round" />
          <path d="M184,450 C186,430 194,418 204,410" stroke="#c9a6ff" strokeWidth={4} fill="none" />
          {/* collier fin doré */}
          <path d="M226,404 Q250,432 274,404" stroke={OR} strokeWidth={3} fill="none" />
          <circle cx={250} cy={424} r={5} fill={OR} stroke={CONTOUR} strokeWidth={2} />
        </g>

        {brasCroises ? (
          <g>
            <BrasDessin e={eG} c={cG} p={pG} />
            <BrasDessin e={eD} c={cD} p={pD} />
          </g>
        ) : null}

        {/* TÊTE */}
        <g transform={`rotate(${pose.teteIncl ?? 0} 250 380) translate(0,${resp * 0.4})`}>
          <rect x={228} y={330} width={44} height={80} fill={PEAU_OMBRE} stroke={CONTOUR} strokeWidth={5} />
          {/* afro puff (derrière) */}
          <g fill={`url(#${id}-cheveux)`} stroke={CONTOUR} strokeWidth={5}>
            {[
              [250, 92, 112],
              [160, 120, 62],
              [340, 120, 62],
              [190, 52, 58],
              [310, 52, 58],
              [250, 20, 60],
              [138, 180, 40],
              [362, 180, 40],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
            <circle cx={250} cy={100} r={112} stroke="none" />
          </g>
          <g fill="none" stroke="#4a3022" strokeWidth={4} strokeLinecap="round" opacity={0.7}>
            {[
              [190, 60],
              [240, 30],
              [300, 50],
              [170, 120],
              [330, 115],
              [260, 85],
              [210, 100],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x},${y} q10,-12 20,0 q-8,10 -16,4`} />
            ))}
          </g>
          {/* bandeau doré */}
          <path d="M150,198 C180,160 320,160 350,198" stroke={CONTOUR} strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M150,198 C180,160 320,160 350,198" stroke={OR} strokeWidth={17} fill="none" strokeLinecap="round" />
          <path d="M190,182 C220,170 280,170 310,182" stroke="#fff3c4" strokeWidth={4} fill="none" opacity={0.8} />
          {/* oreilles + créoles */}
          <ellipse cx={168 + tt * 6} cy={262} rx={14} ry={22} fill={PEAU} stroke={CONTOUR} strokeWidth={5} />
          <ellipse cx={332 + tt * 6} cy={262} rx={14} ry={22} fill={PEAU} stroke={CONTOUR} strokeWidth={5} />
          <circle cx={166 + tt * 6} cy={304} r={20} fill="none" stroke={CONTOUR} strokeWidth={9} />
          <circle cx={166 + tt * 6} cy={304} r={20} fill="none" stroke={OR} strokeWidth={5} />
          <circle cx={334 + tt * 6} cy={304} r={20} fill="none" stroke={CONTOUR} strokeWidth={9} />
          <circle cx={334 + tt * 6} cy={304} r={20} fill="none" stroke={OR} strokeWidth={5} />
          {/* visage ovale */}
          <path d="M172,236 C170,176 206,152 250,152 C294,152 330,176 328,236 C328,300 296,350 250,356 C204,350 172,300 172,236 Z" fill={`url(#${id}-peau)`} stroke={CONTOUR} strokeWidth={6} />
          {/* mèches de front */}
          <path d="M180,200 C200,170 230,166 250,172 C270,164 302,170 322,200 C300,186 280,184 262,190 C246,182 214,184 180,200 Z" fill={CHEVEUX} stroke={CONTOUR} strokeWidth={4} />
          {/* sourcils fins */}
          <path d={`M${196 + tt * 12},${214 - sg * 14} Q${216 + tt * 12},${202 - sg * 18} ${238 + tt * 12},${214 - sg * 6 + (sg < 0 ? 7 : 0)}`} stroke={CHEVEUX} strokeWidth={8} strokeLinecap="round" fill="none" />
          <path d={`M${262 + tt * 12},${214 - sd * 6 + (sd < 0 ? 7 : 0)} Q${284 + tt * 12},${202 - sd * 18} ${304 + tt * 12},${214 - sd * 14}`} stroke={CHEVEUX} strokeWidth={8} strokeLinecap="round" fill="none" />
          {/* yeux en amande avec cils */}
          <Oeil id={`${id}-og`} cx={216 + tt * 14} cy={246} rx={21} ry={23} regard={regard} paupiere={paup} peau={PEAU} iris="#3b2414" cils cote={-1} />
          <Oeil id={`${id}-od`} cx={284 + tt * 14} cy={246} rx={21} ry={23} regard={regard} paupiere={paup} peau={PEAU} iris="#3b2414" cils cote={1} />
          {/* nez fin */}
          <path d={`M${250 + tt * 18},258 q-10,26 -6,30 q6,4 14,0`} stroke={PEAU_OMBRE} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <ellipse cx={252 + tt * 18} cy={276} rx={5} ry={3} fill="#fff" opacity={0.3} />
          {/* pommettes */}
          <ellipse cx={200 + tt * 10} cy={290} rx={15} ry={8} fill="#ff6aa0" opacity={0.25} />
          <ellipse cx={300 + tt * 10} cy={290} rx={15} ry={8} fill="#ff6aa0" opacity={0.25} />
          {/* grain de beauté */}
          <circle cx={292 + tt * 14} cy={316} r={3} fill="#3a1f12" />
          <Bouche x={250 + tt * 16} y={318} largeur={44} b={bouche} sourire={pose.sourire ?? 0} levres={LEVRES} />
        </g>
      </g>
    </svg>
  );
};

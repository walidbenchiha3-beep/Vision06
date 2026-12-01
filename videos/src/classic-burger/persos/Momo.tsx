import React from 'react';
import {Bouche, CONTOUR, Main, Membre, Oeil, chaineBras, jambes, type Pose} from './rig';

/**
 * MOMO — personnage original : costaud et gourmand, cheveux bouclés châtains,
 * barbe courte, bomber noir et or « Classic Burger », t-shirt orange, baskets à semelle dorée.
 * Repère : viewBox 0 0 500 1000, pieds à y ≈ 985.
 */
const PEAU = '#e9a77a';
const PEAU_OMBRE = '#c98258';
const CHEVEUX = '#4a2a17';
const BARBE = '#5b3520';
const VESTE = '#17151c';
const VESTE_REFLET = '#34303d';
const OR = '#e8b54a';
const TSHIRT = '#ff7a2f';
const JEAN = '#2c4a7a';
const JEAN_OMBRE = '#213a63';

export const Momo: React.FC<{pose: Pose; rim?: string; id?: string; tenirCarte?: React.ReactNode}> = ({
  pose,
  rim = '#38e1ff',
  id = 'momo',
  tenirCarte,
}) => {
  const j = jambes(pose.marche);
  const resp = Math.sin((pose.respiration ?? 0) / 18) * 3;
  const tt = pose.teteTourne ?? 0;
  const regard = pose.regard ?? {x: 0, y: 0};
  const paup = pose.paupiere ?? 1;
  const sg = pose.sourcilG ?? 0;
  const sd = pose.sourcilD ?? 0;
  const bouche = pose.bouche ?? {o: 0, w: 0, s: 0};
  const balG = pose.marche != null ? Math.sin(pose.marche) * -14 : 0;
  const brasG = pose.brasG ?? {epaule: 8 + balG, coude: 10};
  const brasD = pose.brasD ?? {epaule: 8 - balG, coude: 10};
  const [eG, cG, pG] = chaineBras([158, 372], brasG, -1, 125, 115);
  const [eD, cD, pD] = chaineBras([342, 372], brasD, 1, 125, 115);
  const angleMain = (a: [number, number], b: [number, number]) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;

  const hancheG: [number, number] = [205, 640];
  const hancheD: [number, number] = [295, 640];
  const pied = (h: [number, number], ang: number, lev: number): [number, number] => {
    const a = (ang * Math.PI) / 180;
    return [h[0] + Math.sin(a) * 300, h[1] + Math.cos(a) * 300 - lev];
  };
  const pdG = pied(hancheG, j.g, j.levG);
  const pdD = pied(hancheD, j.d, j.levD);
  const genouG: [number, number] = [(hancheG[0] + pdG[0]) / 2 - 6, (hancheG[1] + pdG[1]) / 2 - j.levG * 0.5];
  const genouD: [number, number] = [(hancheD[0] + pdD[0]) / 2 + 6, (hancheD[1] + pdD[1]) / 2 - j.levD * 0.5];

  const Basket = ({p, cote}: {p: [number, number]; cote: -1 | 1}) => (
    <g transform={`translate(${p[0]},${p[1]})`}>
      <path d={`M${-42 * cote - (cote > 0 ? 0 : 0)},-6 C${-44 * cote},-38 ${30 * cote},-40 ${46 * cote},-12 L${50 * cote},6 L${-44 * cote},6 Z`} fill="#f4f1ea" stroke={CONTOUR} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-46} y={2} width={96} height={14} rx={7} fill={OR} stroke={CONTOUR} strokeWidth={4} transform={cote < 0 ? 'scale(-1,1) translate(-4,0)' : ''} />
      <path d={`M${-10 * cote},-28 l${18 * cote},6 M${-4 * cote},-34 l${18 * cote},6`} stroke={OR} strokeWidth={4} strokeLinecap="round" />
    </g>
  );

  return (
    <svg viewBox="0 0 500 1000" width="100%" height="100%" style={{overflow: 'visible', filter: `drop-shadow(-5px -2px 0 ${rim}) drop-shadow(0 18px 18px rgba(0,0,0,0.45))`}}>
      <defs>
        <radialGradient id={`${id}-peau`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f6c39b" />
          <stop offset="0.7" stopColor={PEAU} />
          <stop offset="1" stopColor={PEAU_OMBRE} />
        </radialGradient>
        <linearGradient id={`${id}-tshirt`} x1="0" x2="1">
          <stop offset="0" stopColor="#ff9a52" />
          <stop offset="1" stopColor="#e85d1c" />
        </linearGradient>
        <linearGradient id={`${id}-veste`} x1="0" x2="1">
          <stop offset="0" stopColor={VESTE_REFLET} />
          <stop offset="0.5" stopColor={VESTE} />
          <stop offset="1" stopColor="#0c0b10" />
        </linearGradient>
      </defs>

      <g transform={`translate(0,${j.bob})`}>
        {/* JAMBES */}
        <Membre pts={[hancheG, genouG, [pdG[0], pdG[1] - 20]]} largeur={74} couleur={JEAN} ombre={JEAN_OMBRE} />
        <Membre pts={[hancheD, genouD, [pdD[0], pdD[1] - 20]]} largeur={74} couleur={JEAN} ombre={JEAN_OMBRE} />
        <Basket p={pdG} cote={-1} />
        <Basket p={pdD} cote={1} />


        {/* TORSE + VENTRE */}
        <g transform={`translate(0,${resp * 0.3}) scale(1,${1 + resp * 0.004})`} style={{transformOrigin: '250px 640px'}}>
          <path
            d="M160,350 C120,380 105,470 112,540 C118,610 160,660 250,664 C340,660 382,610 388,540 C395,470 380,380 340,350 C300,332 200,332 160,350 Z"
            fill={`url(#${id}-tshirt)`}
            stroke={CONTOUR}
            strokeWidth={6}
          />
          {/* logo burger sur le t-shirt */}
          <g transform="translate(250,520)">
            <path d="M-34,-6 C-34,-30 34,-30 34,-6 Z" fill="#ffd27a" stroke={CONTOUR} strokeWidth={3} />
            <rect x={-38} y={-6} width={76} height={8} rx={4} fill="#5fbf4a" stroke={CONTOUR} strokeWidth={3} />
            <rect x={-36} y={2} width={72} height={10} rx={5} fill="#6b3a1e" stroke={CONTOUR} strokeWidth={3} />
            <path d="M-34,12 L34,12 C34,24 -34,24 -34,12 Z" fill="#ffd27a" stroke={CONTOUR} strokeWidth={3} />
          </g>
          <path d="M150,600 C190,640 310,640 350,600" stroke="#c94f12" strokeWidth={4} fill="none" opacity={0.6} />
          {/* veste ouverte */}
          <path d="M160,350 C118,380 102,470 110,545 C116,600 140,640 182,656 L200,420 C205,390 210,360 220,345 Z" fill={`url(#${id}-veste)`} stroke={CONTOUR} strokeWidth={6} strokeLinejoin="round" />
          <path d="M340,350 C382,380 398,470 390,545 C384,600 360,640 318,656 L300,420 C295,390 290,360 280,345 Z" fill={`url(#${id}-veste)`} stroke={CONTOUR} strokeWidth={6} strokeLinejoin="round" />
          <path d="M200,420 L182,656 M300,420 L318,656" stroke={OR} strokeWidth={6} />
          <path d="M120,400 C130,380 145,365 160,352" stroke="#5b5566" strokeWidth={5} fill="none" opacity={0.7} />
          {/* écusson or sur la veste */}
          <circle cx={340} cy={440} r={16} fill={OR} stroke={CONTOUR} strokeWidth={3} />
          <text x={340} y={446} fontSize={15} fontWeight={900} textAnchor="middle" fontFamily="Montserrat" fill={VESTE}>06</text>
          {/* bas de veste côtelé or */}
          <path d="M182,656 C170,650 150,640 140,628 M318,656 C330,650 350,640 360,628" stroke={OR} strokeWidth={10} strokeLinecap="round" />
        </g>

        {/* BRAS GAUCHE (écran) */}
        <Membre pts={[eG, cG, pG]} largeur={58} couleur={VESTE} ombre="#000" />
        <circle cx={pG[0]} cy={pG[1]} r={24} fill={OR} stroke={CONTOUR} strokeWidth={4} />
        <Main x={pG[0]} y={pG[1] + 6} angle={angleMain(cG, pG)} peau={PEAU} ombre={PEAU_OMBRE} />

        {/* TÊTE */}
        <g transform={`rotate(${pose.teteIncl ?? 0} 250 330) translate(0,${resp * 0.5})`}>
          {/* cou */}
          <rect x={215} y={290} width={70} height={60} fill={PEAU_OMBRE} stroke={CONTOUR} strokeWidth={5} />
          {/* col de veste */}
          <path d="M190,338 C220,362 280,362 310,338 L318,356 C285,384 215,384 182,356 Z" fill={OR} stroke={CONTOUR} strokeWidth={5} />
          {/* oreilles */}
          <ellipse cx={142 + tt * 8} cy={196} rx={20} ry={28} fill={PEAU} stroke={CONTOUR} strokeWidth={5} />
          <ellipse cx={358 + tt * 8} cy={196} rx={20} ry={28} fill={PEAU} stroke={CONTOUR} strokeWidth={5} />
          <path d={`M${136 + tt * 8},190 q8,8 2,16 M${364 + tt * 8},190 q-8,8 -2,16`} stroke={PEAU_OMBRE} strokeWidth={4} fill="none" />
          {/* crâne / visage */}
          <path
            d="M146,185 C142,95 196,58 250,58 C304,58 358,95 354,185 C356,262 318,318 250,322 C182,318 144,262 146,185 Z"
            fill={`url(#${id}-peau)`}
            stroke={CONTOUR}
            strokeWidth={6}
          />
          {/* barbe courte */}
          <path
            d={`M150,212 C156,280 196,322 250,324 C304,322 344,280 350,212 C340,240 330,262 312,272 C296,252 270,246 250,250 C230,246 204,252 188,272 C170,262 160,240 150,212 Z`}
            fill={BARBE}
            stroke={CONTOUR}
            strokeWidth={4}
            opacity={0.92}
          />
          <g opacity={0.35}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <circle key={i} cx={175 + i * 21} cy={290 - Math.abs(i - 3.5) * 9} r={2.5} fill="#2a160b" />
            ))}
          </g>
          {/* cheveux bouclés */}
          <g fill={CHEVEUX} stroke={CONTOUR} strokeWidth={5}>
            {[
              [165, 128, 30],
              [195, 92, 34],
              [236, 76, 36],
              [280, 80, 35],
              [318, 102, 32],
              [342, 138, 26],
              [150, 160, 20],
              [350, 168, 18],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x + tt * 4} cy={y} r={r} />
            ))}
          </g>
          <g fill="none" stroke="#7a4a2c" strokeWidth={4} strokeLinecap="round" opacity={0.8}>
            <path d={`M${190 + tt * 4},82 q12,-10 22,2 M${240 + tt * 4},64 q14,-8 22,4 M${290 + tt * 4},72 q10,-6 18,6`} />
          </g>
          {/* sourcils épais */}
          <path
            d={`M${178 + tt * 14},${132 - sg * 12} Q${208 + tt * 14},${116 - sg * 16} ${236 + tt * 14},${132 - sg * 6 + (sg < 0 ? 8 : 0)}`}
            stroke={CHEVEUX}
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${264 + tt * 14},${132 - sd * 6 + (sd < 0 ? 8 : 0)} Q${292 + tt * 14},${116 - sd * 16} ${322 + tt * 14},${132 - sd * 12}`}
            stroke={CHEVEUX}
            strokeWidth={14}
            strokeLinecap="round"
            fill="none"
          />
          {/* yeux */}
          <Oeil id={`${id}-og`} cx={208 + tt * 16} cy={170} rx={28} ry={32} regard={regard} paupiere={paup} peau={PEAU} iris="#6b4a2b" cote={-1} />
          <Oeil id={`${id}-od`} cx={292 + tt * 16} cy={170} rx={28} ry={32} regard={regard} paupiere={paup} peau={PEAU} iris="#6b4a2b" cote={1} />
          {/* nez */}
          <ellipse cx={250 + tt * 22} cy={214} rx={25} ry={21} fill={PEAU} stroke={CONTOUR} strokeWidth={5} />
          <ellipse cx={243 + tt * 22} cy={206} rx={8} ry={5} fill="#fff" opacity={0.45} />
          <path d={`M${238 + tt * 22},226 q4,4 8,0 M${254 + tt * 22},226 q4,4 8,0`} stroke={PEAU_OMBRE} strokeWidth={3} fill="none" />
          {/* joues */}
          <ellipse cx={180 + tt * 10} cy={225} rx={18} ry={10} fill="#ff7a6a" opacity={0.25 + Math.max(0, pose.sourire ?? 0) * 0.25} />
          <ellipse cx={320 + tt * 10} cy={225} rx={18} ry={10} fill="#ff7a6a" opacity={0.25 + Math.max(0, pose.sourire ?? 0) * 0.25} />
          {/* moustache */}
          <path d={`M${206 + tt * 18},246 C${226 + tt * 18},234 ${244 + tt * 18},240 ${250 + tt * 18},244 C${256 + tt * 18},240 ${274 + tt * 18},234 ${294 + tt * 18},246`} stroke={BARBE} strokeWidth={12} fill="none" strokeLinecap="round" />
          {/* bouche */}
          <Bouche x={250 + tt * 18} y={268} largeur={58} b={bouche} sourire={pose.sourire ?? 0} />
          {/* bave (rêverie gourmande) */}
          {pose.bave ? (
            <path
              d={`M${272 + tt * 18},280 q4,${18 * pose.bave} 0,${34 * pose.bave} q-6,6 -8,-2 q2,${-14 * pose.bave} 8,${-32 * pose.bave}`}
              fill="#bfefff"
              stroke="#5aaed0"
              strokeWidth={2}
              opacity={0.9}
            />
          ) : null}
        </g>

        {/* BRAS AVANT (droite écran) */}
        <Membre pts={[eD, cD, pD]} largeur={58} couleur={VESTE} ombre="#000" />
        <circle cx={pD[0]} cy={pD[1]} r={24} fill={OR} stroke={CONTOUR} strokeWidth={4} />
        {tenirCarte ? <g transform={`translate(${pD[0]},${pD[1] - 10})`}>{tenirCarte}</g> : null}
        <Main x={pD[0]} y={pD[1] + 6} angle={angleMain(cD, pD)} peau={PEAU} ombre={PEAU_OMBRE} fermee={!!tenirCarte} />
      </g>
    </svg>
  );
};

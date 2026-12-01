import React from 'react';

const C = '#1b1022';
const OR = '#e8b54a';

/** Roue avec jante dorée ; angle en degrés pour la rotation. */
const Roue: React.FC<{x: number; y: number; angle: number}> = ({x, y, angle}) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={62} fill="#0b0b0f" stroke={C} strokeWidth={6} />
    <circle r={58} fill="none" stroke="#2a2a33" strokeWidth={6} />
    <g transform={`rotate(${angle})`}>
      <circle r={38} fill="url(#jante)" stroke={C} strokeWidth={4} />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x={-5} y={-36} width={10} height={30} rx={4} fill="#8a6a22" transform={`rotate(${a})`} />
      ))}
      <circle r={10} fill="#1a1a1f" stroke={OR} strokeWidth={3} />
    </g>
    <path d="M-40,-28 A48,48 0 0 1 20,-46" stroke="#fff" strokeWidth={4} opacity={0.25} fill="none" />
  </g>
);

/**
 * Ludospace compact noir et or « Classic Burger 06 » (vue de profil, avant à gauche).
 * Dessin original (aucun logo de constructeur). viewBox 0 0 900 480.
 */
export const Kangoo: React.FC<{roue: number; phares?: number; reflet?: number; freinage?: number}> = ({roue, phares = 1, reflet = 0, freinage = 0}) => (
  <svg viewBox="0 0 900 480" width="100%" height="100%" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="carrosserie" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a3744" />
        <stop offset="0.25" stopColor="#141219" />
        <stop offset="0.7" stopColor="#0a090d" />
        <stop offset="1" stopColor="#1e1b24" />
      </linearGradient>
      <linearGradient id="vitre" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1a2b4a" />
        <stop offset="0.5" stopColor="#0a1020" />
        <stop offset="1" stopColor="#2a1a40" />
      </linearGradient>
      <radialGradient id="jante" cx="40%" cy="35%">
        <stop offset="0" stopColor="#fff1c0" />
        <stop offset="0.5" stopColor={OR} />
        <stop offset="1" stopColor="#8a6a22" />
      </radialGradient>
      <linearGradient id="orBande" x1="0" x2="1">
        <stop offset="0" stopColor="#a87b25" />
        <stop offset="0.5" stopColor="#ffe08a" />
        <stop offset="1" stopColor="#a87b25" />
      </linearGradient>
      <linearGradient id="faisceau" x1="1" x2="0">
        <stop offset="0" stopColor="rgba(255,248,220,0.75)" />
        <stop offset="1" stopColor="rgba(255,248,220,0)" />
      </linearGradient>
      <clipPath id="clipCaisse">
        <path d="M70,330 L78,250 C82,222 98,206 130,196 L230,170 C262,110 300,72 360,64 L800,58 C834,58 852,76 856,110 L862,330 Z" />
      </clipPath>
    </defs>

    {/* faisceaux des phares */}
    <g opacity={phares}>
      <polygon points="92,262 -700,170 -700,420" fill="url(#faisceau)" style={{mixBlendMode: 'screen'}} />
    </g>
    {/* lueur dorée sous caisse */}
    <ellipse cx={460} cy={430} rx={420} ry={30} fill={OR} opacity={0.55} style={{filter: 'blur(14px)'}} />

    {/* caisse */}
    <path d="M70,330 L78,250 C82,222 98,206 130,196 L230,170 C262,110 300,72 360,64 L800,58 C834,58 852,76 856,110 L862,330 C862,360 846,372 820,372 L100,372 C80,372 70,356 70,330 Z" fill="url(#carrosserie)" stroke={C} strokeWidth={7} />
    <g clipPath="url(#clipCaisse)">
      {/* reflet néon qui glisse sur la carrosserie */}
      <rect x={-200 + reflet * 1300} y={40} width={90} height={400} fill="#38e1ff" opacity={0.18} transform="skewX(-25)" />
      <rect x={-120 + reflet * 1300} y={40} width={30} height={400} fill="#ff4fd8" opacity={0.18} transform="skewX(-25)" />
    </g>
    {/* vitres */}
    <path d="M252,176 C278,124 310,98 362,92 L440,90 L440,180 Z" fill="url(#vitre)" stroke={C} strokeWidth={6} />
    <path d="M458,90 L620,88 L620,180 L458,180 Z" fill="url(#vitre)" stroke={C} strokeWidth={6} />
    <path d="M636,88 L790,86 C812,86 824,98 826,120 L828,180 L636,180 Z" fill="url(#vitre)" stroke={C} strokeWidth={6} />
    <path d="M300,170 L380,96 L410,96 L330,170 Z M500,176 L560,92 L578,92 L518,176 Z" fill="#fff" opacity={0.12} />
    {/* montants + portes */}
    <path d="M448,86 L450,370 M628,86 L628,370" stroke={C} strokeWidth={6} />
    <path d="M628,200 L846,200" stroke={C} strokeWidth={4} opacity={0.7} />
    <rect x={400} y={220} width={36} height={10} rx={5} fill={OR} />
    <rect x={590} y={220} width={30} height={10} rx={5} fill={OR} />
    {/* bandes dorées */}
    <path d="M80,300 L860,292" stroke="url(#orBande)" strokeWidth={14} />
    <path d="M84,322 L860,316" stroke={OR} strokeWidth={4} opacity={0.8} />
    {/* logo + inscription */}
    <g transform="translate(560,248)">
      <circle r={34} fill="#0b0a0e" stroke={OR} strokeWidth={5} />
      <path d="M-20,-2 C-20,-18 20,-18 20,-2 Z" fill={OR} />
      <rect x={-22} y={-1} width={44} height={6} rx={3} fill={OR} />
      <path d="M-20,8 L20,8 C20,16 -20,16 -20,8 Z" fill={OR} />
    </g>
    <text x={700} y={248} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="url(#orBande)" stroke={C} strokeWidth={1.5}>CLASSIC</text>
    <text x={700} y={284} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={30} fill={OR} letterSpacing={3}>BURGER 06</text>
    {/* rétro */}
    <path d="M232,188 L206,186 C198,186 196,200 204,202 L234,204 Z" fill="#141219" stroke={C} strokeWidth={4} />
    {/* phare avant + feu arrière */}
    <path d="M80,250 C86,232 100,222 124,218 L130,250 Z" fill="#fffbe6" stroke={C} strokeWidth={5} />
    <ellipse cx={104} cy={240} rx={30} ry={18} fill="#fff" opacity={0.6 * phares} style={{filter: 'blur(6px)'}} />
    <rect x={846} y={120} width={14} height={70} rx={5} fill="#ff2d4a" stroke={C} strokeWidth={4} />
    <rect x={840} y={110} width={30} height={90} rx={8} fill="#ff2d4a" opacity={0.25 + freinage * 0.6} style={{filter: 'blur(8px)'}} />
    {/* calandre + pare-chocs */}
    <path d="M72,272 L120,268 L118,306 L74,310 Z" fill="#0d0c11" stroke={C} strokeWidth={4} />
    <path d="M80,282 L114,280 M80,294 L114,292" stroke={OR} strokeWidth={3} />
    <path d="M66,340 L140,338 L142,372 L80,372 C68,372 64,356 66,340 Z" fill="#0d0c11" stroke={C} strokeWidth={5} />
    {/* passages de roue */}
    <path d="M150,372 A82,82 0 0 1 314,372 Z" fill="#060509" />
    <path d="M640,372 A82,82 0 0 1 804,372 Z" fill="#060509" />
    <Roue x={232} y={380} angle={roue} />
    <Roue x={722} y={380} angle={roue} />
    {/* étincelles de freinage */}
    {freinage > 0.2
      ? [0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={760} y1={440} x2={800 + i * 22} y2={440 - 10 - (i % 3) * 14} stroke={i % 2 ? '#ffd166' : '#fff'} strokeWidth={3} strokeLinecap="round" opacity={freinage} />
        ))
      : null}
  </svg>
);

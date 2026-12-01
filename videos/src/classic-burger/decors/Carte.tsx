import React from 'react';
import {random} from 'remotion';

const OR = '#e8b54a';

export const LogoBurger: React.FC<{taille?: number; couleur?: string}> = ({taille = 120, couleur = OR}) => (
  <svg width={taille} height={taille} viewBox="-60 -60 120 120">
    <circle r={56} fill="none" stroke={couleur} strokeWidth={4} />
    <circle r={48} fill="none" stroke={couleur} strokeWidth={1.5} opacity={0.6} />
    <path d="M-34,-6 C-34,-36 34,-36 34,-6 Z" fill={couleur} />
    {[-18, -6, 6, 18].map((x, i) => (
      <ellipse key={i} cx={x} cy={-20 + (i % 2) * 6} rx={3} ry={1.6} fill="#0b0a0e" />
    ))}
    <path d="M-38,0 Q-28,8 -18,0 Q-8,8 2,0 Q12,8 22,0 Q30,8 38,0" stroke={couleur} strokeWidth={4} fill="none" />
    <rect x={-36} y={6} width={72} height={9} rx={4.5} fill={couleur} />
    <path d="M-34,20 L34,20 C34,32 -34,32 -34,20 Z" fill={couleur} />
  </svg>
);

/** Carte de visite Classic Burger 06 (noir et or). */
export const Carte: React.FC<{largeur?: number; brillance?: number}> = ({largeur = 420, brillance = 0}) => {
  const h = largeur * 0.58;
  return (
    <div
      style={{
        width: largeur,
        height: h,
        borderRadius: largeur * 0.04,
        background: 'linear-gradient(135deg, #1a1820 0%, #050407 60%, #15121a 100%)',
        border: `${Math.max(2, largeur * 0.008)}px solid ${OR}`,
        boxShadow: `0 ${largeur * 0.04}px ${largeur * 0.1}px rgba(0,0,0,0.6), inset 0 0 ${largeur * 0.08}px rgba(232,181,74,0.25)`,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Montserrat, sans-serif',
      }}
    >
      <div style={{position: 'absolute', left: largeur * 0.06, top: h * 0.14}}>
        <LogoBurger taille={largeur * 0.26} />
      </div>
      <div style={{position: 'absolute', left: largeur * 0.38, top: h * 0.16, color: '#ffe3a1', fontWeight: 900, fontSize: largeur * 0.085, lineHeight: 1.05, letterSpacing: largeur * 0.004}}>
        CLASSIC
        <br />
        BURGER <span style={{color: OR}}>06</span>
      </div>
      <div style={{position: 'absolute', left: largeur * 0.38, top: h * 0.6, color: OR, fontWeight: 800, fontSize: largeur * 0.06, letterSpacing: largeur * 0.003}}>07 43 32 18 47</div>
      <div style={{position: 'absolute', left: largeur * 0.38, top: h * 0.78, color: '#bfae8a', fontWeight: 600, fontSize: largeur * 0.038}}>classicburger06.fr</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.05, background: `linear-gradient(90deg, #a87b25, #ffe08a, #a87b25)`}} />
      {/* reflet brillant */}
      <div style={{position: 'absolute', top: -h, left: -largeur + brillance * largeur * 2.4, width: largeur * 0.3, height: h * 3, background: 'linear-gradient(90deg, transparent, rgba(255,240,200,0.55), transparent)', transform: 'rotate(25deg)'}} />
    </div>
  );
};

/** Version holographique de la carte : flottante, translucide, scanlines, glitch, halo doré. */
export const CarteHolo: React.FC<{frame: number; largeur?: number; rotY?: number; rotX?: number; apparition?: number}> = ({
  frame,
  largeur = 620,
  rotY = 0,
  rotX = 0,
  apparition = 1,
}) => {
  const glitch = random(`cg${Math.floor(frame / 3)}`) > 0.9 ? (random(`cgx${frame}`) - 0.5) * 24 : 0;
  const h = largeur * 0.58;
  return (
    <div style={{perspective: 1400, width: largeur, height: h}}>
      <div
        style={{
          width: largeur,
          height: h,
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) translateX(${glitch}px) scale(${0.3 + 0.7 * apparition})`,
          transformStyle: 'preserve-3d',
          position: 'relative',
          opacity: Math.min(1, apparition * 1.4) * (0.88 + 0.12 * Math.sin(frame * 1.7)),
          filter: `drop-shadow(0 0 18px ${OR}) drop-shadow(0 0 50px rgba(232,181,74,0.6))`,
        }}
      >
        {/* calques de profondeur (épaisseur holographique) */}
        {[3, 2, 1].map((k) => (
          <div key={k} style={{position: 'absolute', inset: 0, transform: `translateZ(${-k * 10}px)`, border: `2px solid rgba(232,181,74,${0.35 / k})`, borderRadius: largeur * 0.04}} />
        ))}
        <div style={{position: 'absolute', inset: 0, opacity: 0.9, mixBlendMode: 'screen'}}>
          <Carte largeur={largeur} brillance={((frame % 60) / 60) * 1.2} />
        </div>
        <div style={{position: 'absolute', inset: 0, borderRadius: largeur * 0.04, background: 'linear-gradient(180deg, rgba(255,220,140,0.25), rgba(255,180,60,0.05))'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: largeur * 0.04,
            background: 'repeating-linear-gradient(0deg, rgba(255,230,160,0.18) 0 2px, transparent 2px 7px)',
            backgroundPositionY: frame * 3,
          }}
        />
        {/* coins lumineux */}
        {[
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ].map(([cx, cy], i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: cx ? undefined : -8,
              right: cx ? -8 : undefined,
              top: cy ? undefined : -8,
              bottom: cy ? -8 : undefined,
              width: 40,
              height: 40,
              borderLeft: cx ? undefined : `5px solid #fff3c4`,
              borderRight: cx ? `5px solid #fff3c4` : undefined,
              borderTop: cy ? undefined : `5px solid #fff3c4`,
              borderBottom: cy ? `5px solid #fff3c4` : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );
};

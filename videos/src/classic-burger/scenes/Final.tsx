import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {CarteHolo, LogoBurger} from '../decors/Carte';

const OR = '#e8b54a';
const OR_CLAIR = '#ffe3a1';

const Icone: React.FC<{type: 'tel' | 'snap' | 'insta' | 'tiktok' | 'web'}> = ({type}) => {
  const s = {fill: 'none', stroke: '#0b0a0e', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={64} height={64} viewBox="0 0 64 64">
      <circle cx={32} cy={32} r={30} fill="url(#icoOr)" />
      <defs>
        <linearGradient id="icoOr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1c0" />
          <stop offset="0.5" stopColor={OR} />
          <stop offset="1" stopColor="#8a6a22" />
        </linearGradient>
      </defs>
      {type === 'tel' && <path d="M22,16 l8,0 l3,9 l-5,4 c2,5 5,8 10,10 l4,-5 l9,3 l0,8 c-14,2 -32,-14 -29,-29 z" {...s} fill="#0b0a0e" />}
      {type === 'snap' && <path d="M32,15 c-8,0 -12,6 -12,13 l0,5 l-4,1 l4,3 c-2,5 -5,7 -8,8 c3,2 6,2 8,3 c2,3 7,2 12,4 c5,-2 10,-1 12,-4 c2,-1 5,-1 8,-3 c-3,-1 -6,-3 -8,-8 l4,-3 l-4,-1 l0,-5 c0,-7 -4,-13 -12,-13 z" {...s} />}
      {type === 'insta' && (
        <g {...s}>
          <rect x={17} y={17} width={30} height={30} rx={9} />
          <circle cx={32} cy={32} r={7} />
          <circle cx={41} cy={23} r={1.5} fill="#0b0a0e" />
        </g>
      )}
      {type === 'tiktok' && <path d="M35,16 l0,24 a7,7 0 1 1 -7,-7 M35,16 c1,6 5,9 11,10" {...s} />}
      {type === 'web' && (
        <g {...s}>
          <circle cx={32} cy={32} r={14} />
          <ellipse cx={32} cy={32} rx={6} ry={14} />
          <path d="M18,32 l28,0 M20,25 l24,0 M20,39 l24,0" />
        </g>
      )}
    </svg>
  );
};

const CONTACTS: {type: 'tel' | 'snap' | 'insta' | 'tiktok' | 'web'; label: string; valeur: string}[] = [
  {type: 'tel', label: 'Téléphone', valeur: '07 43 32 18 47'},
  {type: 'snap', label: 'Snapchat', valeur: 'CLASSICBURGER06'},
  {type: 'insta', label: 'Instagram', valeur: 'CLASSICBURGER06'},
  {type: 'tiktok', label: 'TikTok', valeur: 'CLASSICBURGER.06'},
  {type: 'web', label: 'Site', valeur: 'classicburger06.fr'},
];

export const DEBUT_CONTACTS = 70; // frames après le début du final

/** Final publicitaire noir et or. */
export const Final: React.FC = () => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const entree = spring({frame: f, fps, config: {damping: 14, stiffness: 80}});
  const zoom = interpolate(f, [0, durationInFrames], [1.12, 1], {easing: Easing.out(Easing.cubic)});
  const titre = spring({frame: f - 12, fps, config: {damping: 200}});
  const sousTitre = spring({frame: f - 30, fps, config: {damping: 200}});
  const brillance = interpolate(f % 75, [0, 40], [-0.3, 1.3], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: '#030204', overflow: 'hidden', transform: `scale(${zoom})`}}>
      {/* rayons de lumière tournants */}
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 22%, rgba(232,181,74,0.16) 0deg 6deg, transparent 6deg 18deg)`,
          maskImage: 'radial-gradient(circle at 50% 22%, black 0%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 22%, black 0%, transparent 70%)',
          opacity: entree,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 22%, rgba(232,181,74,0.45) 0%, rgba(120,80,20,0.15) 30%, transparent 60%)'}} />
      {/* sol réfléchissant doré */}
      <AbsoluteFill style={{top: 1700, background: 'linear-gradient(180deg, rgba(232,181,74,0.25), transparent)', filter: 'blur(10px)'}} />
      {/* particules dorées */}
      {new Array(90).fill(0).map((_, i) => {
        const x = random(`fx${i}`) * 1080;
        const v = 1 + random(`fv${i}`) * 3;
        const y = 1920 - ((random(`fy${i}`) * 1920 + f * v * 2) % 2000);
        const s = 2 + random(`fs${i}`) * 6;
        return <div key={i} style={{position: 'absolute', left: x + Math.sin(f / 20 + i) * 20, top: y, width: s, height: s, borderRadius: '50%', background: OR_CLAIR, boxShadow: `0 0 ${s * 3}px ${OR}`, opacity: 0.3 + 0.7 * random(`fo${i}`)}} />;
      })}

      {/* logo */}
      <div style={{position: 'absolute', top: 150, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${entree}) rotate(${(1 - entree) * -20}deg)`, filter: `drop-shadow(0 0 30px ${OR})`}}>
        <LogoBurger taille={280} />
      </div>
      {/* titre or */}
      <div
        style={{
          position: 'absolute',
          top: 460,
          width: '100%',
          textAlign: 'center',
          fontFamily: 'Montserrat',
          fontWeight: 900,
          fontSize: 118,
          lineHeight: 1,
          letterSpacing: 4,
          backgroundImage: `linear-gradient(100deg, #8a6a22 ${brillance * 100 - 30}%, #fff6d8 ${brillance * 100}%, ${OR} ${brillance * 100 + 15}%, #a87b25 100%)`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          opacity: titre,
          transform: `translateY(${(1 - titre) * 60}px)`,
          filter: 'drop-shadow(0 6px 20px rgba(232,181,74,0.45))',
        }}
      >
        CLASSIC
        <br />
        BURGER 06
      </div>
      <div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center', fontFamily: 'Inter', fontWeight: 600, fontSize: 40, color: OR_CLAIR, letterSpacing: 3, opacity: sousTitre, transform: `translateY(${(1 - sousTitre) * 30}px)`}}>
        Cartes de visite disponibles
        <br />
        <span style={{color: OR, fontWeight: 600}}>dès maintenant</span>
      </div>
      {/* carte holographique */}
      <div style={{position: 'absolute', top: 860, left: 540 - 230, opacity: sousTitre}}>
        <CarteHolo frame={f} largeur={460} rotY={Math.sin(f / 30) * 22} rotX={Math.cos(f / 40) * 6} apparition={sousTitre} />
      </div>
      {/* coordonnées */}
      <div style={{position: 'absolute', top: 1170, left: 110, right: 110, display: 'flex', flexDirection: 'column', gap: 22}}>
        {CONTACTS.map((c, i) => {
          const s = spring({frame: f - DEBUT_CONTACTS - i * 9, fps, config: {damping: 16, stiffness: 120}});
          return (
            <div key={c.type} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: s, transform: `translateX(${(1 - s) * (i % 2 ? 160 : -160)}px)`}}>
              <div style={{filter: `drop-shadow(0 0 12px ${OR})`}}>
                <Icone type={c.type} />
              </div>
              <div style={{display: 'flex', flexDirection: 'column'}}>
                <span style={{fontFamily: 'Inter', fontSize: 26, color: '#bfae8a', letterSpacing: 4, textTransform: 'uppercase'}}>{c.label}</span>
                <span style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 50, color: OR_CLAIR, letterSpacing: 1, textShadow: '0 0 18px rgba(232,181,74,0.5)'}}>{c.valeur}</span>
              </div>
            </div>
          );
        })}
      </div>
      {/* cadre doré */}
      <AbsoluteFill style={{margin: 40, border: `3px solid rgba(232,181,74,${0.6 * entree})`, borderRadius: 30, boxShadow: `inset 0 0 40px rgba(232,181,74,${0.2 * entree})`}} />
    </AbsoluteFill>
  );
};

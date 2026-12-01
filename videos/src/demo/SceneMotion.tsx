import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Circle, Star, Triangle} from '@remotion/shapes';
import {evolvePath} from '@remotion/paths';
import {couleurs, polices} from '../theme';

const COURBE = 'M 80 700 C 300 200, 500 1100, 700 500 S 950 300, 1000 650';

const Stat: React.FC<{valeur: number; suffixe: string; label: string; delai: number}> = ({valeur, suffixe, label, delai}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delai, fps, config: {damping: 200}});
  const n = Math.round(interpolate(s, [0, 1], [0, valeur]));
  return (
    <div style={{opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`, textAlign: 'center'}}>
      <div style={{fontFamily: polices.titre, fontWeight: 900, fontSize: 130, color: couleurs.blanc}}>
        {n}
        <span style={{color: couleurs.or}}>{suffixe}</span>
      </div>
      <div style={{fontFamily: polices.texte, fontSize: 38, color: '#b9c2ff', letterSpacing: 4, textTransform: 'uppercase'}}>{label}</div>
    </div>
  );
};

export const SceneMotion: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const trace = interpolate(frame, [0, fps * 2], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const {strokeDasharray, strokeDashoffset} = evolvePath(trace, COURBE);
  const pop = (d: number) => spring({frame: frame - d, fps, config: {damping: 10, mass: 0.5}});

  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${couleurs.encre}, ${couleurs.nuit} 70%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', top: 0}}>
        <defs>
          <linearGradient id="g" x1="0" x2="1">
            <stop offset="0" stopColor={couleurs.cyan} />
            <stop offset="1" stopColor={couleurs.violet} />
          </linearGradient>
        </defs>
        <path d={COURBE} fill="none" stroke="url(#g)" strokeWidth={14} strokeLinecap="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
      </svg>

      <div style={{position: 'absolute', left: 120, top: 380, transform: `scale(${pop(8)}) rotate(${frame * 2}deg)`}}>
        <Star points={5} innerRadius={40} outerRadius={90} fill={couleurs.or} />
      </div>
      <div style={{position: 'absolute', right: 140, top: 300, transform: `scale(${pop(14)})`}}>
        <Circle radius={70} fill="none" stroke={couleurs.cyan} strokeWidth={10} />
      </div>
      <div style={{position: 'absolute', right: 200, top: 820, transform: `scale(${pop(20)}) rotate(${-frame * 1.5}deg)`}}>
        <Triangle length={130} direction="up" fill={couleurs.violet} />
      </div>

      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 40, paddingTop: 150}}>
        <Stat valeur={100} suffixe="%" label="généré par le code" delai={20} />
        <Stat valeur={30} suffixe=" i/s" label="images par seconde" delai={32} />
        <Stat valeur={0} suffixe=" €" label="service payant" delai={44} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

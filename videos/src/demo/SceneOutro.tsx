import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Trail} from '@remotion/motion-blur';
import {couleurs, polices} from '../theme';

const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 90}});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          fontFamily: polices.titre,
          fontWeight: 900,
          fontSize: 190,
          color: couleurs.blanc,
          transform: `translateX(${interpolate(s, [0, 1], [-900, 0])}px) scale(${interpolate(s, [0, 1], [0.6, 1])})`,
          textShadow: `0 0 60px ${couleurs.bleu}`,
        }}
      >
        V06
      </div>
    </AbsoluteFill>
  );
};

export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cta = spring({frame: frame - 25, fps, config: {damping: 200}});
  const halo = interpolate(Math.sin(frame / 10), [-1, 1], [0.4, 0.8]);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${couleurs.encre}, ${couleurs.nuit} 65%)`}}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: 620, height: 620, borderRadius: '50%', border: `4px solid ${couleurs.cyan}`, opacity: halo * cta, transform: `scale(${0.8 + cta * 0.2})`}} />
      </AbsoluteFill>
      {/* Effet de traînée (motion blur) sur l'entrée du logo */}
      <Trail layers={8} lagInFrames={0.6} trailOpacity={0.6}>
        <Logo />
      </Trail>
      <div
        style={{
          position: 'absolute',
          top: 1260,
          width: '100%',
          textAlign: 'center',
          fontFamily: polices.texte,
          fontWeight: 600,
          fontSize: 54,
          color: couleurs.or,
          letterSpacing: 6,
          opacity: cta,
          transform: `translateY(${interpolate(cta, [0, 1], [40, 0])}px)`,
        }}
      >
        À VOUS DE JOUER
      </div>
    </AbsoluteFill>
  );
};

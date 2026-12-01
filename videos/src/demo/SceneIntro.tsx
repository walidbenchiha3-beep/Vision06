import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {couleurs, polices} from '../theme';

/** Fond « aurora » : blobs lumineux déplacés par du bruit de Perlin. */
const Aurora: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const blobs = [couleurs.bleu, couleurs.violet, couleurs.cyan, couleurs.bleu];
  return (
    <AbsoluteFill style={{background: couleurs.nuit, overflow: 'hidden'}}>
      {blobs.map((c, i) => {
        const x = (noise3D('x', i, 0, frame / 160) * 0.5 + 0.5) * width;
        const y = (noise3D('y', i, 0, frame / 160) * 0.5 + 0.5) * height;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - 450,
              top: y - 450,
              width: 900,
              height: 900,
              borderRadius: '50%',
              background: c,
              filter: 'blur(160px)',
              opacity: 0.55,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lettres = 'VISION06'.split('');
  const sousTitre = spring({frame: frame - 28, fps, config: {damping: 200}});
  const ligne = interpolate(frame, [20, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = interpolate(frame, [0, 150], [1.08, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill>
      <Aurora />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `scale(${zoom})`}}>
        <div style={{display: 'flex', fontFamily: polices.titre, fontWeight: 900, fontSize: 170, color: couleurs.blanc}}>
          {lettres.map((l, i) => {
            const s = spring({frame: frame - i * 3, fps, config: {damping: 12, stiffness: 120, mass: 0.6}});
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  transform: `translateY(${interpolate(s, [0, 1], [140, 0])}px) rotate(${interpolate(s, [0, 1], [18, 0])}deg)`,
                  opacity: s,
                  textShadow: `0 0 40px ${couleurs.cyan}88`,
                }}
              >
                {l}
              </span>
            );
          })}
        </div>
        <div style={{width: 640 * ligne, height: 6, borderRadius: 3, marginTop: 20, background: `linear-gradient(90deg, ${couleurs.cyan}, ${couleurs.violet})`}} />
        <div
          style={{
            marginTop: 40,
            fontFamily: polices.texte,
            fontSize: 46,
            letterSpacing: 14,
            textTransform: 'uppercase',
            color: couleurs.blanc,
            opacity: sousTitre,
            transform: `translateY(${interpolate(sousTitre, [0, 1], [30, 0])}px)`,
          }}
        >
          Studio vidéo
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

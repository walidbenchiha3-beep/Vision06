import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {polices} from '../../theme';

/** Sous-titre mot à mot, synchronisé approximativement sur la durée de la voix. */
export const SousTitre: React.FC<{texte: string; dureeVoix: number; debut?: number}> = ({
  texte,
  dureeVoix,
  debut = 0,
}) => {
  const frame = useCurrentFrame() - debut;
  const {fps} = useVideoConfig();
  const mots = texte.split(' ');
  const parMot = (dureeVoix * fps) / mots.length;
  const entree = spring({frame, fps, config: {damping: 200}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom: 260,
        textAlign: 'center',
        fontFamily: polices.texte,
        fontWeight: 600,
        fontSize: 52,
        lineHeight: 1.3,
        color: 'white',
        textShadow: '0 4px 24px rgba(0,0,0,0.8)',
        opacity: entree,
        transform: `translateY(${interpolate(entree, [0, 1], [30, 0])}px)`,
      }}
    >
      {mots.map((mot, i) => {
        const actif = frame >= i * parMot;
        return (
          <span key={i} style={{opacity: actif ? 1 : 0.35, transition: 'none'}}>
            {mot}{' '}
          </span>
        );
      })}
    </div>
  );
};

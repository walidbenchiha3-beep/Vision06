import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Logo3D} from '../components/three/Logo3D';
import {couleurs, polices} from '../theme';

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const titre = interpolate(frame, [15, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: couleurs.nuit}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 45, position: [0, 1, 11]}} gl={{antialias: true}}>
        <Logo3D />
      </ThreeCanvas>
      <div
        style={{
          position: 'absolute',
          top: 220,
          width: '100%',
          textAlign: 'center',
          fontFamily: polices.titre,
          fontWeight: 800,
          fontSize: 76,
          color: couleurs.blanc,
          opacity: titre,
          letterSpacing: interpolate(titre, [0, 1], [24, 2]),
          whiteSpace: 'nowrap',
        }}
      >
        LA 3D EN TEMPS RÉEL
      </div>
    </AbsoluteFill>
  );
};

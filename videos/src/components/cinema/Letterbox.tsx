import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

/** Bandes noires cinéma qui entrent et sortent en douceur. */
export const Letterbox: React.FC<{hauteur?: number}> = ({hauteur = 110}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = interpolate(frame, [0, 20, durationInFrames - 20, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const h = hauteur * p;
  const bande: React.CSSProperties = {position: 'absolute', left: 0, right: 0, height: h, background: '#000'};
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{...bande, top: 0}} />
      <div style={{...bande, bottom: 0}} />
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/** Grain de pellicule animé (SVG feTurbulence, piloté par la frame). */
export const Grain: React.FC<{opacite?: number}> = ({opacite = 0.09}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: opacite}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 60} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

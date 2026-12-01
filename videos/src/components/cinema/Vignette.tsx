import React from 'react';
import {AbsoluteFill} from 'remotion';

/** Vignettage : assombrit les bords de l'image. */
export const Vignette: React.FC<{force?: number}> = ({force = 0.75}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${force}) 100%)`,
    }}
  />
);

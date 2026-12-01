import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

/**
 * Fuite de lumière (light leak) façon pellicule, en CSS pur (pas de WebGPU requis,
 * fonctionne dans tous les rendus). À placer dans un <TransitionSeries.Overlay>.
 * Monte pendant la 1re moitié, redescend pendant la 2nde.
 */
export const LightLeak: React.FC<{seed?: number; teinte?: number}> = ({seed = 0, teinte = 28}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames - 1);
  const intensite = interpolate(p, [0, 0.5, 1], [0, 1, 0], {easing: Easing.inOut(Easing.sin)});
  const taches = [0, 1, 2].map((i) => {
    const x0 = random(`lx${seed}-${i}`) * width;
    const y0 = random(`ly${seed}-${i}`) * height;
    return {
      x: x0 + interpolate(p, [0, 1], [-250, 250]) * (i % 2 ? 1 : -1),
      y: y0 + interpolate(p, [0, 1], [150, -150]),
      r: 700 + random(`lr${seed}-${i}`) * 600,
      h: teinte + i * 18,
    };
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: intensite * 0.7}}>
      {taches.map((t, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: t.x - t.r,
            top: t.y - t.r,
            width: t.r * 2,
            height: t.r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, hsla(${t.h},100%,70%,0.95) 0%, hsla(${t.h + 10},100%,55%,0.5) 35%, transparent 70%)`,
            filter: 'blur(40px)',
          }}
        />
      ))}
      <AbsoluteFill style={{background: `hsla(${teinte},100%,60%,${0.12 * intensite})`}} />
    </AbsoluteFill>
  );
};

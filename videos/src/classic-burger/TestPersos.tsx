import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Momo} from './persos/Momo';
import {Lina} from './persos/Lina';
import {Rue, SOL_Y} from './decors/Rue';

export const TestPersos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Rue cam={{x: f * 4, zoom: 1}}>
        <div style={{position: 'absolute', left: 120 + f * 4, top: SOL_Y - 640 + 40, width: 330, height: 660}}>
          <Momo pose={{marche: f / 4, sourire: 0.5, respiration: f}} />
        </div>
        <div style={{position: 'absolute', left: 430 + f * 4, top: SOL_Y - 700 + 40, width: 350, height: 700}}>
          <Lina pose={{marche: f / 4 + 1.5, sourire: 0.2, respiration: f, regard: {x: -0.4, y: 0}}} />
        </div>
      </Rue>
    </AbsoluteFill>
  );
};

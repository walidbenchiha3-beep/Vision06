import React from 'react';
import {Composition, Folder} from 'remotion';
import {Demo, calculerDemo} from './demo/Demo';
import {Scene3D} from './demo/Scene3D';

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Vision06">
      {/* Format vertical 9:16 — idéal iPhone, Reels, TikTok, Shorts */}
      <Composition
        id="Demo"
        component={Demo}
        durationInFrames={480}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{manifest: null, durees: {}}}
        calculateMetadata={calculerDemo}
      />
      <Composition id="Test3D" component={Scene3D} durationInFrames={90} fps={30} width={1080} height={1920} />
    </Folder>
  </>
);

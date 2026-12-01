import React from 'react';
import {Composition, Folder} from 'remotion';
import {Demo, calculerDemo} from './demo/Demo';
import {Scene3D} from './demo/Scene3D';
import {TestPersos} from './classic-burger/TestPersos';
import {ClassicBurger, calculerCB} from './classic-burger/ClassicBurger';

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
    <Folder name="ClassicBurger">
      <Composition id="ClassicBurger06" component={ClassicBurger} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{dialogues: null}} calculateMetadata={calculerCB} />
      <Composition id="CB-TestPersos" component={TestPersos} durationInFrames={60} fps={30} width={1080} height={1920} />
    </Folder>
  </>
);

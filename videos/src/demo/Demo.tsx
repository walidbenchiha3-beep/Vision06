import React from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming, springTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {Grain, LightLeak, Letterbox, SousTitre, Vignette} from '../components/cinema';
import {SceneIntro} from './SceneIntro';
import {Scene3D} from './Scene3D';
import {SceneMotion} from './SceneMotion';
import {SceneOutro} from './SceneOutro';
import {DEBUT_VOIX, SCENES, TRANSITION, type DemoProps, type Manifest} from './types';

const FPS = 30;
const DUREE_PAR_DEFAUT = 4 * FPS;

/** Ajuste la durée de chaque scène à la longueur de sa voix off. */
export const calculerDemo: CalculateMetadataFunction<DemoProps> = async ({props}) => {
  let manifest: Manifest | null = null;
  try {
    const res = await fetch(staticFile('audio/demo/manifest.json'));
    if (res.ok) manifest = (await res.json()) as Manifest;
  } catch {
    manifest = null; // pas encore de voix générées : durées par défaut
  }
  const durees: Record<string, number> = {};
  for (const id of SCENES) {
    const voix = manifest?.[id]?.duree;
    durees[id] = voix ? Math.max(Math.ceil((voix + 1.3) * FPS) + DEBUT_VOIX + TRANSITION, 3 * FPS) : DUREE_PAR_DEFAUT;
  }
  const total = SCENES.reduce((s, id) => s + durees[id], 0) - 2 * TRANSITION; // 2 transitions (l'overlay ne raccourcit pas)
  return {durationInFrames: total, props: {...props, manifest, durees}};
};

const AvecVoix: React.FC<{id: string; manifest: Manifest | null; children: React.ReactNode}> = ({id, manifest, children}) => {
  const voix = manifest?.[id];
  return (
    <AbsoluteFill>
      {children}
      {voix ? (
        <Sequence from={DEBUT_VOIX} layout="none" name={`Voix ${id}`}>
          <Audio src={staticFile(voix.fichier)} />
          <SousTitre texte={voix.texte} dureeVoix={voix.duree} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

/** Musique d'ambiance générée par FFmpeg (scripts/ambiance.sh), en fondu. */
const Ambiance: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <Audio
      src={staticFile('audio/ambiance.wav')}
      volume={(f) => interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 0.35, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
    />
  );
};

export const Demo: React.FC<DemoProps> = ({manifest, durees}) => {
  const d = (id: string) => durees[id] ?? DUREE_PAR_DEFAUT;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Intro" durationInFrames={d('intro')}>
          <AvecVoix id="intro" manifest={manifest}>
            <SceneIntro />
          </AvecVoix>
        </TransitionSeries.Sequence>
        <TransitionSeries.Overlay durationInFrames={40}>
          <LightLeak seed={3} teinte={25} />
        </TransitionSeries.Overlay>
        <TransitionSeries.Sequence name="3D" durationInFrames={d('trois-d')}>
          <AvecVoix id="trois-d" manifest={manifest}>
            <Scene3D />
          </AvecVoix>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({direction: 'from-bottom'})}
          timing={springTiming({config: {damping: 200}, durationInFrames: TRANSITION})}
        />
        <TransitionSeries.Sequence name="Motion design" durationInFrames={d('motion')}>
          <AvecVoix id="motion" manifest={manifest}>
            <SceneMotion />
          </AvecVoix>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={clockWipe({width: 1080, height: 1920})} timing={linearTiming({durationInFrames: TRANSITION})} />
        <TransitionSeries.Sequence name="Outro" durationInFrames={d('outro')}>
          <AvecVoix id="outro" manifest={manifest}>
            <SceneOutro />
          </AvecVoix>
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Couche « look cinéma » appliquée sur toute la vidéo */}
      <Vignette />
      <Grain />
      <Letterbox hauteur={70} />
      <Ambiance />
    </AbsoluteFill>
  );
};


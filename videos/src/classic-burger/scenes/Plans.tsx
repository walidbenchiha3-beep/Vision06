import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ThreeCanvas} from '@remotion/three';
import {Rue, SOL_Y} from '../decors/Rue';
import {Kangoo} from '../decors/Kangoo';
import {Carte, CarteHolo, LogoBurger} from '../decors/Carte';
import {CameraVol, Ville3D} from '../decors/Ville3D';
import {Momo} from '../persos/Momo';
import {Lina} from '../persos/Lina';
import type {Pose} from '../persos/rig';
import type {Dialogues} from '../types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);

/** Valeurs de bouche pour une réplique donnée (0 hors réplique). */
export const useBouche = (d: Dialogues | null, id: string, debut: number) => {
  const f = useCurrentFrame();
  const l = d?.[id];
  const i = f - debut;
  if (!l || i < 0 || i >= l.bouche.length) return {o: 0, w: 0, s: 0};
  return l.bouche[i];
};

/** Clignement naturel des yeux (déterministe). */
export const clignement = (f: number, seed: string, base = 1) => {
  const periode = 70 + Math.floor(random(seed) * 40);
  const p = (f + Math.floor(random(seed + 'o') * periode)) % periode;
  const c = p < 3 ? p / 3 : p < 6 ? 1 - (p - 3) / 3 : 0;
  return base * (1 - c);
};

/** Caméra à l'épaule : léger tremblement organique. */
const tremble = (f: number, force = 1) => ({
  x: noise2D('cx', f / 40, 0) * 10 * force,
  y: noise2D('cy', 0, f / 40) * 8 * force,
  r: noise2D('cr', f / 60, 1) * 0.5 * force,
});

const Plan: React.FC<{children: React.ReactNode; zoom?: [number, number]; origine?: string; force?: number; panX?: [number, number]}> = ({
  children,
  zoom = [1, 1],
  origine = '50% 50%',
  force = 1,
  panX = [0, 0],
}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(f, [0, durationInFrames], [0, 1], {...clamp, easing: ease});
  const z = zoom[0] + (zoom[1] - zoom[0]) * t;
  const px = panX[0] + (panX[1] - panX[0]) * t;
  const s = tremble(f, force);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${s.x + px}px,${s.y}px) rotate(${s.r}deg) scale(${z})`, transformOrigin: origine}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Positionne un personnage (viewBox 500×1000) : x = gauche, pieds à piedsY, hauteur en px. */
const Perso: React.FC<{x: number; piedsY: number; hauteur: number; children: React.ReactNode; miroir?: boolean}> = ({x, piedsY, hauteur, children, miroir}) => (
  <div style={{position: 'absolute', left: x, top: piedsY - hauteur * 0.985, width: hauteur / 2, height: hauteur, transform: miroir ? 'scaleX(-1)' : undefined}}>{children}</div>
);

// ------------------------------------------------------------------ PLAN 1 : vue aérienne 3D
export const PlanAerien: React.FC = () => {
  const {width, height, durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} camera={{fov: 55, position: [0, 30, 20]}}>
        <CameraVol de={[6, 26, 22]} a={[0.6, 5, 4]} cibleDe={[0, 0, -12]} cibleA={[0, 3.5, -14]} duree={durationInFrames} />
        <Ville3D voitures={45} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,79,216,0.12), transparent 40%, rgba(56,225,255,0.1))', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ PLAN 2 & 3 : la promenade
export const PlanPromenade: React.FC<{serre?: boolean; offset?: number}> = ({serre, offset = 0}) => {
  const f = useCurrentFrame() + offset;
  const marche = f / 3.6;
  const xM = (serre ? -260 : 40) + f * 5.2;
  const camX = serre ? xM - 260 : f * 3.2;
  return (
    <Plan zoom={serre ? [1.7, 1.85] : [1, 1.06]} origine={`50% ${SOL_Y}px`} force={serre ? 1.4 : 0.8}>
      <Rue cam={{x: camX, zoom: 1}}>
        <Perso x={xM} piedsY={SOL_Y + 40} hauteur={640}>
          <Momo pose={{marche, sourire: 0.45, respiration: f, regard: {x: 0.5, y: 0}, paupiere: clignement(f, 'mp'), teteTourne: 0.25, bouche: {o: 0, w: 0, s: 0}}} />
        </Perso>
        <Perso x={xM + 300} piedsY={SOL_Y + 34} hauteur={700}>
          <Lina pose={{marche: marche + Math.PI, sourire: 0.25, respiration: f, regard: {x: -0.5, y: 0}, paupiere: clignement(f, 'lp'), teteTourne: -0.25}} />
        </Perso>
      </Rue>
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 4 : arrivée du Kangoo
export const PlanArrivee: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const arrivee = interpolate(f, [0, 42], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const xV = interpolate(arrivee, [0, 1], [1500, 440]);
  const vitesse = 1 - arrivee;
  const roue = -interpolate(arrivee, [0, 1], [0, 900]);
  const surprise = spring({frame: f - 20, fps, config: {damping: 12}});
  const freinage = interpolate(f, [26, 34, 46], [0, 1, 0], clamp);
  const posM: Pose = {
    marche: f < 18 ? f / 3.6 : null,
    respiration: f,
    teteTourne: 0.6 * surprise,
    regard: {x: surprise, y: 0},
    sourcilG: surprise * 0.9,
    sourcilD: surprise * 0.9,
    paupiere: clignement(f, 'm4') * (1 + 0.15 * surprise),
    sourire: 0.2 + 0.4 * surprise,
    bouche: {o: 0.45 * surprise * interpolate(f, [20, 30, 45], [0, 1, 0.4], clamp), w: -0.6, s: 0},
  };
  return (
    <Plan zoom={[0.98, 1.04]} origine={`50% ${SOL_Y}px`} force={1 + vitesse}>
      <Rue cam={{x: -100, zoom: 1}}>
        <Perso x={150} piedsY={SOL_Y + 40} hauteur={600}>
          <Momo pose={posM} />
        </Perso>
        <Perso x={-60} piedsY={SOL_Y + 30} hauteur={660}>
          <Lina pose={{respiration: f, teteTourne: 0.5 * surprise, regard: {x: surprise, y: 0}, sourcilG: 0.6 * surprise, sourcilD: 0.6 * surprise, paupiere: clignement(f, 'l4'), marche: f < 18 ? f / 3.6 + Math.PI : null}} />
        </Perso>
        <div style={{position: 'absolute', left: xV, top: SOL_Y - 300, width: 720, height: 384, filter: vitesse > 0.15 ? `blur(${vitesse * 4}px)` : undefined}}>
          {/* traînée de vitesse */}
          {vitesse > 0.1 ? <div style={{position: 'absolute', left: 300, top: 120, width: 900 * vitesse, height: 200, background: 'linear-gradient(90deg, rgba(232,181,74,0.35), transparent)', filter: 'blur(20px)'}} /> : null}
          <Kangoo roue={roue} reflet={arrivee} freinage={freinage} />
        </div>
      </Rue>
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 5 : détail logo sur la porte
export const PlanLogo: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = f / durationInFrames;
  return (
    <AbsoluteFill style={{background: '#05060f', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.8)', transform: 'scale(1.3)'}}>
        <Rue cam={{x: 300, zoom: 1}} pluie={false} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: -1250 - t * 160, top: 280, width: 2400, height: 1280, transform: `rotate(${-3 + t * 2}deg)`}}>
        <Kangoo roue={0} reflet={interpolate(f, [0, durationInFrames], [0.2, 0.9])} phares={0.4} />
      </div>
      {/* gouttes sur l'objectif */}
      {new Array(8).fill(0).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: random(`g${i}`) * 1000, top: random(`gy${i}`) * 1800, width: 30 + random(`gs${i}`) * 50, height: 30 + random(`gs${i}`) * 50, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), rgba(255,255,255,0.03) 60%)', border: '1px solid rgba(255,255,255,0.15)'}} />
      ))}
    </AbsoluteFill>
  );
};

/** Fond flou (profondeur de champ) pour les gros plans. */
const FondFlou: React.FC<{camX: number; zoom?: number; flou?: number; vanX?: number}> = ({camX, zoom = 1.4, flou = 10, vanX}) => (
  <AbsoluteFill style={{filter: `blur(${flou}px) brightness(0.85)`, transform: `scale(${zoom})`, transformOrigin: '50% 60%'}}>
    <Rue cam={{x: camX, zoom: 1}} pluie={false}>
      {vanX !== undefined ? (
        <div style={{position: 'absolute', left: vanX, top: SOL_Y - 300, width: 720, height: 384}}>
          <Kangoo roue={0} />
        </div>
      ) : null}
    </Rue>
  </AbsoluteFill>
);

/** Pluie au premier plan (gouttes floues) pour les gros plans. */
const PluieAvant: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {new Array(60).fill(0).map((_, i) => {
        const x = random(`pa${i}`) * 1080;
        const y = ((random(`pb${i}`) * 1920 + f * (50 + random(`pc${i}`) * 30)) % 2020) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 60} stroke="#cfe0ff" strokeWidth={2.2} opacity={0.3} />;
      })}
    </svg>
  );
};

// ------------------------------------------------------------------ GROS PLANS
export const GrosPlanMomo: React.FC<{
  dialogues: Dialogues | null;
  ligne: string;
  debut: number;
  humeur: 'excite' | 'fier' | 'reveur';
  zoom?: [number, number];
  enfant?: React.ReactNode;
}> = ({dialogues, ligne, debut, humeur, zoom = [1, 1.08], enfant}) => {
  const f = useCurrentFrame();
  const b = useBouche(dialogues, ligne, debut);
  const parle = b.o > 0.05;
  const reveur = humeur === 'reveur';
  const bave = reveur ? interpolate(f, [25, 60], [0, 1], clamp) : 0;
  const pose: Pose = {
    respiration: f,
    bouche: b,
    sourire: reveur ? 0.9 : humeur === 'fier' ? 0.6 : 0.5,
    sourcilG: reveur ? 0.6 : 0.7 + (parle ? 0.15 * Math.sin(f / 3) : 0),
    sourcilD: reveur ? 0.6 : 0.5 + (parle ? 0.15 * Math.sin(f / 3.5) : 0),
    paupiere: reveur ? interpolate(f, [0, 20], [1, 0.45], clamp) : clignement(f, `gm${ligne}`),
    regard: reveur ? {x: -0.2, y: -0.9} : {x: -0.45, y: 0.05},
    teteIncl: (reveur ? -6 : 0) + noise2D('ti' + ligne, f / 25, 0) * 3 + (parle ? b.o * 2 : 0),
    teteTourne: -0.2,
    bave,
  };
  return (
    <Plan zoom={zoom} origine="50% 40%" force={0.8}>
      <FondFlou camX={-120} vanX={reveur ? undefined : 600} />
      <Perso x={-260} piedsY={3260} hauteur={3200}>
        <Momo pose={pose} id={`gpm${ligne}`} />
      </Perso>
      {enfant}
      <PluieAvant />
    </Plan>
  );
};

export const GrosPlanLina: React.FC<{dialogues: Dialogues | null; ligne: string; debut: number; humeur: 'sceptique' | 'moqueuse'}> = ({dialogues, ligne, debut, humeur}) => {
  const f = useCurrentFrame();
  const b = useBouche(dialogues, ligne, debut);
  const moq = humeur === 'moqueuse';
  const pose: Pose = {
    respiration: f,
    bouche: b,
    sourire: moq ? 0.55 : -0.15,
    sourcilG: moq ? 0.7 : 0.9,
    sourcilD: moq ? -0.2 : -0.5,
    paupiere: clignement(f, `gl${ligne}`, moq ? 0.8 : 0.72),
    regard: {x: 0.5, y: moq ? 0 : 0.1},
    teteIncl: (moq ? 5 : -4) + noise2D('tl' + ligne, f / 25, 0) * 2.5,
    teteTourne: 0.25,
  };
  return (
    <Plan zoom={moq ? [1.0, 1.05] : [1.05, 1.0]} origine="50% 40%" force={0.8}>
      <FondFlou camX={-500} zoom={1.5} />
      <Perso x={moq ? -35 : -197} piedsY={moq ? 2350 : 3050} hauteur={moq ? 2300 : 2950}>
        <Lina pose={pose} id={`gpl${ligne}`} brasCroises={moq} />
      </Perso>
      <PluieAvant />
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 6b : Momo montre le Kangoo
export const PlanDeux: React.FC<{dialogues: Dialogues | null; debut: number}> = ({dialogues, debut}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBouche(dialogues, 'l1', debut);
  const geste = spring({frame: f, fps, config: {damping: 14}});
  return (
    <Plan zoom={[1.32, 1.4]} origine={`45% ${SOL_Y - 300}px`} force={1}>
      <Rue cam={{x: 0, zoom: 1}}>
        <Perso x={130} piedsY={SOL_Y + 40} hauteur={700}>
          <Lina pose={{respiration: f, teteTourne: 0.4, regard: {x: 0.9, y: 0}, paupiere: clignement(f, 'l6'), sourcilG: 0.3, sourcilD: 0.1}} />
        </Perso>
        <Perso x={430} piedsY={SOL_Y + 46} hauteur={650}>
          <Momo
            pose={{
              respiration: f,
              bouche: b,
              sourire: 0.6,
              sourcilG: 0.8,
              sourcilD: 0.8,
              teteTourne: -0.5,
              regard: {x: -0.8, y: 0},
              paupiere: clignement(f, 'm6'),
              brasD: {epaule: 8 + geste * 92, coude: 10 - geste * 20},
            }}
          />
        </Perso>
        <div style={{position: 'absolute', left: 760, top: SOL_Y - 300, width: 720, height: 384}}>
          <Kangoo roue={0} reflet={0.5 + f / 120} />
        </div>
      </Rue>
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 8 : Momo sort la carte
export const PlanCarte: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sortie = spring({frame: f - 6, fps, config: {damping: 13, stiffness: 90}});
  const brille = interpolate(f, [18, 36], [0, 1.2], clamp);
  return (
    <Plan zoom={[1.0, 1.08]} origine="50% 45%" force={1}>
      <FondFlou camX={-60} vanX={700} zoom={1.3} />
      <Perso x={-480} piedsY={2650} hauteur={2400}>
        <Momo
          id="pc"
          pose={{
            respiration: f,
            sourire: 0.75,
            sourcilG: 0.6,
            sourcilD: 0.9,
            paupiere: clignement(f, 'm8'),
            regard: {x: 0.6, y: -0.2},
            teteTourne: 0.3,
            teteIncl: -4,
            brasD: {epaule: 10 + sortie * 120, coude: 20 + sortie * 50},
          }}
          tenirCarte={
            sortie > 0.2 ? (
              <g transform="rotate(-14) translate(-40,-150)">
                <foreignObject x={-10} y={-10} width={250} height={160}>
                  <Carte largeur={230} brillance={brille} />
                </foreignObject>
              </g>
            ) : undefined
          }
        />
      </Perso>
      <PluieAvant />
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 9 : la carte devient hologramme
export const PlanTransformation: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const leve = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  const morph = interpolate(f, [14, 26], [0, 1], clamp);
  const flash = interpolate(f, [16, 20, 30], [0, 1, 0], clamp);
  const rot = interpolate(f, [0, durationInFrames], [-10, 35]);
  return (
    <AbsoluteFill style={{background: '#030208', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: 'blur(22px) brightness(0.55)', transform: 'scale(1.6)'}}>
        <Rue cam={{x: 200, zoom: 1}} pluie={false} />
      </AbsoluteFill>
      {/* faisceau volumétrique doré qui monte */}
      <div style={{position: 'absolute', left: 540 - 300, top: 300, width: 600, height: 1500, background: 'linear-gradient(0deg, rgba(232,181,74,0.55), rgba(232,181,74,0.05) 80%)', clipPath: 'polygon(42% 100%, 58% 100%, 100% 0, 0 0)', opacity: morph, mixBlendMode: 'screen'}} />
      {/* anneaux d'énergie */}
      {[0, 1, 2].map((k) => {
        const p = ((f - 14 - k * 6) / 24) % 1;
        if (f < 14 + k * 6) return null;
        return <div key={k} style={{position: 'absolute', left: 540, top: 900, width: 900 * p, height: 260 * p, marginLeft: -450 * p, marginTop: -130 * p, borderRadius: '50%', border: `${6 * (1 - p)}px solid #ffe08a`, opacity: 1 - p, boxShadow: '0 0 30px #e8b54a'}} />;
      })}
      {/* carte physique qui s'élève puis se dissout */}
      <div style={{position: 'absolute', left: 540 - 300, top: 1150 - leve * 380, opacity: 1 - morph, transform: `rotate(${(1 - leve) * -12}deg) perspective(1200px) rotateX(${(1 - leve) * 40}deg)`}}>
        <Carte largeur={600} brillance={leve * 1.2} />
      </div>
      <div style={{position: 'absolute', left: 540 - 330, top: 680, opacity: morph}}>
        <CarteHolo frame={f} largeur={660} rotY={rot} rotX={8} apparition={morph} />
      </div>
      {/* étincelles / particules */}
      {new Array(70).fill(0).map((_, i) => {
        const a = random(`ta${i}`) * Math.PI * 2;
        const v = 6 + random(`tv${i}`) * 20;
        const t = Math.max(0, f - 16);
        const r = t * v;
        const x = 540 + Math.cos(a) * r;
        const y = 860 + Math.sin(a) * r * 0.7 - t * 2;
        const s = 3 + random(`ts${i}`) * 7;
        return t > 0 ? <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff3c4', boxShadow: `0 0 ${s * 3}px #e8b54a`, opacity: Math.max(0, 1 - t / 28)}} /> : null;
      })}
      <AbsoluteFill style={{background: '#fff4d0', opacity: flash * 0.45, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** Particules holographiques flottantes. */
const PoussiereHolo: React.FC<{cx: number; cy: number; rayon: number}> = ({cx, cy, rayon}) => {
  const f = useCurrentFrame();
  return (
    <>
      {new Array(40).fill(0).map((_, i) => {
        const a = random(`ph${i}`) * Math.PI * 2 + f * 0.02 * (random(`phs${i}`) > 0.5 ? 1 : -1);
        const r = rayon * (0.4 + random(`phr${i}`) * 0.8);
        const y = cy + Math.sin(a) * r * 0.5 - ((f * (1 + random(`phv${i}`) * 2)) % 200);
        const s = 2 + random(`phz${i}`) * 5;
        return <div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * r, top: y, width: s, height: s, borderRadius: '50%', background: '#ffe9b0', boxShadow: `0 0 ${s * 3}px #e8b54a`, opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 8 + i))}} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ PLAN 10a : Momo présente l'hologramme
export const PlanPresentation: React.FC<{dialogues: Dialogues | null; debut: number}> = ({dialogues, debut}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const b = useBouche(dialogues, 'l3', debut);
  const geste = spring({frame: f, fps, config: {damping: 16}});
  return (
    <Plan zoom={[1.0, 1.06]} origine="50% 45%" force={0.9}>
      <FondFlou camX={-200} vanX={500} zoom={1.3} />
      <Perso x={-620} piedsY={2600} hauteur={2350}>
        <Momo
          id="pp"
          pose={{
            respiration: f,
            bouche: b,
            sourire: 0.65,
            sourcilG: 0.7 + 0.2 * Math.sin(f / 5),
            sourcilD: 0.8,
            paupiere: clignement(f, 'm10'),
            regard: {x: 0.7, y: -0.1},
            teteTourne: 0.35,
            teteIncl: noise2D('tp', f / 25, 0) * 3,
            brasD: {epaule: 20 + geste * 85 + Math.sin(f / 10) * 6, coude: 30 - geste * 10},
          }}
        />
      </Perso>
      <div style={{position: 'absolute', left: 470, top: 520 + Math.sin(f / 15) * 14}}>
        <CarteHolo frame={f} largeur={560} rotY={-25 + Math.sin(f / 25) * 15} rotX={6} />
      </div>
      <div style={{position: 'absolute', left: 560, top: 860, width: 380, height: 500, background: 'linear-gradient(0deg, rgba(232,181,74,0.4), transparent)', clipPath: 'polygon(30% 100%, 45% 100%, 100% 0, 0 0)', mixBlendMode: 'screen'}} />
      <PoussiereHolo cx={750} cy={700} rayon={330} />
      <PluieAvant />
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 10b : héros hologramme (Momo derrière)
export const PlanHeroHolo: React.FC<{dialogues: Dialogues | null; debut: number}> = ({dialogues, debut}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const b = useBouche(dialogues, 'l3', debut);
  const orbite = interpolate(f, [0, durationInFrames], [-30, 25], {easing: ease});
  return (
    <Plan zoom={[1.08, 1.0]} origine="50% 50%" force={0.6}>
      <FondFlou camX={-150} vanX={450} zoom={1.25} flou={8} />
      <div style={{filter: 'blur(3px)'}}>
        <Perso x={130 - orbite * 4} piedsY={2400} hauteur={1900}>
          <Momo id="ph" pose={{respiration: f, bouche: b, sourire: 0.7, sourcilG: 0.8, sourcilD: 0.8, paupiere: clignement(f, 'm10b'), regard: {x: 0, y: 0.2}, teteIncl: noise2D('th', f / 25, 0) * 3}} />
        </Perso>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(232,181,74,0.25), transparent 50%)'}} />
      <div style={{position: 'absolute', left: 540 - 420, top: 560}}>
        <CarteHolo frame={f} largeur={840} rotY={orbite} rotX={-8 + Math.sin(f / 20) * 4} />
      </div>
      <PoussiereHolo cx={540} cy={820} rayon={480} />
    </Plan>
  );
};

// ------------------------------------------------------------------ PLAN 12 : burger holographique (rêverie)
export const BurgerHolo: React.FC<{apparition: number}> = ({apparition}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 560, top: 140 + Math.sin(f / 12) * 16, transform: `scale(${apparition}) rotate(${Math.sin(f / 20) * 8}deg)`, filter: 'drop-shadow(0 0 20px #e8b54a) drop-shadow(0 0 60px #e8b54a)', opacity: apparition}}>
      <LogoBurger taille={400} couleur="#ffe08a" />
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 6px)', backgroundPositionY: f * 2, borderRadius: '50%', mixBlendMode: 'multiply'}} />
    </div>
  );
};

// ------------------------------------------------------------------ PLAN 13 : traversée de l'hologramme
export const PlanTraversee: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = f / durationInFrames;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle, #3a2a08, #030204 70%)', overflow: 'hidden'}}>
      {new Array(14).fill(0).map((_, i) => {
        const p = ((i / 14 + t * 1.6) % 1) ** 2.2;
        const s = 0.05 + p * 7;
        return (
          <div key={i} style={{position: 'absolute', left: 540, top: 960, width: 600, height: 348, marginLeft: -300, marginTop: -174, transform: `scale(${s}) rotate(${i * 7 + f * 2}deg)`, border: '3px solid #ffd77a', borderRadius: 24, opacity: Math.min(1, p * 3) * (1 - p * 0.6), boxShadow: '0 0 20px #e8b54a, inset 0 0 20px #e8b54a'}} />
        );
      })}
      {new Array(80).fill(0).map((_, i) => {
        const a = random(`sa${i}`) * Math.PI * 2;
        const d0 = random(`sd${i}`);
        const d = ((d0 + t * 2) % 1) ** 2 * 1300;
        const l = 40 + d * 0.4;
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d, top: 960 + Math.sin(a) * d, width: l, height: 3, background: 'linear-gradient(90deg, transparent, #fff1c0)', transform: `rotate(${(a * 180) / Math.PI}deg)`, transformOrigin: '0 50%', opacity: 0.8}} />;
      })}
      <AbsoluteFill style={{background: '#fff6dc', opacity: interpolate(f, [durationInFrames - 8, durationInFrames], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};

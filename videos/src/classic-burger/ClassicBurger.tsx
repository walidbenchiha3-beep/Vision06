import React from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, type CalculateMetadataFunction} from 'remotion';
import {Audio} from '@remotion/media';
import {Grain, Vignette} from '../components/cinema';
import {LightLeak} from '../components/cinema/LightLeak';
import {PLANS, REPLIQUES, type CBProps, type Dialogues} from './types';
import {
  BurgerHolo,
  GrosPlanLina,
  GrosPlanMomo,
  PlanAerien,
  PlanArrivee,
  PlanCarte,
  PlanDeux,
  PlanHeroHolo,
  PlanLogo,
  PlanPresentation,
  PlanPromenade,
  PlanTransformation,
  PlanTraversee,
} from './scenes/Plans';
import {DEBUT_CONTACTS, Final} from './scenes/Final';

export const calculerCB: CalculateMetadataFunction<CBProps> = async ({props}) => {
  let dialogues: Dialogues | null = null;
  try {
    const r = await fetch(staticFile('audio/classic-burger/dialogues.json'));
    if (r.ok) dialogues = (await r.json()) as Dialogues;
  } catch {
    dialogues = null;
  }
  return {props: {...props, dialogues}};
};

const S: React.FC<{plan: keyof typeof PLANS; children: React.ReactNode}> = ({plan, children}) => {
  const [a, b] = PLANS[plan];
  return (
    <Sequence from={a} durationInFrames={b - a} name={plan}>
      {children}
    </Sequence>
  );
};

const sfx = (n: string) => staticFile(`audio/classic-burger/sfx/${n}.wav`);

/** Sous-titres stylés, mot à mot. */
const SousTitres: React.FC<{dialogues: Dialogues | null}> = ({dialogues}) => {
  const f = useCurrentFrame();
  if (!dialogues) return null;
  const actif = Object.entries(REPLIQUES).find(([id, d]) => dialogues[id] && f >= d && f < d + dialogues[id].duree * 30 + 6);
  if (!actif) return null;
  const [id, debut] = actif;
  const l = dialogues[id];
  const mots = l.texte.split(' ');
  const t = (f - debut) / (l.duree * 30);
  const entree = interpolate(f - debut, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const nom = l.perso === 'momo' ? 'MOMO' : 'LINA';
  const couleur = l.perso === 'momo' ? '#38e1ff' : '#ff4fd8';
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: entree, transform: `translateY(${(1 - entree) * 20}px)`}}>
      <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, letterSpacing: 6, color: couleur, textShadow: `0 0 12px ${couleur}`}}>{nom}</div>
      <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 50, lineHeight: 1.25, textAlign: 'center', color: '#fff', background: 'rgba(5,6,15,0.55)', padding: '14px 26px', borderRadius: 22, border: `2px solid ${couleur}55`}}>
        {mots.map((m, i) => (
          <span key={i} style={{opacity: t >= i / mots.length - 0.02 ? 1 : 0.35, color: /classic|burger|06/i.test(m) ? '#ffd77a' : undefined}}>
            {m}{' '}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Flash / whip-pan au moment des coupes. */
const Coupes: React.FC = () => {
  const f = useCurrentFrame();
  const coupes = [45, 90, 120, 180, 210, 250, 300, 350, 390, 435, 495, 565, 635];
  let flash = 0;
  for (const c of coupes) {
    const d = f - c;
    if (d >= 0 && d < 5) flash = Math.max(flash, 1 - d / 5);
  }
  return <AbsoluteFill style={{background: 'radial-gradient(circle, rgba(255,255,255,0.5), rgba(180,220,255,0.15))', opacity: flash * 0.35, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

export const ClassicBurger: React.FC<CBProps> = ({dialogues}) => {
  const d = dialogues;
  const enDialogue = (fr: number) => Object.entries(REPLIQUES).some(([id, s]) => d?.[id] && fr >= s - 4 && fr < s + d[id].duree * 30 + 4);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <S plan="aerien"><PlanAerien /></S>
      <S plan="promenade"><PlanPromenade /></S>
      <S plan="promenadeSerre"><PlanPromenade serre offset={45} /></S>
      <S plan="arrivee"><PlanArrivee /></S>
      <S plan="logo"><PlanLogo /></S>
      <S plan="gpMomo1"><GrosPlanMomo dialogues={d} ligne="l1" debut={REPLIQUES.l1 - PLANS.gpMomo1[0]} humeur="excite" /></S>
      <S plan="deux"><PlanDeux dialogues={d} debut={REPLIQUES.l1 - PLANS.deux[0]} /></S>
      <S plan="gpLina1"><GrosPlanLina dialogues={d} ligne="l2" debut={REPLIQUES.l2 - PLANS.gpLina1[0]} humeur="sceptique" /></S>
      <S plan="carte"><PlanCarte /></S>
      <S plan="transformation"><PlanTransformation /></S>
      <S plan="presentation"><PlanPresentation dialogues={d} debut={REPLIQUES.l3 - PLANS.presentation[0]} /></S>
      <S plan="heroHolo"><PlanHeroHolo dialogues={d} debut={REPLIQUES.l3 - PLANS.heroHolo[0]} /></S>
      <S plan="gpLina2"><GrosPlanLina dialogues={d} ligne="l4" debut={REPLIQUES.l4 - PLANS.gpLina2[0]} humeur="moqueuse" /></S>
      <S plan="reveur">
        <GrosPlanMomo
          dialogues={d}
          ligne="l5"
          debut={REPLIQUES.l5 - PLANS.reveur[0]}
          humeur="reveur"
          zoom={[1, 1.25]}
          enfant={<ApparitionBurger />}
        />
      </S>
      <S plan="traversee"><PlanTraversee /></S>
      <S plan="final"><Final /></S>

      {/* fuites de lumière sur certaines coupes */}
      <Sequence from={168} durationInFrames={30}><LightLeak seed={2} teinte={40} /></Sequence>
      <Sequence from={398} durationInFrames={34}><LightLeak seed={5} teinte={35} /></Sequence>
      <Sequence from={712} durationInFrames={30}><LightLeak seed={9} teinte={42} /></Sequence>

      <Coupes />
      <SousTitres dialogues={d} />
      <Vignette force={0.65} />
      <Grain opacite={0.07} />

      {/* ---------------- AUDIO ---------------- */}
      <Audio
        src={staticFile('audio/classic-burger/musique.wav')}
        volume={(fr) => (fr >= 720 ? 0.95 : enDialogue(fr) ? 0.32 : 0.6) * interpolate(fr, [0, 10], [0, 1], {extrapolateRight: 'clamp'})}
      />
      <Sequence durationInFrames={725}>
        <Audio src={sfx('ambiance-ville')} volume={(fr) => interpolate(fr, [0, 15, 700, 724], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} />
      </Sequence>
      {Object.entries(REPLIQUES).map(([id, s]) =>
        d?.[id] ? (
          <Sequence key={id} from={s} name={`voix ${id}`}>
            <Audio src={staticFile(d[id].fichier)} volume={1} />
          </Sequence>
        ) : null,
      )}
      {[
        ['voiture-volante', 4, 0.7],
        ['voiture-volante', 52, 0.5],
        ['voiture-volante', 96, 0.4],
        ['kangoo', 120, 0.9],
        ['ting', 186, 0.7],
        ['carte', 360, 0.8],
        ['hologramme', 402, 0.85],
        ['traversee', 696, 0.9],
        ['impact', 720, 1],
        ['ting', 734, 0.6],
        ...[43, 118, 208, 348, 433, 563, 633].map((t) => ['whoosh', t, 0.35] as const),
        ...new Array(9).fill(0).map((_, i) => ['pas', 48 + i * 8, i % 2 ? 0.35 : 0.5] as const),
        ...new Array(5).fill(0).map((_, i) => ['tic', 720 + DEBUT_CONTACTS + i * 9, 0.55] as const),
      ].map(([n, t, v], i) => (
        <Sequence key={i} from={t as number} name={`sfx ${n}`}>
          <Audio src={sfx(n as string)} volume={v as number} />
        </Sequence>
      ))}
      <Sequence from={415} durationInFrames={290}>
        <Audio src={sfx('holo-boucle')} loop volume={0.18} />
      </Sequence>
    </AbsoluteFill>
  );
};

const ApparitionBurger: React.FC = () => {
  const f = useCurrentFrame();
  return <BurgerHolo apparition={interpolate(f, [8, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />;
};

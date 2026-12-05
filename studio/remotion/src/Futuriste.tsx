import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {loadFont} from '@remotion/fonts';
import gsap from 'gsap';
import * as THREE from 'three';

// Polices embarquées (public/fonts) : rendu identique, même hors ligne.
const POLICE_TITRE = 'Orbitron';
const POLICE_TEXTE = 'Rajdhani';
loadFont({family: POLICE_TITRE, url: staticFile('fonts/Orbitron.woff2'), weight: '400 900'});
loadFont({family: POLICE_TEXTE, url: staticFile('fonts/Rajdhani-500.woff2'), weight: '500'});
loadFont({family: POLICE_TEXTE, url: staticFile('fonts/Rajdhani-700.woff2'), weight: '700'});

// ---------------------------------------------------------------------------
// Paramètres d'une vidéo (remplis depuis studio/projet.json par scripts/rendu.sh)
// ---------------------------------------------------------------------------
export type Scene = {texte: string; photo?: string};
export type ProjetProps = {
  titre: string;
  sousTitre: string;
  scenes: Scene[];
  outro: string;
  voixOff?: string | null; // chemin relatif à public/, ex. "voix/voix-off.wav"
  musique?: string | null;
  volumeMusique?: number;
  dureeSecondes: number;
  couleurPrimaire: string;
  couleurSecondaire: string;
};

export const futuristeSchemaDefaults: ProjetProps = {
  titre: 'VISION 06',
  sousTitre: 'Le futur commence ici',
  scenes: [
    {texte: 'Des animations 3D générées par le code'},
    {texte: 'Vos photos, mises en scène en hologramme'},
    {texte: 'Une voix off française, synchronisée'},
  ],
  outro: 'Créé avec Claude Code',
  voixOff: null,
  musique: null,
  volumeMusique: 0.25,
  dureeSecondes: 12,
  couleurPrimaire: '#00f0ff',
  couleurSecondaire: '#ff2bd6',
};

const INTRO_S = 3;
const OUTRO_S = 2.5;

// ---------------------------------------------------------------------------
// GSAP piloté par l'horloge Remotion : la timeline est en pause et on la
// positionne à chaque image -> rendu déterministe, image par image.
// ---------------------------------------------------------------------------
const useGsapTimeline = (
  construire: (tl: gsap.core.Timeline, racine: HTMLDivElement) => void,
) => {
  const ref = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  useLayoutEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({paused: true});
      construire(tl, ref.current!);
      tlRef.current = tl;
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    tlRef.current?.seek(frame / fps, false);
  }, [frame, fps]);

  return ref;
};

const Lettres: React.FC<{texte: string}> = ({texte}) => (
  <>
    {Array.from(texte).map((c, i) => (
      <span key={i} className="lettre" style={{display: 'inline-block', whiteSpace: 'pre'}}>
        {c}
      </span>
    ))}
  </>
);

// ---------------------------------------------------------------------------
// Scène 3D Three.js
// ---------------------------------------------------------------------------
const Particules: React.FC<{couleur: string}> = ({couleur}) => {
  const frame = useCurrentFrame();
  const geometrie = useMemo(() => {
    const n = 1500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (random(`x${i}`) - 0.5) * 30;
      pos[i * 3 + 1] = (random(`y${i}`) - 0.5) * 50;
      pos[i * 3 + 2] = (random(`z${i}`) - 0.5) * 30 - 5;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geometrie} rotation={[0, frame * 0.002, 0]} position={[0, (frame * 0.01) % 10, 0]}>
      <pointsMaterial color={couleur} size={0.06} transparent opacity={0.8} sizeAttenuation />
    </points>
  );
};

const Noyau: React.FC<{c1: string; c2: string}> = ({c1, c2}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const apparition = interpolate(frame, [0, fps * 1.5], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.6)),
  });
  const pulse = 1 + Math.sin(frame / 12) * 0.04;
  return (
    <group scale={apparition * pulse} position={[0, 2.2, 0]}>
      <mesh rotation={[frame * 0.01, frame * 0.013, 0]}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial color={c1} wireframe transparent opacity={0.9} />
      </mesh>
      <mesh rotation={[-frame * 0.008, frame * 0.006, 0]}>
        <icosahedronGeometry args={[1.4, 0]} />
        <meshStandardMaterial color={c2} emissive={c2} emissiveIntensity={0.6} metalness={0.7} roughness={0.2} flatShading />
      </mesh>
      {[3.2, 3.9, 4.6].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2 + i * 0.4 + frame * 0.004 * (i + 1), frame * 0.006 * (i % 2 ? -1 : 1), 0]}>
          <torusGeometry args={[r, 0.015 + i * 0.006, 8, 160]} />
          <meshBasicMaterial color={i % 2 ? c2 : c1} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
};

const Grille: React.FC<{couleur: string}> = ({couleur}) => {
  const frame = useCurrentFrame();
  const grille = useMemo(() => new THREE.GridHelper(80, 60, couleur, couleur), [couleur]);
  return <primitive object={grille} position={[0, -6, (frame * 0.05) % (80 / 60)]} />;
};

const Scene3D: React.FC<{c1: string; c2: string}> = ({c1, c2}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{fov: 60, position: [0, 0, 14]}}
      style={{position: 'absolute', inset: 0}}
    >
      <color attach="background" args={['#03030a']} />
      <fog attach="fog" args={['#03030a', 12, 40]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 8]} intensity={80} color={c1} />
      <pointLight position={[-5, -3, 6]} intensity={60} color={c2} />
      <group rotation={[0, Math.sin(frame / 120) * 0.25, 0]}>
        <Noyau c1={c1} c2={c2} />
        <Particules couleur={c1} />
        <Grille couleur={c2} />
      </group>
    </ThreeCanvas>
  );
};

// ---------------------------------------------------------------------------
// Calques 2D
// ---------------------------------------------------------------------------
const HUD: React.FC<{c1: string}> = ({c1}) => {
  const frame = useCurrentFrame();
  const coin = (style: React.CSSProperties) => (
    <div style={{position: 'absolute', width: 90, height: 90, borderColor: c1, borderStyle: 'solid', borderWidth: 0, opacity: 0.85, ...style}} />
  );
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {coin({top: 60, left: 60, borderTopWidth: 4, borderLeftWidth: 4})}
      {coin({top: 60, right: 60, borderTopWidth: 4, borderRightWidth: 4})}
      {coin({bottom: 60, left: 60, borderBottomWidth: 4, borderLeftWidth: 4})}
      {coin({bottom: 60, right: 60, borderBottomWidth: 4, borderRightWidth: 4})}
      <div style={{position: 'absolute', top: 80, left: 170, fontFamily: POLICE_TEXTE, fontSize: 26, color: c1, letterSpacing: 6, opacity: 0.8}}>
        SYS://VISION06 · {String(frame).padStart(5, '0')}
      </div>
      <AbsoluteFill
        style={{
          background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 5px)',
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};

const Intro: React.FC<{titre: string; sousTitre: string; c1: string; c2: string}> = ({titre, sousTitre, c1, c2}) => {
  const ref = useGsapTimeline((tl, r) => {
    tl.from(r.querySelectorAll('.titre .lettre'), {
      y: 140, opacity: 0, rotateX: -90, filter: 'blur(12px)', duration: 0.7, stagger: 0.05, ease: 'back.out(2)',
    })
      .from(r.querySelector('.ligne'), {scaleX: 0, duration: 0.6, ease: 'power3.inOut'}, '-=0.3')
      .from(r.querySelector('.sous-titre'), {opacity: 0, letterSpacing: '40px', duration: 0.8, ease: 'power2.out'}, '-=0.2')
      .to(r.querySelector('.titre'), {x: 6, duration: 0.04, repeat: 5, yoyo: true, ease: 'none'}, 2.0)
      .to(r, {opacity: 0, y: -80, duration: 0.4, ease: 'power2.in'}, INTRO_S - 0.4);
  });
  return (
    <AbsoluteFill ref={ref} style={{justifyContent: 'center', alignItems: 'center', paddingTop: 700, perspective: 800}}>
      <div
        className="titre"
        style={{fontFamily: POLICE_TITRE, fontWeight: 900, fontSize: 130, color: '#fff', textAlign: 'center',
          textShadow: `0 0 20px ${c1}, 0 0 60px ${c1}, 4px 0 ${c2}`, lineHeight: 1.05, padding: '0 60px'}}
      >
        <Lettres texte={titre} />
      </div>
      <div className="ligne" style={{width: 520, height: 4, margin: '40px 0', background: `linear-gradient(90deg, ${c1}, ${c2})`, boxShadow: `0 0 20px ${c1}`}} />
      <div className="sous-titre" style={{fontFamily: POLICE_TEXTE, fontWeight: 500, fontSize: 48, color: c1, letterSpacing: 10, textTransform: 'uppercase', textAlign: 'center', padding: '0 80px'}}>
        {sousTitre}
      </div>
    </AbsoluteFill>
  );
};

const PhotoHologramme: React.FC<{src: string; c1: string; c2: string; dureeImages: number}> = ({src, c1, c2, dureeImages}) => {
  const frame = useCurrentFrame();
  const revele = interpolate(frame, [0, 30], [0, 100], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const zoom = interpolate(frame, [0, dureeImages], [1.12, 1.0]);
  const balayage = interpolate(frame % 90, [0, 90], [-10, 110]);
  const sortie = interpolate(frame, [dureeImages - 15, dureeImages], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, height: 900, opacity: sortie,
      clipPath: `inset(${50 - revele / 2}% 0 ${50 - revele / 2}% 0)`, border: `3px solid ${c1}`,
      boxShadow: `0 0 40px ${c1}88, inset 0 0 60px ${c2}55`, overflow: 'hidden', borderRadius: 12}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`, filter: 'saturate(1.15) contrast(1.05)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${c1}22, transparent 40%, ${c2}33)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 4px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: `${balayage}%`, height: 6, background: c1, boxShadow: `0 0 30px 8px ${c1}`, opacity: 0.6}} />
    </div>
  );
};

const SceneTexte: React.FC<{scene: Scene; c1: string; c2: string; dureeImages: number}> = ({scene, c1, c2, dureeImages}) => {
  const {fps} = useVideoConfig();
  const duree = dureeImages / fps;
  const ref = useGsapTimeline((tl, r) => {
    tl.from(r.querySelectorAll('.mot'), {y: 60, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out'}, 0.25)
      .from(r.querySelector('.barre'), {scaleY: 0, duration: 0.4, ease: 'power2.out'}, 0.1)
      .to(r.querySelectorAll('.mot'), {opacity: 0, y: -40, duration: 0.3, stagger: 0.03, ease: 'power2.in'}, Math.max(0.8, duree - 0.45));
  });
  const enBas = Boolean(scene.photo);
  return (
    <AbsoluteFill ref={ref}>
      {scene.photo ? <PhotoHologramme src={scene.photo} c1={c1} c2={c2} dureeImages={dureeImages} /> : null}
      <div style={{position: 'absolute', left: 110, right: 110, top: enBas ? 1300 : 1150, display: 'flex', gap: 30}}>
        <div className="barre" style={{width: 8, background: `linear-gradient(${c1}, ${c2})`, boxShadow: `0 0 20px ${c1}`, transformOrigin: 'top'}} />
        <div style={{fontFamily: POLICE_TEXTE, fontWeight: 700, fontSize: 76, lineHeight: 1.15, color: '#fff', textShadow: `0 0 18px ${c1}aa`}}>
          {scene.texte.split(' ').map((m, i) => (
            <span key={i} className="mot" style={{display: 'inline-block', marginRight: 20}}>{m}</span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{texte: string; titre: string; c1: string; c2: string}> = ({texte, titre, c1, c2}) => {
  const ref = useGsapTimeline((tl, r) => {
    tl.from(r.querySelector('.logo'), {scale: 3, opacity: 0, filter: 'blur(20px)', duration: 0.8, ease: 'expo.out'})
      .from(r.querySelector('.cta'), {opacity: 0, y: 40, duration: 0.5, ease: 'power2.out'}, '-=0.3')
      .to(r, {opacity: 0, duration: 0.4}, OUTRO_S - 0.4);
  });
  return (
    <AbsoluteFill ref={ref} style={{justifyContent: 'center', alignItems: 'center', paddingTop: 800}}>
      <div className="logo" style={{fontFamily: POLICE_TITRE, fontWeight: 900, fontSize: 110, color: '#fff', textShadow: `0 0 30px ${c2}, 0 0 80px ${c1}`, textAlign: 'center', padding: '0 60px'}}>
        {titre}
      </div>
      <div className="cta" style={{marginTop: 40, fontFamily: POLICE_TEXTE, fontSize: 44, color: c1, letterSpacing: 8, textTransform: 'uppercase', textAlign: 'center'}}>
        {texte}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Composition principale
// ---------------------------------------------------------------------------
export const Futuriste: React.FC<ProjetProps> = (p) => {
  const {fps, durationInFrames} = useVideoConfig();
  const intro = Math.round(INTRO_S * fps);
  const outro = Math.round(OUTRO_S * fps);
  const milieu = Math.max(fps, durationInFrames - intro - outro);
  const parScene = Math.floor(milieu / Math.max(1, p.scenes.length));

  return (
    <AbsoluteFill style={{backgroundColor: '#03030a'}}>
      <Scene3D c1={p.couleurPrimaire} c2={p.couleurSecondaire} />
      <Sequence durationInFrames={intro} name="Intro">
        <Intro titre={p.titre} sousTitre={p.sousTitre} c1={p.couleurPrimaire} c2={p.couleurSecondaire} />
      </Sequence>
      {p.scenes.map((s, i) => (
        <Sequence key={i} from={intro + i * parScene} durationInFrames={parScene} name={`Scène ${i + 1}`}>
          <SceneTexte scene={s} c1={p.couleurPrimaire} c2={p.couleurSecondaire} dureeImages={parScene} />
        </Sequence>
      ))}
      <Sequence from={durationInFrames - outro} durationInFrames={outro} name="Outro">
        <Outro texte={p.outro} titre={p.titre} c1={p.couleurPrimaire} c2={p.couleurSecondaire} />
      </Sequence>
      <HUD c1={p.couleurPrimaire} />
      {p.voixOff ? <Audio src={staticFile(p.voixOff)} /> : null}
      {p.musique ? <Audio src={staticFile(p.musique)} volume={p.volumeMusique ?? 0.25} /> : null}
    </AbsoluteFill>
  );
};

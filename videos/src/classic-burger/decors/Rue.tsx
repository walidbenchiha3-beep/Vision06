import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

/**
 * Rue nocturne futuriste en couches de parallaxe (ciel, skyline, voitures volantes,
 * immeubles à néons, hologrammes géants, façades, sol mouillé avec reflets, pluie).
 * camX : position horizontale de la caméra (px monde), zoom : facteur de zoom.
 */
export type CameraRue = {x: number; y?: number; zoom?: number};

const W = 1080;
const H = 1920;
const SOL = 1380; // ligne du trottoir (y écran au zoom 1)

const Couche: React.FC<{cam: CameraRue; profondeur: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  cam,
  profondeur,
  children,
  style,
}) => {
  const z = 1 + ((cam.zoom ?? 1) - 1) * profondeur;
  const tx = -cam.x * profondeur;
  const ty = -(cam.y ?? 0) * profondeur;
  return (
    <AbsoluteFill style={{transform: `translate(${tx}px,${ty}px) scale(${z})`, transformOrigin: `${W / 2}px ${SOL}px`, ...style}}>
      {children}
    </AbsoluteFill>
  );
};

type Tour = {x: number; w: number; h: number; teinte: number; fenetres: {x: number; y: number; on: number; c: string}[]; antenne: boolean};

const genTours = (seed: string, n: number, xMin: number, xMax: number, hMin: number, hMax: number, densite: number): Tour[] => {
  const tours: Tour[] = [];
  let x = xMin;
  let i = 0;
  while (x < xMax && i < n) {
    const w = 90 + random(`${seed}w${i}`) * 170;
    const h = hMin + random(`${seed}h${i}`) * (hMax - hMin);
    const fen: Tour['fenetres'] = [];
    const cols = Math.floor(w / 22);
    const rows = Math.floor(h / 30);
    for (let r = 1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = random(`${seed}f${i}-${r}-${c}`);
        if (v < densite) {
          fen.push({
            x: 8 + c * 22,
            y: r * 30,
            on: random(`${seed}o${i}-${r}-${c}`),
            c: v < densite * 0.15 ? '#ff4fd8' : v < densite * 0.4 ? '#38e1ff' : '#ffd38a',
          });
        }
      }
    }
    tours.push({x, w, h, teinte: random(`${seed}t${i}`), fenetres: fen, antenne: random(`${seed}a${i}`) > 0.5});
    x += w + 6 + random(`${seed}g${i}`) * 30;
    i++;
  }
  return tours;
};

const Skyline: React.FC<{tours: Tour[]; base: number; couleur: string; frame: number; opacite?: number}> = ({tours, base, couleur, frame, opacite = 1}) => (
  <svg width={3600} height={H} style={{position: 'absolute', left: -1260, top: 0, opacity: opacite}}>
    {tours.map((t, i) => (
      <g key={i} transform={`translate(${t.x},${base - t.h})`}>
        <rect width={t.w} height={t.h + 400} fill={couleur} />
        <rect width={t.w} height={6} fill={t.teinte > 0.5 ? '#38e1ff' : '#ff4fd8'} opacity={0.5} />
        {t.fenetres.map((f, k) => (
          <rect key={k} x={f.x} y={f.y} width={12} height={16} fill={f.c} opacity={0.25 + 0.6 * f.on * (0.8 + 0.2 * Math.sin(frame / 9 + k))} />
        ))}
        {t.antenne ? (
          <>
            <rect x={t.w / 2 - 2} y={-70} width={4} height={70} fill={couleur} />
            <circle cx={t.w / 2} cy={-72} r={6} fill="#ff3b5c" opacity={Math.sin(frame / 6 + i) > 0 ? 1 : 0.15} />
          </>
        ) : null}
      </g>
    ))}
  </svg>
);

const Neon: React.FC<{x: number; y: number; texte: string; couleur: string; taille: number; vertical?: boolean; frame: number; panne?: boolean}> = ({
  x,
  y,
  texte,
  couleur,
  taille,
  vertical,
  frame,
  panne,
}) => {
  const flick = panne ? (random(`n${texte}${Math.floor(frame / 3)}`) > 0.85 ? 0.25 : 1) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        fontFamily: 'Montserrat, sans-serif',
        fontWeight: 900,
        fontSize: taille,
        color: '#fff',
        writingMode: vertical ? 'vertical-rl' : undefined,
        letterSpacing: vertical ? 6 : 4,
        padding: '6px 14px',
        border: `4px solid ${couleur}`,
        borderRadius: 12,
        opacity: flick,
        textShadow: `0 0 6px ${couleur}, 0 0 18px ${couleur}, 0 0 40px ${couleur}`,
        boxShadow: `0 0 18px ${couleur}, inset 0 0 18px ${couleur}`,
        background: 'rgba(5,6,15,0.55)',
        whiteSpace: 'nowrap',
      }}
    >
      {texte}
    </div>
  );
};

/** Voitures volantes : capsules lumineuses avec traînée, déterministes. */
const VoituresVolantes: React.FC<{frame: number; n: number; yMin: number; yMax: number; seed: string; echelle?: number}> = ({frame, n, yMin, yMax, seed, echelle = 1}) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const dir = random(`${seed}d${i}`) > 0.5 ? 1 : -1;
      const v = (4 + random(`${seed}v${i}`) * 9) * echelle;
      const y = yMin + random(`${seed}y${i}`) * (yMax - yMin);
      const L = 3600;
      const x0 = random(`${seed}x${i}`) * L;
      const x = ((((x0 + dir * v * frame) % L) + L) % L) - 1260;
      const c = random(`${seed}c${i}`) > 0.5 ? '#38e1ff' : '#ff4fd8';
      const s = (0.6 + random(`${seed}s${i}`) * 0.8) * echelle;
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) scaleX(${dir})`}}>
          <div style={{position: 'absolute', right: 46, top: 10, width: 220, height: 6, background: `linear-gradient(90deg, transparent, ${c})`, opacity: 0.7, filter: 'blur(2px)'}} />
          <div style={{width: 60, height: 22, borderRadius: 12, background: 'linear-gradient(#2b2f45,#0b0d18)', border: `2px solid ${c}`, boxShadow: `0 0 14px ${c}`}} />
          <div style={{position: 'absolute', left: 50, top: 6, width: 10, height: 8, borderRadius: 4, background: '#fff', boxShadow: '0 0 12px #fff, 0 0 30px #9ff'}} />
          <div style={{position: 'absolute', left: 4, top: 18, width: 52, height: 6, borderRadius: 3, background: c, filter: 'blur(4px)', opacity: 0.9}} />
        </div>
      );
    })}
  </>
);

/** Hologramme géant publicitaire : burger en fil de fer qui tourne + texte. */
const HoloPub: React.FC<{x: number; y: number; frame: number; echelle?: number}> = ({x, y, frame, echelle = 1}) => {
  const glitch = random(`hp${Math.floor(frame / 4)}`) > 0.9 ? (random(`hpx${frame}`) - 0.5) * 30 : 0;
  return (
    <div style={{position: 'absolute', left: x + glitch, top: y, transform: `scale(${echelle})`, transformOrigin: 'top left', opacity: 0.85}}>
      <div style={{position: 'absolute', left: 60, top: 330, width: 240, height: 200, background: 'linear-gradient(to top, rgba(56,225,255,0.35), transparent)', clipPath: 'polygon(40% 100%, 60% 100%, 100% 0, 0 0)'}} />
      <svg width={360} height={340} viewBox="-180 -170 360 340" style={{filter: 'drop-shadow(0 0 10px #38e1ff) drop-shadow(0 0 30px #38e1ff)'}}>
        {[-60, -20, 10, 50].map((yy, k) => {
          const rx = [130, 140, 145, 125][k];
          return (
            <g key={k}>
              <ellipse cx={0} cy={yy} rx={rx} ry={rx * 0.28} fill="none" stroke="#7ff3ff" strokeWidth={3} />
              {new Array(10).fill(0).map((__, m) => {
                const a = (m / 10) * Math.PI * 2 + frame * 0.05;
                return <line key={m} x1={Math.cos(a) * rx} y1={yy + Math.sin(a) * rx * 0.28} x2={Math.cos(a) * rx * 0.9} y2={yy + 26 + Math.sin(a) * rx * 0.25} stroke="#38e1ff" strokeWidth={1.5} opacity={Math.sin(a) > 0 ? 0.9 : 0.3} />;
              })}
            </g>
          );
        })}
        <path d="M-130,-60 C-130,-160 130,-160 130,-60" fill="rgba(56,225,255,0.15)" stroke="#7ff3ff" strokeWidth={3} />
        {[-80, -40, 0, 40, 80].map((sx, k) => (
          <ellipse key={k} cx={sx + Math.sin(frame / 10 + k) * 4} cy={-110 + Math.abs(sx) * 0.2} rx={6} ry={3} fill="#bff" />
        ))}
      </svg>
      <div style={{position: 'absolute', top: 30, left: 0, width: 360, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: '#bff', textShadow: '0 0 12px #38e1ff', letterSpacing: 6}}>
        BURGER 06
      </div>
      {/* lignes de balayage */}
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 6px)', backgroundPositionY: frame * 2, mixBlendMode: 'multiply'}} />
    </div>
  );
};

/** Façade du restaurant Classic Burger (noir et or). */
const FacadeClassicBurger: React.FC<{x: number; frame: number}> = ({x, frame}) => (
  <div style={{position: 'absolute', left: x, top: SOL - 560, width: 760, height: 560}}>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#141018,#07060a)', border: '4px solid #1b1022'}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 24, height: 120, border: '5px solid #e8b54a', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px #e8b54a, inset 0 0 30px rgba(232,181,74,0.5)', background: '#0b0a0e'}}>
      <span style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64, color: '#ffe3a1', letterSpacing: 4, textShadow: '0 0 10px #e8b54a, 0 0 30px #e8b54a'}}>CLASSIC BURGER</span>
    </div>
    <div style={{position: 'absolute', left: 40, top: 180, width: 420, height: 360, background: 'linear-gradient(180deg, rgba(255,190,90,0.55), rgba(255,140,50,0.25))', border: '6px solid #e8b54a', boxShadow: 'inset 0 0 60px rgba(255,180,60,0.6)'}}>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: 30 + k * 130, top: 60, width: 90, height: 90, borderRadius: '50%', background: 'radial-gradient(#fff4c8, rgba(255,200,90,0))', opacity: 0.8 + 0.2 * Math.sin(frame / 8 + k)}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, height: 10, background: '#e8b54a'}} />
    </div>
    <div style={{position: 'absolute', left: 500, top: 200, width: 210, height: 340, background: '#1d1520', border: '6px solid #e8b54a'}}>
      <div style={{position: 'absolute', left: 20, right: 20, top: 20, bottom: 120, background: 'linear-gradient(#ffcf7a55,#ff8a3a33)'}} />
      <div style={{position: 'absolute', right: 24, top: 190, width: 12, height: 44, borderRadius: 6, background: '#e8b54a'}} />
    </div>
    <div style={{position: 'absolute', left: 520, top: 150, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26, color: '#38e1ff', textShadow: '0 0 10px #38e1ff'}}>OPEN 24/7</div>
  </div>
);

/** Lampadaire futuriste + cône de lumière volumétrique. */
const Lampadaire: React.FC<{x: number; couleur: string}> = ({x, couleur}) => (
  <div style={{position: 'absolute', left: x, top: SOL - 760, width: 20, height: 760}}>
    <div style={{position: 'absolute', left: 6, top: 0, width: 10, height: 760, background: 'linear-gradient(90deg,#2a2d3a,#0b0c12)'}} />
    <div style={{position: 'absolute', left: -60, top: -10, width: 140, height: 18, borderRadius: 9, background: '#1a1c26', boxShadow: `0 6px 18px ${couleur}`}} />
    <div style={{position: 'absolute', left: -50, top: 4, width: 120, height: 6, borderRadius: 3, background: '#fff', boxShadow: `0 0 20px ${couleur}, 0 0 40px ${couleur}`}} />
    <div style={{position: 'absolute', left: -200, top: 8, width: 420, height: 780, background: `linear-gradient(${couleur}55, transparent 85%)`, clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen'}} />
  </div>
);

export const Rue: React.FC<{cam: CameraRue; pluie?: boolean; children?: React.ReactNode; avantPlan?: React.ReactNode}> = ({cam, pluie = true, children, avantPlan}) => {
  const frame = useCurrentFrame();
  const loin = useMemo(() => genTours('loin', 60, 0, 3600, 500, 1100, 0.35), []);
  const milieu = useMemo(() => genTours('mil', 40, 0, 3600, 700, 1250, 0.45), []);

  const Decor = ({reflet}: {reflet?: boolean}) => (
    <>
      <Couche cam={cam} profondeur={0.15}>
        <Skyline tours={loin} base={SOL - 120} couleur="#0d0f24" frame={frame} opacite={0.9} />
      </Couche>
      {!reflet ? (
        <Couche cam={cam} profondeur={0.25}>
          <VoituresVolantes frame={frame} n={12} yMin={250} yMax={750} seed="vv1" echelle={0.7} />
        </Couche>
      ) : null}
      <Couche cam={cam} profondeur={0.4}>
        <Skyline tours={milieu} base={SOL - 40} couleur="#0a0b1a" frame={frame} />
        <Neon x={-180} y={520} texte="NEO·06" couleur="#ff4fd8" taille={58} vertical frame={frame} />
        <Neon x={260} y={430} texte="HOTEL" couleur="#38e1ff" taille={46} frame={frame} panne />
        <Neon x={1180} y={600} texte="NUIT" couleur="#ffd166" taille={50} vertical frame={frame} />
        <Neon x={1460} y={380} texte="ARCADE" couleur="#8b5cf6" taille={44} frame={frame} />
        <HoloPub x={560} y={260} frame={frame} echelle={1} />
      </Couche>
      {!reflet ? (
        <Couche cam={cam} profondeur={0.55}>
          <VoituresVolantes frame={frame} n={7} yMin={700} yMax={1000} seed="vv2" echelle={1.2} />
        </Couche>
      ) : null}
      <Couche cam={cam} profondeur={0.8}>
        {/* façades rue */}
        <div style={{position: 'absolute', left: -1300, top: SOL - 620, width: 1220, height: 620, background: 'linear-gradient(#11101c,#07070d)'}}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{position: 'absolute', left: 60 + k * 290, top: 260, width: 220, height: 300, background: k % 2 ? 'linear-gradient(#38e1ff44,#38e1ff11)' : 'linear-gradient(#ff4fd844,#ff4fd811)', border: '4px solid #2a2440'}} />
          ))}
          <Neon x={300} y={120} texte="RAMEN BAR" couleur="#ff4fd8" taille={46} frame={frame} />
        </div>
        <FacadeClassicBurger x={-60} frame={frame} />
        <div style={{position: 'absolute', left: 720, top: SOL - 700, width: 1300, height: 700, background: 'linear-gradient(#0f0e1a,#06060b)'}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{position: 'absolute', left: 80 + k * 380, top: 300, width: 280, height: 360, background: 'linear-gradient(#8b5cf644,#8b5cf611)', border: '4px solid #2a2440'}} />
          ))}
          <Neon x={160} y={140} texte="CYBER CAFÉ" couleur="#38e1ff" taille={50} frame={frame} />
        </div>
        <Lampadaire x={-420} couleur="#38e1ff" />
        <Lampadaire x={680} couleur="#ffd166" />
        <Lampadaire x={1500} couleur="#ff4fd8" />
      </Couche>
    </>
  );

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#05060f'}}>
      {/* ciel */}
      <Couche cam={cam} profondeur={0.05}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #05061a 0%, #140b3a 40%, #3a0f5a 70%, #7a1a6a 85%, #ff4f8b 100%)'}} />
        <div style={{position: 'absolute', left: 620, top: 160, width: 260, height: 260, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ffe9f6, #ff9ad8 45%, #8b5cf6 80%)', boxShadow: '0 0 80px #ff7ad8, 0 0 200px #8b5cf6', opacity: 0.9}} />
        <div style={{position: 'absolute', left: 540, top: 270, width: 420, height: 40, borderRadius: '50%', border: '4px solid rgba(255,200,240,0.6)', transform: 'rotate(-12deg)'}} />
        {new Array(70).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: random(`sx${i}`) * 2400 - 600, top: random(`sy${i}`) * 900, width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.3 + 0.7 * Math.abs(Math.sin(frame / 20 + i))}} />
        ))}
      </Couche>

      <Decor />

      {/* sol mouillé : reflet miroir du décor */}
      <AbsoluteFill style={{top: SOL, height: H - SOL, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -SOL, width: W, height: H, transform: 'scaleY(-1)', transformOrigin: `50% ${SOL}px`, opacity: 0.42, filter: 'blur(6px) saturate(1.4)'}}>
          <Decor reflet />
        </div>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,15,0.35), rgba(5,6,15,0.92))'}} />
        {/* marquages de route en perspective */}
        <svg width={W} height={H - SOL} style={{position: 'absolute', left: 0, top: 0}}>
          {new Array(9).fill(0).map((_, i) => {
            const off = (((cam.x * 0.9) % 260) + 260) % 260;
            const x = -400 + i * 260 - off;
            return <polygon key={i} points={`${x},${300} ${x + 120},${300} ${x + 150},${330} ${x + 20},${330}`} fill="#e8b54a" opacity={0.35} />;
          })}
          <line x1={0} y1={6} x2={W} y2={6} stroke="#38e1ff" strokeWidth={3} opacity={0.5} />
        </svg>
      </AbsoluteFill>

      {/* personnages / véhicules (même couche que le trottoir) */}
      <Couche cam={cam} profondeur={1}>{children}</Couche>

      {/* brume volumétrique */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 55%, rgba(139,92,246,0.18) 72%, transparent 85%)', mixBlendMode: 'screen'}} />

      {/* pluie */}
      {pluie ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          {new Array(140).fill(0).map((_, i) => {
            const x = (random(`px${i}`) * (W + 200) - cam.x * 1.2 + 4000) % (W + 200) - 100;
            const v = 38 + random(`pv${i}`) * 26;
            const y = ((random(`py${i}`) * H + frame * v) % (H + 100)) - 100;
            const l = 30 + random(`pl${i}`) * 40;
            return <line key={i} x1={x} y1={y} x2={x - l * 0.18} y2={y + l} stroke="#bcd6ff" strokeWidth={random(`pw${i}`) > 0.8 ? 3 : 1.6} opacity={0.35} />;
          })}
        </svg>
      ) : null}
      {avantPlan ? <Couche cam={cam} profondeur={1.4}>{avantPlan}</Couche> : null}
    </AbsoluteFill>
  );
};

export const SOL_Y = SOL;

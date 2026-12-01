import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {interpolate, random, useCurrentFrame, Easing} from 'remotion';
import * as THREE from 'three';

/** Texture de fenêtres générée (déterministe) pour les façades. */
const useTextureFenetres = (seed: string) =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#07081a';
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 4; y < 256; y += 12) {
      for (let x = 4; x < 128; x += 10) {
        const v = random(`${seed}${x}-${y}`);
        if (v < 0.42) {
          ctx.fillStyle = v < 0.06 ? '#ff4fd8' : v < 0.16 ? '#38e1ff' : '#ffcf7a';
          ctx.globalAlpha = 0.5 + random(`${seed}a${x}-${y}`) * 0.5;
          ctx.fillRect(x, y, 6, 7);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [seed]);

type Batiment = {x: number; z: number; w: number; d: number; h: number; neon: string | null};

const genBatiments = (): Batiment[] => {
  const b: Batiment[] = [];
  for (let gx = -9; gx <= 9; gx++) {
    for (let gz = -14; gz <= 4; gz++) {
      if (Math.abs(gx) <= 1) continue; // avenue centrale
      const r = random(`b${gx},${gz}`);
      if (r < 0.12) continue;
      const centre = 1 - Math.min(1, Math.hypot(gx, gz + 5) / 14);
      b.push({
        x: gx * 2.4 + (random(`bx${gx},${gz}`) - 0.5) * 0.4,
        z: gz * 2.4,
        w: 1.2 + random(`bw${gx},${gz}`) * 0.9,
        d: 1.2 + random(`bd${gx},${gz}`) * 0.9,
        h: 2 + random(`bh${gx},${gz}`) * 6 + centre * 12,
        neon: random(`bn${gx},${gz}`) < 0.35 ? (random(`bc${gx},${gz}`) < 0.5 ? '#ff4fd8' : '#38e1ff') : null,
      });
    }
  }
  return b;
};

const Voiture: React.FC<{i: number; frame: number}> = ({i, frame}) => {
  const hauteur = 3 + random(`vh${i}`) * 9;
  const sens = random(`vs${i}`) > 0.5 ? 1 : -1;
  const vitesse = 0.12 + random(`vv${i}`) * 0.2;
  const axeX = random(`va${i}`) > 0.5;
  const voie = (random(`vl${i}`) - 0.5) * (axeX ? 30 : 4);
  const L = 70;
  const p = ((((random(`vp${i}`) * L + sens * vitesse * frame) % L) + L) % L) - L / 2 - 5;
  const c = random(`vc${i}`) > 0.5 ? '#38e1ff' : '#ff4fd8';
  const pos: [number, number, number] = axeX ? [p, hauteur, voie - 5] : [voie, hauteur, p];
  return (
    <group position={pos} rotation={[0, axeX ? 0 : Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[0.6, 0.18, 0.3]} />
        <meshStandardMaterial color="#1a1c2a" metalness={0.8} roughness={0.3} emissive={c} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-sens * 1.4, 0, 0]}>
        <boxGeometry args={[2.4, 0.04, 0.06]} />
        <meshBasicMaterial color={c} transparent opacity={0.6} toneMapped={false} />
      </mesh>
      <mesh position={[sens * 0.32, 0, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  );
};

/** Caméra pilotée par la frame entre deux positions (avec easing). */
export const CameraVol: React.FC<{de: [number, number, number]; a: [number, number, number]; cibleDe: [number, number, number]; cibleA: [number, number, number]; duree: number}> = ({
  de,
  a,
  cibleDe,
  cibleA,
  duree,
}) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const t = interpolate(frame, [0, duree], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const lerp = (u: [number, number, number], v: [number, number, number]) => u.map((x, i) => x + (v[i] - x) * t) as [number, number, number];
  const p = lerp(de, a);
  const c = lerp(cibleDe, cibleA);
  camera.position.set(p[0], p[1], p[2]);
  camera.lookAt(c[0], c[1], c[2]);
  return null;
};

/** Ville futuriste 3D : immeubles texturés, néons, avenue, voitures volantes, brouillard. */
export const Ville3D: React.FC<{voitures?: number}> = ({voitures = 40}) => {
  const frame = useCurrentFrame();
  const bats = useMemo(genBatiments, []);
  const tex = useTextureFenetres('v');
  return (
    <>
      <color attach="background" args={['#090722']} />
      <fog attach="fog" args={['#1a0b3a', 8, 48]} />
      <ambientLight intensity={0.35} color="#8a7aff" />
      <hemisphereLight args={['#ff4fd8', '#0a0820', 0.6]} />
      <directionalLight position={[-10, 20, 5]} intensity={0.6} color="#a0b4ff" />
      {/* sol mouillé */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#0b0a18" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* avenue lumineuse */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]}>
        <planeGeometry args={[3.2, 80]} />
        <meshStandardMaterial color="#141226" metalness={0.8} roughness={0.3} />
      </mesh>
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -10]}>
          <planeGeometry args={[0.08, 80]} />
          <meshBasicMaterial color="#e8b54a" toneMapped={false} />
        </mesh>
      ))}
      {bats.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.9} color="#20223a" metalness={0.4} roughness={0.6} />
          </mesh>
          {b.neon ? (
            <>
              <mesh position={[0, b.h / 2 + 0.03, 0]}>
                <boxGeometry args={[b.w + 0.05, 0.06, b.d + 0.05]} />
                <meshBasicMaterial color={b.neon} toneMapped={false} />
              </mesh>
              <mesh position={[0, -b.h / 2 + 1.2 + (i % 3), b.d / 2 + 0.02]}>
                <planeGeometry args={[b.w * 0.8, 0.35]} />
                <meshBasicMaterial color={b.neon} toneMapped={false} transparent opacity={0.8 + 0.2 * Math.sin(frame / 5 + i)} />
              </mesh>
            </>
          ) : null}
        </group>
      ))}
      {/* hologramme géant au-dessus de l'avenue */}
      <group position={[0, 9, -16]} rotation={[0, frame * 0.02, 0]}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} rotation={[Math.PI / 2, 0, 0]} position={[0, k * 0.9 - 0.9, 0]}>
            <torusGeometry args={[2 - Math.abs(k - 1) * 0.3, 0.03, 8, 64]} />
            <meshBasicMaterial color="#e8b54a" toneMapped={false} transparent opacity={0.85} />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[0.05, 1.8, 7, 24, 1, true]} />
          <meshBasicMaterial color="#e8b54a" transparent opacity={0.08} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[0, 9, -16]} intensity={40} color="#e8b54a" distance={20} />
      {new Array(voitures).fill(0).map((_, i) => (
        <Voiture key={i} i={i} frame={frame} />
      ))}
    </>
  );
};

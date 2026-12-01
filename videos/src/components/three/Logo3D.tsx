import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {interpolate, random, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {couleurs} from '../../theme';

/** Caméra pilotée par la frame (travelling avant + léger orbite). */
const CameraTravelling: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: Easing.inOut(Easing.sin)});
  const angle = interpolate(t, [0, 1], [-0.6, 0.6]);
  const distance = interpolate(t, [0, 1], [11, 7.5]);
  camera.position.set(Math.sin(angle) * distance, 1.2 + t * 0.8, Math.cos(angle) * distance);
  camera.lookAt(0, 0, 0);
  return null;
};

/** Champ de particules déterministe (même rendu à chaque export). */
const Particules: React.FC<{nombre?: number}> = ({nombre = 600}) => {
  const frame = useCurrentFrame();
  const positions = useMemo(() => {
    const arr = new Float32Array(nombre * 3);
    for (let i = 0; i < nombre; i++) {
      const r = 4 + random(`r${i}`) * 10;
      const th = random(`t${i}`) * Math.PI * 2;
      const ph = Math.acos(2 * random(`p${i}`) - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.cos(ph);
      arr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    return arr;
  }, [nombre]);
  return (
    <points rotation={[0, frame * 0.003, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color={couleurs.cyan} transparent opacity={0.8} sizeAttenuation />
    </points>
  );
};

/** Objet héros : nœud torique métallique + anneaux + cubes satellites (drei). */
export const Logo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const apparition = interpolate(frame, [0, fps * 1.2], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.6)),
  });

  return (
    <>
      <color attach="background" args={[couleurs.nuit]} />
      <fog attach="fog" args={[couleurs.nuit, 9, 22]} />
      <CameraTravelling />
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 6, 4]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={60} color={couleurs.violet} />
      <pointLight position={[4, 2, -3]} intensity={60} color={couleurs.cyan} />

      <group scale={apparition} rotation={[frame * 0.008, frame * 0.02, 0]}>
        <mesh>
          <torusKnotGeometry args={[1.4, 0.42, 256, 48]} />
          <meshPhysicalMaterial
            color={couleurs.bleu}
            metalness={0.9}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
          />
        </mesh>
      </group>

      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.5, frame * 0.01 * (i + 1), i]} scale={apparition}>
          <torusGeometry args={[2.8 + i * 0.45, 0.015, 16, 200]} />
          <meshBasicMaterial color={i === 1 ? couleurs.or : couleurs.cyan} toneMapped={false} />
        </mesh>
      ))}

      {new Array(6).fill(0).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + frame * 0.025;
        return (
          <RoundedBox
            key={i}
            args={[0.45, 0.45, 0.45]}
            radius={0.08}
            position={[Math.cos(a) * 3.4, Math.sin(a * 2) * 0.6, Math.sin(a) * 3.4]}
            rotation={[frame * 0.04, frame * 0.03, 0]}
            scale={apparition}
          >
            <meshStandardMaterial color={i % 2 ? couleurs.violet : couleurs.blanc} metalness={0.6} roughness={0.3} />
          </RoundedBox>
        );
      })}

      <Particules />
    </>
  );
};


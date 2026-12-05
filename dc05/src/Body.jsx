import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/** Cafetería: suelo, pared, mesa con hamburguesa y refresco. */
export const Cafe = ({food = true}) => (
  <group>
    <hemisphereLight args={['#FFF4E6', '#6A5040', 1.1]} /><directionalLight position={[3, 6, 6]} intensity={1.2} />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#C9A27A" /></mesh>
    <mesh position={[0, 3, -3]}><planeGeometry args={[20, 6]} /><T c="#E8D2A8" /></mesh>
    {[-3, 0, 3].map((x) => <mesh key={x} position={[x, 3.2, -2.98]}><planeGeometry args={[1.6, 1.0]} /><T c="#F2A23A" /></mesh>)}
    <group position={[0.9, 0, 0.6]}>
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.7, 0.7, 0.06, 24]} /><T c="#F4F0E6" /></mesh>
      <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.06, 0.06, 0.95, 8]} /><T c="#3A3A44" /></mesh>
      {food && <group position={[-0.2, 1.08, 0.1]}><mesh position={[0, 0, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><T c="#D9963A" /></mesh><mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.19, 0.19, 0.04, 16]} /><T c="#6A3A20" /></mesh><mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.18, 0.18, 0.03, 16]} /><T c="#D9963A" /></mesh></group>}
      {food && <group position={[0.25, 1.15, -0.05]}><mesh><cylinderGeometry args={[0.08, 0.07, 0.3, 14]} /><T c="#E0262E" /></mesh><mesh position={[0.02, 0.22, 0]} rotation={[0, 0, 0.2]}><cylinderGeometry args={[0.01, 0.01, 0.2, 6]} /><T c="#FFFFFF" /></mesh></group>}
    </group>
  </group>
);

/**
 * Tórax en corte: pulmones, diafragma (dome 0..1 = contraído/bajado), glotis (closed 0..1),
 * flujo de aire (air), nervios (nerve 0..1).
 */
export const Torso = ({dome = 0, closed = 0, air = 0, nerve = 0, breathe = true}) => {
  const f = useCurrentFrame();
  const b = breathe ? 0.5 + 0.5 * Math.sin(f / 18) : 0;
  const d = Math.max(dome, b * 0.35);
  const lung = 1 + d * 0.12;
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#40304A', 1.2]} /><directionalLight position={[2, 3, 4]} intensity={1.0} />
      <mesh position={[0, 0.2, 0]} scale={[1.2, 1.7, 0.8]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial color="#EDBE95" transparent opacity={0.18} depthWrite={false} /></mesh>
      <mesh position={[0, 2.1, 0]}><sphereGeometry args={[0.55, 24, 16]} /><meshPhysicalMaterial color="#EDBE95" transparent opacity={0.25} depthWrite={false} /></mesh>
      <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[0.1, 0.1, 0.7, 12]} /><meshStandardMaterial color="#F0A8A0" transparent opacity={0.8} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.18 * (1 - closed) + sd * 0.02, 1.6, 0]} rotation={[0, 0, sd * (0.4 - closed * 0.4)]}><boxGeometry args={[0.16, 0.04, 0.12]} /><meshBasicMaterial color="#E0262E" /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.48, 0.55, 0]} scale={[0.42 * lung, 0.75 * lung, 0.4 * lung]}><sphereGeometry args={[1, 24, 18]} /><meshStandardMaterial color="#F48FA0" /></mesh>)}
      <mesh position={[0, -0.3 - d * 0.35, 0]} scale={[1.05, 0.35 - d * 0.18, 0.7]}><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#C8452E" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.35, -0.95, 0.05]} scale={[0.45, 0.32, 0.35]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#E8B48A" /></mesh>
      {air > 0 && Array.from({length: 8}).map((_, i) => { const t = ((f / 12 + i / 8) % 1); return <mesh key={i} position={[0, 2.0 - t * (closed > 0.5 ? 0.35 : 1.4), 0.1]} scale={air}><sphereGeometry args={[0.05, 8, 6]} /><meshBasicMaterial color="#5EC8F2" transparent opacity={1 - t * 0.5} /></mesh>; })}
      {nerve > 0 && <group>{[[[0, 2.1, 0.1], [0.15, 1.2, 0.2], [0.35, -0.9, 0.2]], [[0, 2.1, 0.1], [-0.6, 0.6, 0.3], [-0.6, -0.4, 0.2]]].map((pts, j) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); const g = new THREE.TubeGeometry(c, 30, 0.025, 6, false); const t = ((f / 25 + j * 0.5) % 1); return <group key={j}><mesh geometry={g}><meshBasicMaterial color="#FFD43B" transparent opacity={nerve} /></mesh><mesh position={c.getPoint(t)}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh></group>; })}<mesh position={[0, 2.15, 0]} scale={nerve}><sphereGeometry args={[0.32, 20, 14]} /><meshStandardMaterial color="#F4A7B9" /></mesh></group>}
    </group>
  );
};

/** Bebé dentro de la barriga (silueta). */
export const Womb = () => {
  const f = useCurrentFrame(); const hic = f % 40 < 4;
  return (
    <group>
      <hemisphereLight args={['#FFE0E8', '#60304A', 1.1]} /><pointLight position={[0, 1, 3]} intensity={6} color="#FFB0C0" />
      <mesh scale={[1.3, 1.5, 1.1]}><sphereGeometry args={[1, 32, 24]} /><meshPhysicalMaterial color="#F48FA0" transparent opacity={0.35} depthWrite={false} side={THREE.BackSide} /></mesh>
      <group position={[0, hic ? 0.08 : 0, 0]} rotation={[0, 0, 0.5]}>
        <mesh position={[0, 0.45, 0]}><sphereGeometry args={[0.42, 24, 16]} /><T c="#F2C29A" /></mesh>
        <mesh position={[0, -0.2, 0.05]} scale={[0.5, 0.6, 0.45]}><sphereGeometry args={[1, 20, 14]} /><T c="#F2C29A" /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.14, 0.5, 0.36]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#3A2A2A" /></mesh>)}
      </group>
    </group>
  );
};

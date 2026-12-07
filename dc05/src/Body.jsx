import React from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Place, ShadowFloor, Real} from '../../shared/3d/Real';

const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/** Cafetería real: fondo fotográfico de un centro comercial, mesa de mármol con hamburguesa y refresco. */
export const Cafe = ({food = true, rot = 0.6}) => (
  <group>
    <Place hdr="royal_esplanade_1k.hdr" rot={rot} blur={0.05} light={1.0} />
    <ShadowFloor op={0.45} />
    <directionalLight position={[2, 7, 4]} intensity={1.4} color="#FFF1DE" />
    <group position={[0.9, 0, 0.6]}>
      <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.72, 0.72, 0.05, 48]} /><meshPhysicalMaterial color="#F2EEE8" roughness={0.18} clearcoat={0.8} /></mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.05, 0.05, 1.0, 16]} /><meshStandardMaterial color="#2A2A2E" metalness={0.9} roughness={0.3} /></mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.35, 0.38, 0.04, 32]} /><meshStandardMaterial color="#2A2A2E" metalness={0.9} roughness={0.3} /></mesh>
      {food && <group position={[-0.2, 1.03, 0.1]}>
        <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.3, 0.26, 0.02, 40]} /><meshStandardMaterial color="#FFFFFF" roughness={0.25} /></mesh>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.17, 0.16, 0.05, 32]} /><meshStandardMaterial color="#C98A45" roughness={0.6} /></mesh>
        <mesh position={[0, 0.075, 0]}><cylinderGeometry args={[0.185, 0.185, 0.035, 32]} /><meshStandardMaterial color="#4A2414" roughness={0.75} /></mesh>
        <mesh position={[0, 0.098, 0]}><cylinderGeometry args={[0.19, 0.19, 0.01, 32]} /><meshStandardMaterial color="#F2B630" roughness={0.4} /></mesh>
        <mesh position={[0, 0.106, 0]} rotation={[0.05, 0, 0.04]}><cylinderGeometry args={[0.195, 0.19, 0.012, 32]} /><meshStandardMaterial color="#4FA33A" roughness={0.6} /></mesh>
        <mesh position={[0, 0.115, 0]} scale={[1, 0.62, 1]}><sphereGeometry args={[0.18, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#D08A3E" roughness={0.5} /></mesh>
      </group>}
      {food && <group position={[0.28, 1.03, -0.08]}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.075, 0.065, 0.3, 32, 1, true]} /><meshPhysicalMaterial color="#D8241C" roughness={0.25} clearcoat={1} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.077, 0.077, 0.02, 32]} /><meshStandardMaterial color="#FFFFFF" roughness={0.3} /></mesh>
        <mesh position={[0.02, 0.4, 0]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.008, 0.008, 0.22, 8]} /><meshStandardMaterial color="#F4F4F4" /></mesh>
      </group>}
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
      <Real who="alex" xray pos={[0, -5.25, 0]} s={3} speed={0.15} talk={false} />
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

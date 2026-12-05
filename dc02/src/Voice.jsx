import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/** Habitación sencilla con escritorio, lámpara y póster. */
export const Room = ({tone = '#6C7BC4'}) => (
  <group>
    <hemisphereLight args={['#FFF4E6', '#5A5060', 1.1]} />
    <directionalLight position={[3, 6, 6]} intensity={1.2} />
    <pointLight position={[-2.2, 2.4, -1]} intensity={8} distance={8} color="#FFC878" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><T c="#B08A62" /></mesh>
    <mesh position={[0, 3, -3]}><planeGeometry args={[20, 6]} /><T c={tone} /></mesh>
    <mesh position={[-6, 3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[20, 6]} /><T c={tone} /></mesh>
    <group position={[-2.2, 0, -2]}><mesh position={[0, 0.9, 0]}><boxGeometry args={[2.4, 0.1, 1.1]} /><T c="#7A5232" /></mesh>{[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 0.45, 0]}><boxGeometry args={[0.1, 0.9, 1]} /><T c="#6A4628" /></mesh>)}<mesh position={[0.7, 1.35, -0.2]}><coneGeometry args={[0.25, 0.3, 16]} /><T c="#FFD43B" e="#FFC84A" ei={0.4} /></mesh></group>
    <mesh position={[1.8, 2.6, -2.98]}><planeGeometry args={[1.4, 1.9]} /><T c="#F0457A" /></mesh>
    <mesh position={[1.8, 2.7, -2.97]}><circleGeometry args={[0.4, 20]} /><T c="#FFD43B" /></mesh>
  </group>
);

/** Ondas de audio en barras (bass = refuerzo de graves 0..1). */
export const Wave = ({pos = [0, 0, 0], n = 24, w = 2.2, bass = 0, col = '#5EC8F2', s = 1}) => {
  const f = useCurrentFrame();
  return (
    <group position={pos} scale={s}>
      {Array.from({length: n}).map((_, i) => {
        const x = -w / 2 + (i / (n - 1)) * w;
        const low = Math.exp(-((i / n) * 3)) * bass;
        const h = 0.08 + Math.abs(Math.sin(f / 3 + i * 0.7)) * 0.35 + low * (0.6 + Math.sin(f / 5 + i) * 0.2);
        return <mesh key={i} position={[x, 0, 0]} scale={[1, h / 0.1, 1]}><boxGeometry args={[w / n * 0.6, 0.1, 0.06]} /><meshBasicMaterial color={col} /></mesh>;
      })}
    </group>
  );
};

/** Cabeza en corte: piel translúcida, cráneo, oídos y oído interno. */
export const Head = ({air = 0, bone = 0, plug = false}) => {
  const f = useCurrentFrame();
  const airPath = useMemo(() => new THREE.CatmullRomCurve3([[0, -0.35, 1.05], [0, -0.3, 1.6], [0.9, 0, 1.5], [1.5, 0.05, 0.6], [1.2, 0.05, 0.05]].map((p) => new THREE.Vector3(...p))), []);
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#40304A', 1.2]} /><directionalLight position={[2, 3, 4]} intensity={1.0} />
      <mesh><sphereGeometry args={[1.05, 48, 32]} /><meshPhysicalMaterial color="#EDBE95" transparent opacity={0.28} roughness={0.5} depthWrite={false} /></mesh>
      <mesh scale={[0.85, 0.88, 0.9]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color="#F4F0E6" transparent opacity={0.55} /></mesh>
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.32, 0.2, 0.93]}><mesh><sphereGeometry args={[0.14, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh><mesh position={[0, 0, 0.1]}><sphereGeometry args={[0.07, 12, 8]} /><meshBasicMaterial color="#15151A" /></mesh></group>)}
      <mesh position={[0, -0.05, 1.05]}><sphereGeometry args={[0.09, 12, 8]} /><meshStandardMaterial color="#E3A98A" /></mesh>
      <mesh position={[0, 0.65, -0.1]} scale={[1, 0.55, 1]}><sphereGeometry args={[0.98, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#3A2418" transparent opacity={0.6} /></mesh>
      <mesh position={[0, -0.35, 1.0]} scale={[1.4, 0.6, 0.6]}><sphereGeometry args={[0.12, 16, 10]} /><meshBasicMaterial color="#5A1E26" /></mesh>
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 1.08, 0.05, 0]}><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.18, 0.06, 10, 24]} /><T c="#E3A98A" /></mesh>{plug && <mesh position={[sd * 0.05, 0, 0]}><sphereGeometry args={[0.13, 12, 10]} /><T c="#F2A23A" /></mesh>}</group>)}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.7, 0.05, 0]} rotation={[0, 0, f / 20]}><torusGeometry args={[0.1, 0.035, 8, 20, Math.PI * 1.6]} /><meshBasicMaterial color="#FFD43B" /></mesh>)}
      {air > 0 && Array.from({length: 7}).map((_, i) => { const t = ((f / 45 + i / 7) % 1); const p = airPath.getPoint(t); return <mesh key={i} position={p} scale={air * (0.6 + t * 0.6)}><torusGeometry args={[0.1, 0.02, 8, 24]} /><meshBasicMaterial color="#5EC8F2" transparent opacity={0.9 - t * 0.4} /></mesh>; })}
      {bone > 0 && Array.from({length: 10}).map((_, i) => { const t = ((f / 30 + i / 10) % 1); const a = -Math.PI / 2 + t * Math.PI * 0.55; const x = Math.cos(a) * 0.72 * (i % 2 ? 1 : -1), y = -0.45 + t * 0.5, z = 0.3 - t * 0.3; return <mesh key={i} position={[x, y, z]} scale={bone}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#FF8A2A" /></mesh>; })}
      {bone > 0 && <mesh position={[0, -0.45, 0.3]}><sphereGeometry args={[0.14 + Math.sin(f / 2) * 0.03, 12, 10]} /><meshBasicMaterial color="#FF5A2A" transparent opacity={0.8 * bone} /></mesh>}
    </group>
  );
};

/** Micrófono de estudio. */
export const Mic = ({pos = [0, 0, 0], s = 1}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 0.5, 0]}><capsuleGeometry args={[0.22, 0.35, 8, 16]} /><meshStandardMaterial color="#C9CED8" metalness={0.6} roughness={0.3} /></mesh>
    {[0.35, 0.5, 0.65].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.225, 0.012, 6, 24]} /><meshBasicMaterial color="#5A5F6A" /></mesh>)}
    <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.07, 0.07, 0.8, 10]} /><T c="#2A2A30" /></mesh>
    <mesh position={[0, -0.52, 0]}><cylinderGeometry args={[0.35, 0.4, 0.06, 20]} /><T c="#2A2A30" /></mesh>
  </group>
);
/** Piano vertical con una varilla. */
export const Piano = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh position={[0, 1.0, 0]}><boxGeometry args={[2.6, 2.0, 0.8]} /><T c="#2A1A14" /></mesh>
    <mesh position={[0, 0.95, 0.45]}><boxGeometry args={[2.4, 0.1, 0.3]} /><T c="#F4F0E6" /></mesh>
    {Array.from({length: 14}).map((_, i) => <mesh key={i} position={[-1.05 + i * 0.16, 1.01, 0.42]}><boxGeometry args={[0.07, 0.05, 0.18]} /><T c="#15151A" /></mesh>)}
    <mesh position={[0.4, 1.35, 0.9]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 1.2, 8]} /><T c="#C9A86A" /></mesh>
  </group>
);

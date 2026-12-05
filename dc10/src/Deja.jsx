import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Seg} from '../../dc09/src/Skin';

const M = ({c, r = 0.7, e = '#000000', ei = 0, m = 0}) => <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e} emissiveIntensity={ei} />;

/** Calle de París al atardecer con la torre Eiffel al fondo. */
export const Paris = () => {
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const W = '#5A4A3A';
  return (
    <group>
      <fog attach="fog" args={['#F2C6A0', 20, 90]} />
      <hemisphereLight args={['#FFE2C0', '#5A4A50', 1.0]} /><directionalLight position={[-6, 5, -8]} intensity={1.6} color="#FFC890" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><M c="#9A9088" r={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]}><planeGeometry args={[7, 60]} /><M c="#5A5654" r={0.85} /></mesh>
      {[-1, 1].map((sd) => <group key={sd}>{Array.from({length: 6}).map((_, i) => <group key={i} position={[sd * 7, 0, 2 - i * 7]}>
        <mesh position={[0, 4.5, 0]}><boxGeometry args={[5, 9, 6.6]} /><M c={i % 2 ? '#E8D8B8' : '#DCCAA6'} r={0.9} /></mesh>
        <mesh position={[0, 9.6, 0]}><boxGeometry args={[4.6, 1.4, 6.2]} /><M c="#4A5A6A" r={0.5} m={0.3} /></mesh>
        {[2, 4.5, 7].map((y) => [-2, 0, 2].map((z) => <mesh key={y + '' + z} position={[-sd * 2.51, y, z]} rotation={[0, -sd * Math.PI / 2, 0]}><planeGeometry args={[1.0, 1.5]} /><M c="#2A3440" r={0.2} m={0.3} /></mesh>))}
        {[4.5, 7].map((y) => <mesh key={y} position={[-sd * 2.7, y - 0.8, 0]}><boxGeometry args={[0.4, 0.08, 5.6]} /><M c="#1A1A1A" m={0.6} r={0.4} /></mesh>)}
      </group>)}</group>)}
      <group position={[0, 0, -60]} scale={2.2}>
        {legs.map(([x, z], i) => <group key={i}>
          <Seg a={[x * 3, 0, z * 3]} b={[x * 1.1, 6, z * 1.1]} r={0.32}><M c={W} m={0.5} r={0.5} /></Seg>
          <Seg a={[x * 1.1, 6, z * 1.1]} b={[x * 0.35, 13, z * 0.35]} r={0.18}><M c={W} m={0.5} r={0.5} /></Seg>
          <Seg a={[x * 0.35, 13, z * 0.35]} b={[0, 20, 0]} r={0.12}><M c={W} m={0.5} r={0.5} /></Seg>
        </group>)}
        <mesh position={[0, 2.6, 0]}><boxGeometry args={[5.4, 0.5, 5.4]} /><M c={W} m={0.5} r={0.5} /></mesh>
        <mesh position={[0, 6.2, 0]}><boxGeometry args={[2.8, 0.4, 2.8]} /><M c={W} m={0.5} r={0.5} /></mesh>
        <mesh position={[0, 13.2, 0]}><boxGeometry args={[1.0, 0.4, 1.0]} /><M c={W} m={0.5} r={0.5} /></mesh>
        <mesh position={[0, 21, 0]}><cylinderGeometry args={[0.03, 0.08, 2, 6]} /><M c={W} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[0, 1.2, sd * 2.4]} rotation={[0, 0, 0]}><torusGeometry args={[2.0, 0.15, 6, 24, Math.PI]} /><M c={W} m={0.5} r={0.5} /></mesh>)}
      </group>
    </group>
  );
};

/** Cerebro con circunvoluciones. temporal 0..1 resalta el lóbulo temporal; fam 0..1 luz «me suena»; search 0..1 búsqueda; fail rojo; spark chispas. */
export const Brain = ({temporal = 0, fam = 0, search = 0, fail = 0, spark = 0}) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => { const g = new THREE.SphereGeometry(1, 96, 64); const p = g.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 11 + Math.sin(v.y * 7) * 2) * Math.sin(v.y * 13 + Math.sin(v.z * 9) * 2) * Math.sin(v.z * 10 + v.x * 4); v.multiplyScalar(1 + 0.035 * n); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return g; }, []);
  const pink = '#E3A0A6';
  return (
    <group rotation={[0, -0.5 + Math.sin(f / 60) * 0.15, 0]}>
      <hemisphereLight args={['#FFFFFF', '#302040', 0.9]} /><directionalLight position={[3, 5, 6]} intensity={1.5} /><pointLight position={[-3, 1, 3]} intensity={6} color="#90A8FF" />
      {[-1, 1].map((sd) => <mesh key={sd} geometry={geo} position={[sd * 0.52, 0.25, 0]} scale={[0.68, 0.8, 1.2]}><M c={pink} r={0.45} /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} geometry={geo} position={[sd * 0.78, -0.42, 0.2]} scale={[0.4, 0.36, 0.8]}><M c={temporal > 0 ? '#F2C04A' : pink} r={0.45} e="#FF9A20" ei={temporal * (0.5 + Math.sin(f / 4) * 0.2)} /></mesh>)}
      <mesh geometry={geo} position={[0, -0.6, -0.9]} scale={[0.7, 0.36, 0.42]}><M c="#D08890" r={0.5} /></mesh>
      <mesh position={[0, -1.1, -0.45]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.18, 0.13, 0.9, 16]} /><M c="#D89098" r={0.5} /></mesh>
      {fam > 0 && <group position={[0.95, -0.45, 0.9]}><mesh scale={fam * (1 + Math.sin(f / 5) * 0.08)}><sphereGeometry args={[0.22, 20, 14]} /><meshBasicMaterial color="#5BE35B" /></mesh><pointLight intensity={fam * 2} distance={1.5} color="#5BE35B" /></group>}
      {search > 0 && <group position={[0.2, 0.3, 0.2]} rotation={[0, f / 8, 0]}><mesh position={[0, 0, 0.9]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.45, 1.8, 24, 1, true]} /><meshBasicMaterial color={fail > 0.5 ? '#FF3B3B' : '#5EC8F2'} transparent opacity={search * 0.35} depthWrite={false} side={THREE.DoubleSide} /></mesh></group>}
      {spark > 0 && Array.from({length: 10}).map((_, i) => { const a = i * 0.63 + f * 0.5; const on = (f + i * 3) % 9 < 4; return on ? <Seg key={i} a={[0.8, -0.4, 0.2]} b={[0.8 + Math.cos(a) * 0.9 * spark, -0.4 + Math.sin(a * 1.3) * 0.6, 0.2 + Math.sin(a) * 0.9]} r={0.015}><meshBasicMaterial color="#FFFFFF" /></Seg> : null; })}
    </group>
  );
};

/** Habitación cuya distribución se repite: old 0..1 pasa de «salón nuevo» a «casa de la infancia»; ghost dibuja el plano olvidado. */
export const Layout = ({old = 0, ghost = 0}) => {
  const c = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), old).getHexString();
  const items = [
    {p: [0, 0.45, -2.1], s: [3.0, 0.9, 1.0], a: '#3E4E6A', b: '#7A3A2A'},
    {p: [0, 1.05, -2.5], s: [3.0, 0.7, 0.25], a: '#3E4E6A', b: '#7A3A2A'},
    {p: [0, 0.25, -0.4], s: [1.4, 0.5, 0.8], a: '#E8E4DC', b: '#8A5A30'},
    {p: [2.4, 1.0, -2.2], s: [0.8, 2.0, 0.5], a: '#D8D2C8', b: '#5A3A20'},
    {p: [-2.4, 1.2, -1.6], s: [0.12, 2.4, 0.12], a: '#2A2A2A', b: '#B8902A'},
    {p: [0, 0.015, -0.8], s: [3.6, 0.03, 2.4], a: '#B8B0A0', b: '#A03030'},
  ];
  return (
    <group>
      <hemisphereLight args={['#FFF0DC', '#403848', 0.9]} /><directionalLight position={[3, 6, 5]} intensity={1.2} color="#FFF0DC" />
      <pointLight position={[-2.4, 2.6, -1.2]} intensity={8} distance={8} color="#FFC070" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><M c={c('#A87E58', '#6A4A2E')} r={0.6} /></mesh>
      <mesh position={[0, 3, -3]}><planeGeometry args={[20, 6]} /><M c={c('#D8D0C4', '#C8B880')} r={0.9} /></mesh>
      <mesh position={[-1.6, 2.6, -2.97]}><planeGeometry args={[1.4, 1.2]} /><meshStandardMaterial color={c('#9AC8F0', '#F0D890')} emissive={c('#5A88B0', '#B09040')} emissiveIntensity={0.5} /></mesh>
      <mesh position={[-2.4, 2.5, -1.6]}><cylinderGeometry args={[0.22, 0.35, 0.4, 16, 1, true]} /><meshStandardMaterial color="#F6E2C0" emissive="#FFB060" emissiveIntensity={0.8} side={THREE.DoubleSide} /></mesh>
      {items.map((it, i) => <mesh key={i} position={it.p}><boxGeometry args={it.s} /><M c={c(it.a, it.b)} r={0.85} /></mesh>)}
      {ghost > 0 && items.map((it, i) => <mesh key={'g' + i} position={it.p} scale={1.03}><boxGeometry args={it.s} /><meshBasicMaterial color="#5EC8F2" wireframe transparent opacity={ghost} /></mesh>)}
    </group>
  );
};

/** Escritorio de noche con portátil y flexo. */
export const Desk = ({pos = [0.9, 0, 0.6]}) => (
  <group position={pos}>
    <mesh position={[0, 1.0, 0]}><boxGeometry args={[1.6, 0.06, 0.8]} /><M c="#6A4A30" r={0.6} /></mesh>
    {[[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]].map(([x, z], i) => <mesh key={i} position={[x, 0.5, z]}><boxGeometry args={[0.05, 1.0, 0.05]} /><M c="#2A2A2A" m={0.5} r={0.4} /></mesh>)}
    <group position={[-0.1, 1.04, 0]} rotation={[0, 0.5, 0]}><mesh><boxGeometry args={[0.6, 0.02, 0.4]} /><M c="#B8BCC4" m={0.7} r={0.3} /></mesh><mesh position={[0, 0.2, -0.2]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.6, 0.4, 0.02]} /><M c="#B8BCC4" m={0.7} r={0.3} /></mesh><mesh position={[0, 0.2, -0.188]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.55, 0.35]} /><meshBasicMaterial color="#AFC8F0" /></mesh></group>
    <group position={[0.55, 1.03, -0.2]}><mesh position={[0, 0.3, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.015, 0.015, 0.6, 6]} /><M c="#222" /></mesh><mesh position={[-0.12, 0.6, 0]} rotation={[0, 0, -1.0]}><coneGeometry args={[0.1, 0.16, 16, 1, true]} /><meshStandardMaterial color="#E0262E" emissive="#FFD890" emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh><pointLight position={[-0.2, 0.5, 0]} intensity={4} distance={4} color="#FFD8A0" /></group>
  </group>
);

/** Bola de cristal. */
export const Crystal = ({pos = [0, 0, 0], no = 0}) => {
  const f = useCurrentFrame();
  return (
    <group position={pos}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.35, 0.45, 0.3, 24]} /><M c="#3A2A4A" m={0.4} r={0.4} /></mesh>
      <mesh position={[0, 0.75, 0]}><sphereGeometry args={[0.5, 32, 24]} /><meshPhysicalMaterial color="#C8B8FF" roughness={0.05} transmission={0.6} thickness={0.5} transparent opacity={0.75} emissive="#7A5AFF" emissiveIntensity={0.25 + Math.sin(f / 8) * 0.1} /></mesh>
      {no > 0 && [-1, 1].map((sd) => <mesh key={sd} position={[0, 0.75, 0.55]} rotation={[0, 0, sd * Math.PI / 4]} scale={[no, 1, 1]}><boxGeometry args={[1.3, 0.14, 0.05]} /><meshBasicMaterial color="#FF3B3B" /></mesh>)}
    </group>
  );
};

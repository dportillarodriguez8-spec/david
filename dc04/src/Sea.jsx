import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHexString();

/** Fondo marino: arena, rocas, corales, algas, peces y rayos de luz. */
export const Seabed = () => {
  const f = useCurrentFrame();
  const R = useMemo(() => { const r = rng(7); return {rocks: [[0, -1.6, 1.3]].concat(Array.from({length: 9}).map(() => [(r() - 0.5) * 14, -3 - r() * 6, 0.4 + r() * 0.9])), coral: Array.from({length: 14}).map(() => [(r() - 0.5) * 12, -2 - r() * 6, r()]), fish: Array.from({length: 8}).map(() => [r() * 6, 1 + r() * 2.5, -1 - r() * 5, r()])}; }, []);
  return (
    <group>
      <hemisphereLight args={['#BFEFFF', '#2E5E6A', 1.1]} />
      <directionalLight position={[2, 10, 4]} intensity={1.4} color="#E6FBFF" />
      <fog attach="fog" args={['#1E6F8A', 4, 20]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#D8C49A" /></mesh>
      {R.rocks.map(([x, z, r], i) => <mesh key={i} position={[x, r * 0.4, z]} scale={[1.3, 0.7, 1]}><dodecahedronGeometry args={[r, 1]} /><T c={i % 2 ? '#7A7A70' : '#8A8270'} /></mesh>)}
      {R.coral.map(([x, z, c], i) => <group key={i} position={[x, 0, z]}>{[0, 1, 2].map((j) => <mesh key={j} position={[Math.sin(j * 2) * 0.15, 0.3 + j * 0.15, Math.cos(j * 2) * 0.15]} rotation={[0.3 * Math.sin(j), 0, 0.4 * Math.cos(j)]}><cylinderGeometry args={[0.04, 0.07, 0.7, 6]} /><T c={['#F0457A', '#F2A23A', '#B98BFF'][Math.floor(c * 3)]} /></mesh>)}</group>)}
      {Array.from({length: 18}).map((_, i) => <mesh key={i} position={[Math.sin(i * 7) * 6, 0.6, -2 - (i % 6)]} rotation={[0, 0, Math.sin(f / 15 + i) * 0.2]}><coneGeometry args={[0.06, 1.2 + (i % 3) * 0.4, 4]} /><T c="#3E8E5A" /></mesh>)}
      {R.fish.map(([x, y, z, s], i) => { const xx = ((x + f * 0.03 * (1 + s)) % 12) - 6; return <group key={i} position={[xx, y + Math.sin(f / 10 + i) * 0.1, z]}><mesh scale={[1, 0.5, 0.3]}><sphereGeometry args={[0.16, 10, 8]} /><T c={i % 2 ? '#FFD43B' : '#5EC8F2'} /></mesh><mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.08, 0.14, 4]} /><T c="#F2A23A" /></mesh></group>; })}
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-3 + i * 2 + Math.sin(f / 40 + i) * 0.3, 5, -3]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.2, 1.2, 10, 12, 1, true]} /><meshBasicMaterial color="#E6FBFF" transparent opacity={0.07} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
    </group>
  );
};

/**
 * Pulpo: manto, ojos, 8 brazos animados. col → color de piel; bg → color de camuflaje; cam 0..1 mezcla;
 * pap 0..1 papilas; spots 0..1 manchas.
 */
export const Octopus = ({pos = [0, 0, 0], s = 1, col = '#C8452E', bg = '#8A8270', cam = 0, pap = 0, spots = 0, rotY = 0, alpha = 1}) => {
  const f = useCurrentFrame();
  const c = mix(col, bg, cam);
  const arms = useMemo(() => Array.from({length: 8}).map((_, i) => i), []);
  const geos = arms.map((i) => {
    const a = (i / 8) * Math.PI * 2;
    const pts = Array.from({length: 7}).map((_, j) => { const t = j / 6; const r = 0.25 + t * 1.3; const w = Math.sin(f / 9 + i * 1.3 + t * 3) * 0.25 * t; return new THREE.Vector3(Math.cos(a + w) * r, 0.25 - t * 0.2 + Math.sin(f / 7 + i + t * 4) * 0.08 * t, Math.sin(a + w) * r); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.09, 8, false);
  });
  const paps = useMemo(() => { const r = rng(11); return Array.from({length: 30}).map(() => { const th = r() * Math.PI * 2, ph = r() * 1.2; return [Math.sin(ph) * Math.cos(th) * 0.5, 0.85 + Math.cos(ph) * 0.62, Math.sin(ph) * Math.sin(th) * 0.5]; }); }, []);
  const mat = <meshStandardMaterial color={c} transparent={alpha < 1} opacity={alpha} />;
  return (
    <group position={pos} scale={s} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.85, -0.1]} scale={[0.55, 0.7, 0.6]} rotation={[-0.3, 0, 0]}><sphereGeometry args={[1, 32, 24]} />{mat}</mesh>
      <mesh position={[0, 0.35, 0]} scale={[0.5, 0.35, 0.5]}><sphereGeometry args={[1, 24, 16]} />{mat}</mesh>
      {geos.map((g, i) => <mesh key={i} geometry={g}>{mat}</mesh>)}
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.32, 0.55, 0.38]}><mesh><sphereGeometry args={[0.13, 14, 10]} /><meshBasicMaterial color={mix('#F4E6C8', bg, cam * 0.7)} /></mesh><mesh position={[0, 0, 0.1]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.07, 10, 8]} /><meshBasicMaterial color="#15151A" /></mesh></group>)}
      {pap > 0 && paps.map((p, i) => <mesh key={i} position={p} scale={pap}><coneGeometry args={[0.06, 0.16, 6]} /><meshStandardMaterial color={c} /></mesh>)}
      {spots > 0 && paps.slice(0, 18).map((p, i) => <mesh key={i} position={[p[0] * 1.08, p[1], p[2] * 1.08 + 0.02]}><sphereGeometry args={[0.06 * spots, 8, 6]} /><meshBasicMaterial color={i % 2 ? '#F4E6C8' : '#2A1A14'} /></mesh>)}
    </group>
  );
};

/** Piel en primer plano: cromatóforos que se abren y cierran. open 0..1 */
export const Skin = ({open = 0.5, wave = false, layers = 0}) => {
  const f = useCurrentFrame();
  const cells = useMemo(() => { const r = rng(5); return Array.from({length: 60}).map((_, i) => [-2.4 + (i % 10) * 0.53 + (r() - 0.5) * 0.15, -1.5 + Math.floor(i / 10) * 0.6 + (r() - 0.5) * 0.15, ['#C8452E', '#F2C94C', '#7A4A2A', '#2A1A14'][Math.floor(r() * 4)], r()]); }, []);
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#40304A', 1.2]} /><directionalLight position={[1, 2, 4]} intensity={1.0} />
      <mesh><planeGeometry args={[6, 4]} /><T c="#F2E0D0" /></mesh>
      {cells.map(([x, y, c, d], i) => { const o = wave ? 0.5 + 0.5 * Math.sin(f / 5 - x * 1.5) : open; const r = 0.04 + o * 0.15; return <group key={i} position={[x, y, 0.01 + i * 0.002]}><mesh><circleGeometry args={[r, 20]} /><meshBasicMaterial color={c} /></mesh>{Array.from({length: 6}).map((_, j) => <mesh key={j} position={[Math.cos(j) * (r + 0.07), Math.sin(j) * (r + 0.07), 0.005]} rotation={[0, 0, j]}><planeGeometry args={[0.12, 0.012]} /><meshBasicMaterial color="#B0606A" /></mesh>)}</group>; })}
      {layers > 0 && <group position={[0, 0, -0.01]}>
        <mesh position={[0, -0.55, -0.4]} scale={layers}><boxGeometry args={[5.6, 0.5, 0.6]} /><meshPhysicalMaterial color="#9ADFFF" iridescence={1} metalness={0.6} roughness={0.15} /></mesh>
        <mesh position={[0, -1.15, -0.4]} scale={layers}><boxGeometry args={[5.6, 0.5, 0.6]} /><T c="#FFFFFF" /></mesh>
      </group>}
    </group>
  );
};

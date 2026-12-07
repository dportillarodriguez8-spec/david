import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Place, ShadowFloor} from '../../shared/3d/Real';
import {soilMap, soilBump, rockMap, rockGeo, leafMap} from '../../shared/3d/tex';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/** Lluvia: gotas alargadas cayendo (InstancedMesh). */
export const Drops = ({n = 500, area = [30, 30], h = 18, on = 1, center = [0, 0, 0], speed = 0.9}) => {
  const ref = useRef(); const f = useCurrentFrame();
  const base = useMemo(() => { const R = rng(5); return Array.from({length: n}).map(() => [R(), R(), R()]); }, [n]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
    base.forEach(([a, b, c], i) => {
      const y = h - ((b * h + f * speed) % h);
      const vis = a < on ? 1 : 0;
      m.compose(new THREE.Vector3(center[0] + (a - 0.5) * area[0], center[1] + y, center[2] + (c - 0.5) * area[1]), q, new THREE.Vector3(vis, vis, vis));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[null, null, n]}><cylinderGeometry args={[0.015, 0.015, 0.5, 4]} /><meshBasicMaterial color="#CFE6FF" transparent opacity={0.7} /></instancedMesh>;
};

/** Calle real (fondo fotográfico). `wet` 0..1 nubla la luz y crea charcos reflectantes; `green` se mantiene por compatibilidad. */
export const City = ({wet = 0, green = 0}) => (
  <group>
    <Place hdr="potsdamer_platz_1k.hdr" rot={1.2} blur={0.05} bg={1 - 0.45 * wet} light={1 - 0.35 * wet} />
    <ShadowFloor op={0.45 - 0.2 * wet} />
    <directionalLight position={[6, 12, 8]} intensity={1.3 - 0.8 * wet} color="#FFE9CC" />
    {wet > 0.3 && [[-1.4, -1.5], [1.6, -3], [-0.4, 1.2], [2.2, 0.5]].map(([x, z], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, z]}><circleGeometry args={[0.5 + i * 0.15, 40]} /><meshPhysicalMaterial color="#5A6470" roughness={0.05} metalness={0.6} transparent opacity={0.55 * wet} /></mesh>)}
  </group>
);

/** Macro del suelo: granos de tierra porosa. */
export const Soil = ({wet = 0}) => {
  const grains = useMemo(() => { const R = rng(23); return Array.from({length: 120}).map(() => [(R() - 0.5) * 3.4, R() * 0.03, (R() - 0.5) * 3.4, 0.03 + R() * 0.11, Math.floor(R() * 6)]); }, []);
  const m = soilMap(wet); m.repeat.set(4, 4); const b = soilBump(); b.repeat.set(4, 4);
  return (
    <group>
      <Place hdr="rooitou_park_1k.hdr" rot={0.5} blur={0.35} bg={wet ? 0.55 : 0.9} light={wet ? 0.6 : 0.9} />
      <directionalLight position={[2, 5, 3]} intensity={wet ? 0.9 : 1.6} color="#FFF1DC" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial map={m} bumpMap={b} bumpScale={2.5} roughness={wet ? 0.35 : 1} /></mesh>
      {grains.map(([x, y, z, r, sd], i) => <mesh key={i} geometry={rockGeo(sd + 1)} position={[x, y + r * 0.3, z]} scale={[r, r * 0.65, r * 0.9]} rotation={[i, i * 2, 0]}><meshStandardMaterial map={rockMap(wet)} roughness={wet ? 0.3 : 0.95} color={i % 3 ? '#C8A880' : '#9A7C5A'} /></mesh>)}
    </group>
  );
};

/** Gota que cae (t 0..1 hasta tocar) y salpica después; burbujas y aerosol. */
export const Impact = ({f0 = 0, pos = [0, 0, 0], bubbles = true, spray = true}) => {
  const f = useCurrentFrame() - f0;
  const fall = Math.min(1, Math.max(0, f / 14));
  const after = f - 14;
  const parts = useMemo(() => { const R = rng(31); return Array.from({length: 70}).map(() => [(R() - 0.5) * 2, 0.6 + R() * 1.4, (R() - 0.5) * 2, R()]); }, []);
  return (
    <group position={pos}>
      {after < 0 && <mesh position={[0, 3 * (1 - fall) + 0.15, 0]} scale={[1, 1.25, 1]}><sphereGeometry args={[0.15, 20, 16]} /><meshPhysicalMaterial color="#BFE4FF" transparent opacity={0.75} roughness={0} /></mesh>}
      {after >= 0 && after < 40 && <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + after * 0.05}><ringGeometry args={[0.18, 0.24, 32]} /><meshBasicMaterial color="#DDF2FF" transparent opacity={Math.max(0, 1 - after / 40)} /></mesh>}
      {after >= 0 && <mesh position={[0, 0.06, 0]} scale={[1 + Math.min(1, after / 6) * 0.8, Math.max(0.25, 1 - after / 10), 1 + Math.min(1, after / 6) * 0.8]}><sphereGeometry args={[0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#BFE4FF" transparent opacity={0.6} roughness={0} /></mesh>}
      {bubbles && after > 4 && [0, 1, 2, 3, 4].map((i) => { const t = Math.min(1, (after - 4 - i * 3) / 20); return t > 0 && t < 1 ? <mesh key={i} position={[(i - 2) * 0.05, 0.02 + t * 0.22, (i % 2) * 0.04]}><sphereGeometry args={[0.025, 8, 6]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} /></mesh> : null; })}
      {spray && after > 22 && parts.map(([x, y, z, d], i) => { const t = Math.min(1.6, (after - 22 - d * 8) / 40); return t > 0 ? <mesh key={i} position={[x * t * 0.6, y * t * 0.9, z * t * 0.6]}><sphereGeometry args={[0.012 + d * 0.012, 6, 4]} /><meshBasicMaterial color={i % 3 ? '#FFF6E0' : '#9BE37A'} transparent opacity={Math.max(0, 1 - t / 1.6)} /></mesh> : null; })}
    </group>
  );
};

/** Bacterias del suelo (filamentos) y moléculas de geosmina que suben. */
export const Bacteria = ({n = 7, mol = 0}) => {
  const f = useCurrentFrame();
  const list = useMemo(() => { const R = rng(41); return Array.from({length: n}).map(() => ({p: [(R() - 0.5) * 2.4, 0.05, (R() - 0.5) * 1.6], r: R() * 6, l: 3 + Math.floor(R() * 4)})); }, [n]);
  return (
    <group>
      {list.map((b, i) => <group key={i} position={b.p} rotation={[0, b.r, 0]}>{Array.from({length: b.l}).map((_, j) => <mesh key={j} position={[j * 0.11, 0.04 + Math.sin(f / 10 + j + i) * 0.01, Math.sin(j * 1.3) * 0.05]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.035, 0.07, 4, 8]} /><T c="#6BCB77" e="#1A5A2A" ei={0.3} /></mesh>)}</group>)}
      {mol > 0 && Array.from({length: 10}).map((_, i) => { const t = ((f / 70 + i / 10) % 1); const x = Math.sin(i * 2.1) * 1.2 + Math.sin(f / 30 + i) * 0.1, y = 0.2 + t * 2.4, z = Math.cos(i * 1.7) * 0.8; return <group key={i} position={[x, y, z]} rotation={[f / 20 + i, f / 25, 0]} scale={mol * (1 - t * 0.3)}>{[[0, 0, 0], [0.09, 0.05, 0], [-0.09, 0.05, 0], [0, -0.1, 0.03]].map((q, j) => <mesh key={j} position={q}><sphereGeometry args={[j ? 0.035 : 0.05, 8, 6]} /><meshBasicMaterial color={j === 3 ? '#E0262E' : '#FFD43B'} /></mesh>)}</group>; })}
    </group>
  );
};

/** Hojas que sueltan gotitas de aceite (gotas amarillas). */
export const Plant = ({pos = [0, 0, 0], oil = 0}) => {
  const f = useCurrentFrame();
  return (
    <group position={pos}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.03, 0.04, 1, 6]} /><T c="#3E7A34" /></mesh>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <group key={i} position={[0, 0.35 + i * 0.1, 0]} rotation={[0, i * 2.4, 0]}><mesh position={[0.17, 0.05, 0]} rotation={[-Math.PI / 2 + 0.5, 0, -Math.PI / 2]}><planeGeometry args={[0.2, 0.4]} /><meshStandardMaterial map={leafMap()} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.5} /></mesh></group>)}
      {oil > 0 && [0, 1, 2, 3].map((i) => { const t = ((f / 40 + i / 4) % 1); return <mesh key={i} position={[Math.cos(i * 1.6) * 0.3, 0.9 - t * 0.9, Math.sin(i * 1.6) * 0.3]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#F2C94C" transparent opacity={oil * (1 - t * 0.5)} /></mesh>; })}
    </group>
  );
};
export const Rocks = ({wet = 0}) => <group>{[[-1.2, 0, -0.5, 0.5], [0.9, 0, -0.8, 0.7], [0.1, 0, 0.6, 0.35]].map(([x, y, z, r], i) => <mesh key={i} geometry={rockGeo(i + 3)} position={[x, r * 0.45, z]} scale={[r * 1.2, r * 0.7, r]}><meshStandardMaterial map={rockMap(wet > 0.5)} bumpMap={soilBump()} bumpScale={1.5} roughness={wet > 0.5 ? 0.25 : 0.9} /></mesh>)}</group>;

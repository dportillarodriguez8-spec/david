import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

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

/** Calle seca de ciudad: edificios, acera, farolas; `wet` 0..1 oscurece el asfalto y crea charcos; `green` 0..1 trae hierba. */
export const City = ({wet = 0, green = 0}) => {
  const f = useCurrentFrame();
  const bld = useMemo(() => { const R = rng(9); return Array.from({length: 14}).map((_, i) => ({x: (i % 2 ? 1 : -1) * (7 + R() * 2), z: -4 - Math.floor(i / 2) * 7, w: 5 + R() * 2, h: 6 + R() * 10, c: ['#C9B9A0', '#B8A48A', '#D8C8AE', '#A89880'][Math.floor(R() * 4)]})); }, []);
  const grass = useMemo(() => { const R = rng(17); return Array.from({length: 160}).map(() => [(R() - 0.5) * 9, (R() - 0.5) * 30 - 8, 0.2 + R() * 0.35]); }, []);
  const road = '#' + new THREE.Color('#B8A88E').lerp(new THREE.Color('#4A4A50'), wet).getHexString();
  return (
    <group>
      <hemisphereLight args={['#FFF1DC', '#8A7A60', 1.0 - 0.3 * wet]} />
      <directionalLight position={[8, 20, 10]} intensity={1.4 - 0.7 * wet} color="#FFE6C0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}><planeGeometry args={[60, 90]} /><meshStandardMaterial color={road} roughness={1 - 0.75 * wet} metalness={0.1 * wet} /></mesh>
      {[-4.8, 4.8].map((x) => <mesh key={x} position={[x, 0.08, -20]}><boxGeometry args={[2.4, 0.16, 90]} /><T c="#D8D0C0" /></mesh>)}
      {bld.map((b, i) => <group key={i} position={[b.x, b.h / 2, b.z]}><mesh><boxGeometry args={[b.w, b.h, 6]} /><T c={b.c} /></mesh>{Array.from({length: Math.floor(b.h / 2.2)}).map((_, j) => <mesh key={j} position={[b.x > 0 ? -b.w / 2 - 0.01 : b.w / 2 + 0.01, -b.h / 2 + 1.6 + j * 2.2, 0]} rotation={[0, b.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}><planeGeometry args={[3.6, 1.1]} /><meshBasicMaterial color={(i + j) % 3 ? '#7FA8C9' : '#F6D58A'} /></mesh>)}</group>)}
      {[-6, 6].map((x) => [0, -12, -24].map((z) => <group key={`${x}${z}`} position={[x * 0.8, 0, z]}><mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.07, 0.09, 4.4, 8]} /><T c="#2E3440" /></mesh><mesh position={[0, 4.4, 0]}><sphereGeometry args={[0.25, 10, 8]} /><meshBasicMaterial color="#FFE9A8" /></mesh></group>))}
      {wet > 0.3 && [[-1.5, -3], [1.8, -7], [-0.5, -12], [2.5, -16]].map(([x, z], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]}><circleGeometry args={[0.6 + i * 0.2, 24]} /><meshStandardMaterial color="#8FA8C0" metalness={0.6} roughness={0.05} transparent opacity={(wet - 0.3) * 1.2} /></mesh>)}
      {green > 0 && grass.map(([x, z, hh], i) => <mesh key={i} position={[x + (x > 0 ? 5 : -5), hh * green / 2, z]} rotation={[0, 0, Math.sin(f / 20 + i) * 0.15]}><coneGeometry args={[0.05, hh * green * 2, 4]} /><T c="#4FA34E" /></mesh>)}
    </group>
  );
};

/** Macro del suelo: granos de tierra porosa. */
export const Soil = ({wet = 0}) => {
  const grains = useMemo(() => { const R = rng(23); return Array.from({length: 90}).map(() => [(R() - 0.5) * 3, R() * 0.05, (R() - 0.5) * 3, 0.06 + R() * 0.12, R()]); }, []);
  return (
    <group>
      <hemisphereLight args={['#FFF1DC', '#6A5A40', 1.1]} />
      <directionalLight position={[2, 5, 3]} intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><meshStandardMaterial color={wet ? '#6A4E34' : '#A8865E'} roughness={1} /></mesh>
      {grains.map(([x, y, z, r, c], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.6, 1]}><dodecahedronGeometry args={[r, 0]} /><T c={c < 0.5 ? '#B89068' : '#8A6A48'} /></mesh>)}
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
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.28, 0.5 + i * 0.12, Math.sin(i * 1.3) * 0.28]} rotation={[0.4, i * 1.3, 0.6]} scale={[1, 0.15, 0.5]}><sphereGeometry args={[0.3, 12, 8]} /><T c="#4FA34E" /></mesh>)}
      {oil > 0 && [0, 1, 2, 3].map((i) => { const t = ((f / 40 + i / 4) % 1); return <mesh key={i} position={[Math.cos(i * 1.6) * 0.3, 0.9 - t * 0.9, Math.sin(i * 1.6) * 0.3]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#F2C94C" transparent opacity={oil * (1 - t * 0.5)} /></mesh>; })}
    </group>
  );
};
export const Rocks = ({wet = 0}) => <group>{[[-1.2, 0, -0.5, 0.5], [0.9, 0, -0.8, 0.7], [0.1, 0, 0.6, 0.35]].map(([x, y, z, r], i) => <mesh key={i} position={[x, r * 0.5, z]} scale={[1.2, 0.7, 1]}><dodecahedronGeometry args={[r, 1]} /><meshStandardMaterial color={wet ? '#5A5A62' : '#A8A096'} roughness={1 - wet * 0.7} metalness={wet * 0.2} /></mesh>)}</group>;

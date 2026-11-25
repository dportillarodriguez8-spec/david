import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const T = ({c, e = '#000000'}) => <meshToonMaterial color={c} emissive={e} />;
const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

/** Color del plumaje según «nivel de pigmento» p (0 = blanco/gris, 1 = rosa intenso). */
export const plume = (p, base = '#EDEDED') => '#' + new THREE.Color(base).lerp(new THREE.Color('#F2709C'), Math.max(0, Math.min(1, p))).getHexString();

/**
 * Flamenco 3D. p: pigmento (0–1); dip: 0 = cuello erguido, 1 = cabeza del revés en el agua;
 * walk: fase de paso; oneLeg: a la pata coja; ph: desfase de animación.
 */
export const Flamingo = ({pos = [0, 0, 0], rotY = 0, s = 1, p = 1, dip = 0, walk = null, oneLeg = false, ph = 0, base = '#EDEDED', look = 0}) => {
  const f = useCurrentFrame() + ph * 37;
  const col = plume(p, base); const leg = plume(Math.min(1, p * 1.15), '#C9C2BA');
  const sway = Math.sin(f / 14) * 0.04;
  const neck = useMemo(() => {
    const d = Math.round(dip * 20) / 20; const sw = Math.round(sway * 100) / 100;
    const P = [[0, 1.12, 0.42], [0, 1.45 - d * 0.4, 0.5 + d * 0.15], [0, 1.85 - d * 1.0, 0.36 + d * 0.5], [sw, 2.15 - d * 1.75, 0.5 + d * 0.7], [sw, 2.25 - d * 2.15, 0.7 + d * 0.62]].map((a) => new THREE.Vector3(...a));
    return new THREE.CatmullRomCurve3(P);
  }, [dip, sway]);
  const geo = useMemo(() => new THREE.TubeGeometry(neck, 24, 0.055, 8, false), [neck]);
  const end = neck.getPoint(1); const tan = neck.getTangent(1);
  const headRot = [0.35 + dip * 2.5, 0, 0];
  const step = walk == null ? 0 : Math.sin(walk);
  const Leg = ({side, lift}) => (
    <group position={[side * 0.12, 0.95, 0]}>
      <group rotation={[lift ? -1.1 : step * side * 0.35, 0, 0]}>
        <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[0.03, 0.025, 0.5, 6]} /><T c={leg} /></mesh>
        <mesh position={[0, -0.5, 0]}><sphereGeometry args={[0.045, 8, 6]} /><T c={leg} /></mesh>
        <group position={[0, -0.5, 0]} rotation={[lift ? 2.2 : -step * side * 0.3, 0, 0]}>
          <mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.025, 0.022, 0.44, 6]} /><T c={leg} /></mesh>
          <mesh position={[0, -0.44, 0.06]} scale={[1, 0.25, 1.6]}><sphereGeometry args={[0.07, 8, 6]} /><T c={leg} /></mesh>
        </group>
      </group>
    </group>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      <group position={[0, walk == null ? 0 : Math.abs(Math.cos(walk)) * 0.03, 0]}>
        <mesh position={[0, 1.15, 0]} scale={[0.36, 0.3, 0.55]}><sphereGeometry args={[1, 24, 16]} /><T c={col} /></mesh>
        <mesh position={[0, 1.22, -0.5]} rotation={[-0.5, 0, 0]} scale={[0.18, 0.08, 0.28]}><sphereGeometry args={[1, 12, 8]} /><T c={col} /></mesh>
        {[-1, 1].map((sd) => <group key={sd}><mesh position={[sd * 0.3, 1.2, -0.05]} scale={[0.08, 0.22, 0.48]} rotation={[0.1, 0, sd * 0.1]}><sphereGeometry args={[1, 12, 8]} /><T c={plume(p * 1.2, base)} /></mesh><mesh position={[sd * 0.3, 1.17, -0.42]} scale={[0.07, 0.1, 0.2]}><sphereGeometry args={[1, 8, 6]} /><T c="#1B1B20" /></mesh></group>)}
        <mesh geometry={geo}><T c={col} /></mesh>
        <group position={[end.x, end.y, end.z]} rotation={headRot}>
          <group rotation={[0, look, 0]}>
            <mesh><sphereGeometry args={[0.1, 14, 10]} /><T c={col} /></mesh>
            {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.07, 0.03, 0.03]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#F2D24A" /></mesh>)}
            {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.085, 0.03, 0.04]}><sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>)}
            <mesh position={[0, -0.01, 0.13]} rotation={[Math.PI / 2 + 0.25, 0, 0]}><coneGeometry args={[0.05, 0.16, 10]} /><T c="#F4E6E0" /></mesh>
            <mesh position={[0, -0.06, 0.2]} rotation={[Math.PI / 2 + 0.9, 0, 0]}><coneGeometry args={[0.04, 0.1, 10]} /><T c="#15151A" /></mesh>
          </group>
        </group>
        <Leg side={-1} lift={false} /><Leg side={1} lift={oneLeg} />
      </group>
    </group>
  );
};

/** Polluelo: bola de plumón gris con pico recto. */
export const Chick = ({pos = [0, 0, 0], rotY = 0, s = 1, ph = 0}) => {
  const f = useCurrentFrame() + ph * 31; const b = Math.abs(Math.sin(f / 7)) * 0.03;
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={s}>
      <mesh position={[0, 0.42 + b, 0]} scale={[0.3, 0.27, 0.34]}><sphereGeometry args={[1, 18, 12]} /><T c="#B8B6B2" /></mesh>
      <mesh position={[0, 0.72 + b, 0.18]}><sphereGeometry args={[0.15, 14, 10]} /><T c="#C8C6C2" /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.08, 0.76 + b, 0.3]}><sphereGeometry args={[0.025, 8, 6]} /><meshBasicMaterial color="#111" /></mesh>)}
      <mesh position={[0, 0.7 + b, 0.38]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.04, 0.14, 8]} /><T c="#2A2A30" /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.1, 0.12, 0]}><cylinderGeometry args={[0.035, 0.03, 0.26, 6]} /><T c="#5A5A62" /></mesh>)}
    </group>
  );
};

/** Lago salino con orilla, colinas y juncos. */
export const Lake = ({f = 0}) => {
  const reeds = useMemo(() => { const R = rng(9); return Array.from({length: 60}).map(() => [(R() - 0.5) * 30, -6 - R() * 8, 0.8 + R() * 1.2]); }, []);
  return (
    <group>
      <hemisphereLight args={['#FFF4E0', '#7A9A6A', 1.0]} />
      <directionalLight position={[10, 20, 12]} intensity={1.7} color="#FFE6C4" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}><planeGeometry args={[400, 400]} /><T c="#A89070" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, -20]}><planeGeometry args={[400, 360]} /><meshPhongMaterial color="#8CCFDC" specular="#ffffff" shininess={90} transparent opacity={0.78} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[Math.sin(f / 30 + i) * 0.4 + (i - 2) * 6, 0.13, -2 - i * 5]}><ringGeometry args={[0.6 + ((f / 20 + i * 0.3) % 1) * 1.5, 0.66 + ((f / 20 + i * 0.3) % 1) * 1.5, 32]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.4 * (1 - ((f / 20 + i * 0.3) % 1))} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 12]}><planeGeometry args={[400, 14]} /><T c="#D8C49A" /></mesh>
      {[[-60, 0, -140, 40, '#9AB06A'], [20, 0, -160, 55, '#B79F78'], [90, 0, -130, 38, '#8FA866'], [-130, 0, -120, 45, '#B0A07A']].map(([x, y, z, r, c], i) => <mesh key={i} position={[x, y - r * 0.55, z]} scale={[1.6, 1, 1]}><sphereGeometry args={[r, 24, 12]} /><T c={c} /></mesh>)}
      {reeds.map(([x, z, h], i) => <mesh key={i} position={[x, h / 2, z]} rotation={[0, 0, Math.sin(f / 25 + i) * 0.08]}><cylinderGeometry args={[0.02, 0.03, h, 4]} /><T c="#5E8A3A" /></mesh>)}
    </group>
  );
};

/** Artemia (pequeño crustáceo) nadando. */
export const Shrimp = ({pos, rot = 0, s = 1, ph = 0}) => {
  const f = useCurrentFrame() + ph * 13;
  return (
    <group position={pos} rotation={[0, rot, Math.sin(f / 3) * 0.2]} scale={s}>
      <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.05, 0.22, 4, 8]} /><T c="#F28A3A" e="#401800" /></mesh>
      <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2 + Math.sin(f / 2) * 0.4]}><coneGeometry args={[0.04, 0.14, 6]} /><T c="#E06A20" /></mesh>
      {Array.from({length: 6}).map((_, i) => <mesh key={i} position={[0.1 - i * 0.04, -0.06, 0]} rotation={[0, 0, Math.sin(f / 1.5 + i) * 0.6]}><boxGeometry args={[0.01, 0.08, 0.01]} /><T c="#F4A060" /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} position={[0.15, 0.02, sd * 0.04]}><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>)}
    </group>
  );
};
/** Alga microscópica (cadena de esferas verdeazuladas). */
export const Alga = ({pos, ph = 0}) => {
  const f = useCurrentFrame() + ph * 17;
  return <group position={pos} rotation={[f / 60 + ph, f / 80, 0]}>{Array.from({length: 6}).map((_, i) => <mesh key={i} position={[Math.sin(i * 0.9) * 0.08, i * 0.07, 0]}><sphereGeometry args={[0.04, 8, 6]} /><T c="#3FB48A" e="#05301A" /></mesh>)}</group>;
};
/** Zanahoria (carotenoides). */
export const Carrot = ({pos, s = 1, rot = 0}) => (
  <group position={pos} scale={s} rotation={[0, rot, 0.4]}>
    <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.18, 0.9, 12]} /><T c="#F2821E" /></mesh>
    {[-0.6, 0, 0.6].map((a, i) => <mesh key={i} position={[Math.sin(a) * 0.1, 0.6, 0]} rotation={[0, 0, a]}><coneGeometry args={[0.05, 0.4, 6]} /><T c="#4FA34E" /></mesh>)}
  </group>
);
/** Partículas de pigmento que viajan de a → b (p 0..1). */
export const Flow = ({a, b, n = 18, p = 0, col = '#FF7A2A', r = 0.04}) => {
  const f = useCurrentFrame();
  if (p <= 0) return null;
  return <group>{Array.from({length: n}).map((_, i) => { const t = ((f / 40 + i / n) % 1); if (t > p) return null; const x = a[0] + (b[0] - a[0]) * t + Math.sin(t * 9 + i) * 0.08, y = a[1] + (b[1] - a[1]) * t + Math.sin(t * 3.14) * 0.3, z = a[2] + (b[2] - a[2]) * t; return <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 6, 4]} /><meshBasicMaterial color={col} /></mesh>; })}</group>;
};

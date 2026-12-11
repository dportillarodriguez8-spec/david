import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {Earth} from '../../shared/3d/World';
import {Room} from '../../dc11/src/Sets';
import {SIMPLE} from '../../dc11/src/Simple';

/* reparto extra para este vídeo */
Object.assign(SIMPLE, {
  yo: {top: '#3A6EA5', pants: '#2F3A55', shoes: '#F4F4F4', hair: '#4A3020'},
  camarero: {top: '#2A2A2E', pants: '#2A2A2E', shoes: '#111114', hair: '#1A1410', stubble: true},
  medica: {top: '#F4F4F4', pants: '#3FB8A8', shoes: '#F4F4F4', hair: '#6A3A22', long: true},
  viajera: {top: '#26A69A', pants: '#3A3A46', shoes: '#F4F4F4', hair: '#2A1C14', long: true},
  viajero: {top: '#E8A03A', pants: '#4A4A50', shoes: '#3A2A20', hair: '#8A5A30'},
  oficinista: {top: '#F4F4F4', pants: '#2F3A55', shoes: '#2A2A2E', hair: '#8A5A30'},
  jefa: {top: '#5A4AA8', pants: '#5A4AA8', shoes: '#2A2A2E', hair: '#1A1410', dress: true, long: true},
  vecina: {top: '#F2C230', pants: '#3A5A9A', shoes: '#F4F4F4', hair: '#C08040', long: true},
  vecino: {top: '#E04A4A', pants: '#3A3A46', shoes: '#F4F4F4', hair: '#2A1C14'},
  abuelo: {top: '#6A8A5A', pants: '#4A4A50', shoes: '#3A2A20', hair: '#D8D4CC', bald: true, mustache: true},
});

const T = ({c, e, ei = 1}) => <meshStandardMaterial color={c} emissive={e || '#000000'} emissiveIntensity={ei} />;
const B = ({p, s, c, r, e}) => <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><T c={c} e={e} /></mesh>;
/** Pantalla que brilla (sin contorno). */
const Scr = ({p, s, c, r}) => <mesh position={p} rotation={r} userData={{noOl: true}}><planeGeometry args={s} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>;

/* ---------- planeta con la red mundial: off 0..1 apaga ciudades y conexiones ---------- */
const CITIES = [[40.4, -3.7], [51.5, 0], [48.9, 2.3], [40.7, -74], [34, -118], [-23.5, -46.6], [35.7, 139.7], [31.2, 121.5], [19, 72.8], [-33.9, 151.2], [55.8, 37.6], [30, 31.2], [1.3, 103.8], [6.5, 3.4], [19.4, -99.1], [25.2, 55.3]];
const LINKS = [[0, 1], [1, 3], [3, 4], [0, 5], [2, 10], [10, 7], [7, 6], [8, 12], [12, 9], [11, 13], [4, 6], [14, 3], [15, 8], [0, 11], [5, 13], [2, 15]];
const ll = (lat, lon, r) => { const a = (90 - lat) * Math.PI / 180, b = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(a) * Math.cos(b), r * Math.cos(a), r * Math.sin(a) * Math.sin(b)); };
export const NetGlobe = ({off = 0, spin = 0, r = 2}) => {
  const f = useCurrentFrame();
  const tubes = useMemo(() => LINKS.map(([a, b]) => { const p = ll(...CITIES[a], r), q = ll(...CITIES[b], r); const m = p.clone().add(q).multiplyScalar(0.5); m.setLength(r + p.distanceTo(q) * 0.35); return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, m, q), 40, 0.012, 6, false); }), [r]);
  const stars = useMemo(() => { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, v = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1; const th = v * Math.PI * 2, z = u * 2 - 1, s = Math.sqrt(1 - z * z); p.set([60 * s * Math.cos(th), 60 * z, 60 * s * Math.sin(th)], i * 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; }, []);
  return (
    <group>
      <ambientLight intensity={0.35} /><directionalLight position={[5, 3, 5]} intensity={2.2} /><pointLight position={[-4, -2, 3]} intensity={8} color="#3A7AFF" />
      <points geometry={stars}><pointsMaterial color="#fff" size={2} sizeAttenuation={false} /></points>
      <group rotation={[0.35, spin, 0]}>
        <Earth r={r} tilt={0} />
        {tubes.map((g, i) => { const k = Math.min(1, Math.max(0, (1 - off) * 1.6 - (i / LINKS.length) * 0.6)); const pulse = (f / 20 + i * 0.37) % 1;
          return <mesh key={i} geometry={g}><meshBasicMaterial color={i % 3 ? '#39E6FF' : '#FF3D8B'} transparent opacity={k * (0.55 + 0.45 * pulse)} toneMapped={false} /></mesh>; })}
        {CITIES.map((c, i) => { const p = ll(...c, r * 1.005); const dead = off > i / CITIES.length; return <mesh key={i} position={p}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color={dead ? '#FF2A2A' : '#9FF8FF'} toneMapped={false} /></mesh>; })}
      </group>
    </group>
  );
};

/* ---------- cafetería ---------- */
export const Cafe = ({err = 0}) => (
  <group>
    <Room wall="#E9C9A0" floor="#8A5A3A" kind="estudio" />
    <B p={[0, 0.55, 0.2]} s={[4.2, 1.1, 0.8]} c="#5A3A2A" /><B p={[0, 1.14, 0.2]} s={[4.4, 0.08, 0.95]} c="#E8E2D6" />
    <B p={[-1.3, 1.6, 0.1]} s={[0.7, 0.85, 0.5]} c="#B8BCC4" /><B p={[-1.3, 1.45, 0.38]} s={[0.4, 0.06, 0.1]} c="#333" />
    {[-0.4, -0.1].map((x) => <mesh key={x} position={[x, 1.26, 0.35]}><cylinderGeometry args={[0.08, 0.06, 0.16, 14]} /><T c="#FFFFFF" /></mesh>)}
    {/* datáfono */}
    <group position={[0.55, 1.18, 0.42]} rotation={[-0.5, -0.3, 0]}>
      <B p={[0, 0.12, 0]} s={[0.26, 0.4, 0.08]} c="#26262C" />
      <Scr p={[0, 0.2, 0.042]} s={[0.2, 0.14]} c={err ? '#FF3A3A' : '#39E6FF'} />
    </group>
    {err > 0 && <pointLight position={[0.55, 1.5, 0.8]} intensity={2.5} distance={2} color="#FF3A3A" />}
  </group>
);

/* ---------- hospital ---------- */
export const Hospital = ({err = 0}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <Room wall="#CDEDEA" floor="#E4E0D8" kind="cuarto" />
      {/* monitor del historial */}
      <group position={[1.6, 0, -1.2]} rotation={[0, -0.35, 0]}>
        <B p={[0, 0.7, 0]} s={[0.08, 1.4, 0.08]} c="#9AA0A8" /><B p={[0, 0.04, 0]} s={[0.6, 0.08, 0.6]} c="#9AA0A8" />
        <B p={[0, 1.75, 0]} s={[1.1, 0.75, 0.08]} c="#22262E" />
        <Scr p={[0, 1.75, 0.045]} s={[1.0, 0.65]} c={err ? (f % 16 < 10 ? '#C82A2A' : '#7A1A1A') : '#2A8ACF'} />
      </group>
      {/* gotero */}
      <group position={[-0.9, 0, -1.3]}><B p={[0, 1.1, 0]} s={[0.05, 2.2, 0.05]} c="#C0C4CA" /><B p={[0.12, 2.0, 0]} s={[0.18, 0.3, 0.06]} c="#D8F0FF" /></group>
      <B p={[-2.0, 1.35, -1.35]} s={[0.6, 0.1, 0.5]} c="#3FB8A8" />
    </group>
  );
};

/* ---------- aeropuerto: vestíbulo con cristalera y avión pasando ---------- */
export const Airport = () => {
  const f = useCurrentFrame(); const px = -14 + f * 0.09;
  return (
    <group>
      <hemisphereLight args={['#E8F2FF', '#7A7468', 1.2]} /><directionalLight position={[3, 8, 6]} intensity={2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 20]} /><T c="#B8BCC4" /></mesh>
      {Array.from({length: 10}).map((_, i) => <mesh key={i} position={[-9 + i * 2, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.04, 20]} /><meshBasicMaterial color="#000" transparent opacity={0.1} /></mesh>)}
      {/* cristalera */}
      <mesh position={[0, 3, -4]}><planeGeometry args={[30, 6]} /><meshBasicMaterial color="#8FCBF5" /></mesh>
      <mesh position={[0, 0.6, -3.98]}><planeGeometry args={[30, 1.2]} /><meshBasicMaterial color="#9A9A90" /></mesh>
      {Array.from({length: 9}).map((_, i) => <B key={i} p={[-8 + i * 2, 3, -3.9]} s={[0.14, 6, 0.14]} c="#F4F4F4" />)}
      <B p={[0, 5.9, -3.9]} s={[30, 0.2, 0.2]} c="#F4F4F4" />
      {/* avión */}
      <group position={[px, 3.8 + px * 0.06, -6]} rotation={[0, 0, 0.06]} scale={0.8}>
        <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.35, 3.2, 8, 16]} /><T c="#FFFFFF" /></mesh>
        <B p={[0.1, -0.05, 0]} s={[1.0, 0.06, 4.2]} c="#E8ECF2" /><B p={[-1.75, 0.45, 0]} s={[0.6, 0.8, 0.06]} c="#3A6EA5" /><B p={[-1.75, 0, 0]} s={[0.4, 0.05, 1.4]} c="#E8ECF2" />
      </group>
      {/* panel de salidas */}
      <group position={[-1.9, 3.3, -3.6]}>
        <B p={[0, 0, 0]} s={[2.4, 1.3, 0.12]} c="#1A1E26" />
        {[0, 1, 2, 3].map((i) => <Scr key={i} p={[0, 0.42 - i * 0.28, 0.065]} s={[2.1, 0.16]} c={f % 30 < 18 ? '#FF3A3A' : '#8A1A1A'} />)}
        <B p={[0, 1.4, 0]} s={[0.06, 1.5, 0.06]} c="#888" />
      </group>
      {/* mostrador */}
      <B p={[2.4, 0.55, -1.8]} s={[2.6, 1.1, 0.7]} c="#3A6EA5" /><B p={[2.4, 1.13, -1.8]} s={[2.7, 0.06, 0.8]} c="#E8E8E8" />
      {[[-3, 0.4], [4.2, 0.9], [-0.4, 1.4]].map(([x, z], i) => <B key={i} p={[x, 0.3, z]} s={[0.45, 0.6, 0.25]} c={['#E04A4A', '#2A2A2E', '#F2C230'][i]} />)}
    </group>
  );
};

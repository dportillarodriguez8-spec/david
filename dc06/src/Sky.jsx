import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Place, ShadowFloor} from '../../shared/3d/Real';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, t))).getHexString();
export const RAINBOW = ['#FF3B3B', '#FF8A2A', '#FFD43B', '#5BE35B', '#3FA9F5', '#3F5BD6', '#8E5BD6'];

/** Paisaje de montañas con cielo que va del azul (sunset=0) al atardecer (sunset=1). */
let _sg;
const sunGlow = () => { if (_sg) return _sg; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,200,120,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return (_sg = new THREE.CanvasTexture(c)); };
export const Mountains = ({sunset = 0, haze = 0}) => {
  const late = sunset > 0.5;
  return (
    <group>
      <Place hdr={late ? 'spruit_sunrise_1k.hdr' : 'rooitou_park_1k.hdr'} rot={3.14} blur={0.03} bg={late ? 0.55 : 1} light={late ? 0.8 : 1} />
      {late && <mesh scale={600} renderOrder={-1}><sphereGeometry args={[1, 32, 16]} /><meshBasicMaterial color={sunset > 0.85 ? '#FF3A10' : '#FF6A1E'} transparent opacity={0.18 + 0.2 * (sunset - 0.5)} side={THREE.BackSide} depthWrite={false} fog={false} /></mesh>}
      <ShadowFloor y={1.5} op={0.4} />
      {late && <group position={[6, 8 - (sunset - 0.5) * 10, -160]}>
        <mesh><sphereGeometry args={[5, 32, 16]} /><meshBasicMaterial color="#FFD08A" fog={false} toneMapped={false} /></mesh>
        <sprite scale={[90, 90, 1]}><spriteMaterial map={sunGlow()} color="#FF7A30" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
      </group>}
      <directionalLight position={[2, 8, -20]} intensity={late ? 1.3 : 1.6} color={late ? '#FF9A5A' : '#FFF6E8'} />
      {haze > 0 && <mesh position={[0, 6, -30]}><planeGeometry args={[200, 40]} /><meshBasicMaterial color="#C88A5A" transparent opacity={haze * 0.35} depthWrite={false} /></mesh>}
    </group>
  );
};

/** Rayo blanco que se abre en los colores del arcoíris (prisma). */
export const Prism = ({split = 1}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <ambientLight intensity={0.6} /><directionalLight position={[2, 3, 4]} intensity={1.0} />
      <mesh position={[-1.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 3, 12]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.6, 0.6, 0.6, 3]} /><meshPhysicalMaterial color="#DDF2FF" transparent opacity={0.5} roughness={0} /></mesh>
      {RAINBOW.map((c, i) => <mesh key={i} position={[0.3 + 1.5 * split, (i - 3) * 0.12 * split, 0]} rotation={[0, 0, Math.PI / 2 + (i - 3) * 0.06 * split]} scale={[1, split, 1]}><cylinderGeometry args={[0.05, 0.05, 3, 8]} /><meshBasicMaterial color={c} /></mesh>)}
    </group>
  );
};

/** Moléculas del aire y fotones: los azules rebotan en todas direcciones, los rojos siguen recto. */
export const Scatter = ({blue = 1, red = 1, bounce = 1}) => {
  const f = useCurrentFrame();
  const mol = useMemo(() => { const R = rng(9); return Array.from({length: 26}).map(() => [(R() - 0.5) * 5, (R() - 0.5) * 6, (R() - 0.5) * 3, R() * 6]); }, []);
  const ph = useMemo(() => { const R = rng(21); return Array.from({length: 22}).map((_, i) => ({y: (R() - 0.5) * 4, z: (R() - 0.5) * 2, d: R(), blue: i % 2 === 0, ang: R() * Math.PI * 2, at: 0.3 + R() * 0.4})); }, []);
  return (
    <group>
      <ambientLight intensity={0.6} /><directionalLight position={[2, 3, 4]} intensity={1.2} />
      {mol.map(([x, y, z, r], i) => <group key={i} position={[x, y, z]} rotation={[r + f / 40, r, 0]}><mesh position={[-0.07, 0, 0]}><sphereGeometry args={[0.09, 10, 8]} /><T c={i % 4 ? '#9ADFFF' : '#FF8A8A'} /></mesh><mesh position={[0.07, 0, 0]}><sphereGeometry args={[0.09, 10, 8]} /><T c={i % 4 ? '#9ADFFF' : '#FF8A8A'} /></mesh></group>)}
      {ph.map((p, i) => { if (p.blue ? !blue : !red) return null; const t = ((f / 70 + p.d) % 1); const x0 = -3 + t * 6; let x = x0, y = p.y, z = p.z; if (p.blue && bounce && t > p.at) { const s = (t - p.at) * 6; x = -3 + p.at * 6 + Math.cos(p.ang) * s; y = p.y + Math.sin(p.ang) * s; } return <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.08, 10, 8]} /><meshBasicMaterial color={p.blue ? '#3FA9F5' : '#FF3B3B'} /></mesh>; })}
    </group>
  );
};

/** Ondas: corta (azul) frente a larga (roja). */
export const Waves = () => {
  const f = useCurrentFrame();
  const mk = (lambda, amp, phase) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 80}).map((_, i) => { const x = -3 + i * 0.075; return new THREE.Vector3(x, Math.sin((x - phase) * Math.PI * 2 / lambda) * amp, 0); })), 200, 0.04, 6, false);
  const b = mk(0.6, 0.35, f / 30), r = mk(1.6, 0.35, f / 30);
  return (
    <group>
      <ambientLight intensity={0.8} />
      <group position={[0, 0.9, 0]}><mesh geometry={b}><meshBasicMaterial color="#3FA9F5" /></mesh></group>
      <group position={[0, -0.9, 0]}><mesh geometry={r}><meshBasicMaterial color="#FF3B3B" /></mesh></group>
    </group>
  );
};

/** Diagrama: Tierra, atmósfera y el camino de la luz a mediodía o al atardecer. */
export const PathDiagram = ({sunset = 0}) => {
  const f = useCurrentFrame();
  const len = 1.2 + sunset * 4.8;
  const ang = -Math.PI / 2 + sunset * (Math.PI / 2 - 0.15);
  const obs = new THREE.Vector3(0, 4.0, 0);
  const dir = new THREE.Vector3(Math.cos(ang), -Math.sin(ang), 0).normalize();
  const start = obs.clone().sub(dir.clone().multiplyScalar(len));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
  const mid = obs.clone().add(start).multiplyScalar(0.5);
  return (
    <group>
      <ambientLight intensity={0.8} /><directionalLight position={[2, 3, 4]} intensity={1} />
      <mesh><sphereGeometry args={[4, 48, 32]} /><T c="#3F7FC2" /></mesh>
      <mesh><sphereGeometry args={[4.9, 48, 32]} /><meshBasicMaterial color="#9ADFFF" transparent opacity={0.18} depthWrite={false} /></mesh>
      <mesh position={[0, 4.12, 0]}><sphereGeometry args={[0.12, 12, 8]} /><meshBasicMaterial color="#F2A23A" /></mesh>
      <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.07, 0.07, len, 10]} /><meshBasicMaterial color={sunset > 0.5 ? '#FF6A2A' : '#FFFBE6'} /></mesh>
      {Array.from({length: Math.round(2 + sunset * 8)}).map((_, i) => { const t = (i + 1) / (2 + sunset * 8 + 1); const p = start.clone().add(dir.clone().multiplyScalar(len * t)); const off = ((f / 10 + i) % 6) * 0.08; return <mesh key={i} position={[p.x + off, p.y + off, 0.1]}><sphereGeometry args={[0.07, 8, 6]} /><meshBasicMaterial color="#3FA9F5" transparent opacity={1 - off} /></mesh>; })}
    </group>
  );
};

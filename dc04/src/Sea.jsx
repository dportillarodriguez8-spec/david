import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshStandardMaterial color={c} emissive={e} emissiveIntensity={ei} />;

/* texturas procedurales (piel moteada y relieve; arena) */
const canvasTex = (w, h, paint, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
let _skin;
const skinTex = () => _skin || (_skin = {
  map: canvasTex(512, 512, (g, w, h) => { const r = rng(4); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const v = 150 + r() * 105; g.fillStyle = `rgba(${v * 0.7},${v * 0.55},${v * 0.5},${0.25 + r() * 0.35})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 7, 0, 7); g.fill(); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,25,20,${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 7); g.fill(); } }),
  bump: canvasTex(512, 512, (g, w, h) => { const r = rng(9); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = Math.floor(100 + r() * 155); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); g.fill(); } }, false),
});
let _sand;
const sandTex = () => _sand || (_sand = canvasTex(1024, 1024, (g, w, h) => { const r = rng(2); g.fillStyle = '#C9B48A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 150 + r() * 90; g.fillStyle = `rgba(${v},${v * 0.9},${v * 0.7},0.5)`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(120,100,70,0.18)'; g.lineWidth = 6; g.beginPath(); const y = r() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 10); g.stroke(); } }));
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
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial map={(() => { const t = sandTex(); t.repeat.set(10, 10); return t; })()} bumpMap={sandTex()} bumpScale={0.6} roughness={0.95} /></mesh>
      {Array.from({length: 120}).map((_, i) => <mesh key={'n' + i} position={[Math.sin(i * 12.9) * 6, ((Math.cos(i * 4.1) * 3 + 3 - f * 0.004 * (1 + (i % 3))) % 6 + 6) % 6, -4 + Math.sin(i * 7.7) * 5]}><sphereGeometry args={[0.012, 4, 3]} /><meshBasicMaterial color="#DDF6FF" transparent opacity={0.6} /></mesh>)}
      {R.rocks.map(([x, z, r], i) => <mesh key={i} position={[x, r * 0.4, z]} scale={[1.3, 0.7, 1]}><dodecahedronGeometry args={[r, 3]} /><meshStandardMaterial color={i % 2 ? '#7A7A70' : '#8A8270'} roughness={0.95} bumpMap={skinTex().bump} bumpScale={3} /></mesh>)}
      {R.coral.map(([x, z, c], i) => <group key={i} position={[x, 0, z]}>{[0, 1, 2].map((j) => <mesh key={j} position={[Math.sin(j * 2) * 0.15, 0.3 + j * 0.15, Math.cos(j * 2) * 0.15]} rotation={[0.3 * Math.sin(j), 0, 0.4 * Math.cos(j)]}><cylinderGeometry args={[0.04, 0.07, 0.7, 6]} /><T c={['#F0457A', '#F2A23A', '#B98BFF'][Math.floor(c * 3)]} /></mesh>)}</group>)}
      {Array.from({length: 18}).map((_, i) => <mesh key={i} position={[Math.sin(i * 7) * 6, 0.6, -2 - (i % 6)]} rotation={[0, 0, Math.sin(f / 15 + i) * 0.2]}><coneGeometry args={[0.06, 1.2 + (i % 3) * 0.4, 4]} /><T c="#3E8E5A" /></mesh>)}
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
    const pts = Array.from({length: 9}).map((_, j) => { const t = j / 8; const r = 0.25 + t * 1.45; const w = Math.sin(f / 9 + i * 1.3 + t * 3) * 0.3 * t; return new THREE.Vector3(Math.cos(a + w) * r, 0.25 - t * 0.22 + Math.sin(f / 7 + i + t * 4) * 0.1 * t + (t > 0.85 ? Math.sin(f / 5 + i) * 0.06 : 0), Math.sin(a + w) * r); });
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.TubeGeometry(curve, 40, 0.12, 12, false);
    const P = g.attributes.position; const seg = 41, rad = 13;
    for (let si = 0; si < seg; si++) { const t = si / (seg - 1); const c0 = curve.getPointAt(Math.min(1, t)); const k2 = 1 - t * 0.88; for (let ri = 0; ri < rad; ri++) { const idx = si * rad + ri; const v = new THREE.Vector3().fromBufferAttribute(P, idx).sub(c0).multiplyScalar(k2).add(c0); P.setXYZ(idx, v.x, v.y, v.z); } }
    g.computeVertexNormals();
    const suck = Array.from({length: 12}).map((_, j) => { const t = 0.12 + j * 0.065; const p = curve.getPointAt(t); return [p.x, p.y - 0.11 * (1 - t * 0.85), p.z, 0.045 * (1 - t * 0.8)]; });
    return {g, suck};
  });
  const tx = skinTex();
  const paps = useMemo(() => { const r = rng(11); return Array.from({length: 30}).map(() => { const th = r() * Math.PI * 2, ph = r() * 1.2; return [Math.sin(ph) * Math.cos(th) * 0.5, 0.85 + Math.cos(ph) * 0.62, Math.sin(ph) * Math.sin(th) * 0.5]; }); }, []);
  const mat = <meshPhysicalMaterial color={c} map={tx.map} bumpMap={tx.bump} bumpScale={1.2 + pap * 4} roughness={0.42} clearcoat={0.7} clearcoatRoughness={0.25} sheen={0.4} sheenColor="#FFD0C0" transparent={alpha < 1} opacity={alpha} />;
  return (
    <group position={pos} scale={s} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.85, -0.1]} scale={[0.55, 0.7, 0.6]} rotation={[-0.3, 0, 0]}><sphereGeometry args={[1, 32, 24]} />{mat}</mesh>
      <mesh position={[0, 0.35, 0]} scale={[0.5, 0.35, 0.5]}><sphereGeometry args={[1, 24, 16]} />{mat}</mesh>
      {geos.map(({g, suck}, i) => <group key={i}><mesh geometry={g}>{mat}</mesh>{suck.map(([x, y, z, r], j) => <mesh key={j} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, r * 0.45, 8, 16]} /><meshPhysicalMaterial color={mix('#F2D6C8', c, 0.35)} roughness={0.5} clearcoat={0.5} /></mesh>)}</group>)}
      {[-1, 1].map((sd) => <group key={sd} position={[sd * 0.32, 0.55, 0.38]}><mesh scale={[1, 0.85, 1]}><sphereGeometry args={[0.15, 24, 16]} />{mat}</mesh><mesh position={[0, 0.005, 0.06]}><sphereGeometry args={[0.1, 24, 16]} /><meshPhysicalMaterial color={mix('#D9A845', bg, cam * 0.5)} roughness={0.3} clearcoat={1} /></mesh><mesh position={[0, 0.005, 0.155]} scale={[1, 0.28, 0.4]}><sphereGeometry args={[0.055, 16, 10]} /><meshStandardMaterial color="#0A0A0C" roughness={0.1} /></mesh><mesh position={[0, 0.06, 0.07]} rotation={[-0.5, 0, 0]} scale={[1.05, 0.5, 0.9]}><sphereGeometry args={[0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat}</mesh></group>)}
      {pap > 0 && paps.map((p, i) => <mesh key={i} position={p} scale={[pap, pap * 0.7, pap]}><sphereGeometry args={[0.05 + (i % 3) * 0.015, 12, 8]} />{mat}</mesh>)}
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

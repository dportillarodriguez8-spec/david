import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const T = ({c, e = '#000000', ei = 0}) => <meshToonMaterial color={c} emissive={e} emissiveIntensity={ei} />;
const PAL = ['#E0262E', '#FFD43B', '#3F7FC2', '#5BE35B', '#F2A23A', '#B98BFF', '#F0457A', '#5EC8F2', '#FFFFFF', '#8A5A2E'];

/** Productos de una balda (InstancedMesh: cajas, botellas o latas de colores). */
const Products = ({w = 4, y = 0, seed = 1, kind = 'box', glow = 0, palette = PAL, h = 0.32}) => {
  const ref = useRef();
  const n = Math.floor(w / 0.24);
  const data = useMemo(() => { const R = rng(seed); return Array.from({length: n}).map((_, i) => ({x: -w / 2 + 0.12 + i * (w / n), h: h * (0.7 + R() * 0.5), c: palette[Math.floor(R() * palette.length)]})); }, [n, w, seed]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(); const col = new THREE.Color();
    data.forEach((d, i) => { m.compose(new THREE.Vector3(d.x, y + d.h / 2, 0), new THREE.Quaternion(), new THREE.Vector3(1, d.h / 0.3, 1)); ref.current.setMatrixAt(i, m); ref.current.setColorAt(i, col.set(d.c)); });
    ref.current.instanceMatrix.needsUpdate = true; if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [data, y]);
  const geo = kind === 'bottle' ? <cylinderGeometry args={[0.07, 0.08, 0.3, 10]} /> : kind === 'can' ? <cylinderGeometry args={[0.09, 0.09, 0.3, 12]} /> : <boxGeometry args={[0.2, 0.3, 0.16]} />;
  return <instancedMesh ref={ref} args={[null, null, n]}>{geo}<meshToonMaterial emissive="#ffffff" emissiveIntensity={glow} /></instancedMesh>;
};

/** Estantería con 4 baldas; `eye` resalta la balda a la altura de los ojos y `kids` la de los niños. */
export const Shelf = ({pos = [0, 0, 0], rot = 0, w = 4, seed = 1, eye = 0, kids = 0, kind = 'box', kidsKind = 'box'}) => {
  const levels = [0.15, 0.75, 1.45, 2.15];
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, 1.35, -0.32]}><boxGeometry args={[w + 0.1, 2.7, 0.06]} /><T c="#E8E8EC" /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (w / 2 + 0.03), 1.35, -0.1]}><boxGeometry args={[0.06, 2.7, 0.5]} /><T c="#D0D0D6" /></mesh>)}
      {levels.map((y, i) => <group key={i}>
        <mesh position={[0, y - 0.03, -0.08]}><boxGeometry args={[w, 0.05, 0.5]} /><T c={i === 2 && eye ? '#FFF6C8' : '#C9CED8'} e="#FFE08A" ei={i === 2 ? eye * 0.6 : 0} /></mesh>
        <Products w={w - 0.1} y={y} seed={seed * 10 + i} kind={i === 1 ? kidsKind : kind} glow={i === 2 ? eye * 0.25 : i === 1 ? kids * 0.25 : 0} palette={i === 1 && kidsKind === 'cereal' ? ['#FFD43B', '#F0457A', '#5EC8F2', '#5BE35B'] : PAL} h={i === 1 && kidsKind === 'cereal' ? 0.42 : 0.32} />
        <mesh position={[0, y - 0.02, 0.18]}><boxGeometry args={[w, 0.07, 0.02]} /><T c="#FFFFFF" /></mesh>
      </group>)}
    </group>
  );
};

/** Cartel de oferta que cuelga de la balda. */
export const Sign = ({pos, s = 1, col = '#E0262E', rot = 0}) => {
  const f = useCurrentFrame();
  return <group position={pos} rotation={[0, rot, Math.sin(f / 8) * 0.06]} scale={s}><mesh><boxGeometry args={[0.5, 0.34, 0.02]} /><T c={col} e={col} ei={0.35} /></mesh><mesh position={[0, 0, 0.012]}><circleGeometry args={[0.12, 5]} /><meshBasicMaterial color="#FFD43B" /></mesh></group>;
};

/** Carrito de la compra con contenido creciente (fill = nº de productos). */
export const Cart = ({pos, rot = 0, fill = 0}) => {
  const items = useMemo(() => { const R = rng(77); return Array.from({length: 40}).map((_, i) => ({p: [(R() - 0.5) * 0.7, 0.75 + Math.floor(i / 10) * 0.18 + R() * 0.1, (R() - 0.5) * 0.45], c: PAL[Math.floor(R() * PAL.length)], s: [0.16 + R() * 0.12, 0.2 + R() * 0.15, 0.12 + R() * 0.1], r: R() * 3})); }, []);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.8, 0]}><boxGeometry args={[0.9, 0.55, 0.6]} /><meshToonMaterial color="#B8C2CC" wireframe /></mesh>
      <mesh position={[0, 0.54, 0]}><boxGeometry args={[0.9, 0.03, 0.6]} /><T c="#8A96A4" /></mesh>
      <mesh position={[-0.55, 1.1, 0]} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.03, 0.03, 0.7, 8]} /><T c="#E0262E" /></mesh>
      {[[-0.4, -0.25], [-0.4, 0.25], [0.4, -0.25], [0.4, 0.25]].map(([x, z], i) => <group key={i}><mesh position={[x, 0.3, z]}><cylinderGeometry args={[0.015, 0.015, 0.5, 6]} /><T c="#8A96A4" /></mesh><mesh position={[x, 0.07, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.05, 12]} /><T c="#222" /></mesh></group>)}
      {items.slice(0, Math.floor(fill)).map((it, i) => <mesh key={i} position={it.p} rotation={[0, it.r, 0]}><boxGeometry args={it.s} /><T c={it.c} /></mesh>)}
    </group>
  );
};

/** Nave del supermercado: suelo de baldosas, techo con luces, pasillos. */
export const Hall = ({aisles = 4, len = 14}) => {
  const tiles = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#EDEDE6'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#D8D8D0'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); t.magFilter = THREE.NearestFilter; return t; }, []);
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#C8C0B0', 1.4]} />
      <directionalLight position={[3, 10, 6]} intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial map={tiles} roughness={0.35} /></mesh>
      <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><T c="#F4F4F0" /></mesh>
      {Array.from({length: 6}).map((_, i) => Array.from({length: 4}).map((__, j) => <mesh key={`${i}${j}`} position={[-7.5 + j * 5, 4.18, 6 - i * 4]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 0.4]} /><meshBasicMaterial color="#FFFFFF" /></mesh>))}
      <mesh position={[0, 2.1, -16]}><boxGeometry args={[60, 4.2, 0.2]} /><T c="#F2E3C2" /></mesh>
      {[-10, 10].map((x) => <mesh key={x} position={[x, 2.1, -4]}><boxGeometry args={[0.2, 4.2, 30]} /><T c="#F2E3C2" /></mesh>)}
      {Array.from({length: aisles}).map((_, a) => { const x = -6 + a * 4; return <group key={a}><Shelf pos={[x - 1.0, 0, -2 - len / 4]} rot={Math.PI / 2} w={len / 2} seed={a * 3 + 1} /><Shelf pos={[x + 1.0, 0, -2 - len / 4]} rot={-Math.PI / 2} w={len / 2} seed={a * 3 + 2} /></group>; })}
    </group>
  );
};

/** Línea de caja con expositor de chucherías. */
export const Checkout = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh position={[0, 0.45, 0]}><boxGeometry args={[3, 0.9, 0.9]} /><T c="#3A3A44" /></mesh>
    <mesh position={[0, 0.91, 0]}><boxGeometry args={[2.8, 0.02, 0.7]} /><T c="#15151A" /></mesh>
    <group position={[-1.9, 0, 0.1]}>{[0.3, 0.7, 1.1, 1.5].map((y, i) => <group key={i}><mesh position={[0, y - 0.03, 0]}><boxGeometry args={[0.8, 0.04, 0.4]} /><T c="#C9CED8" /></mesh>{Array.from({length: 6}).map((_, j) => <mesh key={j} position={[-0.32 + j * 0.13, y + 0.08, 0]}><boxGeometry args={[0.1, 0.16, 0.05]} /><T c={PAL[(i * 6 + j) % 8]} /></mesh>)}</group>)}</group>
  </group>
);

/** Ticket de compra que se desenrolla. */
export const Receipt = ({pos, len = 1}) => (
  <group position={pos}>
    <mesh position={[0, -len / 2, 0]}><planeGeometry args={[0.5, len]} /><meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} /></mesh>
    {Array.from({length: Math.floor(len / 0.08)}).map((_, i) => <mesh key={i} position={[-0.05 + (i % 3) * 0.02, -0.05 - i * 0.08, 0.002]}><planeGeometry args={[0.3 - (i % 4) * 0.04, 0.02]} /><meshBasicMaterial color="#555" /></mesh>)}
  </group>
);
/** Producto que vuela de la estantería al carro (p 0..1). */
export const Fly = ({a, b, p, c = '#F2A23A'}) => { if (p <= 0 || p >= 1) return null; const x = a[0] + (b[0] - a[0]) * p, y = a[1] + (b[1] - a[1]) * p + Math.sin(p * Math.PI) * 0.8, z = a[2] + (b[2] - a[2]) * p; return <mesh position={[x, y, z]} rotation={[p * 6, p * 4, 0]}><boxGeometry args={[0.22, 0.3, 0.16]} /><T c={c} /></mesh>; };
export const Bottle = ({pos, s = 1}) => <group position={pos} scale={s}><mesh><cylinderGeometry args={[0.09, 0.1, 0.42, 14]} /><meshPhysicalMaterial color="#BFE8FF" transparent opacity={0.7} roughness={0.1} /></mesh><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.04, 0.05, 0.1, 10]} /><T c="#3F7FC2" /></mesh><mesh position={[0, 0, 0]}><cylinderGeometry args={[0.101, 0.101, 0.12, 14]} /><T c="#3F7FC2" /></mesh></group>;

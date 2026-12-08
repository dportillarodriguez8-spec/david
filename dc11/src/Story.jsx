import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';

/* ---------- decorado y objetos de la historia (escala: persona ≈ 2,7 de alto) ---------- */
const wood = {color: '#6B4A30', roughness: 0.55};

/** Puerta de entrada con marco; open 0–1. */
export const Door = ({pos = [0, 0, 0], rotY = 0, open = 0, hall = true}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[-0.85, 1.7, 0]} castShadow><boxGeometry args={[0.16, 3.4, 0.3]} /><meshStandardMaterial color="#EDE6DA" roughness={0.6} /></mesh>
    <mesh position={[0.85, 1.7, 0]} castShadow><boxGeometry args={[0.16, 3.4, 0.3]} /><meshStandardMaterial color="#EDE6DA" roughness={0.6} /></mesh>
    <mesh position={[0, 3.45, 0]} castShadow><boxGeometry args={[1.86, 0.16, 0.3]} /><meshStandardMaterial color="#EDE6DA" roughness={0.6} /></mesh>
    <group position={[-0.77, 0, 0]} rotation={[0, -open * 1.6, 0]}>
      <mesh position={[0.77, 1.69, 0]} castShadow><boxGeometry args={[1.54, 3.36, 0.1]} /><meshStandardMaterial {...wood} /></mesh>
      {[0.95, 2.35].map((y) => <mesh key={y} position={[0.77, y, 0.055]}><boxGeometry args={[1.1, 0.9, 0.02]} /><meshStandardMaterial color="#5E4029" roughness={0.6} /></mesh>)}
      <mesh position={[1.35, 1.65, 0.09]}><sphereGeometry args={[0.06, 16, 12]} /><meshStandardMaterial color="#C9A24A" metalness={1} roughness={0.25} /></mesh>
    </group>
    {hall && <><mesh position={[0, 1.9, -2.2]}><boxGeometry args={[5, 3.8, 0.1]} /><meshStandardMaterial color="#7D7466" roughness={0.9} /></mesh>
    <mesh position={[0, 0.01, -1.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2, 2.2]} /><meshStandardMaterial color="#5A5048" roughness={0.9} /></mesh>
    <pointLight position={[0, 3.2, -1.2]} intensity={2.5} distance={4} color="#FFD9A8" /></>}
    {/* pared a ambos lados */}
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 2.43, 1.9, -0.02]} receiveShadow><boxGeometry args={[3, 3.8, 0.2]} /><meshStandardMaterial color="#D9D2C4" roughness={0.9} /></mesh>)}
  </group>
);

/** Maleta de viaje. */
export const Suitcase = ({pos = [0, 0, 0], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[0.75, 1.0, 0.32]} /><meshStandardMaterial color="#2C2F36" roughness={0.45} /></mesh>
    {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.55, 0.165]}><boxGeometry args={[0.06, 0.98, 0.01]} /><meshStandardMaterial color="#1A1C20" /></mesh>)}
    <mesh position={[0, 1.15, 0]} castShadow><torusGeometry args={[0.13, 0.025, 8, 20, Math.PI]} /><meshStandardMaterial color="#111" /></mesh>
    {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.04, 0.1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.04, 12]} /><meshStandardMaterial color="#111" /></mesh>)}
  </group>
);

/** Hoja de papel (factura) con líneas de texto pintadas. */
const billTex = (() => { let t; return () => {
  if (t) return t;
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const x = c.getContext('2d');
  x.fillStyle = '#FBFAF6'; x.fillRect(0, 0, 256, 340);
  x.fillStyle = '#333'; x.font = 'bold 30px sans-serif'; x.fillText('FACTURA', 20, 44);
  x.fillStyle = '#999'; for (let i = 0; i < 9; i++) x.fillRect(20, 70 + i * 22, 140 + ((i * 37) % 80), 8);
  x.strokeStyle = '#D33'; x.lineWidth = 6; x.strokeRect(120, 250, 120, 60); x.fillStyle = '#D33'; x.font = 'bold 26px sans-serif'; x.fillText('PAGAR', 136, 290);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}; })();
export const Table = ({pos = [0, 0, 0], rotY = 0, bills = 0, lamp = false}) => {
  const tex = billTex();
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 0.08, 1.3]} /><meshStandardMaterial {...wood} color="#8A6440" /></mesh>
      {[[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]].map(([x, z]) => <mesh key={x + ' ' + z} position={[x, 0.54, z]} castShadow><boxGeometry args={[0.08, 1.08, 0.08]} /><meshStandardMaterial {...wood} /></mesh>)}
      {Array.from({length: bills}).map((_, i) => <mesh key={i} position={[-0.7 + (i % 4) * 0.42 + ((i * 13) % 7) * 0.02, 1.165 + i * 0.002, -0.25 + Math.floor(i / 4) * 0.45]} rotation={[-Math.PI / 2, 0, ((i * 47) % 50 - 25) / 60]}><planeGeometry args={[0.36, 0.48]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>)}
      {lamp && <group position={[0.85, 1.16, -0.35]}>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.02, 0.02, 0.7, 8]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh position={[0, 0.72, 0.05]} rotation={[0.5, 0, 0]}><coneGeometry args={[0.16, 0.22, 20, 1, true]} /><meshStandardMaterial color="#1E1E1E" side={THREE.DoubleSide} /></mesh>
        <pointLight position={[0, 0.6, 0.15]} intensity={4} distance={3.5} color="#FFC98A" />
      </group>}
    </group>
  );
};

/** Gráfico de velas japonesas pintado (para pantallas 3D). up: tendencia final (1 sube, -1 cae). */
const chartTex = {};
export const candles = (n, seed, trend) => { let v = 50, r = seed; const out = []; for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const d = (r / 233280 - 0.5) * 9 + trend; const o = v; v = Math.max(5, v + d); out.push([o, v, Math.max(o, v) + 2 + (r % 3), Math.min(o, v) - 2 - (r % 2)]); } return out; };
const chartTexture = (key, trend) => {
  if (chartTex[key]) return chartTex[key];
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = '#0E1420'; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = '#1E2A3C'; x.lineWidth = 1; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 40); x.lineTo(512, i * 40); x.stroke(); }
  const cs = candles(34, key.length * 77 + 13, trend); const all = cs.flat(); const mn = Math.min(...all), mx = Math.max(...all);
  const Y = (v) => 300 - ((v - mn) / (mx - mn)) * 270;
  cs.forEach(([o, cl, h, l], i) => { const X = 12 + i * 14.5; x.strokeStyle = x.fillStyle = cl >= o ? '#26C281' : '#EF4B5A'; x.beginPath(); x.moveTo(X + 4, Y(h)); x.lineTo(X + 4, Y(l)); x.stroke(); x.fillRect(X, Math.min(Y(o), Y(cl)), 9, Math.max(2, Math.abs(Y(o) - Y(cl)))); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; chartTex[key] = t; return t;
};
/** Portátil abierto con gráfico en pantalla (brilla de noche). */
export const Laptop = ({pos = [0, 0, 0], rotY = 0, trend = 1, glow = 1}) => {
  const tex = chartTexture('lap' + trend, trend);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.015, 0]} castShadow><boxGeometry args={[0.8, 0.03, 0.55]} /><meshStandardMaterial color="#B8BCC4" metalness={0.8} roughness={0.3} /></mesh>
      <group position={[0, 0.03, -0.27]} rotation={[-0.25, 0, 0]}>
        <mesh position={[0, 0.26, 0]}><boxGeometry args={[0.8, 0.52, 0.025]} /><meshStandardMaterial color="#9EA2AA" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0.26, 0.014]}><planeGeometry args={[0.74, 0.46]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <pointLight position={[0, 0.3, 0.5]} intensity={1.6 * glow} distance={2.2} color="#7FB8FF" />
      </group>
    </group>
  );
};
/** Monitores de trader (vista de éxito). */
export const Monitors = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    {[-1, 0, 1].map((i) => { const tex = chartTexture('mon' + i, 1.2); return (
      <group key={i} position={[i * 0.98, 0, Math.abs(i) * 0.18]} rotation={[0, -i * 0.3, 0]}>
        <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.95, 0.58, 0.04]} /><meshStandardMaterial color="#111" roughness={0.4} /></mesh>
        <mesh position={[0, 0.62, 0.021]}><planeGeometry args={[0.9, 0.53]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <mesh position={[0, 0.2, -0.05]}><boxGeometry args={[0.05, 0.4, 0.05]} /><meshStandardMaterial color="#222" /></mesh>
      </group>); })}
    <pointLight position={[0, 0.7, 0.8]} intensity={3} distance={3} color="#8FC0FF" />
  </group>
);

/** Pila de libros. */
export const Books = ({pos = [0, 0, 0], n = 4}) => {
  const cols = ['#B03A2E', '#1F5F8B', '#D4A017', '#2E7D4F', '#5B3F8C'];
  return <group position={pos}>{Array.from({length: n}).map((_, i) => <mesh key={i} position={[((i * 7) % 5) * 0.015, 0.035 + i * 0.07, 0]} rotation={[0, (i % 3 - 1) * 0.15, 0]} castShadow><boxGeometry args={[0.5, 0.065, 0.36]} /><meshStandardMaterial color={cols[i % 5]} roughness={0.7} /></mesh>)}</group>;
};

/** Caja de reparto de cartón. */
export const Parcel = ({pos = [0, 0, 0], rot = [0, 0, 0], s = 1}) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh castShadow><boxGeometry args={[0.7, 0.5, 0.5]} /><meshStandardMaterial color="#B98A55" roughness={0.85} /></mesh>
    <mesh position={[0, 0.251, 0]}><boxGeometry args={[0.12, 0.002, 0.5]} /><meshStandardMaterial color="#D9C49A" roughness={0.4} /></mesh>
  </group>
);

/** Llave dorada (casa nueva). */
export const Key = ({pos = [0, 0, 0], spin = 0}) => (
  <group position={pos} rotation={[0, spin, 0.3]}>
    <mesh><torusGeometry args={[0.09, 0.03, 12, 24]} /><meshStandardMaterial color="#E2B84A" metalness={1} roughness={0.2} /></mesh>
    <mesh position={[0.24, 0, 0]}><boxGeometry args={[0.3, 0.04, 0.03]} /><meshStandardMaterial color="#E2B84A" metalness={1} roughness={0.2} /></mesh>
    {[0.3, 0.36].map((x) => <mesh key={x} position={[x, -0.04, 0]}><boxGeometry args={[0.03, 0.06, 0.03]} /><meshStandardMaterial color="#E2B84A" metalness={1} roughness={0.2} /></mesh>)}
  </group>
);

/* ---------- capas 2D ---------- */
const INK = '#16121E';
/** Gráfico de velas animado a pantalla (2D). drop: fotograma en que se desploma. */
export const LiveChart = ({at = 0, y = 230, h = 520, crash, color = '#0E1420'}) => {
  const f = useCurrentFrame();
  const cs = useMemo(() => candles(40, 321, 1.1), []);
  if (f < at) return null;
  const shown = Math.min(cs.length, Math.floor((f - at) / 2.2) + 6);
  let data = cs.slice(0, shown);
  if (crash != null && f >= crash) { const last = data[data.length - 1][1]; const k = Math.min(1, (f - crash) / 10); data = data.concat([[last, last - (last - 4) * k, last + 1, last - (last - 4) * k - 1]]); }
  const all = data.flat(); const mn = Math.min(...all, 0), mx = Math.max(...all);
  const W = 900, Y = (v) => h - 30 - ((v - mn) / (mx - mn || 1)) * (h - 60), bw = W / 44;
  return (
    <div style={{position: 'absolute', left: 90, top: y, width: W, height: h, background: color, borderRadius: 30, border: `6px solid ${INK}`, boxShadow: '0 14px 0 rgba(0,0,0,0.35)', overflow: 'hidden', zIndex: 40, transform: `scale(${Math.min(1, (f - at) / 6)})`}}>
      <svg width={W} height={h}>{[1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} x2={W} y1={i * h / 6} y2={i * h / 6} stroke="#1E2A3C" />)}
        {data.map(([o, c, hi, lo], i) => { const col = c >= o ? '#26C281' : '#EF4B5A'; const X = 20 + i * bw; return <g key={i}><line x1={X + bw * 0.3} x2={X + bw * 0.3} y1={Y(hi)} y2={Y(lo)} stroke={col} strokeWidth={3} /><rect x={X} y={Math.min(Y(o), Y(c))} width={bw * 0.6} height={Math.max(3, Math.abs(Y(o) - Y(c)))} fill={col} /></g>; })}
      </svg>
    </div>
  );
};
/** Saldo de la cuenta tipo app. */
export const Balance = ({at = 0, value, y = 800, color = '#26C281', label = 'SALDO'}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = Math.min(1, (f - at) / 5);
  return <div style={{position: 'absolute', left: 170, right: 170, top: y, background: '#fff', borderRadius: 28, border: `6px solid ${INK}`, padding: '14px 26px', textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, transform: `scale(${s})`, boxShadow: '0 12px 0 rgba(0,0,0,0.3)', zIndex: 46}}>
    <div style={{fontSize: 36, color: '#888', letterSpacing: 3}}>{label}</div>
    <div style={{fontSize: 96, color, lineHeight: 1}}>{value}</div>
  </div>;
};
/** 10 personas: las primeras n en rojo. */
export const People = ({at = 0, n = 8, y = 300}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, zIndex: 44}}>
    {Array.from({length: 10}).map((_, i) => { const on = f >= at + i * 3; const red = i < n && f >= at + 34 + i * 2; return <svg key={i} width={150} height={190} viewBox="-30 -40 60 76" style={{opacity: on ? 1 : 0, transform: `scale(${on ? 1 : 0.4})`}}><circle cx={0} cy={-24} r={12} fill={red ? '#EF4B5A' : '#fff'} stroke={INK} strokeWidth={4} /><path d="M-20 32 L-20 4 Q-20 -10 0 -10 Q20 -10 20 4 L20 32 Z" fill={red ? '#EF4B5A' : '#fff'} stroke={INK} strokeWidth={4} /></svg>; })}
  </div>;
};
/** Etiqueta pequeña (aviso). */
export const Tag = ({text, at = 0, y = 1650}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', zIndex: 46}}><span style={{fontFamily: 'Fredoka', fontWeight: 600, fontSize: 34, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '8px 22px', borderRadius: 16, letterSpacing: 1}}>{text}</span></div>;
};
/** Viñeta oscura para recuerdos (flashback). */
export const Memory = ({amt = 0.5}) => <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(10,8,20,${amt}) 100%)`, mixBlendMode: 'multiply', zIndex: 30, pointerEvents: 'none'}} />;

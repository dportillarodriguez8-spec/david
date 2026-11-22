import React from 'react';
import {INK as K} from './Guy';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const VDefs = () => (
  <defs>
    <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1838" /><stop offset="0.5" stopColor="#8A3A3A" /><stop offset="1" stopColor="#F08A3A" /></linearGradient>
    <linearGradient id="lavaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF06A" /><stop offset="0.4" stopColor="#FF9A1A" /><stop offset="1" stopColor="#E0261A" /></linearGradient>
    <linearGradient id="lavaH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E0261A" /><stop offset="0.5" stopColor="#FF9A1A" /><stop offset="1" stopColor="#FFE04A" /></linearGradient>
    <linearGradient id="rockG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A4A48" /><stop offset="1" stopColor="#2A2228" /></linearGradient>
    <linearGradient id="seaV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4A7A" /><stop offset="1" stopColor="#141A3A" /></linearGradient>
    <linearGradient id="crustL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A6A4A" /><stop offset="1" stopColor="#5A3A2A" /></linearGradient>
    <linearGradient id="mantle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B8441A" /><stop offset="1" stopColor="#7A1A10" /></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFB040" stopOpacity="0.85" /><stop offset="1" stopColor="#FF5020" stopOpacity="0" /></radialGradient>
    <radialGradient id="magmaR" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#FFF06A" /><stop offset="0.5" stopColor="#FF8A1A" /><stop offset="1" stopColor="#C81E10" /></radialGradient>
  </defs>
);
/** Humo: bocanadas que suben y se expanden. */
export const Smoke = ({x, y, f, n = 10, spread = 1, dark = true}) => (
  <g>{Array.from({length: n}).map((_, i) => { const t = ((f / 70) + i / n) % 1; return <circle key={i} cx={x + Math.sin(i * 2.3 + f / 40) * 80 * t * spread + (rnd(i) - 0.5) * 60} cy={y - t * 700 * spread} r={(50 + t * 220) * spread} fill={dark ? (i % 2 ? '#4A3A40' : '#5E4E52') : '#E8E8EC'} opacity={(1 - t) * 0.85} />; })}</g>
);
/** Chispas / brasas flotando. */
export const Embers = ({f, n = 30, w = 1080, h = 1920, x0 = 0, y0 = 0}) => (
  <g>{Array.from({length: n}).map((_, i) => { const t = (f / (60 + rnd(i) * 60) + rnd(i, 2)) % 1; return <circle key={i} cx={x0 + rnd(i, 3) * w + Math.sin(f / 10 + i) * 20} cy={y0 + h - t * h} r={3 + rnd(i, 4) * 5} fill={i % 3 ? '#FFB040' : '#FFF06A'} opacity={Math.sin(t * Math.PI)} />; })}</g>
);
/** Fuente de lava desde el cráter. */
export const Fountain = ({x, y, f, n = 26, pow = 1}) => (
  <g>{Array.from({length: n}).map((_, i) => { const T = 40 + rnd(i) * 30; const t = ((f + rnd(i, 2) * T) % T); const a = -Math.PI / 2 + (rnd(i, 3) - 0.5) * 1.2; const v = (16 + rnd(i, 4) * 12) * pow; return <circle key={i} cx={x + Math.cos(a) * v * t} cy={y + Math.sin(a) * v * t + 0.35 * t * t} r={10 + rnd(i, 5) * 14} fill={i % 3 ? '#FF8A1A' : '#FFE04A'} {...st(3)} />; })}</g>
);
/** Isla volcánica con erupción y colada que baja (flow 0..1). */
export const Volcano = ({f = 0, erupt = 1, flow = 0.3}) => (
  <g>
    <VDefs />
    <rect x={-1400} y={-1400} width={3880} height={3000} fill="url(#vsky)" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={-1200 + rnd(i) * 3500} cy={-1200 + rnd(i, 2) * 1300} r={2 + rnd(i, 3) * 2} fill="#fff" opacity={0.5} />)}
    <rect x={-1400} y={1450} width={3880} height={2500} fill="url(#seaV)" />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${-1200 + i * 260 + ((f * 2) % 260)} ${1500 + (i % 4) * 80} l120 0`} stroke="#FF9A4A" strokeWidth={6} opacity={0.4} strokeLinecap="round" />)}
    <circle cx={540} cy={560} r={700 * (0.5 + 0.5 * erupt)} fill="url(#glow)" opacity={0.7} />
    {erupt > 0 && <Smoke x={540} y={520} f={f} n={14} spread={1.5} />}
    <path d="M-600 1500 Q-100 1300 160 900 Q340 600 430 520 L650 520 Q740 600 920 900 Q1180 1300 1680 1500 Z" fill="url(#rockG)" {...st(8)} />
    {[[-200, 1380, 260, 1300], [1300, 1400, 860, 1200], [100, 1200, 330, 800]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} Q${(a + c) / 2 + 40} ${(b + d) / 2} ${c} ${d}`} stroke="#3A2E32" strokeWidth={10} fill="none" opacity={0.7} />)}
    <ellipse cx={540} cy={520} rx={112} ry={26} fill="#FF8A1A" {...st(6)} />
    {/* colada */}
    <clipPath id="flowc"><rect x={-600} y={500} width={2400} height={1000 * flow + 20} /></clipPath>
    <g clipPath="url(#flowc)">
      <path d="M500 520 Q480 700 420 860 Q350 1040 380 1220 Q400 1360 330 1500" stroke="#7A1A10" strokeWidth={110} fill="none" strokeLinecap="round" />
      <path d="M500 520 Q480 700 420 860 Q350 1040 380 1220 Q400 1360 330 1500" stroke="url(#lavaG)" strokeWidth={80} fill="none" strokeLinecap="round" />
      <path d="M500 520 Q480 700 420 860 Q350 1040 380 1220 Q400 1360 330 1500" stroke="#FFF06A" strokeWidth={14} fill="none" strokeDasharray="20 40" strokeDashoffset={-f * 1.2} opacity={0.8} />
      <path d="M600 520 Q680 760 760 900 Q840 1060 900 1300" stroke="#7A1A10" strokeWidth={70} fill="none" strokeLinecap="round" /><path d="M600 520 Q680 760 760 900 Q840 1060 900 1300" stroke="url(#lavaG)" strokeWidth={48} fill="none" strokeLinecap="round" />
    </g>
    {erupt > 0 && <Fountain x={540} y={510} f={f} pow={erupt} />}
    <Embers f={f} n={40} x0={-200} w={1500} h={1500} />
  </g>
);
/** Suelo volcánico a ras: frente de colada que avanza despacio (front = x del frente). */
export const LavaGround = ({f = 0, front = 300, crust = 0.3}) => (
  <g>
    <VDefs />
    <rect x={-1400} y={-1400} width={3880} height={2700} fill="url(#vsky)" />
    <path d="M-400 1300 Q200 700 420 640 L620 640 Q820 700 1500 1300 Z" fill="#3A2E32" opacity={0.85} />
    <ellipse cx={520} cy={640} rx={90} ry={20} fill="#FF8A1A" /><Smoke x={520} y={620} f={f} n={10} spread={0.9} />
    <Fountain x={520} y={630} f={f} n={14} pow={0.5} />
    <rect x={-1400} y={1250} width={3880} height={2000} fill="url(#rockG)" />
    {Array.from({length: 26}).map((_, i) => <ellipse key={i} cx={-1200 + rnd(i) * 3400} cy={1300 + rnd(i, 2) * 600} rx={40 + rnd(i, 3) * 60} ry={16 + rnd(i, 4) * 20} fill="#2A2228" {...st(4)} />)}
    {/* colada: de la izquierda hacia el frente */}
    <path d={`M-1400 1330 L${front - 80} 1330 Q${front + 40} 1360 ${front + 30} 1460 Q${front + 60} 1560 ${front - 40} 1640 L-1400 1640 Z`} fill="url(#lavaH)" {...st(8)} />
    {Array.from({length: 16}).map((_, i) => { const x = -1300 + i * 110; return x < front - 60 ? <path key={i} d={`M${x} ${1360 + (i % 3) * 80} l${60 + (i % 2) * 30} ${20 - (i % 3) * 14} l40 30`} fill="#3A2228" opacity={crust} stroke="#2A1A1A" strokeWidth={3} /> : null; })}
    <path d={`M-1400 1480 L${front - 60} 1480`} stroke="#FFF06A" strokeWidth={10} strokeDasharray="30 50" strokeDashoffset={-f * 0.8} opacity={0.6} />
    <ellipse cx={front - 200} cy={1480} rx={600} ry={260} fill="url(#glow)" opacity={0.5} />
    <Smoke x={front - 100} y={1350} f={f} n={6} spread={0.35} dark={false} />
    <Embers f={f} n={30} x0={-400} w={1800} h={1300} y0={400} />
  </g>
);
/** Corte del volcán: corteza, manto, fusión, ascenso, cámara magmática y chimenea. */
export const CrossSection = ({f = 0, melt = 1, rise = 0, chamber = 0, erupt = 0}) => (
  <g>
    <VDefs />
    <rect x={-1400} y={-1400} width={3880} height={1800} fill="url(#vsky)" />
    <path d="M-1400 400 L180 400 Q380 160 470 60 L610 60 Q700 160 900 400 L2480 400 L2480 4000 L-1400 4000 Z" fill="url(#crustL)" {...st(8)} />
    {[700, 1000, 1300].map((y, i) => <path key={i} d={`M-1400 ${y} Q-400 ${y - 40} 540 ${y + 10} T2480 ${y}`} stroke="#6A4A32" strokeWidth={8} fill="none" />)}
    <path d="M-1400 1900 Q-400 1840 540 1880 T2480 1900 L2480 4000 L-1400 4000 Z" fill="url(#mantle)" {...st(6)} />
    {/* fusión parcial */}
    {Array.from({length: 22}).map((_, i) => { const sz = (12 + rnd(i) * 30) * Math.min(1, melt * (0.5 + rnd(i, 2))); return <circle key={i} cx={-200 + rnd(i, 3) * 1500} cy={1960 + rnd(i, 4) * 500 + Math.sin(f / 9 + i) * 6} r={sz} fill="url(#magmaR)" opacity={0.95} />; })}
    {/* burbujas ascendiendo */}
    {rise > 0 && Array.from({length: 7}).map((_, i) => { const t = ((f / 120) + i / 7) % 1; const yy = 2000 - t * 820 * Math.min(1, rise); return <ellipse key={i} cx={540 + Math.sin(t * 6 + i) * (60 + i * 18)} cy={yy} rx={34 + i * 3} ry={44 + i * 3} fill="url(#magmaR)" {...st(4)} />; })}
    {/* cámara magmática */}
    {chamber > 0 && <g><ellipse cx={540} cy={1180} rx={330 * chamber * (1 + 0.04 * Math.sin(f / 4))} ry={150 * chamber * (1 + 0.06 * Math.sin(f / 4))} fill="url(#magmaR)" {...st(7)} /><circle cx={540} cy={1180} r={420} fill="url(#glow)" opacity={0.5 * chamber} /></g>}
    {/* chimenea */}
    <path d="M520 1040 Q500 700 530 60 L550 60 Q580 700 560 1040 Z" fill={erupt > 0 ? '#FF8A1A' : '#5A3A2A'} {...st(5)} />
    {erupt > 0 && <g><clipPath id="cond"><rect x={0} y={1040 - 1000 * erupt} width={1080} height={1000 * erupt} /></clipPath><path d="M540 1040 L540 60" stroke="#FFF06A" strokeWidth={30} strokeDasharray="40 30" strokeDashoffset={-f * 18} clipPath="url(#cond)" />{erupt >= 1 && <Fountain x={540} y={60} f={f} pow={1.1} />}</g>}
  </g>
);
/** Carrera de fluidos por rampas: [{label,color,speed}] */
export const Race = ({f = 0, items}) => (
  <g>
    <VDefs />
    <rect x={-1400} y={-1400} width={3880} height={5000} fill="#2A2034" />
    {items.map((it, i) => { const y = 520 + i * (1000 / items.length); const len = Math.min(860, f * it.speed); return (
      <g key={i}>
        <path d={`M100 ${y} L980 ${y + 160} L980 ${y + 200} L100 ${y + 40} Z`} fill="#5A4E62" {...st(6)} />
        <path d={`M100 ${y - 20} L${100 + len} ${y - 20 + len * 0.18} Q${120 + len} ${y + len * 0.18} ${100 + len} ${y + 16 + len * 0.18} L100 ${y + 36} Z`} fill={it.color} {...st(5)} />
        <text x={150} y={y - 50} fontFamily="Fredoka" fontWeight={700} fontSize={48} fill="#fff" stroke={K} strokeWidth={8} paintOrder="stroke">{it.label}</text>
      </g>); })}
  </g>
);
/** Cadenas de sílice enredadas (más sílice → más enredo → más espesa). */
export const Silica = ({x, y, f, n = 6, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={230} fill="#1A1420" {...st(6)} />
    {Array.from({length: n}).map((_, i) => <path key={i} d={Array.from({length: 7}).map((__, k) => `${k ? 'L' : 'M'}${Math.cos(i * 1.1 + k * 0.9) * 150 + Math.sin(f / 20 + k + i) * 10} ${Math.sin(i * 1.7 + k * 1.3) * 150}`).join(' ')} stroke={i % 2 ? '#FFB040' : '#FFE04A'} strokeWidth={8} fill="none" />)}
    {Array.from({length: n * 4}).map((_, i) => <circle key={i} cx={Math.cos(i * 2.39) * 150 * rnd(i)} cy={Math.sin(i * 2.39) * 150 * rnd(i, 2)} r={12} fill="#5EC8F2" {...st(3)} />)}
  </g>
);
/** Colada enfriándose: placas de costra que se oscurecen y grietas brillantes (cool 0..1). */
export const Cooling = ({f = 0, cool = 0}) => (
  <g>
    <VDefs />
    <rect x={-1400} y={-1400} width={3880} height={5000} fill="url(#lavaG)" />
    {Array.from({length: 60}).map((_, i) => { const cx = -900 + (i % 10) * 300 + (Math.floor(i / 10) % 2) * 150; const cy = -200 + Math.floor(i / 10) * 360; const k = Math.min(1, Math.max(0, cool * 1.6 - rnd(i) * 0.6)); return <path key={i} d={`M${cx - 130 + rnd(i, 5) * 40} ${cy - 120 - rnd(i, 6) * 40} L${cx + 120 + rnd(i, 7) * 30} ${cy - 140 + rnd(i, 8) * 50} L${cx + 140 - rnd(i, 9) * 40} ${cy + 110 + rnd(i, 10) * 30} L${cx - 20} ${cy + 150} L${cx - 110 - rnd(i, 11) * 30} ${cy + 140 - rnd(i, 12) * 40} Z`} fill={`rgb(${Math.round(255 - 200 * k)},${Math.round(130 - 90 * k)},${Math.round(30 + 20 * k)})`} stroke="#FFE04A" strokeWidth={14 * (1 - k * 0.7)} strokeLinejoin="round" />; })}
    {Array.from({length: 10}).map((_, i) => { const t = ((f / 50) + i / 10) % 1; return <circle key={i} cx={-200 + rnd(i) * 1500} cy={1600 - t * 1400} r={60 + t * 140} fill="#EEE" opacity={(1 - t) * 0.5 * cool} />; })}
  </g>
);

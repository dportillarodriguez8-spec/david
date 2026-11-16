import React from 'react';
import {C} from './lib';

const S = {stroke: C.navy, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};
const rnd = (i, s = 1) => { const x = Math.sin(i * 91.3 + s * 47.7) * 43758.5453; return x - Math.floor(x); };
export const WIRE = [C.brown, C.black, C.gray, C.blue, 'GY', C.brown, C.blue, C.black];
const N = 8, NP = 14;
const BX = (i) => 150 + i * 72;              // salida del interruptor
const TX = (i) => 158 + i * 70;              // borne inferior
const MX = (i) => 300 + i * 28;              // posición dentro del mazo
const poly = (pts, n) => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = [];
  for (let k = 0; k < n; k++) {
    const d = (k / (n - 1)) * L[L.length - 1]; let j = 1; while (j < L.length - 1 && L[j] < d) j++;
    const t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1);
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
  }
  return out;
};
const NEAT = Array.from({length: N}).map((_, i) => poly([[BX(i), 330], [BX(i), 430], [MX(i), 520], [MX(i), 680], [TX(i), 760], [TX(i), 820]], NP));
const MESSY = NEAT.map((pts, i) => pts.map((p, k) => (k === 0 || k === NP - 1) ? p : [p[0] + (rnd(i * 20 + k) - 0.5) * 520 * Math.sin((k / (NP - 1)) * Math.PI), p[1] + (rnd(i * 20 + k, 3) - 0.5) * 260 * Math.sin((k / (NP - 1)) * Math.PI)]));
const smooth = (pts) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d;
};

export const Wire = ({d, color, w = 16}) => (
  <g>
    <path d={d} stroke={C.navy} strokeWidth={w + 8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {color === 'GY' ? (
      <>
        <path d={d} stroke={C.gy} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={C.gy2} strokeWidth={w} fill="none" strokeDasharray="14 14" strokeLinejoin="round" />
      </>
    ) : <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    <path d={d} stroke={C.white} strokeWidth={w * 0.25} fill="none" opacity={0.35} transform="translate(-3 -3)" strokeLinecap="round" />
  </g>
);

/**
 * Cuadro eléctrico (viewBox 0 0 800 1000).
 * tidy 0..1 (de enredado a ordenado, por cable con desfase), on: nº de interruptores encendidos,
 * ties: 0..1 bridas colocadas, glow: borde de neón.
 */
export const Panel = ({frame, tidy = 1, on = 0, ties = 0, glow = 0, width = 800, stagger = 0.08, showWires = true}) => {
  return (
    <svg viewBox="0 0 800 1000" width={width} height={width * 1.25} style={{overflow: 'visible'}}>
      {glow > 0 && <rect x={-10} y={-10} width={820} height={1020} rx={56} fill="none" stroke={C.cyan} strokeWidth={14} opacity={glow} style={{filter: `drop-shadow(0 0 22px ${C.cyan})`}} />}
      <rect x={0} y={0} width={800} height={1000} rx={48} fill="#C9D2E3" {...S} strokeWidth={8} />
      <rect x={40} y={40} width={720} height={920} rx={30} fill={C.panel} {...S} />
      {/* carril DIN + interruptores */}
      <rect x={90} y={200} width={620} height={26} fill={C.steel2} {...S} strokeWidth={4} />
      {Array.from({length: N}).map((_, i) => {
        const isOn = i < on;
        return (
          <g key={i} transform={`translate(${BX(i) - 30} 150)`}>
            <rect x={0} y={0} width={60} height={180} rx={10} fill={C.white} {...S} strokeWidth={5} />
            <rect x={14} y={isOn ? 30 : 70} width={32} height={50} rx={8} fill={isOn ? C.teal : C.steel2} {...S} strokeWidth={4} />
            <circle cx={30} cy={140} r={9} fill={isOn ? '#3DFF7A' : '#5A6478'} stroke={C.navy} strokeWidth={3} style={isOn ? {filter: 'drop-shadow(0 0 8px #3DFF7A)'} : {}} />
          </g>
        );
      })}
      {/* borneras */}
      <rect x={110} y={810} width={580} height={70} rx={10} fill={C.steel} {...S} strokeWidth={5} />
      {Array.from({length: N}).map((_, i) => <g key={i}><rect x={TX(i) - 22} y={818} width={44} height={54} rx={6} fill={WIRE[i] === 'GY' ? C.gy : i % 2 ? '#D9DEE8' : C.white} {...S} strokeWidth={3} /><circle cx={TX(i)} cy={846} r={9} fill={C.steel2} {...S} strokeWidth={3} /></g>)}
      {/* cables */}
      {showWires && NEAT.map((neat, i) => {
        const k = Math.min(1, Math.max(0, (tidy - i * stagger) / (1 - (N - 1) * stagger)));
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const pts = neat.map((p, j) => {
          const m = MESSY[i][j];
          const wob = (1 - e) * Math.sin(frame / 6 + i + j) * 6;
          return [m[0] + (p[0] - m[0]) * e + wob, m[1] + (p[1] - m[1]) * e];
        });
        return <Wire key={i} d={smooth(pts)} color={WIRE[i]} />;
      })}
      {/* bridas */}
      {[560, 640].map((y, j) => {
        const s = Math.min(1, Math.max(0, ties * 2 - j));
        return s > 0 && <g key={y} opacity={s}><rect x={280 - 8} y={y - 10} width={(MX(7) - MX(0)) + 56} height={20} rx={8} fill={C.white} {...S} strokeWidth={4} transform={`scale(${0.6 + 0.4 * s} 1)`} style={{transformOrigin: `${(MX(0) + MX(7)) / 2}px ${y}px`}} /><rect x={MX(7) + 30} y={y - 14} width={18} height={28} rx={4} fill={C.white} {...S} strokeWidth={4} /></g>;
      })}
      <text x={400} y={110} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={C.navy2}>IP ELECTRICIDAD</text>
    </svg>
  );
};
export {NEAT, BX, TX, MX};

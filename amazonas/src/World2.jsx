import React from 'react';
import {INK} from './Toon';
const st = (w = 5) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const Log = ({x, y, w = 360, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-26} width={w} height={52} rx={26} fill="#8B5E3C" {...st(5)} />
    <ellipse cx={w / 2 - 6} cy={0} rx={16} ry={24} fill="#D9A86C" {...st(4)} />
    <path d={`M${-w / 2 + 30} -6 L${w / 2 - 60} -10 M${-w / 2 + 60} 10 L${w / 2 - 90} 8`} stroke="#6E4428" strokeWidth={4} />
  </g>
);
/** Barrera natural de troncos y ramas; out = 0..1 (troncos retirados uno a uno). */
export const LogJam = ({x, y, s = 1, out = 0, f = 0}) => {
  const logs = [[-180, 0, -8], [120, -10, 6], [-40, -50, -4], [200, -70, 12], [-220, -90, 10], [40, -110, -6], [-110, -150, 4], [150, -160, -10]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {logs.map(([lx, ly, r], i) => {
        const k = Math.min(1, Math.max(0, out * logs.length - (logs.length - 1 - i)));
        return <g key={i} opacity={1 - k} transform={`translate(${k * 500} ${k * 60})`}><Log x={lx} y={ly} rot={r + Math.sin(f / 20 + i) * 1} /></g>;
      })}
      <g opacity={1 - out}>
        {[[-260, -120], [-60, -200], [180, -190], [260, -60]].map(([bx, by], i) => <g key={i}><path d={`M${bx} ${by} q40 -60 90 -50`} stroke="#5E3E24" strokeWidth={10} fill="none" strokeLinecap="round" /><ellipse cx={bx + 90} cy={by - 50} rx={44} ry={26} fill="#4E9E55" {...st(4)} /></g>)}
      </g>
    </g>
  );
};
export const Fish = ({x, y, s = 1, jump = 0, color = '#F2A33A'}) => (
  <g transform={`translate(${x} ${y - Math.sin(jump * Math.PI) * 180}) scale(${s}) rotate(${(jump - 0.5) * 70})`}>
    <path d="M50 0 L90 -30 L90 30 Z" fill={color} {...st(4)} />
    <ellipse cx={0} cy={0} rx={60} ry={34} fill={color} {...st(4)} />
    <circle cx={-30} cy={-8} r={6} fill={INK} />
  </g>
);
export const Arrow = ({x, y, rot = 0, s = 1, color = '#BDE7F3'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-80 -14 L30 -14 L30 -40 L90 0 L30 40 L30 14 L-80 14 Z" fill={color} {...st(5)} />
  </g>
);
export const Monkey = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y + Math.sin(f / 10) * 8}) scale(${s})`}>
    <path d="M0 -120 Q-40 -60 0 0" stroke="#6E4428" strokeWidth={8} fill="none" />
    <ellipse cx={0} cy={30} rx={34} ry={40} fill="#8B5E3C" {...st(4)} />
    <circle cx={-34} cy={-10} r={14} fill="#D9A86C" {...st(3)} /><circle cx={34} cy={-10} r={14} fill="#D9A86C" {...st(3)} />
    <circle cx={0} cy={-10} r={32} fill="#8B5E3C" {...st(4)} />
    <ellipse cx={0} cy={-2} rx={20} ry={16} fill="#E8C49A" />
    <circle cx={-9} cy={-14} r={4} fill={INK} /><circle cx={9} cy={-14} r={4} fill={INK} />
    <path d="M30 50 Q70 60 60 100" stroke="#6E4428" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

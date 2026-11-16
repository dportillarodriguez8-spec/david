import React from 'react';
import {C} from './lib';

export const Brain = ({frame, size = 240, glow = 1}) => (
  <svg viewBox="-20 -20 240 220" width={size} height={(size * 220) / 240} style={{overflow: 'visible'}}>
    <g opacity={glow}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} transform={`rotate(${i * 45 + frame} 100 90)`} d="M100 -12 L100 -2" stroke={C.yellow} strokeWidth={8} strokeLinecap="round" />
      ))}
    </g>
    <path d="M100 30 C80 0 30 10 34 46 C4 54 6 104 34 110 C30 150 80 160 100 140 C120 160 170 150 166 110 C194 104 196 54 166 46 C170 10 120 0 100 30 Z" fill="#FFB3C7" stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
    <path d="M100 30 L100 140" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
    <path d="M60 54 Q78 66 64 86 M44 98 Q66 96 72 116 M140 54 Q122 66 136 86 M156 98 Q134 96 128 116" stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M100 140 L100 170" stroke={C.navy} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

export const Gear = ({size = 120, rot = 0, color = C.teal}) => {
  const teeth = 10; const pts = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2; const r = i % 2 ? 40 : 50;
    pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`);
  }
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} style={{overflow: 'visible'}}>
      <g transform={`rotate(${rot})`}>
        <polygon points={pts.join(' ')} fill={color} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
        <circle r={16} fill={C.cream} stroke={C.navy} strokeWidth={5} />
      </g>
    </svg>
  );
};

export const Spring = ({size = 120, k = 0}) => (
  <svg viewBox="0 0 60 120" width={size / 2} height={size} style={{overflow: 'visible'}}>
    <path d={`M30 0 ${Array.from({length: 8}).map((_, i) => `L${i % 2 ? 6 : 54} ${8 + i * (13 + k * 2)}`).join(' ')} L30 ${120 + k * 16}`} stroke={C.navy} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);

export const Stopwatch = ({frame, size = 200, speed = 30}) => (
  <svg viewBox="-110 -130 220 240" width={size} height={(size * 240) / 220} style={{overflow: 'visible'}}>
    <rect x={-18} y={-128} width={36} height={26} rx={6} fill={C.orange} stroke={C.navy} strokeWidth={6} />
    <circle r={96} fill={C.white} stroke={C.navy} strokeWidth={9} />
    {Array.from({length: 12}).map((_, i) => (
      <path key={i} transform={`rotate(${i * 30})`} d="M0 -84 L0 -70" stroke={C.navy} strokeWidth={6} strokeLinecap="round" />
    ))}
    <path transform={`rotate(${frame * speed})`} d="M0 10 L0 -74" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
    <circle r={10} fill={C.navy} />
  </svg>
);

export const EyeOff = ({size = 120}) => (
  <svg viewBox="0 0 120 80" width={size} height={(size * 80) / 120}>
    <path d="M6 40 Q60 -10 114 40 Q60 90 6 40 Z" fill={C.white} stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={60} cy={40} r={16} fill={C.navy} />
    <path d="M18 74 L102 6" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
  </svg>
);

export const Gauge = ({frame, size = 150, value = 0.5}) => (
  <svg viewBox="-80 -80 160 110" width={size} height={(size * 110) / 160} style={{overflow: 'visible'}}>
    <path d="M-64 0 A64 64 0 0 1 64 0" fill={C.white} stroke={C.navy} strokeWidth={8} />
    <path d="M-50 -6 A52 52 0 0 1 -20 -46" stroke={C.red} strokeWidth={10} fill="none" />
    <path d="M30 -42 A52 52 0 0 1 50 -6" stroke={C.teal} strokeWidth={10} fill="none" />
    <text x={-58} y={24} fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={C.navy}>E</text>
    <text x={44} y={24} fontFamily="Fredoka" fontWeight={700} fontSize={24} fill={C.navy}>F</text>
    <g transform={`rotate(${-80 + value * 160})`}><path d="M0 0 L0 -50" stroke={C.navy} strokeWidth={7} strokeLinecap="round" /></g>
    <circle r={9} fill={C.orange} stroke={C.navy} strokeWidth={4} />
  </svg>
);

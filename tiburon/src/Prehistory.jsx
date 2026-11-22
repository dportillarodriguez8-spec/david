import React from 'react';
import {K} from '../../carcel/src/Stick';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const PDefs = () => (
  <defs>
    <linearGradient id="shark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6C7F96" /><stop offset="0.55" stopColor="#8FA3B8" /><stop offset="0.56" stopColor="#F2F4F7" /><stop offset="1" stopColor="#DDE3EA" /></linearGradient>
    <linearGradient id="sharkOld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E6B4E" /><stop offset="0.55" stopColor="#7D8A64" /><stop offset="0.56" stopColor="#E6E2CC" /><stop offset="1" stopColor="#CFC9AE" /></linearGradient>
    <linearGradient id="seaOld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4BB3A0" /><stop offset="0.5" stopColor="#1F6E78" /><stop offset="1" stopColor="#0B3340" /></linearGradient>
    <linearGradient id="seaDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E6FB0" /><stop offset="1" stopColor="#04162E" /></linearGradient>
    <linearGradient id="skyOld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9A86A" /><stop offset="1" stopColor="#F6D8A6" /></linearGradient>
    <linearGradient id="skyNow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C9BEA" /><stop offset="1" stopColor="#CDEBFF" /></linearGradient>
    <linearGradient id="rayW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.5" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
    <linearGradient id="sunRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6C8" stopOpacity="0.7" /><stop offset="1" stopColor="#FFF6C8" stopOpacity="0" /></linearGradient>
  </defs>
);
/** Tiburón visto de lado (mira a la derecha). */
export const Shark = ({x, y, s = 1, f = 0, old = false, rot = 0, mouth = 0}) => {
  const sw = Math.sin(f / 5) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <path d={`M-260 0 L${-380} ${-110 + sw} L-340 0 L${-390} ${100 + sw} Z`} fill={old ? '#6E7B58' : '#7A8DA3'} {...st()} />
      <path d="M-280 0 Q-120 -120 120 -96 Q300 -80 380 -10 Q300 50 120 70 Q-120 90 -280 0 Z" fill={old ? 'url(#sharkOld)' : 'url(#shark)'} {...st(7)} />
      <path d="M-20 -100 L40 -230 L90 -96 Z" fill={old ? '#6E7B58' : '#7A8DA3'} {...st()} />
      <path d="M40 40 L-20 150 L110 60 Z" fill={old ? '#6E7B58' : '#7A8DA3'} {...st()} />
      <path d="M-180 -40 L-160 -90 L-140 -36 Z" fill={old ? '#6E7B58' : '#7A8DA3'} {...st(4)} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${180 - i * 22} -30 Q${170 - i * 22} 0 ${180 - i * 22} 30`} stroke={K} strokeWidth={4} fill="none" opacity={0.6} />)}
      <circle cx={290} cy={-26} r={13} fill={K} /><circle cx={286} cy={-30} r={4} fill="#fff" />
      <path d={`M300 ${28} Q340 ${40 + mouth * 30} 368 ${18}`} stroke={K} strokeWidth={6} fill={mouth ? '#5A1E1E' : 'none'} />
      {mouth > 0 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${310 + i * 14} 32 l6 ${10 * mouth} l6 ${-10 * mouth}`} fill="#fff" stroke={K} strokeWidth={2} />)}
    </g>
  );
};
export const Trilobite = ({x, y, s = 1, f = 0, rot = 0}) => (
  <g transform={`translate(${x + Math.sin(f / 20) * 10} ${y}) scale(${s}) rotate(${rot})`}>
    <path d="M0 -80 Q60 -76 70 -30 L50 70 Q0 90 -50 70 L-70 -30 Q-60 -76 0 -80 Z" fill="#A9826A" {...st(5)} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-62 ${-20 + i * 16} L62 ${-20 + i * 16}`} stroke={K} strokeWidth={4} />)}
    <path d="M-22 -80 L-22 70 M22 -80 L22 70" stroke={K} strokeWidth={4} />
    <circle cx={-30} cy={-54} r={8} fill={K} /><circle cx={30} cy={-54} r={8} fill={K} />
  </g>
);
export const SeaScorpion = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 Q-160 ${20 + Math.sin(f / 6) * 20} -260 ${-10 + Math.sin(f / 6) * 30}`} stroke={K} strokeWidth={34} fill="none" strokeLinecap="round" /><path d={`M0 0 Q-160 ${20 + Math.sin(f / 6) * 20} -260 ${-10 + Math.sin(f / 6) * 30}`} stroke="#8E5A3C" strokeWidth={24} fill="none" strokeLinecap="round" />
    <ellipse cx={60} cy={0} rx={110} ry={56} fill="#A86A44" {...st()} />
    {[-1, 1].map((sd) => <path key={sd} d={`M120 ${sd * 30} q60 ${sd * 10} 90 ${sd * -30}`} stroke={K} strokeWidth={12} fill="none" strokeLinecap="round" />)}
    {[0, 1, 2].map((i) => <path key={i} d={`M${20 + i * 40} 50 l-20 ${40 + Math.sin(f / 4 + i) * 10}`} stroke={K} strokeWidth={8} strokeLinecap="round" />)}
    <ellipse cx={50} cy={50} rx={70} ry={20} fill="#C28A60" {...st(4)} transform={`rotate(${Math.sin(f / 5) * 10} 50 50)`} />
    <circle cx={130} cy={-22} r={9} fill={K} />
  </g>
);
export const Orthocone = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x + f * 1.5} ${y}) scale(${s})`}>
    <path d="M-260 -10 L60 -50 L60 50 L-260 10 Z" fill="#E6D2A8" {...st()} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 44} ${-14 - i * 5} L${-200 + i * 44} ${14 + i * 5}`} stroke="#A9825A" strokeWidth={6} />)}
    {[-30, -10, 10, 30].map((dy, i) => <path key={i} d={`M60 ${dy} q60 ${dy * 0.5 + Math.sin(f / 5 + i) * 15} 110 ${dy * 1.2}`} stroke={K} strokeWidth={10} fill="none" strokeLinecap="round" />)}
    <circle cx={70} cy={-18} r={9} fill={K} />
  </g>
);
export const Cooksonia = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{[-20, 0, 20].map((dx, i) => <g key={i}><path d={`M0 0 Q${dx} -40 ${dx * 1.6 + Math.sin(f / 12 + i) * 4} -90`} stroke="#5E8C3A" strokeWidth={6} fill="none" /><circle cx={dx * 1.6 + Math.sin(f / 12 + i) * 4} cy={-94} r={9} fill="#C9A23A" stroke={K} strokeWidth={3} /></g>)}</g>
);
export const Prototaxites = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-50 0 L-42 -560 Q0 -600 42 -560 L50 0 Z" fill="#C9B79A" {...st()} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-44 ${-80 - i * 100} Q0 ${-70 - i * 100} 44 ${-80 - i * 100}`} stroke="#A3906F" strokeWidth={5} fill="none" />)}</g>
);
/** Árbol primitivo (Archaeopteris) que crece: g 0..1 */
export const FirstTree = ({x, y, s = 1, g = 1, f = 0}) => g <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * g})`}>
    <rect x={-22} y={-420} width={44} height={420} fill="#7A5232" {...st()} />
    {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`rotate(${Math.sin(f / 30 + i) * 2} 0 ${-160 - i * 60})`}><path d={`M0 ${-160 - i * 60} L${-150 + i * 22} ${-200 - i * 60} M0 ${-160 - i * 60} L${150 - i * 22} ${-200 - i * 60}`} stroke="#5E3E24" strokeWidth={10} /><ellipse cx={-110 + i * 18} cy={-206 - i * 60} rx={70 - i * 8} ry={24} fill="#4E9A3E" {...st(4)} /><ellipse cx={110 - i * 18} cy={-206 - i * 60} rx={70 - i * 8} ry={24} fill="#4E9A3E" {...st(4)} /></g>)}
  </g>
);
/** Océano prehistórico. */
export const OldSea = ({f}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3400} fill="url(#seaOld)" />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${-150 + i * 230 + Math.sin(f / 40 + i) * 40} -200 L${-300 + i * 230} 2000 L${-120 + i * 230} 2000 Z`} fill="url(#rayW)" opacity={0.5} />)}
    {Array.from({length: 36}).map((_, i) => <circle key={i} cx={(i * 131) % 1400 - 160} cy={((i * 97) % 2100) - ((f * (0.5 + (i % 4) * 0.3)) % 2100)} r={2 + (i % 3)} fill="#E6FBF0" opacity={0.5} />)}
    <path d="M-900 1580 Q-200 1500 400 1560 Q1000 1480 2000 1580 L2000 2600 L-900 2600 Z" fill="#7A6A4E" {...st()} />
    {[[-40, 1], [260, 0.8], [800, 1.1], [1040, 0.9]].map(([x, s], i) => <g key={i} transform={`translate(${x} 1580) scale(${s})`}>{[-30, 0, 30].map((dx, j) => <path key={j} d={`M${dx} 0 Q${dx + Math.sin(f / 15 + j) * 30} -100 ${dx + Math.sin(f / 12 + j) * 40} -200`} stroke="#4E7A5A" strokeWidth={16} fill="none" strokeLinecap="round" />)}</g>)}
  </g>
);
/** Océano actual profundo. */
export const DeepSea = ({f}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3400} fill="url(#seaDeep)" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-150 + i * 220 + Math.sin(f / 40 + i) * 40} -300 L${-320 + i * 220} 2200 L${-130 + i * 220} 2200 Z`} fill="url(#rayW)" opacity={0.45} />)}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 131) % 1400 - 160} cy={((i * 97) % 2100) - ((f * (0.6 + (i % 4) * 0.3)) % 2100)} r={2 + (i % 3)} fill="#E6FBFF" opacity={0.45} />)}
  </g>
);
/** Tierra firme antes de los árboles. */
export const BarrenLand = ({f, trees = 0}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3200} fill="url(#skyOld)" />
    <circle cx={800} cy={420} r={110} fill="#FFE7A8" opacity={0.9} />
    <path d="M-900 900 L-500 640 L-200 820 L200 600 L560 820 L900 640 L1300 860 L2000 700 L2000 1100 L-900 1100 Z" fill="#9C6E52" {...st()} />
    <path d="M-900 1080 Q-200 1000 500 1080 Q1200 1020 2000 1080 L2000 2600 L-900 2600 Z" fill={trees > 0 ? '#6FA54F' : '#A68A62'} {...st()} />
    {trees > 0 && <rect x={-900} y={1080} width={2900} height={1600} fill="#5FB24A" opacity={Math.min(1, trees)} />}
    {[[-60, 0.9], [980, 0.8], [660, 0.55]].map(([x, s], i) => <Prototaxites key={i} x={x} y={1500 - i * 140} s={s} />)}
    {Array.from({length: 22}).map((_, i) => <Cooksonia key={i} x={(i * 97) % 1300 - 100} y={1120 + ((i * 53) % 700)} s={0.7 + (i % 3) * 0.2} f={f} />)}
    {[[160, 1300, 1.2], [480, 1140, 0.7], [860, 1260, 1.0], [-120, 1180, 0.8], [1100, 1150, 0.7]].map(([x, y, s], i) => <FirstTree key={'t' + i} x={x} y={y} s={s} g={Math.min(1, Math.max(0, trees * 1.4 - i * 0.12))} f={f} />)}
  </g>
);
/** Bosque actual. */
export const Forest = ({f}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3200} fill="url(#skyNow)" />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${700 + i * 40} -200 L${-500 + i * 300} 2000 L${-380 + i * 300} 2000 Z`} fill="url(#sunRay)" opacity={0.6} />)}
    {[-300, -60, 180, 420, 660, 900, 1140, 1380].map((x, i) => <g key={i} transform={`translate(${x} 1560) scale(${i % 2 ? 1.25 : 1.05})`}><rect x={-34} y={-900} width={68} height={900} fill={i % 2 ? '#6E4528' : '#7A5232'} {...st()} /><g transform={`rotate(${Math.sin(f / 50 + i) * 1.5} 0 -900)`}><circle cx={0} cy={-960} r={190} fill={i % 2 ? '#2F8A3A' : '#3FA54A'} {...st()} /><circle cx={-130} cy={-860} r={120} fill="#3FA54A" {...st()} /><circle cx={130} cy={-870} r={130} fill="#2F8A3A" {...st()} /></g></g>)}
    <rect x={-900} y={1560} width={2900} height={1200} fill="#4F9A3A" {...st()} />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={(i * 113) % 1300 - 100} cy={1600 + (i % 4) * 60} rx={70} ry={30} fill="#3E8A2E" {...st(4)} />)}
  </g>
);
/** Pantalla holográfica. */
export const Holo = ({x, y, w = 560, h = 380, f, on = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${on} ${on})`} opacity={on}>
    <path d={`M${-w / 2 + 40} ${h / 2 + 140} L${-w / 2} ${h / 2} L${w / 2} ${h / 2} L${w / 2 - 40} ${h / 2 + 140} Z`} fill="#7FE3FF" opacity={0.15} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill="#0E3A5A" opacity={0.6} stroke="#7FE3FF" strokeWidth={8} />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${-w / 2} ${-h / 2 + ((i * 40 + f * 3) % h)} L${w / 2} ${-h / 2 + ((i * 40 + f * 3) % h)}`} stroke="#7FE3FF" strokeWidth={2} opacity={0.3} />)}
    <g opacity={0.9}>{children}</g>
  </g>
);
/** Túnel del tiempo. */
export const Warp = ({f, label}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3400} fill="#0B0620" />
    {Array.from({length: 14}).map((_, i) => { const t = ((f / 18) + i / 14) % 1; const r = 20 + t * t * 1400; return <circle key={i} cx={540} cy={960} r={r} fill="none" stroke={i % 2 ? '#7FE3FF' : '#B57BFF'} strokeWidth={6 + t * 30} opacity={0.2 + t * 0.6} />; })}
    {Array.from({length: 30}).map((_, i) => { const a = i * 0.7 + f * 0.05; const t = ((f / 12) + i / 30) % 1; return <path key={'l' + i} d={`M${540 + Math.cos(a) * t * 300} ${960 + Math.sin(a) * t * 300} L${540 + Math.cos(a) * (t * 300 + 260 * t)} ${960 + Math.sin(a) * (t * 300 + 260 * t)}`} stroke="#fff" strokeWidth={4} opacity={t} />; })}
    {label && <text x={540} y={990} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={90} fill="#FFD43B" stroke={K} strokeWidth={8} paintOrder="stroke">{label}</text>}
  </g>
);

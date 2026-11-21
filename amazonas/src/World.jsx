import React from 'react';
import {INK} from './Toon';
const st = (w = 5) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const Cloud = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x + Math.sin(f / 90) * 20} ${y}) scale(${s})`}>
    <path d="M-80 30 Q-90 -10 -50 -12 Q-40 -50 0 -46 Q40 -60 56 -20 Q96 -20 90 30 Z" fill="#fff" {...st(5)} />
  </g>
);
export const Sky = ({f, h = 900, tone = 'day'}) => (
  <g>
    <defs><linearGradient id={`sky${tone}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tone === 'day' ? '#7EC8EE' : '#F7B57A'} /><stop offset="1" stopColor={tone === 'day' ? '#CFEFFA' : '#FCE2B8'} /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={h + 400} fill={`url(#sky${tone})`} />
    <Cloud x={220} y={150} s={1.1} f={f} /><Cloud x={820} y={240} s={0.9} f={f + 50} /><Cloud x={560} y={90} s={0.7} f={f + 90} />
  </g>
);
/** Árbol amazónico grande: tronco con raíces y copa en capas. */
export const Tree = ({x, y, s = 1, f = 0, dark = false}) => {
  const g1 = dark ? '#2E6B3A' : '#3F8F4A', g2 = dark ? '#245631' : '#2F7A3D', g3 = dark ? '#3A7D45' : '#58A85C';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 0 L-26 -320 L26 -320 L34 0 Q60 10 80 40 L30 20 L0 40 L-30 20 L-80 40 Q-60 10 -34 0 Z" fill="#7A5232" {...st(5)} />
      <path d="M-10 -300 L-6 -40" stroke="#5E3E24" strokeWidth={6} />
      <g transform={`rotate(${Math.sin(f / 40 + x) * 1.5} 0 -330)`}>
        <ellipse cx={-110} cy={-330} rx={120} ry={80} fill={g2} {...st(5)} />
        <ellipse cx={110} cy={-340} rx={130} ry={84} fill={g2} {...st(5)} />
        <ellipse cx={0} cy={-420} rx={170} ry={110} fill={g1} {...st(5)} />
        <ellipse cx={-60} cy={-450} rx={60} ry={34} fill={g3} opacity={0.8} />
        <ellipse cx={70} cy={-380} rx={50} ry={26} fill={g3} opacity={0.7} />
      </g>
      <path d={`M-90 -300 Q-96 -200 -84 ${-140 + Math.sin(f / 20) * 6}`} stroke="#3F8F4A" strokeWidth={7} fill="none" />
      <path d={`M100 -300 Q110 -220 96 ${-180 + Math.sin(f / 24) * 6}`} stroke="#3F8F4A" strokeWidth={7} fill="none" />
    </g>
  );
};
export const Bush = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-50} cy={0} rx={70} ry={46} fill="#3F8F4A" {...st(5)} />
    <ellipse cx={40} cy={-10} rx={80} ry={56} fill="#4E9E55" {...st(5)} />
    <path d="M-30 -20 Q-10 -40 10 -20 M40 -30 Q60 -50 80 -30" stroke="#2F7A3D" strokeWidth={5} fill="none" />
  </g>
);
/** Casa sobre pilotes con techo de hojas. */
export const Hut = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-110, -40, 40, 110].map((px) => <rect key={px} x={px - 8} y={-80} width={16} height={80} fill="#7A5232" {...st(4)} />)}
    <rect x={-140} y={-210} width={280} height={140} fill="#C9A06A" {...st(5)} />
    {[-100, -50, 0, 50, 100].map((px) => <path key={px} d={`M${px} -205 L${px} -75`} stroke="#A9814F" strokeWidth={5} />)}
    <rect x={-30} y={-170} width={60} height={100} fill="#5A3B22" {...st(4)} />
    <rect x={-160} y={-84} width={320} height={16} fill="#8E6438" {...st(4)} />
    <path d="M-190 -200 L0 -330 L190 -200 Z" fill="#D9B45A" {...st(5)} />
    {[-140, -90, -40, 10, 60, 110].map((px, i) => <path key={i} d={`M${px} ${-200 + Math.abs(px) * -0.05} l20 -40`} stroke="#B8923E" strokeWidth={5} />)}
  </g>
);
/** Río visto de frente: banda horizontal con nivel ajustable (level 0..1). */
export const River = ({f, y = 1150, h = 360, level = 1, flow = 1, color = '#4FA9C9'}) => {
  const top = y + (1 - level) * h * 0.7;
  return (
    <g>
      <rect x={-400} y={y - 20} width={1880} height={h + 40} fill="#C9A776" />
      {level < 0.9 && [[-60, 1.0], [180, 0.8], [420, 1.1], [690, 0.9], [930, 1]].map(([px, sc], i) => <ellipse key={i} cx={px + 60} cy={y + h * 0.45} rx={50 * sc} ry={26 * sc} fill="#9E9688" {...st(4)} opacity={Math.min(1, (0.9 - level) * 4)} />)}
      <path d={`M-400 ${top} ${Array.from({length: 40}).map((_, i) => `L${-400 + i * 50} ${top + Math.sin(i * 0.8 + f / 10) * 6}`).join(' ')} L1480 ${y + h} L-400 ${y + h} Z`} fill={color} {...st(5)} />
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${((i * 160 + f * 3 * flow) % 1500) - 200} ${top + 50 + (i % 3) * 70} l70 0`} stroke="#BDE7F3" strokeWidth={6} strokeLinecap="round" opacity={0.9 * flow} />)}
    </g>
  );
};
export const Ground = ({y = 1500, color = '#7DB35A'}) => <rect x={-400} y={y} width={1880} height={900} fill={color} {...st(5)} />;
/** Fondo de selva estándar. */
export const JungleBG = ({f, river = true, level = 1, flow = 1, huts = true, ground = 1500, riverY = 1060}) => (
  <g>
    <Sky f={f} />
    <path d="M-400 760 Q-100 640 200 720 Q500 600 800 700 Q1100 620 1480 720 L1480 1100 L-400 1100 Z" fill="#5A9E5E" {...st(5)} />
    {[-80, 260, 600, 940].map((x, i) => <Tree key={i} x={x} y={1000} s={0.75} f={f} dark />)}
    {huts && <><Hut x={190} y={1040} s={0.8} /><Hut x={880} y={1060} s={0.7} /></>}
    {river && <River f={f} y={riverY} h={420} level={level} flow={flow} />}
    <Ground y={ground} />
    <Bush x={60} y={ground + 10} s={0.9} /><Bush x={1020} y={ground + 20} s={1} />
  </g>
);

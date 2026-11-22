import React from 'react';
import {K} from '../../carcel/src/Stick';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

export const Defs = () => (
  <defs>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF3C4" stopOpacity="0.95" /><stop offset="1" stopColor="#FFF3C4" stopOpacity="0" /></radialGradient>
    <radialGradient id="glowB" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#7FFFE0" stopOpacity="0.8" /><stop offset="1" stopColor="#7FFFE0" stopOpacity="0" /></radialGradient>
    <linearGradient id="marble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#E6E3EE" /><stop offset="1" stopColor="#BDB8CC" /></linearGradient>
    <linearGradient id="rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4A3B66" /><stop offset="1" stopColor="#2A2040" /></linearGradient>
  </defs>
);
/** Campo romano. w = invierno (0 verano … 1 helado). */
export const Meadow = ({f, w = 0, crack = 0}) => {
  const sky1 = mix('#3C9BEA', '#5C6478', w), sky2 = mix('#FFE7A8', '#AEB6C6', w), grass = mix('#5FD03E', '#EEF4FA', w), grass2 = mix('#36A324', '#CFDDEA', w);
  return (
    <g>
      <defs><linearGradient id={`sk${Math.round(w * 10)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky1} /><stop offset="1" stopColor={sky2} /></linearGradient>
        <linearGradient id={`gr${Math.round(w * 10)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={grass} /><stop offset="1" stopColor={grass2} /></linearGradient></defs>
      <rect x={-900} y={-900} width={2900} height={3000} fill={`url(#sk${Math.round(w * 10)})`} />
      <circle cx={820} cy={360} r={300 * (1 - w)} fill="url(#glow)" />
      {w < 0.5 ? [[160, 200, 1.2], [700, 150, 0.9]].map(([x, y, s], i) => <path key={i} transform={`translate(${x + f * 0.3} ${y}) scale(${s})`} d="M-90 30 Q-100 -10 -56 -14 Q-46 -56 0 -50 Q46 -64 64 -20 Q106 -18 98 30 Z" fill="#fff" />)
        : [[100, 200], [560, 140], [900, 260]].map(([x, y], i) => <ellipse key={i} cx={x + f * 0.2} cy={y} rx={260} ry={80} fill="#4E5566" opacity={w} />)}
      <path d="M-900 820 L-500 560 L-160 760 L240 470 L620 720 L960 520 L1400 760 L2000 600 L2000 980 L-900 980 Z" fill={mix('#B9C3EC', '#E8EDF4', w)} />
      <path d="M240 470 L310 520 L180 530 Z M960 520 L1030 570 L900 570 Z" fill="#fff" />
      <path d="M-900 960 Q-300 860 300 940 Q900 860 2000 960 L2000 2600 L-900 2600 Z" fill={`url(#gr${Math.round(w * 10)})`} {...st()} />
      {/* templete romano al fondo */}
      <g transform="translate(250 960) scale(0.55)"><path d="M-200 -300 L0 -400 L200 -300 Z" fill="url(#marble)" {...st(8)} /><rect x={-200} y={-300} width={400} height={30} fill="url(#marble)" {...st(8)} />{[-160, -80, 0, 80, 160].map((x) => <rect key={x} x={x - 18} y={-270} width={36} height={270} fill="url(#marble)" {...st(6)} />)}</g>
      {/* árboles: hojas que desaparecen y nieve */}
      {[[-60, 1200, 1.2], [960, 1180, 1.1], [620, 1000, 0.6]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-26 0 L-18 -300 M18 -300 L26 0" stroke={K} strokeWidth={6} /><rect x={-22} y={-300} width={44} height={300} fill="#8A5A34" {...st()} />
          <path d="M0 -300 L-90 -420 M0 -300 L90 -430 M0 -330 L0 -470 M-50 -370 L-110 -380 M50 -380 L120 -360" stroke="#6E4528" strokeWidth={16} strokeLinecap="round" />
          <g opacity={1 - Math.min(1, w * 1.6)}>{[[-90, -430, 100], [90, -440, 110], [0, -500, 130]].map(([cx, cy, r], j) => <circle key={j} cx={cx} cy={cy} r={r} fill={mix('#4DBF44', '#D9822B', Math.min(1, w * 2))} {...st()} />)}</g>
          {w > 0.6 && <path d="M-110 -390 Q0 -420 120 -370 L110 -350 Q0 -390 -100 -370 Z" fill="#fff" opacity={(w - 0.6) * 2.5} />}
        </g>
      ))}
      {/* flores */}
      {Array.from({length: 40}).map((_, i) => { const x = (i * 97) % 1500 - 200, y = 1080 + ((i * 53) % 900); const sc = 1 - w * 1.2; if (sc <= 0) return null;
        return <g key={i} transform={`translate(${x} ${y + Math.sin(f / 10 + i) * 3}) scale(${sc * (0.6 + (y - 1080) / 900)})`}><path d="M0 0 L0 30" stroke="#2F8A2A" strokeWidth={5} />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-12} rx={9} ry={14} transform={`rotate(${a})`} fill={['#FF7BA8', '#FFD43B', '#FFFFFF', '#B57BFF'][i % 4]} stroke={K} strokeWidth={3} />)}<circle r={7} fill="#F2A33A" /></g>; })}
      {/* nieve cayendo */}
      {w > 0.3 && Array.from({length: 60}).map((_, i) => <circle key={'s' + i} cx={((i * 151) % 1500) - 200 + Math.sin(f / 20 + i) * 20} cy={((f * (2 + (i % 3)) + i * 97) % 2200) - 200} r={4 + (i % 3) * 2} fill="#fff" opacity={(w - 0.3) * 1.4} />)}
      {w > 0.7 && <rect x={-900} y={1500} width={2900} height={60} fill="#BFE6FF" opacity={(w - 0.7) * 2} />}
      {/* grieta en la tierra */}
      {crack > 0 && <g transform="translate(540 1500)"><path d={`M${-360 * crack} 0 Q0 ${-50 * crack} ${360 * crack} 0 Q0 ${120 * crack} ${-360 * crack} 0 Z`} fill="#140A24" {...st(8)} /><ellipse cx={0} cy={30 * crack} rx={300 * crack} ry={60 * crack} fill="#B3262E" opacity={0.5 + 0.3 * Math.sin(f / 3)} /></g>}
    </g>
  );
};
/** Inframundo: cueva monumental, columnas, río brillante y puertas enormes. */
export const Underworld = ({f}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3200} fill="#170F2A" />
    <path d="M-900 -900 L2000 -900 L2000 300 Q1500 500 1200 320 Q800 560 540 380 Q200 560 -200 340 Q-600 480 -900 300 Z" fill="#241A3E" {...st()} />
    {[[-80, 1.2], [1160, 1.2], [200, 0.8], [880, 0.8]].map(([x, s], i) => <g key={i} transform={`translate(${x} 1400) scale(${s})`}><rect x={-70} y={-1000} width={140} height={1000} fill="url(#rock)" {...st()} /><rect x={-100} y={-1040} width={200} height={50} fill="#3A2C5A" {...st()} /><rect x={-100} y={-40} width={200} height={50} fill="#3A2C5A" {...st()} /></g>)}
    <g transform="translate(540 1300)"><path d="M-260 0 L-260 -600 Q0 -820 260 -600 L260 0 Z" fill="#0B0618" {...st(8)} /><path d="M-240 0 L-240 -580 Q0 -790 240 -580 L240 0" fill="none" stroke="#B3262E" strokeWidth={10} opacity={0.6 + 0.3 * Math.sin(f / 6)} /></g>
    <path d="M-900 1400 L2000 1400 L2000 2600 L-900 2600 Z" fill="#2A2040" {...st()} />
    <path d={`M-900 1600 Q0 ${1520 + Math.sin(f / 10) * 20} 600 1620 Q1200 1700 2000 1600 L2000 1760 Q1200 1840 600 1780 Q0 ${1700 + Math.sin(f / 10) * 20} -900 1760 Z`} fill="#3FE0C8" opacity={0.85} {...st(5)} />
    <ellipse cx={540} cy={1680} rx={900} ry={200} fill="url(#glowB)" />
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={(i * 131) % 1300 - 100} cy={1500 - ((f * 1.5 + i * 90) % 1200)} r={6} fill="#7FFFE0" opacity={0.6} />)}
  </g>
);
/** Palacio de los dioses entre las nubes. */
export const Olympus = ({f}) => (
  <g>
    <rect x={-900} y={-900} width={2900} height={3200} fill="#FFE9C8" />
    <circle cx={540} cy={500} r={700} fill="url(#glow)" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M540 300 L${-600 + i * 380} 2000 L${-500 + i * 380} 2000 Z`} fill="#FFF8E0" opacity={0.4} />)}
    <g transform="translate(540 1350)">
      <path d="M-560 -900 L0 -1120 L560 -900 Z" fill="url(#marble)" {...st(8)} />
      <rect x={-560} y={-900} width={1120} height={60} fill="url(#marble)" {...st(8)} />
      {[-480, -320, -160, 0, 160, 320, 480].map((x) => <g key={x}><rect x={x - 40} y={-840} width={80} height={840} fill="url(#marble)" {...st(6)} />{[0, 1, 2].map((j) => <path key={j} d={`M${x - 20 + j * 20} -830 L${x - 20 + j * 20} -10`} stroke="#C9C4D8" strokeWidth={4} />)}</g>)}
      <rect x={-620} y={0} width={1240} height={60} fill="url(#marble)" {...st(8)} />
    </g>
    {[[-200, 1450, 1.6], [400, 1500, 2], [1000, 1440, 1.7], [-500, 1650, 2.2], [1300, 1650, 2.2]].map(([x, y, s], i) => <path key={i} transform={`translate(${x + Math.sin(f / 40 + i) * 20} ${y}) scale(${s})`} d="M-120 40 Q-140 -10 -80 -20 Q-66 -70 0 -64 Q60 -80 84 -26 Q140 -26 130 40 Z" fill="#fff" stroke="#E6DCC8" strokeWidth={6} />)}
  </g>
);

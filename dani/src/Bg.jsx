import React from 'react';
import {INK} from './Kid';
const st = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

const Cloud = ({x, y, s = 1, f = 0}) => <g transform={`translate(${x + f * 0.3} ${y}) scale(${s})`}><path d="M0 40 Q-10 0 40 4 Q60 -30 110 -6 Q160 -20 170 30 Q200 50 160 64 L10 64 Q-20 60 0 40 Z" fill="#fff" opacity={0.95} /></g>;
const Tree = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={0} width={44} height={260} rx={10} fill="#7A5232" {...st(5)} /><circle cx={0} cy={-40} r={130} fill="#4FA34E" {...st(6)} /><circle cx={-90} cy={20} r={80} fill="#4FA34E" {...st(6)} /><circle cx={90} cy={10} r={86} fill="#4FA34E" {...st(6)} /><circle cx={-30} cy={-80} r={50} fill="#6CC066" /></g>;
const Lamp = ({x, y}) => <g transform={`translate(${x} ${y})`}><rect x={-10} y={0} width={20} height={560} fill="#2E3440" {...st(4)} /><path d="M-40 0 L40 0 L28 -70 L-28 -70 Z" fill="#2E3440" {...st(4)} /><rect x={-22} y={-60} width={44} height={50} fill="#FFE9A8" /></g>;

/** Fachada del instituto, de día. */
export const School = ({f = 0}) => (
  <g>
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6EC3F2" /><stop offset="1" stopColor="#CFEFFF" /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#sky)" />
    <Cloud x={60} y={150} f={f} /><Cloud x={640} y={90} s={1.3} f={f} /><Cloud x={-200} y={60} s={0.8} f={f} />
    <rect x={-300} y={360} width={1680} height={980} fill="#C9785A" {...st(6)} />
    {Array.from({length: 22}).map((_, i) => <path key={i} d={`M-300 ${400 + i * 44} L1380 ${400 + i * 44}`} stroke="#B4654A" strokeWidth={3} />)}
    <rect x={-300} y={330} width={1680} height={50} fill="#9E5238" {...st(5)} />
    {[0, 1].map((r) => [-180, 60, 300, 640, 880, 1120].map((xx) => <g key={`${r}${xx}`}><rect x={xx} y={440 + r * 330} width={190} height={230} fill="#9BD6F5" {...st(6)} /><path d={`M${xx + 95} ${440 + r * 330} L${xx + 95} ${670 + r * 330} M${xx} ${555 + r * 330} L${xx + 190} ${555 + r * 330}`} {...st(5)} /><path d={`M${xx + 20} ${460 + r * 330} L${xx + 70} ${460 + r * 330}`} stroke="#fff" strokeWidth={8} opacity={0.7} /></g>))}
    <rect x={430} y={1060} width={220} height={280} fill="#5A3A28" {...st(6)} /><path d="M540 1060 L540 1340" {...st(5)} />
    <rect x={380} y={980} width={320} height={60} rx={8} fill="#2F5C8F" {...st(5)} /><text x={540} y={1022} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#fff">I.E.S. LOS ALAMOS</text>
    <rect x={-400} y={1340} width={1880} height={1000} fill="#C9C3B8" />
    <rect x={-400} y={1340} width={1880} height={24} fill="#A8A196" />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${-400 + i * 180} 1364 L${-500 + i * 200} 2320`} stroke="#B3ADA2" strokeWidth={3} opacity={0.5} />)}
    <Tree x={-60} y={1100} s={1.1} /><Lamp x={960} y={800} />
  </g>
);

/** Pasillo con taquillas. */
export const Hall = ({board = false}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#EADBC0" />
    <rect x={-400} y={360} width={1880} height={40} fill="#D3C09E" />
    {Array.from({length: 12}).map((_, i) => <g key={i}><rect x={-300 + i * 150} y={560} width={146} height={760} fill={i % 2 ? '#3F7FC2' : '#4A8BD0'} {...st(5)} /><rect x={-270 + i * 150} y={620} width={86} height={14} rx={4} fill="#2C5E96" /><rect x={-270 + i * 150} y={650} width={86} height={14} rx={4} fill="#2C5E96" /><rect x={-196 + i * 150} y={900} width={12} height={50} rx={5} fill="#C9CED8" {...st(3)} /></g>)}
    <rect x={-400} y={1320} width={1880} height={1000} fill="#B9A58A" />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M-400 ${1380 + i * 70} L1480 ${1380 + i * 70}`} stroke="#A8957A" strokeWidth={4} />)}
    {board && <g><rect x={120} y={120} width={840} height={400} fill="#B98A5A" {...st(6)} /><rect x={140} y={140} width={800} height={360} fill="#D7A86E" /></g>}
  </g>
);

/** Escaleras del instituto. */
export const Stairs = () => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#E3D3B6" />
    {Array.from({length: 14}).map((_, i) => <g key={i}><rect x={-300 + i * 110} y={1500 - i * 90} width={1700} height={90} fill={i % 2 ? '#CDB892' : '#D9C6A2'} {...st(5)} /></g>)}
    <path d="M-300 1380 L1280 120" stroke="#7A5232" strokeWidth={22} strokeLinecap="round" />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${-200 + i * 150} ${1300 - i * 120} L${-200 + i * 150} ${1460 - i * 120}`} stroke="#7A5232" strokeWidth={10} />)}
    <rect x={-400} y={1500} width={1880} height={900} fill="#B9A58A" />
  </g>
);

/** Batería. */
export const Drums = ({x = 0, y = 0, s = 1, f = 0, hit = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={60} rx={170} ry={150} fill="#C8372D" {...st(6)} /><ellipse cx={0} cy={60} rx={120} ry={106} fill="#F4F1EA" {...st(5)} /><text x={0} y={76} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#C8372D">LEO</text>
    <rect x={-250} y={-60} width={120} height={70} rx={10} fill="#C8372D" {...st(5)} /><ellipse cx={-190} cy={-60} rx={60} ry={16} fill="#F4F1EA" {...st(5)} />
    <rect x={130} y={-40} width={130} height={80} rx={10} fill="#C8372D" {...st(5)} /><ellipse cx={195} cy={-40} rx={65} ry={16} fill="#F4F1EA" {...st(5)} />
    <g transform={`rotate(${hit ? Math.sin(f) * 8 : -6} -300 -160)`}><ellipse cx={-300} cy={-160} rx={110} ry={20} fill="#E5B93A" {...st(5)} /></g>
    <path d="M-300 -150 L-300 200 M300 -110 L300 200" stroke="#8A95A5" strokeWidth={10} />
    <g transform={`rotate(${hit ? Math.cos(f * 1.3) * 8 : 6} 300 -120)`}><ellipse cx={300} cy={-120} rx={100} ry={18} fill="#E5B93A" {...st(5)} /></g>
  </g>
);

/** Habitación de Leo, de noche. */
export const Room = ({f = 0, bed = true}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#4C5A8E" />
    <rect x={600} y={260} width={360} height={420} fill="#1C2340" {...st(6)} /><circle cx={860} cy={360} r={44} fill="#FFF3C4" /><path d="M780 260 L780 680 M600 470 L960 470" {...st(6)} />
    {[[660, 320], [720, 560], [900, 600]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={4} fill="#fff" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <rect x={80} y={300} width={260} height={340} fill="#F2B632" {...st(5)} transform="rotate(-4 210 470)" /><text x={210} y={460} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={56} fill="#1E1A22" transform="rotate(-4 210 470)">ROCK</text><circle cx={210} cy={540} r={40} fill="#C8372D" {...st(4)} transform="rotate(-4 210 470)" />
    <rect x={-400} y={1340} width={1880} height={1000} fill="#6B4A36" />
    {bed && <g><rect x={-120} y={1080} width={900} height={300} rx={30} fill="#3F7FC2" {...st(6)} /><rect x={-140} y={980} width={60} height={420} rx={20} fill="#7A5232" {...st(5)} /><rect x={-60} y={1020} width={240} height={110} rx={50} fill="#F4F1EA" {...st(5)} />
      <path d="M200 1090 Q480 1060 780 1100 L780 1380 L200 1380 Z" fill="#5B9BE0" {...st(5)} /></g>}
  </g>
);

/** Fondo de rayos para momentos grandes. */
export const Rays = ({f = 0, c1 = '#FFD86B', c2 = '#FFB23F'}) => (
  <g><rect x={-400} y={-400} width={1880} height={2720} fill={c1} /><g transform={`translate(540 900) rotate(${f * 0.5})`}>{Array.from({length: 16}).map((_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L-120 -1700 L120 -1700 Z" fill={c2} opacity={0.75} />)}</g></g>
);

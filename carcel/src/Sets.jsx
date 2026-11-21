import React from 'react';
import {K} from './Stick';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const Defs = () => (
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C9BEA" /><stop offset="1" stopColor="#A9DBFF" /></linearGradient>
    <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1838" /><stop offset="1" stopColor="#2A3B70" /></linearGradient>
    <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5FD03E" /><stop offset="1" stopColor="#36A324" /></linearGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9BCC4" /><stop offset="1" stopColor="#8A8E98" /></linearGradient>
    <linearGradient id="stoneD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A8E98" /><stop offset="1" stopColor="#5E626C" /></linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5D6676" /><stop offset="0.5" stopColor="#8C95A6" /><stop offset="1" stopColor="#4C5463" /></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9C3B6" /><stop offset="1" stopColor="#9A9384" /></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A86E3F" /><stop offset="1" stopColor="#7A4B26" /></linearGradient>
    <radialGradient id="lamp" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFF4C8" stopOpacity="0.9" /><stop offset="1" stopColor="#FFF4C8" stopOpacity="0" /></radialGradient>
    <radialGradient id="beam" cx="0" cy="0.5" r="1"><stop offset="0" stopColor="#FFF7C2" stopOpacity="0.85" /><stop offset="1" stopColor="#FFF7C2" stopOpacity="0" /></radialGradient>
  </defs>
);
export const Cloud = ({x, y, s = 1, f = 0}) => <path transform={`translate(${x + f * 0.3} ${y}) scale(${s})`} d="M-90 30 Q-100 -10 -56 -14 Q-46 -56 0 -50 Q46 -64 64 -20 Q106 -18 98 30 Z" fill="#fff" />;
export const Sky = ({f, night = false}) => (
  <g>
    <rect x={-800} y={-800} width={2700} height={3000} fill={night ? 'url(#skyN)' : 'url(#sky)'} />
    {night ? Array.from({length: 30}).map((_, i) => <circle key={i} cx={(i * 137) % 1600 - 260} cy={(i * 83) % 700} r={3 + (i % 3)} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 10 + i))} />)
      : <><Cloud x={180} y={180} s={1.2} f={f} /><Cloud x={760} y={300} s={0.9} f={f} /><Cloud x={480} y={90} s={0.7} f={f} /></>}
    <path d="M-800 760 L-400 560 L-100 700 L240 520 L560 690 L900 540 L1300 700 L1900 600 L1900 900 L-800 900 Z" fill={night ? '#3A4A7A' : '#C9D3F0'} />
    <path d="M240 520 L300 560 L200 570 Z M900 540 L960 580 L850 580 Z" fill="#fff" opacity={night ? 0.3 : 1} />
  </g>
);
export const Grass = ({y = 1300, night = false}) => <rect x={-800} y={y} width={2700} height={2000} fill={night ? '#1F4A2C' : 'url(#grass)'} />;

const Tower = ({x, y, s = 1, f = 0, night}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-520} width={140} height={520} fill="url(#stone)" {...st()} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M-70 ${-60 - i * 60} L70 ${-60 - i * 60}`} stroke="#7A7E88" strokeWidth={4} />)}
    <rect x={-100} y={-640} width={200} height={130} fill="#6E7480" {...st()} />
    <rect x={-70} y={-610} width={140} height={60} fill={night ? '#FFE27A' : '#2A3448'} {...st(4)} />
    <path d="M-120 -640 L0 -760 L120 -640 Z" fill="#B23A3A" {...st()} />
    {night && <path d={`M0 -580 L${-700 + Math.sin(f / 30) * 300} 300 L${-400 + Math.sin(f / 30) * 300} 300 Z`} fill="url(#beam)" opacity={0.7} />}
  </g>
);
/** Exterior de la prisión: muro gigante, torres y puerta monumental. */
export const PrisonOut = ({f, night = false, gate = 0}) => (
  <g>
    <Sky f={f} night={night} /><Grass y={1240} night={night} />
    <rect x={-800} y={640} width={2700} height={620} fill="url(#stone)" {...st()} />
    {Array.from({length: 10}).map((_, r) => Array.from({length: 22}).map((_, c) => <rect key={`${r}-${c}`} x={-800 + c * 130 + (r % 2) * 65} y={640 + r * 62} width={130} height={62} fill="none" stroke="#7E828C" strokeWidth={3} />))}
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M${-800 + i * 90} 640 l20 -40 l20 40 l20 -40 l20 40`} stroke="#555" strokeWidth={4} fill="none" />)}
    <Tower x={-40} y={1260} s={1} f={f} night={night} /><Tower x={1120} y={1260} s={1} f={f + 40} night={night} />
    <g transform="translate(540 1260)">
      <path d="M-240 0 L-240 -460 Q0 -640 240 -460 L240 0 Z" fill="#4C5463" {...st()} />
      <g transform={`translate(${-gate * 200} 0)`}><rect x={-210} y={-440} width={210} height={440} fill="url(#metal)" {...st(5)} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={-30} cy={-380 + i * 110} r={10} fill="#333" />)}</g>
      <g transform={`translate(${gate * 200} 0)`}><rect x={0} y={-440} width={210} height={440} fill="url(#metal)" {...st(5)} />{[0, 1, 2, 3].map((i) => <circle key={i} cx={30} cy={-380 + i * 110} r={10} fill="#333" />)}</g>
      <rect x={-120} y={-560} width={240} height={60} rx={10} fill="#1F2A44" {...st(4)} />
      <text x={0} y={-518} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#E5B93A">PRISIÓN</text>
    </g>
  </g>
);
/** Patio interior. */
export const Yard = ({f}) => (
  <g>
    <Sky f={f} />
    <rect x={-800} y={500} width={2700} height={700} fill="url(#stoneD)" {...st()} />
    {Array.from({length: 22}).map((_, c) => <rect key={c} x={-800 + c * 130} y={760} width={40} height={90} fill="#2A3448" {...st(3)} />)}
    <Tower x={540} y={1200} s={0.7} f={f} />
    <path d="M-800 1200 L1900 1200 L1900 2400 L-800 2400 Z" fill="url(#floor)" {...st()} />
    {Array.from({length: 12}).map((_, i) => <path key={i} d={`M540 1200 L${-1600 + i * 400} 2400`} stroke="#8A8374" strokeWidth={4} />)}
    {Array.from({length: 6}).map((_, i) => <path key={'h' + i} d={`M-800 ${1260 + i * i * 40} L1900 ${1260 + i * i * 40}`} stroke="#8A8374" strokeWidth={4} />)}
  </g>
);
/** Pasillo de celdas en perspectiva (día o noche). */
export const Corridor = ({f, night = false, beam}) => {
  const v = {x: 540, y: 860};
  return (
    <g>
      <rect x={-800} y={-800} width={2700} height={3400} fill={night ? '#1A2140' : '#D8D4C8'} />
      <path d={`M-800 -800 L${v.x - 120} ${v.y - 160} L${v.x + 120} ${v.y - 160} L1900 -800 Z`} fill={night ? '#121833' : '#BDB8AA'} {...st()} />
      <path d={`M-800 2600 L${v.x - 120} ${v.y + 160} L${v.x + 120} ${v.y + 160} L1900 2600 Z`} fill={night ? '#20284A' : 'url(#floor)'} {...st()} />
      <rect x={v.x - 120} y={v.y - 160} width={240} height={320} fill={night ? '#0B1024' : '#9E9888'} {...st()} />
      {[0, 1, 2, 3].map((i) => { const t = 0.15 + i * 0.22; const lx = -800 + (v.x - 120 + 800) * t; const ly1 = -800 + (v.y - 160 + 800) * t; const ly2 = 2600 + (v.y + 160 - 2600) * t;
        const t2 = t + 0.14; const lx2 = -800 + (v.x - 120 + 800) * t2; const ly3 = -800 + (v.y - 160 + 800) * t2; const ly4 = 2600 + (v.y + 160 - 2600) * t2;
        return (<g key={i}>
          <path d={`M${lx} ${ly1} L${lx2} ${ly3} L${lx2} ${ly4} L${lx} ${ly2} Z`} fill={night ? '#0E1430' : '#5E626C'} {...st(5)} />
          {Array.from({length: 6}).map((_, j) => { const p = (j + 0.5) / 6; return <path key={j} d={`M${lx + (lx2 - lx) * p} ${ly1 + (ly3 - ly1) * p} L${lx + (lx2 - lx) * p} ${ly2 + (ly4 - ly2) * p}`} stroke={night ? '#4A5580' : '#9AA0AA'} strokeWidth={10 - i * 2} />; })}
          {(() => { const rx = 1080 - lx, rx2 = 1080 - lx2; return <><path d={`M${rx} ${ly1} L${rx2} ${ly3} L${rx2} ${ly4} L${rx} ${ly2} Z`} fill={night ? '#0E1430' : '#5E626C'} {...st(5)} />{Array.from({length: 6}).map((_, j) => { const p = (j + 0.5) / 6; return <path key={j} d={`M${rx + (rx2 - rx) * p} ${ly1 + (ly3 - ly1) * p} L${rx + (rx2 - rx) * p} ${ly2 + (ly4 - ly2) * p}`} stroke={night ? '#4A5580' : '#9AA0AA'} strokeWidth={10 - i * 2} />; })}</>; })()}
        </g>); })}
      {!night && [0, 1, 2].map((i) => { const t = 0.2 + i * 0.25; const ly = -800 + (v.y - 160 + 800) * t; return <g key={'l' + i}><rect x={v.x - 40 + 0} y={ly} width={80} height={20} fill="#FFF4C8" {...st(4)} /><path d={`M${v.x - 40} ${ly + 20} L${v.x - 300 * (1 - t)} ${2600 - 1600 * t} L${v.x + 300 * (1 - t)} ${2600 - 1600 * t} L${v.x + 40} ${ly + 20} Z`} fill="url(#lamp)" opacity={0.5} /></g>; })}
      {night && beam && <path d={`M${beam.x} ${beam.y} L${beam.x + 900 * Math.cos(beam.a - 0.25)} ${beam.y + 900 * Math.sin(beam.a - 0.25)} L${beam.x + 900 * Math.cos(beam.a + 0.25)} ${beam.y + 900 * Math.sin(beam.a + 0.25)} Z`} fill="url(#beam)" />}
    </g>
  );
};
/** Celda: pared, cama, ventana con barrotes y puerta de barrotes. */
export const Cell = ({f, night = false, bed = true}) => (
  <g>
    <rect x={-800} y={-800} width={2700} height={2300} fill={night ? '#1C2448' : '#C7C2B4'} />
    {Array.from({length: 18}).map((_, r) => Array.from({length: 16}).map((_, c) => <rect key={`${r}-${c}`} x={-800 + c * 180 + (r % 2) * 90} y={-800 + r * 90} width={180} height={90} fill="none" stroke={night ? '#141A36' : '#A9A396'} strokeWidth={3} />))}
    <rect x={410} y={420} width={260} height={200} fill={night ? '#0B1024' : '#8FD0FF'} {...st()} />
    {night && <circle cx={600} cy={480} r={34} fill="#FFF6C8" />}
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${440 + i * 66} 420 L${440 + i * 66} 620`} stroke="#555" strokeWidth={12} />)}
    <rect x={-800} y={1500} width={2700} height={1000} fill={night ? '#20284A' : 'url(#floor)'} {...st()} />
    {bed && <g transform="translate(130 1500)"><rect x={0} y={-140} width={480} height={80} rx={20} fill="#E8E4DA" {...st()} /><rect x={0} y={-160} width={130} height={60} rx={24} fill="#fff" {...st(5)} /><rect x={10} y={-60} width={20} height={60} fill="#666" {...st(4)} /><rect x={450} y={-60} width={20} height={60} fill="#666" {...st(4)} /><rect x={0} y={-70} width={480} height={20} fill="#7A7E88" {...st(4)} /></g>}
  </g>
);
export const Bars = ({open = 0, op = 1}) => (
  <g opacity={op} transform={`translate(${open * 900} 0)`}>
    <rect x={-60} y={-200} width={1200} height={40} fill="#555" {...st(4)} />
    {Array.from({length: 9}).map((_, i) => <rect key={i} x={20 + i * 125} y={-200} width={26} height={2600} fill="url(#metal)" {...st(4)} />)}
    <rect x={-60} y={1100} width={1200} height={30} fill="#555" {...st(4)} />
  </g>
);
/** Despacho del director. */
export const Office = ({f}) => (
  <g>
    <rect x={-800} y={-800} width={2700} height={3000} fill="url(#wood)" />
    {Array.from({length: 22}).map((_, i) => <path key={i} d={`M${-800 + i * 130} -800 L${-800 + i * 130} 1500`} stroke="#6A3F1E" strokeWidth={5} />)}
    <rect x={560} y={260} width={420} height={460} fill="url(#sky)" {...st(8)} />
    <g transform="translate(770 700) scale(0.32)"><rect x={-600} y={-300} width={1200} height={300} fill="url(#stone)" {...st(10)} /><rect x={-80} y={-260} width={160} height={260} fill="url(#metal)" {...st(10)} /></g>
    <path d="M770 260 L770 720 M560 490 L980 490" {...st(8)} />
    <rect x={110} y={300} width={300} height={360} fill="#E8D7A8" {...st(8)} /><circle cx={260} cy={440} r={70} fill="#F2CBA8" {...st(6)} /><path d="M200 470 Q260 440 320 470" stroke="#8E8E8E" strokeWidth={20} strokeLinecap="round" /><rect x={160} y={540} width={200} height={90} fill="#24345E" {...st(5)} />
    <rect x={-800} y={1500} width={2700} height={1000} fill="#7A2E2E" {...st()} />
  </g>
);
export const Desk = ({x = 540, y = 1560, money = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-420} y={-240} width={840} height={60} rx={10} fill="#6A3F1E" {...st()} />
    <rect x={-400} y={-180} width={800} height={200} fill="url(#wood)" {...st()} />
    {money && <g transform="translate(240 -260)"><path d="M-60 0 Q-80 -90 0 -100 Q80 -90 60 0 Z" fill="#C9A86A" {...st(5)} /><path d="M-24 -100 L24 -100 L14 -124 L-14 -124 Z" fill="#C9A86A" {...st(4)} /><text x={0} y={-30} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill="#2E7D32">€</text></g>}
    <rect x={-300} y={-280} width={160} height={40} fill="#fff" {...st(4)} />
  </g>
);
/** Armario. */
export const Closet = ({open = 0}) => (
  <g transform="translate(540 1500)">
    <rect x={-300} y={-1000} width={600} height={1000} fill="url(#wood)" {...st()} />
    <rect x={-280} y={-980} width={560} height={960} fill="#3A2412" />
    {[-150, 0, 150].map((cx) => <g key={cx}><path d={`M${cx} -900 L${cx} -860`} stroke="#999" strokeWidth={6} /><path d={`M${cx - 70} -820 L${cx} -860 L${cx + 70} -820 L${cx + 60} -500 L${cx - 60} -500 Z`} fill={cx === 0 ? '#3B5E99' : '#C9C9C9'} {...st(4)} /></g>)}
    <g transform={`translate(-280 0) scale(${1 - open * 0.85} 1)`}><rect x={0} y={-980} width={280} height={960} fill="#9A6236" {...st()} /><circle cx={250} cy={-500} r={12} fill="#E5B93A" stroke={K} strokeWidth={3} /></g>
    <g transform={`translate(280 0) scale(${-(1 - open * 0.85)} 1)`}><rect x={0} y={-980} width={280} height={960} fill="#9A6236" {...st()} /><circle cx={250} cy={-500} r={12} fill="#E5B93A" stroke={K} strokeWidth={3} /></g>
  </g>
);
/** Exterior soleado con banco y la prisión al fondo. */
export const Outside = ({f}) => (
  <g>
    <Sky f={f} /><Grass y={1180} />
    <g transform="translate(240 1180) scale(0.35)"><rect x={-900} y={-500} width={1800} height={500} fill="url(#stone)" {...st(12)} /><rect x={-140} y={-400} width={280} height={400} fill="url(#metal)" {...st(12)} /><Tower x={-900} y={0} s={1} f={f} /><Tower x={900} y={0} s={1} f={f} /></g>
    <path d="M-800 1700 Q300 1500 1900 1600" stroke="#D9C89A" strokeWidth={120} fill="none" />
    <g transform="translate(900 1180)"><rect x={-26} y={-300} width={52} height={300} fill="url(#wood)" {...st()} /><circle cx={0} cy={-380} r={150} fill="#3FAE3A" {...st()} /><circle cx={-110} cy={-300} r={90} fill="#4DBF44" {...st()} /><circle cx={110} cy={-310} r={96} fill="#4DBF44" {...st()} /></g>
    <g transform="translate(560 1640)"><rect x={-260} y={-140} width={520} height={30} rx={8} fill="#A86E3F" {...st(5)} /><rect x={-260} y={-200} width={520} height={30} rx={8} fill="#A86E3F" {...st(5)} /><rect x={-240} y={-110} width={20} height={110} fill="#555" {...st(4)} /><rect x={220} y={-110} width={20} height={110} fill="#555" {...st(4)} /></g>
  </g>
);

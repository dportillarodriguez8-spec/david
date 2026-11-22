import React from 'react';
import {INK as K} from './Guy';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const SDefs = () => (
  <defs>
    <linearGradient id="spc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060818" /><stop offset="0.55" stopColor="#141A46" /><stop offset="1" stopColor="#2A1F5E" /></linearGradient>
    <radialGradient id="neb" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#B04ACF" stopOpacity="0.45" /><stop offset="1" stopColor="#B04ACF" stopOpacity="0" /></radialGradient>
    <radialGradient id="neb2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#3FA9E8" stopOpacity="0.4" /><stop offset="1" stopColor="#3FA9E8" stopOpacity="0" /></radialGradient>
    <radialGradient id="ocean" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#5FC3FF" /><stop offset="0.6" stopColor="#2A7FD4" /><stop offset="1" stopColor="#123E86" /></radialGradient>
    <radialGradient id="atmo" cx="0.5" cy="0.5" r="0.5"><stop offset="0.86" stopColor="#7FD8FF" stopOpacity="0.7" /><stop offset="1" stopColor="#7FD8FF" stopOpacity="0" /></radialGradient>
    <radialGradient id="night" cx="0.8" cy="0.75" r="0.75"><stop offset="0.3" stopColor="#000020" stopOpacity="0" /><stop offset="1" stopColor="#000020" stopOpacity="0.65" /></radialGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CBD2DE" /><stop offset="1" stopColor="#8E97A8" /></linearGradient>
    <linearGradient id="panelG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A5266" /><stop offset="1" stopColor="#2A2F3E" /></linearGradient>
    <linearGradient id="solar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A6FD8" /><stop offset="1" stopColor="#1A3A8A" /></linearGradient>
  </defs>
);

export const Stars = ({f = 0, n = 150, par = 0.3}) => (
  <g>{Array.from({length: n}).map((_, i) => {
    const x = ((rnd(i) * 2200 - 560 - f * par * (0.5 + rnd(i, 3))) % 2200 + 2200) % 2200 - 560; const y = rnd(i, 2) * 3200 - 640;
    const r = 1.5 + rnd(i, 4) * 3.5; const tw = 0.5 + 0.5 * Math.sin(f / 6 + i);
    return r > 4.4 ? <path key={i} d={`M${x} ${y - r * 3} L${x + r * 0.6} ${y} L${x} ${y + r * 3} L${x - r * 0.6} ${y} Z M${x - r * 3} ${y} L${x} ${y + r * 0.6} L${x + r * 3} ${y} L${x} ${y - r * 0.6} Z`} fill="#fff" opacity={0.6 + 0.4 * tw} />
      : <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + 0.6 * tw} />;
  })}</g>
);

const LAND = ['M-120 -60 Q-60 -130 30 -90 Q70 -40 20 0 Q-30 40 -70 20 Q-130 0 -120 -60 Z', 'M80 30 Q150 0 190 60 Q170 130 110 140 Q60 110 80 30 Z', 'M-60 80 Q0 60 20 120 Q-20 170 -80 140 Z', 'M150 -140 Q210 -150 230 -100 Q200 -60 160 -80 Z'];
/** La Tierra girando (continentes y nubes se desplazan). */
export const Earth = ({x, y, r, f = 0, id = 'e'}) => {
  const sh = (f * 0.8) % 600;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.12} fill="url(#atmo)" />
      <clipPath id={`ec${id}`}><circle r={r} /></clipPath>
      <circle r={r} fill="url(#ocean)" />
      <g clipPath={`url(#ec${id})`}>
        {[-600, 0, 600].map((o) => <g key={o} transform={`translate(${o + sh - 300} 0) scale(${r / 260})`}>{LAND.map((d, i) => <path key={i} d={d} fill={i % 2 ? '#5FB548' : '#7CC16A'} stroke="#3E7A30" strokeWidth={4} />)}<path d="M-200 -230 Q0 -270 200 -230 L200 -200 Q0 -235 -200 -200 Z" fill="#fff" opacity={0.9} /></g>)}
        {[-700, 0, 700].map((o) => <g key={o} transform={`translate(${o + ((f * 1.3) % 700) - 350} 0) scale(${r / 260})`}>{[[-150, -150, 70], [40, -30, 90], [-60, 120, 80], [160, 140, 60], [-240, 40, 50]].map(([cx, cy, w], i) => <ellipse key={i} cx={cx} cy={cy} rx={w} ry={w * 0.28} fill="#fff" opacity={0.75} />)}</g>)}
        <circle r={r} fill="url(#night)" />
      </g>
      <circle r={r} fill="none" {...st(7)} />
    </g>
  );
};
export const Moon = ({x, y, r}) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#D9D6CC" {...st(5)} />{[[-0.3, -0.2, 0.22], [0.3, 0.25, 0.16], [0.05, 0.45, 0.1]].map(([a, b, c], i) => <circle key={i} cx={a * r} cy={b * r} r={c * r} fill="#B5B1A6" />)}</g>;
/** Estación espacial exterior. */
export const Station = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-8 + Math.sin(f / 60) * 3})`}>
    <rect x={-440} y={-8} width={880} height={16} fill="#8E97A8" {...st(4)} />
    {[-1, 1].map((d) => [0, 1].map((j) => <g key={`${d}${j}`} transform={`translate(${d * (250 + j * 150)} 0)`}><rect x={-60} y={-160} width={120} height={140} fill="url(#solar)" {...st(4)} /><rect x={-60} y={20} width={120} height={140} fill="url(#solar)" {...st(4)} />{[0, 1, 2].map((k) => <path key={k} d={`M${-60 + k * 40 + 40} -160 L${-60 + k * 40 + 40} 160`} stroke="#9CC2FF" strokeWidth={2} opacity={0.6} />)}</g>))}
    <rect x={-130} y={-50} width={260} height={100} rx={40} fill="#E8EBF0" {...st(5)} />
    <rect x={-40} y={-90} width={80} height={180} rx={30} fill="#D3D8E0" {...st(5)} />
    <circle cx={-80} cy={0} r={16} fill="#5EC8F2" {...st(4)} /><circle cx={80} cy={0} r={16} fill="#5EC8F2" {...st(4)} />
    <circle cx={0} cy={-80} r={8} fill={(f % 20) < 10 ? '#E0262E' : '#5A1010'} />
  </g>
);
/** Fondo de espacio completo (cubre de sobra para zoom out y giros). */
export const SpaceBg = ({f = 0, earth = {x: 540, y: 2150, r: 900}, moon, station, par = 0.3}) => (
  <g>
    <SDefs />
    <rect x={-1200} y={-1200} width={3480} height={4320} fill="url(#spc)" />
    <circle cx={200} cy={500} r={600} fill="url(#neb)" /><circle cx={900} cy={1100} r={700} fill="url(#neb2)" />
    <Stars f={f} par={par} />
    {moon && <Moon {...moon} />}
    {station && <Station {...station} f={f} />}
    {earth && <Earth {...earth} f={f} />}
  </g>
);

/** Interior de la nave: paneles, luces parpadeando y ventana con la Tierra. */
export const ShipInside = ({f = 0, win = {x: 760, y: 620, r: 230}}) => (
  <g>
    <SDefs />
    <rect x={-1200} y={-1200} width={3480} height={4320} fill="url(#wall)" />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={-600 + i * 220} y={-400} width={200} height={2700} fill={i % 2 ? '#B8C0CE' : '#C4CBD8'} stroke="#8E97A8" strokeWidth={4} />)}
    <clipPath id="winc"><circle cx={win.x} cy={win.y} r={win.r} /></clipPath>
    <g clipPath="url(#winc)"><rect x={win.x - win.r} y={win.y - win.r} width={win.r * 2} height={win.r * 2} fill="#070B22" /><g transform={`translate(${win.x - 540} ${win.y - 960})`}><Stars f={f} n={70} par={0.6} /></g><Earth x={win.x - 40} y={win.y + win.r * 0.9} r={win.r * 1.1} f={f} id="w" /></g>
    <circle cx={win.x} cy={win.y} r={win.r} fill="none" stroke="#5A6274" strokeWidth={34} /><circle cx={win.x} cy={win.y} r={win.r + 17} fill="none" {...st(6)} />
    {Array.from({length: 8}).map((_, i) => { const a = (i / 8) * Math.PI * 2; return <circle key={i} cx={win.x + Math.cos(a) * win.r} cy={win.y + Math.sin(a) * win.r} r={7} fill="#2A2F3E" />; })}
    <path d={`M${win.x - win.r * 0.6} ${win.y - win.r * 0.5} Q${win.x - win.r * 0.3} ${win.y - win.r * 0.8} ${win.x} ${win.y - win.r * 0.85}`} stroke="#fff" strokeWidth={10} opacity={0.35} fill="none" strokeLinecap="round" />
    {/* consolas */}
    {[-700, -100, 500, 1100, 1700].map((x0, j) => <g key={j} transform={`translate(${x0} 1000)`}>
      <rect x={0} y={0} width={560} height={640} rx={20} fill="url(#panelG)" {...st(6)} />
      <rect x={30} y={30} width={300} height={170} rx={10} fill="#0E2A2A" {...st(4)} />
      <path d={`M40 ${115} ${Array.from({length: 14}).map((_, k) => `L${40 + k * 20} ${115 + Math.sin(k * 0.9 + f / 4 + j) * 50}`).join(' ')}`} stroke="#5BE35B" strokeWidth={5} fill="none" />
      <rect x={360} y={30} width={170} height={170} rx={10} fill="#0E1A3A" {...st(4)} />
      <circle cx={445} cy={115} r={60} fill="none" stroke="#5EC8F2" strokeWidth={4} /><path d={`M445 115 L${445 + Math.cos(f / 8 + j) * 60} ${115 + Math.sin(f / 8 + j) * 60}`} stroke="#5EC8F2" strokeWidth={5} />
      {Array.from({length: 12}).map((_, k) => <circle key={k} cx={60 + (k % 6) * 85} cy={270 + Math.floor(k / 6) * 80} r={22} fill={['#E0262E', '#FFD43B', '#5BE35B', '#5EC8F2'][k % 4]} opacity={(f + k * 7 + j * 5) % 26 < 16 ? 1 : 0.3} {...st(4)} />)}
      {Array.from({length: 5}).map((_, k) => <g key={k}><rect x={60 + k * 100} y={440} width={30} height={150} rx={10} fill="#1A1E2A" /><rect x={50 + k * 100} y={480 + Math.sin(f / 10 + k) * 40} width={50} height={30} rx={8} fill="#D3D8E0" {...st(3)} /></g>)}
    </g>)}
    <rect x={-1200} y={940} width={3480} height={26} fill="#FFD43B" {...st(4)} />
    {[150, 1350].map((y, i) => <path key={i} d={`M-1200 ${y} Q-200 ${y + 60} 600 ${y} T2280 ${y}`} stroke="#2A2F3E" strokeWidth={12} fill="none" />)}
    <rect x={-1200} y={1640} width={3480} height={1500} fill="#6A7386" />
  </g>
);

export const CoffeeCup = ({x, y, r = 0, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30} -80 q${12 * Math.sin(f / 5 + i)} -30 0 -60`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />)}
    <path d="M-60 -60 L60 -60 L48 60 Q0 76 -48 60 Z" fill="#fff" {...st(6)} /><path d="M60 -30 Q100 -30 96 10 Q92 40 54 36" fill="none" {...st(7)} />
    <rect x={-58} y={-20} width={114} height={30} fill="#E0262E" /><ellipse cx={0} cy={-60} rx={60} ry={14} fill="#6B3E22" {...st(5)} />
  </g>
);
/** Primer plano del reloj espacial en la muñeca. */
export const BigWatch = ({f, txt}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <SDefs />
    <rect width={1080} height={1920} fill="#0B1030" /><g opacity={0.8}><Stars f={f} n={80} /></g>
    <g transform={`translate(540 1000) rotate(${-8 + Math.sin(f / 12) * 3})`}>
      <rect x={-900} y={-240} width={1800} height={480} rx={200} fill="#F2F3F6" {...st(10)} />
      <rect x={-900} y={-240} width={1800} height={120} fill="#C9CED8" opacity={0.5} />
      <rect x={-330} y={-280} width={660} height={560} rx={70} fill="#2A2F3A" {...st(10)} />
      <rect x={-280} y={-230} width={560} height={460} rx={40} fill="#0E2A1A" />
      <text x={0} y={-120} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={52} fill="#5BE35B" opacity={0.8}>SUELDO</text>
      <text x={0} y={30} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={110} fill="#5BE35B">{txt}</text>
      <rect x={-220} y={90} width={440 * ((f % 30) / 30)} height={30} rx={10} fill="#5BE35B" />
      {[-1, 1].map((d) => <rect key={d} x={d * 330 - 20 + d * 10} y={-60} width={40} height={120} rx={12} fill="#9AA2B2" {...st(6)} />)}
    </g>
  </svg>
);
/** Tablet con la nómina (primer plano). */
export const Payslip = ({f, at = 0}) => {
  const p = Math.min(1, Math.max(0, (f - at) / 10));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, zIndex: 20}}>
      <g transform={`translate(540 ${860 + (1 - p) * 900}) rotate(${-4 + (1 - p) * 20}) scale(0.8)`}>
        <rect x={-400} y={-520} width={800} height={1040} rx={60} fill="#2A2F3A" {...st(10)} />
        <rect x={-350} y={-470} width={700} height={940} rx={24} fill="#F4F8FF" />
        <rect x={-350} y={-470} width={700} height={140} rx={24} fill="#2D4F8E" />
        <text x={0} y={-380} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={74} fill="#fff">NÓMINA</text>
        {[['Puesto', 'Astronauta'], ['Lugar', 'Órbita ✦'], ['Periodo', '1 mes']].map(([a, b], i) => <g key={i}><text x={-310} y={-240 + i * 90} fontFamily="Fredoka" fontWeight={600} fontSize={48} fill="#5A6274">{a}</text><text x={310} y={-240 + i * 90} textAnchor="end" fontFamily="Fredoka" fontWeight={700} fontSize={48} fill={K}>{b}</text><path d={`M-310 ${-215 + i * 90} L310 ${-215 + i * 90}`} stroke="#D3D8E0" strokeWidth={4} /></g>)}
        <text x={0} y={120} textAnchor="middle" fontFamily="Fredoka" fontWeight={600} fontSize={52} fill="#5A6274">NETO A COBRAR</text>
        <rect x={-300} y={160} width={600} height={170} rx={30} fill="#DFF7DF" stroke="#2E9E44" strokeWidth={6} />
        <text x={0} y={280} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={110} fill="#2E9E44">6.568,39 €</text>
        <circle cx={0} cy={420} r={26} fill="#5A6274" />
      </g>
    </svg>
  );
};

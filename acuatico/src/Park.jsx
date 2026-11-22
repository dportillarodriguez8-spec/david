import React from 'react';
import {INK as K} from './Guy';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const PDefs = () => (
  <defs>
    <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FA9F5" /><stop offset="0.7" stopColor="#9FDBFF" /><stop offset="1" stopColor="#E8F8FF" /></linearGradient>
    <linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FE3F5" /><stop offset="1" stopColor="#1F9BD0" /></linearGradient>
    <linearGradient id="watD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3CC7E8" /><stop offset="1" stopColor="#0E6FA8" /></linearGradient>
    <linearGradient id="deck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6E2B8" /><stop offset="1" stopColor="#E3C58E" /></linearGradient>
    <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8CD46A" /><stop offset="1" stopColor="#4E9E3C" /></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E8EBF0" /><stop offset="0.5" stopColor="#FFFFFF" /><stop offset="1" stopColor="#A9B1C0" /></linearGradient>
    <linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A6A80" /><stop offset="1" stopColor="#36404E" /></linearGradient>
    <radialGradient id="sunP" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF6C8" /><stop offset="0.5" stopColor="#FFE16A" /><stop offset="1" stopColor="#FFE16A" stopOpacity="0" /></radialGradient>
  </defs>
);
/** Superficie de agua con ondas y brillos animados. */
export const Water = ({x, y, w, h, f = 0, fill = 'url(#wat)', amp = 8, waves = 6}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={fill} />
    {Array.from({length: waves}).map((_, i) => { const yy = y + 20 + i * (h / waves); return <path key={i} d={`M${x} ${yy} ${Array.from({length: Math.ceil(w / 60) + 1}).map((__, k) => `Q${x + k * 60 + 30} ${yy + Math.sin(f / 6 + k + i) * amp} ${x + (k + 1) * 60} ${yy}`).join(' ')}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.45} />; })}
    {Array.from({length: Math.round(w * h / 40000)}).map((_, i) => { const t = (f / 20 + rnd(i)) % 1; return <ellipse key={i} cx={x + rnd(i, 2) * w} cy={y + rnd(i, 3) * h} rx={14 * Math.sin(t * Math.PI)} ry={4 * Math.sin(t * Math.PI)} fill="#fff" opacity={0.8} />; })}
  </g>
);
export const Palm = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 Q-20 -200 20 -380" stroke="#8A5A32" strokeWidth={30} fill="none" strokeLinecap="round" /><path d="M0 0 Q-20 -200 20 -380" stroke={K} strokeWidth={36} fill="none" opacity={0.25} />
    <g transform={`translate(20 -380) rotate(${Math.sin(f / 20) * 4})`}>{[-160, -110, -60, -10, 40, 200, 250].map((a, i) => <path key={i} transform={`rotate(${a})`} d="M0 0 Q90 -40 180 10 Q90 -10 0 0 Z" fill={i % 2 ? '#3E9E3C' : '#5FC14E'} {...st(5)} />)}<circle cx={-10} cy={20} r={16} fill="#8A5A32" {...st(4)} /><circle cx={14} cy={24} r={16} fill="#8A5A32" {...st(4)} /></g>
  </g>
);
/** Torre de toboganes con tubos de colores. */
export const SlideTower = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-90, 90].map((d) => <rect key={d} x={d - 14} y={-900} width={28} height={900} fill="#C9CED8" {...st(5)} />)}
    <rect x={-150} y={-940} width={300} height={60} rx={10} fill="#2A6FB0" {...st(6)} /><path d="M-170 -940 L0 -1040 L170 -940 Z" fill="#E0262E" {...st(6)} />
    {[['#E0262E', 'M80 -900 C400 -820 380 -620 120 -560 C-160 -500 -200 -300 80 -220 C300 -160 360 -60 420 0'], ['#FFD43B', 'M-80 -900 C-400 -800 -420 -560 -160 -480 C80 -400 80 -200 -180 -120 C-320 -80 -380 -20 -420 0'], ['#2FBF71', 'M0 -880 C120 -700 -60 -600 30 -420 C120 -260 -40 -140 40 0']].map(([c, d], i) => <g key={i}><path d={d} stroke={K} strokeWidth={84} fill="none" strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={70} fill="none" strokeLinecap="round" /><path d={d} stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.45} strokeDasharray="30 60" strokeDashoffset={-f * 8} /></g>)}
  </g>
);
/** Cascada que cae sobre rocas. */
export const Cascade = ({x, y, f = 0, h = 420}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M-200 0 Q-220 -${h} -120 -${h + 60} L140 -${h + 80} Q230 -${h} 210 0 Z`} fill="#9A8A78" {...st(6)} />
    <rect x={-90} y={-h - 40} width={180} height={h + 40} fill="#8FE6F7" opacity={0.9} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-80 + i * 26} ${-h - 40} L${-80 + i * 26} 0`} stroke="#fff" strokeWidth={6} strokeDasharray="40 30" strokeDashoffset={-f * 14 - i * 9} opacity={0.8} />)}
    {Array.from({length: 8}).map((_, i) => { const t = ((f / 12 + i / 8) % 1); return <circle key={i} cx={-100 + rnd(i) * 200} cy={-10 - t * 60} r={18 * (1 - t) + 6} fill="#fff" opacity={1 - t} />; })}
  </g>
);
/** Vista aérea del parque (picado oblicuo). */
export const ParkAerial = ({f = 0}) => (
  <g>
    <PDefs />
    <rect x={-1400} y={-1400} width={3880} height={5000} fill="url(#grass)" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={-1200 + rnd(i) * 3500} cy={-1200 + rnd(i, 2) * 4600} r={40 + rnd(i, 3) * 40} fill="#3E8A30" opacity={0.6} />)}
    {/* paseos */}
    <path d="M-1400 1000 Q540 700 2480 1100" stroke="url(#deck)" strokeWidth={200} fill="none" />
    <path d="M540 -1400 Q300 900 700 3600" stroke="url(#deck)" strokeWidth={180} fill="none" />
    {/* piscina de olas (abanico) */}
    <path d="M-200 1250 Q540 1050 1280 1250 L1500 2400 Q540 2700 -420 2400 Z" fill="url(#deck)" {...st(8)} />
    <clipPath id="wp"><path d="M-140 1290 Q540 1110 1220 1290 L1420 2360 Q540 2640 -340 2360 Z" /></clipPath>
    <g clipPath="url(#wp)"><Water x={-400} y={1100} w={1900} h={1600} f={f} amp={14} waves={12} />{Array.from({length: 30}).map((_, i) => <circle key={i} cx={-200 + rnd(i, 5) * 1500} cy={1600 + rnd(i, 6) * 800 + Math.sin(f / 8 + i) * 8} r={12} fill={['#FF6FA0', '#FFD43B', '#E0262E', '#fff'][i % 4]} {...st(3)} />)}</g>
    {/* río lento */}
    <path d="M-900 -300 Q-400 -800 200 -500 Q800 -200 1300 -700 Q1900 -1000 2300 -400" stroke={K} strokeWidth={180} fill="none" /><path d="M-900 -300 Q-400 -800 200 -500 Q800 -200 1300 -700 Q1900 -1000 2300 -400" stroke="#4FD0EE" strokeWidth={164} fill="none" />
    <path d="M-900 -300 Q-400 -800 200 -500 Q800 -200 1300 -700 Q1900 -1000 2300 -400" stroke="#fff" strokeWidth={8} fill="none" strokeDasharray="20 70" strokeDashoffset={-f * 4} opacity={0.6} />
    {/* piscinas rectangulares */}
    {[[-900, 300, 600, 380], [1400, 200, 520, 600]].map(([x, y, w, h], i) => <g key={i}><rect x={x - 30} y={y - 30} width={w + 60} height={h + 60} fill="url(#deck)" {...st(6)} /><Water x={x} y={y} w={w} h={h} f={f + i * 20} fill="url(#watD)" /><rect x={x} y={y} width={w} height={h} fill="none" {...st(6)} /></g>)}
    <SlideTower x={540} y={1000} s={1.0} f={f} />
    <SlideTower x={-500} y={250} s={0.7} f={f} />
    <Cascade x={1500} y={1150} f={f} h={300} />
    {[[-700, 1000], [1700, 900], [200, 300], [900, 280], [-300, 2600], [1300, 2700], [-1000, 1600]].map(([x, y], i) => <Palm key={i} x={x} y={y} s={0.8} f={f + i * 7} />)}
  </g>
);
/** Nivel del suelo: cielo, toboganes, cascada, palmeras, borde de piscina. */
export const ParkGround = ({f = 0, pool = true}) => (
  <g>
    <PDefs />
    <rect x={-1400} y={-1400} width={3880} height={2700} fill="url(#psky)" />
    <circle cx={880} cy={260} r={220} fill="url(#sunP)" />
    {[[100, 300], [700, 500], [-300, 450], [1300, 350]].map(([x, y], i) => <g key={i} transform={`translate(${x + ((f * 0.6) % 400)} ${y})`}><ellipse rx={130} ry={44} fill="#fff" /><ellipse cx={-70} cy={-20} rx={70} ry={50} fill="#fff" /><ellipse cx={50} cy={-30} rx={80} ry={60} fill="#fff" /></g>)}
    <SlideTower x={260} y={1300} s={0.95} f={f} />
    <Cascade x={900} y={1300} f={f} h={380} />
    {[[-200, 1320], [620, 1330], [1250, 1320]].map(([x, y], i) => <Palm key={i} x={x} y={y} s={1.1} f={f + i * 9} />)}
    <rect x={-1400} y={1280} width={3880} height={420} fill="url(#deck)" />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M${-1400 + i * 140} 1280 L${-1500 + i * 150} 1700`} stroke="#D8B878" strokeWidth={4} />)}
    {pool && <g><rect x={-1400} y={1640} width={3880} height={40} fill="#fff" {...st(5)} /><Water x={-1400} y={1680} w={3880} h={1500} f={f} amp={10} /></g>}
  </g>
);
/** Tubo de tobogán vertical (para seguir a quien baja). */
export const slideX = (y) => 540 + 260 * Math.sin(y / 300);
export const SlideRide = ({f = 0, y0 = -1200, y1 = 5200}) => {
  const pts = []; for (let y = y0; y <= y1; y += 40) pts.push(`${slideX(y).toFixed(1)} ${y}`);
  const d = 'M' + pts.join(' L');
  return (
    <g>
      <PDefs />
      <rect x={-1400} y={y0 - 1400} width={3880} height={y1 - y0 + 2800} fill="url(#psky)" />
      {Array.from({length: 18}).map((_, i) => <Palm key={i} x={i % 2 ? -100 : 1180} y={y0 + i * 380} s={0.9} f={f + i * 5} />)}
      <path d={d} stroke={K} strokeWidth={330} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#E0262E" strokeWidth={316} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#FF6A6A" strokeWidth={200} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#8FE6F7" strokeWidth={120} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={d} stroke="#fff" strokeWidth={14} fill="none" strokeDasharray="40 90" strokeDashoffset={-f * 22} opacity={0.8} />
      {Array.from({length: 40}).map((_, i) => { const y = y0 + i * 160; return <path key={i} d={`M${slideX(y) - 160} ${y} Q${slideX(y)} ${y + 30} ${slideX(y) + 160} ${y}`} stroke="#B01E24" strokeWidth={8} fill="none" />; })}
    </g>
  );
};
/** Piscina olímpica en planta, con calles y medidas. */
export const Olympic = ({f = 0}) => (
  <g>
    <PDefs />
    <rect x={-1400} y={-1400} width={3880} height={5000} fill="url(#deck)" />
    <rect x={190} y={290} width={700} height={1340} fill="#fff" {...st(8)} />
    <Water x={220} y={320} w={640} h={1280} f={f} fill="url(#watD)" waves={10} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${220 + (i + 1) * 80} 320 L${220 + (i + 1) * 80} 1600`} stroke="#FFD43B" strokeWidth={8} strokeDasharray="22 14" />)}
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={232 + i * 80} y={300} width={56} height={30} rx={6} fill="#E0262E" {...st(3)} />)}
  </g>
);
/** Camión cisterna. */
export const Tanker = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-150} width={300} height={130} rx={60} fill="url(#steel)" {...st(6)} />
    <text x={-50} y={-70} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#2A6FB0">AGUA</text>
    <path d="M110 -130 L190 -130 Q220 -128 230 -90 L240 -20 L110 -20 Z" fill="#2A6FB0" {...st(6)} /><rect x={132} y={-118} width={60} height={42} rx={6} fill="#BFE8FF" {...st(4)} />
    <rect x={-210} y={-28} width={460} height={24} rx={8} fill="#36404E" {...st(4)} />
    {[-150, -40, 180].map((cx) => <g key={cx} transform={`translate(${cx} 0) rotate(${f * 10})`}><circle r={34} fill="#20232A" /><circle r={14} fill="#C9CED8" /><path d="M-14 0 L14 0" stroke={K} strokeWidth={4} /></g>)}
  </g>
);
/** Depósito con nivel de agua (lvl 0..1). */
export const Tank = ({x, y, w = 300, h = 500, lvl = 1, f = 0, label}) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id={`tk${x}${y}`}><rect x={-w / 2} y={-h} width={w} height={h} rx={40} /></clipPath>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={40} fill="#E8EBF0" />
    <g clipPath={`url(#tk${x}${y})`}><Water x={-w / 2} y={-h * lvl} w={w} h={h * lvl + 10} f={f} amp={10} waves={Math.max(1, Math.round(4 * lvl))} /></g>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={40} fill="none" {...st(8)} />
    <path d={`M${-w / 2 + 30} ${-h + 50} L${-w / 2 + 30} -50`} stroke="#fff" strokeWidth={14} opacity={0.5} strokeLinecap="round" />
    {label && <text y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={46} fill="#fff" stroke={K} strokeWidth={8} paintOrder="stroke">{label}</text>}
  </g>
);
/** Sala de máquinas: filtros de arena, desinfección y tuberías con flujo. */
export const FilterRoom = ({f = 0, show = 3}) => {
  const pipe = 'M-300 1500 L120 1500 L120 900 L330 900 M330 1300 L330 1500 L660 1500 L660 900 L860 900 M860 1300 L860 1500 L1400 1500';
  return (
    <g>
      <PDefs />
      <rect x={-1400} y={-1400} width={3880} height={5000} fill="url(#room)" />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={-1400 + i * 340} y={-1400} width={330} height={2960} fill="#4A586C" opacity={i % 2 ? 0.4 : 0} />)}
      <rect x={-1400} y={1560} width={3880} height={1500} fill="#2A303A" />
      <path d={pipe} stroke={K} strokeWidth={70} fill="none" strokeLinejoin="round" /><path d={pipe} stroke="#8E97A8" strokeWidth={56} fill="none" strokeLinejoin="round" />
      <path d={pipe} stroke="#5EC8F2" strokeWidth={22} fill="none" strokeDasharray="30 40" strokeDashoffset={-f * 10} strokeLinejoin="round" />
      {/* filtro de arena */}
      {show >= 1 && <g transform="translate(330 1300)"><rect x={-130} y={-480} width={260} height={480} rx={120} fill="#2A6FB0" {...st(7)} /><clipPath id="sand"><rect x={-130} y={-480} width={260} height={480} rx={120} /></clipPath><g clipPath="url(#sand)"><rect x={-130} y={-200} width={260} height={200} fill="#E8C98A" />{Array.from({length: 40}).map((_, i) => <circle key={i} cx={-120 + rnd(i) * 240} cy={-190 + rnd(i, 2) * 180} r={6} fill="#C9A060" />)}<rect x={-130} y={-480} width={260} height={280} fill="#5EC8F2" opacity={0.6} />{Array.from({length: 8}).map((_, i) => { const t = (f / 30 + i / 8) % 1; return <circle key={i} cx={-80 + i * 22} cy={-220 - t * 240} r={8} fill="#fff" opacity={0.8} />; })}</g><rect x={-130} y={-480} width={260} height={480} rx={120} fill="none" {...st(7)} /></g>}
      {/* desinfección */}
      {show >= 2 && <g transform="translate(860 1300)"><rect x={-110} y={-400} width={220} height={400} rx={30} fill="#F4F4F4" {...st(7)} /><path d="M-70 -260 L70 -260" stroke="#2FBF71" strokeWidth={18} /><path d="M0 -330 L0 -190" stroke="#2FBF71" strokeWidth={18} /><rect x={-80} y={-150} width={160} height={110} rx={14} fill="#0E2A1A" {...st(4)} /><text y={-80} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={38} fill="#5BE35B">{(f % 40) < 20 ? 'Cl ✓' : 'pH ✓'}</text></g>}
      {/* bomba */}
      <g transform="translate(120 1500)"><circle r={70} fill="#E0262E" {...st(7)} /><g transform={`rotate(${f * 12})`}>{[0, 1, 2, 3].map((i) => <path key={i} transform={`rotate(${i * 90})`} d="M0 0 L40 -14 L40 14 Z" fill="#fff" />)}</g></g>
    </g>
  );
};
/** Gotas y salpicadura. */
export const Splash = ({x, y, f, s = 1, n = 14}) => f < 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => { const a = -Math.PI * (0.1 + 0.8 * (i / (n - 1))); const v = 14 + rnd(i) * 10; const tx = Math.cos(a) * v * f; const ty = Math.sin(a) * v * f + 0.6 * f * f; return ty < 200 ? <ellipse key={i} cx={tx} cy={ty} rx={14} ry={20} fill="#8FE6F7" {...st(4)} /> : null; })}
    {f < 20 && <ellipse rx={60 + f * 12} ry={16 + f * 3} fill="none" stroke="#fff" strokeWidth={10 - f / 2} opacity={1 - f / 20} />}
  </g>
);
/** Icono de causa de gasto (sol, gota, ducha, cubo, filtro). */
export const Icon = ({kind, x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill="#fff" {...st(8)} />
    {kind === 'sun' && <g><circle r={44} fill="#FFD43B" {...st(5)} />{Array.from({length: 8}).map((_, i) => <path key={i} transform={`rotate(${i * 45 + f * 2})`} d="M0 -58 L0 -82" {...st(8)} stroke="#FFB020" />)}</g>}
    {kind === 'drop' && <g><path d="M0 -70 Q50 0 40 30 Q30 70 0 70 Q-30 70 -40 30 Q-50 0 0 -70 Z" fill="#5EC8F2" {...st(5)} /><path d="M-60 60 Q-80 40 -70 20 M60 60 Q80 40 70 20" {...st(5)} fill="none" /></g>}
    {kind === 'shower' && <g><path d="M-60 -70 L20 -70 Q50 -70 50 -40 L50 -30" fill="none" {...st(8)} /><path d="M10 -30 L90 -30 L70 -10 L30 -10 Z" fill="#C9CED8" {...st(5)} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${36 + i * 12} ${0 + ((f * 3 + i * 10) % 30)} l0 18`} stroke="#3FA9F5" strokeWidth={6} strokeLinecap="round" />)}</g>}
    {kind === 'bucket' && <g><path d="M-50 -30 L50 -30 L38 60 L-38 60 Z" fill="#E0262E" {...st(5)} /><path d="M-50 -30 Q0 -100 50 -30" fill="none" {...st(5)} /><ellipse cy={-30} rx={50} ry={12} fill="#8FE6F7" {...st(4)} /><circle cx={30} cy={-60} r={14} fill="#fff" {...st(3)} /><circle cx={50} cy={-80} r={9} fill="#fff" {...st(3)} /></g>}
    {kind === 'filter' && <g><rect x={-40} y={-70} width={80} height={140} rx={36} fill="#2A6FB0" {...st(5)} /><rect x={-40} y={10} width={80} height={40} fill="#E8C98A" /><path d="M40 -40 Q80 -40 80 0 L80 40" fill="none" stroke="#5EC8F2" strokeWidth={12} /></g>}
  </g>
);

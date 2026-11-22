import React from 'react';
import {INK as K} from './Guy';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const LDefs = () => (
  <defs>
    <linearGradient id="lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6B66E" /><stop offset="0.6" stopColor="#FBE0B0" /><stop offset="1" stopColor="#E8F3D6" /></linearGradient>
    <linearGradient id="lskyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5FA8E8" /><stop offset="1" stopColor="#D9EEFF" /></linearGradient>
    <linearGradient id="marbleL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#EEE8DD" /><stop offset="1" stopColor="#CFC6B6" /></linearGradient>
    <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7CC16A" /><stop offset="1" stopColor="#3F8A3C" /></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE38A" /><stop offset="1" stopColor="#C9962A" /></linearGradient>
    <linearGradient id="leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A4B2A" /><stop offset="1" stopColor="#5A2E18" /></linearGradient>
    <linearGradient id="wood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A4B2A" /><stop offset="1" stopColor="#4E2E18" /></linearGradient>
    <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7FE3F2" /><stop offset="1" stopColor="#2FA3C9" /></linearGradient>
    <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A4E5C" /><stop offset="1" stopColor="#2A2D36" /></linearGradient>
    <radialGradient id="sunL" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF6D8" /><stop offset="1" stopColor="#FFE3A0" stopOpacity="0" /></radialGradient>
  </defs>
);
export const Bill = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-80} y={-40} width={160} height={80} rx={8} fill="#8ED17A" {...st(5)} /><rect x={-66} y={-28} width={132} height={56} rx={6} fill="none" stroke="#3E8A3C" strokeWidth={4} />
    <circle r={20} fill="#C9EBB8" stroke="#3E8A3C" strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={28} fill="#2E6B2A">€</text>
  </g>
);
export const Coin = ({x, y, s = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * Math.max(0.2, Math.abs(Math.cos(f / 6)))} ${s})`}><circle r={40} fill="url(#gold)" {...st(5)} /><circle r={28} fill="none" stroke="#B07D1E" strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#8A5A12">€</text></g>
);
/** Montón de billetes que crece (h 0..1). */
export const MoneyPile = ({x, y, w = 600, h = 1, f = 0}) => {
  const n = Math.round(h * 40);
  return <g>{Array.from({length: n}).map((_, i) => { const row = Math.floor(i / 8), col = i % 8; const ww = w * (1 - row * 0.12); return <Bill key={i} x={x - ww / 2 + (col + 0.5) * (ww / 8)} y={y - row * 46} s={0.9} r={((i * 37) % 20) - 10} />; })}</g>;
};
export const Mountain = ({x, y, s = 1, f = 0, h = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M-520 0 Q-300 ${-500 * h} 0 ${-760 * h} Q300 ${-500 * h} 520 0 Z`} fill="#6DBF5A" {...st(8)} />
    {Array.from({length: 46}).map((_, i) => { const t = (i * 0.618) % 1; const yy = -t * 700 * h; const half = 500 * (1 - t); return <Bill key={i} x={((i * 97) % 200 - 100) / 100 * half} y={yy} s={0.8} r={(i * 31) % 50 - 25} />; })}
    {Array.from({length: 12}).map((_, i) => <Coin key={'c' + i} x={-400 + i * 70} y={-20 - (i % 3) * 30} s={0.7} f={f + i * 5} />)}
  </g>
);
export const SportsCar = ({x, y, s = 1, color = '#E0262E', f = 0, flip = false}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={10} rx={300} ry={20} fill="#000" opacity={0.25} />
    <path d="M-290 -20 Q-290 -70 -200 -80 L-110 -86 Q-40 -150 60 -150 Q150 -150 210 -90 L280 -76 Q310 -60 300 -20 Z" fill={color} {...st(7)} />
    <path d="M-80 -90 Q-20 -136 60 -136 Q130 -136 170 -94 Z" fill="#BFE6FF" {...st(5)} />
    <path d="M40 -136 L50 -92" {...st(5)} />
    <path d="M-260 -50 L270 -50" stroke="#fff" strokeWidth={6} opacity={0.4} />
    {[-180, 180].map((cx) => <g key={cx} transform={`translate(${cx} -10)`}><circle r={52} fill="#15151A" {...st(5)} /><circle r={26} fill="#C9CED6" stroke={K} strokeWidth={4} /><g transform={`rotate(${f * 8})`}>{[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-3} y={-24} width={6} height={22} fill="#666" transform={`rotate(${a})`} />)}</g></g>)}
    <ellipse cx={290} cy={-46} rx={14} ry={10} fill="#FFF3C4" stroke={K} strokeWidth={4} />
  </g>
);
/** Mansión monumental (exterior). */
export const Mansion = ({f, cars = true, pool = false, mountain = 0}) => (
  <g>
    <LDefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="url(#lsky)" />
    <circle cx={820} cy={380} r={320} fill="url(#sunL)" />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M820 380 L${-500 + i * 420} 2000 L${-420 + i * 420} 2000 Z`} fill="#FFF3D0" opacity={0.12} />)}
    <g transform="translate(540 1180)">
      <rect x={-620} y={-520} width={1240} height={520} fill="url(#marbleL)" {...st(8)} />
      <path d="M-680 -520 L0 -760 L680 -520 Z" fill="#E8DFCF" {...st(8)} />
      <path d="M-260 -620 L0 -720 L260 -620 Z" fill="#F4EFE6" {...st(6)} />
      {[-520, -360, -200, 200, 360, 520].map((px) => <g key={px}><rect x={px - 34} y={-500} width={68} height={500} fill="url(#marbleL)" {...st(6)} /><rect x={px - 44} y={-520} width={88} height={24} fill="#E8DFCF" {...st(4)} /></g>)}
      {[-440, -280, 280, 440].map((px) => <rect key={'w' + px} x={px - 40} y={-430} width={80} height={130} rx={8} fill="#FFE7A8" {...st(5)} />)}
      <path d="M-110 0 L-110 -300 Q0 -380 110 -300 L110 0 Z" fill="#6E4528" {...st(7)} />
      <circle cx={70} cy={-140} r={10} fill="#E5B93A" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-240 - i * 40} y={i * 24} width={480 + i * 80} height={24} fill="#EDE6D8" {...st(4)} />)}
    </g>
    <rect x={-900} y={1276} width={2900} height={1500} fill="url(#lawn)" {...st(6)} />
    {[-80, 1160].map((px, i) => <g key={i} transform={`translate(${px} 1290)`}><rect x={-14} y={-260} width={28} height={260} fill="#7A5232" {...st(5)} /><ellipse cx={0} cy={-320} rx={70} ry={130} fill="#3F8A3C" {...st(6)} /></g>)}
    {pool && <g><ellipse cx={800} cy={1560} rx={300} ry={90} fill="url(#pool)" {...st(7)} />{Array.from({length: 4}).map((_, i) => <path key={i} d={`M${640 + i * 90 + Math.sin(f / 10 + i) * 14} ${1540 + (i % 2) * 30} l50 0`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}</g>}
    {mountain > 0 && <Mountain x={250} y={1640} s={0.72} f={f} h={mountain} />}
    {cars && <><SportsCar x={180} y={1480} s={0.7} color="#E0262E" f={0} /><SportsCar x={900} y={1500} s={0.7} color="#15151A" f={0} flip /></>}
  </g>
);
/** Interior de coche de lujo con la ciudad pasando. */
export const CarInside = ({f}) => (
  <g>
    <LDefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="#2A1A12" />
    <g><clipPath id="win"><path d="M80 260 L1000 260 L1000 900 L80 900 Z" /></clipPath><g clipPath="url(#win)"><rect x={0} y={200} width={1080} height={760} fill="url(#lskyB)" />{Array.from({length: 10}).map((_, i) => { const bx = ((i * 260 - f * 14) % 2600 + 2600) % 2600 - 400; return <rect key={i} x={bx} y={420 + (i % 3) * 60} width={200} height={600} fill={['#8E9BB0', '#A9B4C6', '#7A879C'][i % 3]} stroke={K} strokeWidth={5} />; })}{Array.from({length: 14}).map((_, i) => { const tx = ((i * 180 - f * 30) % 2500 + 2500) % 2500 - 300; return <path key={'t' + i} d={`M${tx} 820 l20 -120 l20 120 Z`} fill="#3F8A3C" />; })}</g>
      <path d="M80 260 L1000 260 L1000 900 L80 900 Z" fill="none" stroke="#151515" strokeWidth={30} /></g>
    <rect x={-900} y={900} width={2900} height={1800} fill="url(#leather)" {...st(6)} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-100 + i * 300} 960 L${-100 + i * 300} 2200`} stroke="#4A2412" strokeWidth={8} />)}
    <rect x={-900} y={880} width={2900} height={40} fill="url(#wood2)" {...st(5)} />
  </g>
);
/** Oficina con ventanales panorámicos. */
export const Office = ({f}) => (
  <g>
    <LDefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="#E9E2D6" />
    <rect x={-200} y={160} width={1480} height={1020} fill="url(#lsky)" {...st(8)} />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-180 + i * 130} y={700 - (i % 4) * 110} width={110} height={500 + (i % 4) * 110} fill={['#7A879C', '#95A2B6', '#6A768A'][i % 3]} stroke={K} strokeWidth={4} />)}
    {[-200, 170, 540, 910, 1280].map((px) => <path key={px} d={`M${px} 160 L${px} 1180`} stroke="#2A2D36" strokeWidth={16} />)}
    <rect x={-900} y={1180} width={2900} height={1600} fill="url(#floorG)" {...st(6)} />
    <g transform="translate(540 1440)"><rect x={-420} y={-140} width={840} height={60} rx={12} fill="url(#wood2)" {...st(6)} /><rect x={-380} y={-80} width={60} height={240} fill="#4E2E18" {...st(5)} /><rect x={320} y={-80} width={60} height={240} fill="#4E2E18" {...st(5)} /><rect x={-120} y={-260} width={240} height={130} rx={10} fill="#20232A" {...st(5)} /><rect x={-20} y={-130} width={40} height={20} fill="#20232A" /></g>
  </g>
);
/** Habitación del dinero. */
export const MoneyRoom = ({f, fill = 1}) => (
  <g>
    <LDefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="#3A3F4E" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-300 + i * 220} y={300} width={200} height={260} rx={14} fill="#9AA2B2" {...st(5)} />)}
    {[0, 1, 2].map((i) => <g key={'s' + i} transform={`translate(${120 + i * 420} 980)`}><rect x={-150} y={-300} width={300} height={300} rx={20} fill="#5D6676" {...st(7)} /><circle cx={0} cy={-150} r={70} fill="#8C95A6" {...st(6)} /><g transform={`rotate(${f * 4 + i * 40} 0 -150)`}>{[0, 90, 180, 270].map((a) => <rect key={a} x={-6} y={-220} width={12} height={50} fill="#C9CED6" transform={`rotate(${a} 0 -150)`} />)}</g></g>)}
    <rect x={-900} y={1300} width={2900} height={1600} fill="#2A2D36" {...st(6)} />
    <MoneyPile x={280} y={1500} w={600} h={fill} f={f} />
    <MoneyPile x={820} y={1520} w={520} h={fill * 0.8} f={f} />
    {Array.from({length: 10}).map((_, i) => <Coin key={i} x={80 + i * 100} y={1660 + (i % 2) * 30} s={0.8} f={f + i * 4} />)}
  </g>
);
/** Garaje de coches de lujo. */
export const Garage = ({f}) => (
  <g>
    <LDefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="#1E2028" />
    {Array.from({length: 6}).map((_, i) => <g key={i}><rect x={-300 + i * 340} y={200} width={180} height={20} fill="#FFF7D0" /><path d={`M${-300 + i * 340} 220 L${-420 + i * 340} 1500 L${-60 + i * 340} 1500 L${-120 + i * 340} 220 Z`} fill="#FFF7D0" opacity={0.08} /></g>)}
    <rect x={-900} y={1100} width={2900} height={1600} fill="url(#floorG)" {...st(6)} />
    {[[180, 1300, '#E0262E'], [900, 1320, '#F2C23A'], [540, 1620, '#2F6FD6'], [-120, 1640, '#15151A'], [1200, 1640, '#5BE35B']].map(([x, y, c], i) => <SportsCar key={i} x={x} y={y} s={0.75} color={c} flip={i % 2 === 1} />)}
  </g>
);
/** Botones animados de LIKE y SUSCRIBIRSE. */
export const LikeSub = ({f}) => {
  const p1 = Math.min(1, f / 8), p2 = Math.min(1, Math.max(0, (f - 14) / 8)); const pulse = 1 + 0.06 * Math.sin(f / 3);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, zIndex: 45}}>
      <g transform={`translate(300 1520) scale(${p1 * pulse})`}><rect x={-170} y={-70} width={340} height={140} rx={70} fill="#fff" stroke={K} strokeWidth={8} /><path d="M-90 30 L-90 -20 L-60 -20 L-40 -60 Q-20 -70 -20 -40 L-24 -20 L30 -20 Q50 -18 44 4 L34 36 Q28 50 10 50 L-60 50 Z" fill={f > 10 ? '#2F6FD6' : '#9AA2B2'} stroke={K} strokeWidth={6} /><text x={90} y={18} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={50} fill={K}>LIKE</text></g>
      <g transform={`translate(740 1520) scale(${p2 * pulse}) rotate(${(1 - p2) * 20})`}><rect x={-230} y={-70} width={460} height={140} rx={30} fill={f > 22 ? '#888' : '#E0262E'} stroke={K} strokeWidth={8} /><text x={0} y={20} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={54} fill="#fff">{f > 22 ? 'SUSCRITO ✓' : 'SUSCRIBIRSE'}</text></g>
      {f > 22 && f < 40 && <g transform="translate(900 1420)"><path d="M0 0 L30 60 L-30 60 Z" fill="#fff" stroke={K} strokeWidth={5} transform={`rotate(-30) scale(${1.2})`} /></g>}
    </svg>
  );
};

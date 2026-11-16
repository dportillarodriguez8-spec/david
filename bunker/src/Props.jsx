import React from 'react';
import {C} from './lib';

const S = {stroke: C.navy, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};

export const House = ({x = 0, y = 0, s = 1, color = C.cream, roof = C.red, light = 0, frame = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={20} y={120} width={300} height={220} fill={color} {...S} />
    <path d="M0 130 L170 10 L340 130 Z" fill={roof} {...S} />
    <rect x={60} y={170} width={80} height={70} rx={8} fill={light ? C.yellow : C.sky} {...S} />
    <rect x={200} y={170} width={80} height={70} rx={8} fill={light ? C.yellow : C.sky} {...S} />
    <rect x={140} y={250} width={60} height={90} rx={6} fill={C.teal} {...S} />
  </g>
);

export const Tree = ({x, y, s = 1, frame = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 20) * 2} 0 200)`}>
    <rect x={-16} y={90} width={32} height={120} rx={10} fill={C.soil2} {...S} />
    <circle cx={0} cy={60} r={80} fill={C.grass2} {...S} />
    <circle cx={-50} cy={90} r={50} fill={C.grass2} {...S} />
    <circle cx={50} cy={90} r={50} fill={C.grass2} {...S} />
  </g>
);

export const Fence = ({y = 0, w = 1200, frame}) => (
  <g>
    <rect x={-60} y={y + 30} width={w} height={18} fill={C.cream} {...S} strokeWidth={4} />
    {Array.from({length: 22}).map((_, i) => (
      <path key={i} d={`M${-40 + i * 56} ${y + 110} L${-40 + i * 56} ${y + 6} L${-20 + i * 56} ${y - 14} L${0 + i * 56} ${y + 6} L${0 + i * 56} ${y + 110} Z`} fill={C.cream} {...S} strokeWidth={4} />
    ))}
  </g>
);

/** Jardín con casa al fondo. night: 0..1 */
export const Backyard = ({frame, night = 0, children, houseLight = 0}) => (
  <svg viewBox="0 0 1080 900" width={1080} height={900} style={{overflow: 'visible'}}>
    <rect x={-100} y={-100} width={1280} height={720} fill={night ? '#2B3A67' : C.sky} opacity={0.55} rx={40} />
    {night > 0 && <circle cx={860} cy={110} r={60} fill="#FFF3C4" stroke={C.navy} strokeWidth={5} />}
    {night === 0 && <circle cx={880} cy={110} r={64} fill={C.yellow} stroke={C.navy} strokeWidth={5} />}
    <House x={90} y={210} s={1.05} light={houseLight} />
    <Tree x={850} y={330} s={1.1} frame={frame} />
    <Fence y={480} />
    <path d="M-100 600 Q540 540 1180 600 L1180 900 L-100 900 Z" fill={C.grass} {...S} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${60 + i * 130} ${700 + (i % 3) * 50} l8 -24 l8 24`} stroke={C.grass2} strokeWidth={6} fill="none" />)}
    {children}
  </svg>
);

export const Flag = ({x, y, frame, color = C.orange}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 L0 -90" {...S} />
    <path d={`M0 -90 Q30 ${-84 + Math.sin(frame / 4) * 6} 50 -74 L0 -58 Z`} fill={color} {...S} strokeWidth={4} />
  </g>
);

export const CautionTape = ({y, frame, rot = -6, w = 1300}) => (
  <g transform={`translate(-100 ${y}) rotate(${rot} 640 0)`}>
    <rect x={0} y={-30} width={w} height={60} fill={C.yellow} {...S} />
    {Array.from({length: 26}).map((_, i) => <path key={i} d={`M${i * 54 + (frame % 54)} -30 l30 0 l-30 60 l-30 0 Z`} fill={C.navy} opacity={0.9} />)}
    <text x={w / 2} y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={C.navy} stroke={C.yellow} strokeWidth={10} paintOrder="stroke">PELIGRO · NO PASAR</text>
  </g>
);

export const NoShovel = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill={C.white} stroke={C.red} strokeWidth={22} />
    <g transform="rotate(35)">
      <rect x={-9} y={-90} width={18} height={110} rx={8} fill={C.soil2} {...S} strokeWidth={5} />
      <path d="M-34 20 L34 20 L28 70 Q0 96 -28 70 Z" fill={C.steel} {...S} strokeWidth={5} />
      <rect x={-26} y={-104} width={52} height={20} rx={10} fill={C.navy2} />
    </g>
    <path d="M-78 -78 L78 78" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
  </g>
);

/** Plano conceptual del refugio (sin medidas ni instrucciones). */
export const Blueprint = ({frame, draw = 1, water = 0, duck = 0, labels = 0, vent = 0}) => {
  const d = (k) => ({pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, Math.max(0, draw * 1.6 - k * 0.3))});
  const wy = 640 - water * 260;
  return (
    <svg viewBox="0 0 1000 760" width={1000} height={760} style={{overflow: 'visible'}}>
      <rect x={0} y={0} width={1000} height={760} rx={36} fill={C.bp} stroke={C.navy} strokeWidth={8} />
      <g opacity={0.25}>
        {Array.from({length: 25}).map((_, i) => <path key={'v' + i} d={`M${i * 40} 0 L${i * 40} 760`} stroke={C.white} strokeWidth={1.5} />)}
        {Array.from({length: 19}).map((_, i) => <path key={'h' + i} d={`M0 ${i * 40} L1000 ${i * 40}`} stroke={C.white} strokeWidth={1.5} />)}
      </g>
      {/* superficie: césped y casa */}
      <path d="M30 230 L970 230" stroke={C.white} strokeWidth={6} {...d(0)} />
      <path d="M60 230 L60 140 L140 90 L220 140 L220 230" stroke={C.white} strokeWidth={5} fill="none" {...d(0)} />
      {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${280 + i * 38} 230 l6 -16 l6 16`} stroke={C.grass} strokeWidth={4} fill="none" opacity={draw} />)}
      {/* refugio */}
      <rect x={330} y={360} width={460} height={290} rx={30} fill="none" stroke={C.white} strokeWidth={9} {...d(1)} />
      <rect x={345} y={375} width={430} height={260} rx={22} fill="none" stroke={C.cyan} strokeWidth={4} strokeDasharray="14 10" opacity={draw > 0.7 ? 1 : 0} />
      {/* acceso y ventilación */}
      <path d="M720 360 L720 230 M770 360 L770 230" stroke={C.white} strokeWidth={6} {...d(2)} />
      <path d="M400 360 L400 180 Q400 160 420 160 L450 160" stroke={C.white} strokeWidth={8} fill="none" {...d(2)} />
      {vent > 0 && [0, 1, 2].map((i) => {
        const t = ((frame / 20 + i / 3) % 1);
        return <circle key={i} cx={460 + t * 40} cy={160 - t * 40} r={8 - t * 5} fill={C.cyan} opacity={vent * (1 - t)} />;
      })}
      {/* agua (si el diseño fuera malo) */}
      {water > 0 && (
        <g>
          <clipPath id="room"><rect x={345} y={375} width={430} height={260} rx={22} /></clipPath>
          <g clipPath="url(#room)">
            <path d={`M340 ${wy} ${Array.from({length: 12}).map((_, i) => `L${340 + i * 40} ${wy + Math.sin(i + frame / 4) * 8}`).join(' ')} L800 700 L340 700 Z`} fill={C.air} opacity={0.85} />
          </g>
        </g>
      )}
      {duck > 0 && (
        <g transform={`translate(${560 + Math.sin(frame / 10) * 40} ${wy - 26 + Math.sin(frame / 5) * 5}) scale(${duck})`}>
          <ellipse cx={0} cy={10} rx={46} ry={28} fill={C.yellow} {...S} strokeWidth={5} />
          <circle cx={26} cy={-24} r={24} fill={C.yellow} {...S} strokeWidth={5} />
          <path d="M46 -24 L66 -18 L46 -12 Z" fill={C.orange} {...S} strokeWidth={4} />
          <circle cx={32} cy={-30} r={4} fill={C.navy} />
        </g>
      )}
      <text x={40} y={60} fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={C.white} opacity={labels}>DISEÑO CONCEPTUAL</text>
      <text x={40} y={100} fontFamily="Fredoka" fontWeight={500} fontSize={26} fill={C.cyan} opacity={labels}>Realizado por profesionales</text>
    </svg>
  );
};

export const Bed = ({x, y, s = 1, blanket = C.teal}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={60} width={360} height={70} rx={14} fill={C.soil2} {...S} />
    <rect x={10} y={30} width={340} height={44} rx={16} fill={C.white} {...S} />
    <rect x={120} y={22} width={232} height={52} rx={16} fill={blanket} {...S} />
    <rect x={20} y={6} width={90} height={40} rx={18} fill={C.cream} {...S} />
    <rect x={0} y={-30} width={22} height={170} rx={8} fill={C.soil2} {...S} />
    <rect x={338} y={20} width={22} height={120} rx={8} fill={C.soil2} {...S} />
  </g>
);

export const Lamp = ({x, y, s = 1, on = 1, frame = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle cx={0} cy={40} r={110} fill={C.yellow} opacity={0.25 * on + Math.sin(frame / 6) * 0.03} />}
    <path d="M0 -60 L0 0" {...S} />
    <path d="M-50 40 L-30 0 L30 0 L50 40 Z" fill={C.orange} {...S} />
    <circle cx={0} cy={48} r={12} fill={on ? C.yellow : C.white} {...S} strokeWidth={4} />
  </g>
);

export const Radio = ({x, y, s = 1, frame = 0, waves = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M70 -10 L100 -70" {...S} />
    <rect x={0} y={-12} width={150} height={90} rx={16} fill={C.red} {...S} />
    <circle cx={45} cy={34} r={26} fill={C.navy2} {...S} strokeWidth={4} />
    <rect x={88} y={14} width={46} height={18} rx={4} fill={C.yellow} {...S} strokeWidth={3} />
    <circle cx={110} cy={54} r={9} fill={C.white} {...S} strokeWidth={3} />
    {waves > 0 && [0, 1, 2].map((i) => {
      const t = (frame / 18 + i / 3) % 1;
      return <path key={i} d={`M${110 + t * 60} ${-80 - t * 30} a${30 + t * 60} ${30 + t * 60} 0 0 1 ${20 + t * 30} ${40 + t * 50}`} stroke={C.teal} strokeWidth={6} fill="none" opacity={waves * (1 - t)} strokeLinecap="round" />;
    })}
  </g>
);

export const Shelf = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={340} height={260} rx={10} fill="#E9C9A7" {...S} />
    <path d="M0 130 L340 130" {...S} />
    {children}
  </g>
);

export const Bottle = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-96} width={24} height={18} rx={4} fill={C.blue} {...S} strokeWidth={4} />
    <path d="M-20 -78 Q6 -92 32 -78 L36 0 Q6 10 -24 0 Z" fill="#BFE6FF" {...S} strokeWidth={5} />
    <rect x={-22} y={-50} width={56} height={22} fill={C.blue} opacity={0.8} />
  </g>
);
export const Can = ({x, y, s = 1, color = C.orange}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-70} width={60} height={70} rx={8} fill={C.steel} {...S} strokeWidth={5} />
    <rect x={-30} y={-54} width={60} height={36} fill={color} {...S} strokeWidth={4} />
  </g>
);
export const Flashlight = ({x, y, s = 1, on = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    {on > 0 && <path d="M60 -24 L260 -90 L260 90 L60 24 Z" fill={C.yellow} opacity={0.35 * on} />}
    <rect x={-80} y={-18} width={110} height={36} rx={12} fill={C.navy2} {...S} strokeWidth={5} />
    <path d="M30 -28 L64 -34 L64 34 L30 28 Z" fill={C.steel} {...S} strokeWidth={5} />
  </g>
);
export const FirstAid = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={84} rx={14} fill={C.white} {...S} />
    <rect x={-20} y={-96} width={40} height={18} rx={6} fill={C.navy2} {...S} strokeWidth={4} />
    <path d="M-12 -62 L12 -62 L12 -50 L24 -50 L24 -26 L12 -26 L12 -14 L-12 -14 L-12 -26 L-24 -26 L-24 -50 L-12 -50 Z" fill={C.red} {...S} strokeWidth={3} />
  </g>
);
export const CanOpener = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-150} y={-22} width={170} height={44} rx={22} fill={C.red} {...S} />
    <rect x={-150} y={30} width={170} height={44} rx={22} fill={C.red} {...S} transform="rotate(10 20 30)" />
    <circle cx={60} cy={20} r={52} fill={C.steel} {...S} />
    {Array.from({length: 10}).map((_, i) => <path key={i} transform={`rotate(${i * 36} 60 20)`} d="M60 -32 L60 -44" {...S} strokeWidth={5} />)}
    <rect x={60} y={-14} width={110} height={30} rx={14} fill={C.steel2} {...S} />
    <circle cx={60} cy={20} r={14} fill={C.navy2} />
  </g>
);

export const Door = ({x, y, s = 1, open = 0, sign = true, frame = 0, red = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-20} y={-20} width={300} height={460} rx={20} fill={C.navy2} {...S} />
    <rect x={0} y={0} width={260} height={440} fill={open > 0 ? '#FFF6C9' : C.navy} />
    {open > 0 && <path d={`M0 440 L260 440 L${260 + open * 200} 560 L${-open * 200} 560 Z`} fill={C.yellow} opacity={0.3 * open} />}
    <g transform={`translate(0 0) scale(${1 - open * 0.75} 1)`}>
      <rect x={0} y={0} width={260} height={440} rx={6} fill={red ? '#C93636' : C.steel} {...S} />
      <rect x={30} y={40} width={200} height={150} rx={10} fill={red ? '#A82727' : C.steel2} {...S} strokeWidth={4} />
      <rect x={200} y={230} width={40} height={16} rx={8} fill={C.navy} />
    </g>
    {sign && (
      <g transform="translate(130 -70)">
        <rect x={-110} y={-36} width={220} height={66} rx={12} fill={red ? C.red : '#2DBE60'} {...S} />
        <text x={0} y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={C.white}>{red ? '¡SIN SALIDA!' : 'SALIDA'}</text>
      </g>
    )}
  </g>
);

export const Walkie = ({x, y, s = 1, rot = 0, frame = 0, waves = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={10} y={-120} width={16} height={70} rx={8} fill={C.navy2} {...S} strokeWidth={4} />
    <rect x={-30} y={-60} width={90} height={150} rx={18} fill={C.teal} {...S} />
    <rect x={-14} y={-40} width={58} height={34} rx={6} fill={C.yellow} {...S} strokeWidth={4} />
    {[0, 1, 2].map((i) => <path key={i} d={`M-12 ${10 + i * 16} L42 ${10 + i * 16}`} {...S} strokeWidth={5} />)}
    {waves > 0 && [0, 1, 2].map((i) => {
      const t = (frame / 15 + i / 3) % 1;
      return <path key={'w' + i} d={`M${34 + t * 40} ${-130 - t * 20} a${20 + t * 50} ${20 + t * 50} 0 0 1 ${20 + t * 30} ${30 + t * 40}`} stroke={C.orange} strokeWidth={6} fill="none" opacity={1 - t} strokeLinecap="round" />;
    })}
  </g>
);

export const Bookshelf = ({x, y, s = 1, open = 0, frame = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={360} height={560} fill="#FFE6A8" {...S} />
    {open > 0 && <circle cx={180} cy={280} r={160 + Math.sin(frame / 5) * 10} fill={C.yellow} opacity={0.5 * open} />}
    {open > 0 && <text x={180} y={300} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={110} fill={C.orange} opacity={open}>?</text>}
    <g transform={`translate(${open * 300} 0) skewY(${open * 12})`}>
      <rect x={0} y={0} width={360} height={560} rx={10} fill={C.soil2} {...S} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <path d={`M14 ${130 + r * 136} L346 ${130 + r * 136}`} {...S} />
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={24 + i * 46} y={36 + r * 136 + (i % 3) * 6} width={36} height={92 - (i % 3) * 6} rx={4} fill={[C.red, C.teal, C.yellow, C.orange, C.blue][(i + r) % 5]} {...S} strokeWidth={3} />
          ))}
        </g>
      ))}
    </g>
  </g>
);

export const Table = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={900} height={40} rx={14} fill={C.soil2} {...S} />
    <rect x={60} y={40} width={30} height={160} fill={C.soil2} {...S} />
    <rect x={810} y={40} width={30} height={160} fill={C.soil2} {...S} />
  </g>
);

export const Plans = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={0} y={0} width={260} height={180} rx={10} fill={C.bp} {...S} />
    <rect x={40} y={60} width={140} height={80} rx={10} fill="none" stroke={C.white} strokeWidth={5} />
    <path d="M0 40 L260 40" stroke={C.white} strokeWidth={4} />
    <path d="M150 60 L150 40 M170 60 L170 40" stroke={C.white} strokeWidth={4} />
  </g>
);

export const Zzz = ({x, y, frame}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const t = (frame / 30 + i / 3) % 1;
      return <text key={i} x={x + t * 60} y={y - t * 120} fontFamily="Fredoka" fontWeight={700} fontSize={40 + t * 40} fill={C.navy} opacity={1 - t}>Z</text>;
    })}
  </g>
);

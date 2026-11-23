import React from 'react';
import {useCurrentFrame, spring} from 'remotion';
import {INK} from './Kid';
import {OUT} from './Ui';

const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const sp = (f, d = 0) => spring({frame: f - d, fps: 30, config: {damping: 11, stiffness: 220, mass: 0.6}});
const Lbl = ({x, y, text, size = 60, color = '#fff', anchor = 'middle'}) => <text x={x} y={y} textAnchor={anchor} fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={size / 7} paintOrder="stroke">{text}</text>;

/** Fondo cálido que se va secando: 0 = fresco … 3 = ardiente. */
export const Sky = ({heat = 0, f = 0}) => {
  const top = ['#7CCBF2', '#F7D774', '#F4A64A', '#C9583A'][Math.min(3, Math.floor(heat))];
  const bot = ['#D7F0FF', '#FFF2C4', '#FCD9A0', '#F2A06A'][Math.min(3, Math.floor(heat))];
  return (
    <g>
      <defs><linearGradient id={`sk${heat}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#sk${heat})`} />
      <g transform={`translate(860 300) rotate(${f * 0.4})`}>{Array.from({length: 12}).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -150 L18 -220 L-18 -220 Z" fill="#FFE08A" opacity={0.6 + heat * 0.1} />)}</g>
      <circle cx={860} cy={300} r={120 + heat * 10} fill="#FFE08A" {...st(6)} />
      <path d="M-400 1500 Q100 1440 540 1490 Q980 1540 1480 1470 L1480 2320 L-400 2320 Z" fill={['#9ED98A', '#E2C27A', '#D9A35E', '#B5733F'][Math.min(3, Math.floor(heat))]} {...st(6)} />
      {heat >= 2 && [0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 380} ${1380 + Math.sin(f / 6 + i) * 8} q40 -30 80 0 t80 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.5} />)}
      {heat >= 3 && [[200, 1600], [700, 1660], [420, 1760]].map(([a, b], i) => <path key={i} d={`M${a} ${b} l40 30 l-20 40 l50 30`} stroke="#7A4524" strokeWidth={6} fill="none" />)}
    </g>
  );
};

/** Silueta humana que se llena de agua hasta `level` (0–1). */
export const BodyFill = ({level = 0.6, x = 540, y = 960, s = 1}) => {
  const f = useCurrentFrame();
  const P = 'M0 -430 C60 -430 80 -380 80 -330 C80 -280 50 -250 0 -250 C-50 -250 -80 -280 -80 -330 C-80 -380 -60 -430 0 -430 Z M-150 -220 Q0 -250 150 -220 L190 60 L150 70 L120 -90 L110 120 L90 430 L20 430 L0 140 L-20 430 L-90 430 L-110 120 L-120 -90 L-150 70 L-190 60 Z';
  const yl = 430 - 860 * level;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id="bodyclip"><path d={P} /></clipPath></defs>
      <path d={P} fill="#F4EAD8" />
      <g clipPath="url(#bodyclip)">
        <path d={`M-260 ${yl + Math.sin(f / 6) * 10} Q-130 ${yl - 26} 0 ${yl + Math.sin(f / 5) * 8} T260 ${yl} L260 500 L-260 500 Z`} fill="#3FA9F5" />
        <path d={`M-260 ${yl + 22} Q-130 ${yl - 4} 0 ${yl + 22} T260 ${yl + 22} L260 500 L-260 500 Z`} fill="#2A8BD6" opacity={0.6} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={-80 + i * 55} cy={430 - ((f * 3 + i * 90) % (860 * level))} r={9} fill="#fff" opacity={0.6} />)}
      </g>
      <path d={P} fill="none" {...st(9)} />
    </g>
  );
};

/** Tarjeta con icono de pérdida de agua. */
export const LossCard = ({at, x, y, icon, label}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  const I = {
    pee: <g><path d="M0 -60 Q40 0 0 40 Q-40 0 0 -60 Z" fill="#F2D24A" {...st(6)} /></g>,
    sweat: <g><circle r={52} fill="#F6CDA8" {...st(6)} />{[-24, 22].map((xx) => <path key={xx} transform={`translate(${xx} ${-8 + ((f % 30) / 30) * 30})`} d="M0 -16 Q12 2 0 12 Q-12 2 0 -16 Z" fill="#9ADFFF" {...st(4)} />)}</g>,
    breath: <g><circle cx={-24} r={44} fill="#F6CDA8" {...st(6)} />{[0, 1, 2].map((i) => <circle key={i} cx={36 + i * 22 + ((f + i * 8) % 24)} cy={-6 - i * 10} r={12 + i * 4} fill="#fff" opacity={0.85 - i * 0.2} {...st(4)} />)}</g>,
  }[icon];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-150} y={-120} width={300} height={240} rx={34} fill="#fff" {...st(8)} />
      <g transform="translate(0 -25)">{I}</g>
      <Lbl x={0} y={95} text={label} size={44} color="#2A8BD6" />
    </g>
  );
};

/** Riñones con batería de «modo ahorro». */
export const Kidneys = ({at = 0, x = 540, y = 760, warn = false}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  const K = (sx) => <path transform={`translate(${sx} 0) scale(${sx < 0 ? 1 : -1} 1)`} d="M-40 -150 C-150 -150 -170 0 -130 90 C-100 160 -20 150 -10 90 C0 50 -40 30 -40 0 C-40 -30 0 -50 -10 -90 C-20 -130 -30 -150 -40 -150 Z" fill={warn ? '#C9473A' : '#C96A6A'} {...st(8)} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {K(-60)}{K(60)}
      <path d="M-70 10 Q-30 60 -20 200 M70 10 Q30 60 20 200" stroke="#E8C45A" strokeWidth={14} fill="none" />
      {warn && f % 16 < 9 && <g transform="translate(0 -230)"><path d="M0 -70 L70 50 L-70 50 Z" fill="#FFD43B" {...st(8)} /><Lbl x={0} y={34} text="!" size={80} color={INK} /></g>}
    </g>
  );
};

/** Carta de color de la orina con flecha que avanza a `k` (0–7). */
export const Urine = ({at = 0, k = 0, y = 1300}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const C = ['#FFFBE0', '#FFF4B0', '#FCEB7E', '#F7DA4F', '#EFC233', '#E0A626', '#C98620', '#A8661A'];
  return (
    <g transform={`translate(0 ${y})`}>
      {C.map((c, i) => <rect key={i} x={110 + i * 108} y={0} width={100} height={130} rx={16} fill={c} {...st(6)} transform={`scale(1 ${Math.min(1, sp(f, at + i * 2))})`} />)}
      <g transform={`translate(${160 + k * 108} -40)`}><path d="M-34 -50 L34 -50 L0 0 Z" fill="#E0262E" {...st(6)} /></g>
    </g>
  );
};

/** Tubo de sangre que se espesa (0–1). */
export const Blood = ({thick = 0, x = 540, y = 980}) => {
  const f = useCurrentFrame();
  const sp_ = 1 - 0.75 * thick;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-420} y={-90} width={840} height={180} rx={90} fill={thick > 0.5 ? '#8A1020' : '#C8202E'} {...st(9)} />
      {Array.from({length: 9}).map((_, i) => { const xx = ((i * 110 + f * 9 * sp_) % 900) - 450; return <ellipse key={i} cx={xx} cy={(i % 3 - 1) * 34} rx={38} ry={22} fill="#E8404A" stroke="#7A0F18" strokeWidth={5} />; })}
      <rect x={-400} y={-70} width={800} height={20} rx={10} fill="#fff" opacity={0.25} />
    </g>
  );
};

/** Corazón que late a `bpm` con marcador. */
export const Heart = ({bpm = 70, x = 540, y = 820}) => {
  const f = useCurrentFrame();
  const ph = ((f / 30) * bpm / 60) % 1; const b = 1 + 0.12 * Math.exp(-ph * 9);
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${b * 1.6})`}><path d="M0 70 C-140 -20 -100 -130 -30 -110 C-10 -104 0 -90 0 -76 C0 -90 10 -104 30 -110 C100 -130 140 -20 0 70 Z" fill="#E0262E" {...st(6)} /><path d="M-60 -70 Q-80 -40 -60 -10" stroke="#fff" strokeWidth={10} fill="none" opacity={0.5} strokeLinecap="round" /></g>
      <Lbl x={x} y={y + 230} text={`${Math.round(bpm)} LPM`} size={96} color={bpm > 95 ? '#FFD43B' : '#fff'} />
    </g>
  );
};

/** Termómetro (0–1). */
export const Thermo = ({v = 0.3, x = 820, y = 760}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-40} y={-300} width={80} height={380} rx={40} fill="#fff" {...st(8)} />
    <rect x={-20} y={-280 + 340 * (1 - v)} width={40} height={340 * v + 20} rx={20} fill="#E0262E" />
    <circle cy={120} r={70} fill="#E0262E" {...st(8)} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M40 ${-240 + i * 70} L70 ${-240 + i * 70}`} {...st(6)} />)}
  </g>
);

/** Cerebro con signos de interrogación girando. */
export const Brain = ({x = 540, y = 760, conf = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-170 0 C-200 -100 -120 -180 -40 -160 C0 -200 90 -190 120 -140 C200 -130 220 -20 180 30 C200 110 110 160 40 130 C0 170 -90 160 -110 110 C-190 110 -210 40 -170 0 Z" fill="#F4A7B9" {...st(9)} />
      <path d="M-120 -40 Q-60 -90 -10 -40 Q40 10 100 -40 M-110 60 Q-50 20 0 60 Q60 100 120 50 M0 -150 Q-20 -60 10 0" stroke="#C9708A" strokeWidth={8} fill="none" strokeLinecap="round" />
      {conf > 0 && [0, 1, 2].map((i) => { const a = f / 12 + i * 2.1; return <text key={i} x={Math.cos(a) * 250} y={Math.sin(a) * 120 - 40} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={110} fill="#FFD43B" stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>; })}
    </g>
  );
};

/** Pliegue de piel que no vuelve a su sitio. */
export const Pinch = ({x = 540, y = 1000, up = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M-360 60 Q-120 60 -60 ${60 - 160 * up} Q0 ${20 - 200 * up} 60 ${60 - 160 * up} Q120 60 360 60 L360 220 L-360 220 Z`} fill="#EDBE95" {...st(8)} />
    <path d={`M-40 ${70 - 150 * up} Q0 ${40 - 190 * up} 40 ${70 - 150 * up}`} stroke="#D49E74" strokeWidth={8} fill="none" />
  </g>
);

/** Iconos sol / copo para la regla de los 3 días. */
export const Sun = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({length: 8}).map((_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M0 -80 L14 -120 L-14 -120 Z" fill="#FFB23F" {...st(5)} />)}<circle r={64} fill="#FFD43B" {...st(7)} /></g>;
export const Snow = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`} {...st(12)} stroke="#2A8BD6">{[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r})`}><path d="M0 -100 L0 100" /><path d="M-24 -76 L0 -52 L24 -76 M-24 76 L0 52 L24 76" /></g>)}</g>;

/** Marcador fijo: día y agua perdida. */
export const Hud = ({day, loss}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 55, fontFamily: 'Fredoka', fontWeight: 700}}>
    <div style={{background: '#16141A', border: '6px solid #5EC8F2', borderRadius: 22, padding: '6px 26px', fontSize: 52, color: '#fff'}}>{day}</div>
    {loss != null && <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#16141A', border: '6px solid #5EC8F2', borderRadius: 22, padding: '10px 22px'}}>
      <svg width={40} height={52} viewBox="-20 -26 40 52"><path d="M0 -24 Q20 4 0 24 Q-20 4 0 -24 Z" fill="#5EC8F2" /></svg>
      <span style={{fontSize: 52, color: loss >= 8 ? '#FF5A5A' : loss >= 4 ? '#FFD43B' : '#fff'}}>-{loss}%</span>
    </div>}
  </div>
);

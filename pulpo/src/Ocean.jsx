import React from 'react';
import {K} from '../../carcel/src/Stick';
const st = (w = 6) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const ODefs = () => (
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3FC3E8" /><stop offset="0.5" stopColor="#1478B8" /><stop offset="1" stopColor="#0A3C70" /></linearGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.45" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" /></linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2D9A0" /><stop offset="1" stopColor="#C9A86A" /></linearGradient>
    <radialGradient id="octo" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#FF9A7A" /><stop offset="1" stopColor="#C2453A" /></radialGradient>
    <radialGradient id="octoX" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFD9CF" stopOpacity="0.55" /><stop offset="1" stopColor="#E08A7A" stopOpacity="0.45" /></radialGradient>
    <radialGradient id="heart" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#FF8FA0" /><stop offset="1" stopColor="#C0283C" /></radialGradient>
  </defs>
);
const Fish = ({x, y, s = 1, c = '#FFD43B', f = 0, flip = false}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d={`M30 0 L60 ${-22 + Math.sin(f / 3) * 6} L60 ${22 + Math.sin(f / 3) * 6} Z`} fill={c} {...st(4)} />
    <ellipse rx={40} ry={24} fill={c} {...st(4)} /><path d="M-6 -22 Q0 0 -6 22" stroke={K} strokeWidth={3} fill="none" opacity={0.4} />
    <circle cx={-22} cy={-6} r={5} fill={K} />
  </g>
);
/** Océano con rayos de luz, partículas, arrecife y peces. */
export const Sea = ({f, reef = true, fish = true, dark = 0}) => (
  <g>
    <ODefs />
    <rect x={-900} y={-900} width={2900} height={3400} fill="url(#sea)" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-200 + i * 220 + Math.sin(f / 40 + i) * 40} -200 L${-340 + i * 220} 2000 L${-160 + i * 220} 2000 Z`} fill="url(#ray)" opacity={0.6} />)}
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 131) % 1500 - 200 + Math.sin(f / 30 + i) * 20} cy={((i * 97) % 2200) - ((f * (0.6 + (i % 4) * 0.3)) % 2200)} r={2 + (i % 4)} fill="#E6FBFF" opacity={0.5} />)}
    {fish && [[0, 520, '#FFD43B', 0.9], [1, 640, '#FF8A3D', 0.7], [2, 760, '#7FE3FF', 0.8], [3, 600, '#FF7BA8', 0.6]].map(([i, y, c, s]) => <Fish key={i} x={((f * (3 + i) + i * 400) % 1700) - 300} y={y + Math.sin(f / 12 + i) * 20} s={s} c={c} f={f} flip />)}
    {reef && <g>
      <path d="M-900 1560 Q-300 1480 300 1540 Q900 1470 2000 1560 L2000 2600 L-900 2600 Z" fill="url(#sand)" {...st()} />
      {[[-40, '#FF6F91', 1.2], [180, '#FFC75F', 0.9], [880, '#C77DFF', 1.1], [1080, '#FF8A5B', 1]].map(([x, c, s], i) => <g key={i} transform={`translate(${x} 1560) scale(${s})`}>{[-60, 0, 60].map((dx, j) => <path key={j} d={`M${dx} 0 Q${dx - 20} -120 ${dx + Math.sin(f / 20 + j + i) * 14} -220`} stroke={c} strokeWidth={36} strokeLinecap="round" fill="none" />)}{[-60, 0, 60].map((dx, j) => <path key={'o' + j} d={`M${dx} 0 Q${dx - 20} -120 ${dx + Math.sin(f / 20 + j + i) * 14} -220`} stroke={K} strokeWidth={46} strokeLinecap="round" fill="none" opacity={0.15} />)}</g>)}
      {[[340, '#3FB950'], [720, '#2E9E6E']].map(([x, c], i) => <g key={'a' + i}>{[0, 1, 2, 3].map((j) => <path key={j} d={`M${x + j * 20} 1560 Q${x + j * 20 + Math.sin(f / 15 + j) * 30} 1400 ${x + j * 20 + Math.sin(f / 12 + j) * 40} 1260`} stroke={c} strokeWidth={14} strokeLinecap="round" fill="none" />)}</g>)}
      <ellipse cx={540} cy={1600} rx={140} ry={40} fill="#B8B0A2" {...st(5)} />
    </g>}
    {dark > 0 && <rect x={-900} y={-900} width={2900} height={3400} fill="#04122A" opacity={dark} />}
  </g>
);
/**
 * Pulpo. mode: normal | xray (se ven los corazones y la sangre) ; swim: 0..1 (tentáculos hacia atrás)
 * beat: [b1, b2, b3] latidos de cada corazón (0..1, 0 = parado) ; blue: color de la sangre 0..1
 */
export const Octopus = ({x, y, s = 1, f = 0, mode = 'normal', swim = 0, beat = [1, 1, 1], blue = 1, eyes = 'calm', rot = 0}) => {
  const xr = mode === 'xray';
  const pulse = (i) => 1 + 0.12 * beat[i] * Math.max(0, Math.sin(f / 4 + i));
  const blood = blue > 0.5 ? '#2F6FD6' : '#C9D7E8';
  const arms = Array.from({length: 8}).map((_, i) => {
    const a = (-0.95 + (i / 7) * 1.9);
    const len = 320 + (i % 2) * 40;
    const pts = Array.from({length: 7}).map((_, j) => {
      const t = j / 6; const wav = Math.sin(f / 7 + i * 0.9 + t * 4) * 40 * t * (1 - swim * 0.6);
      const dx = Math.sin(a * (1 - swim * 0.85)) * len * t + wav, dy = 150 + Math.cos(a * (1 - swim * 0.85)) * len * t * (1 + swim * 0.4);
      return [dx, dy];
    });
    const d = pts.map(([px, py], j) => `${j ? 'L' : 'M'}${px} ${py}`).join(' ');
    return <g key={i}><path d={d} stroke={K} strokeWidth={50 - i % 2 * 4} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={d} stroke={xr ? '#F4B8AC' : '#E06A55'} strokeWidth={38 - i % 2 * 4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={xr ? 0.7 : 1} />{pts.slice(2).map(([px, py], j) => <circle key={j} cx={px + 8} cy={py} r={7 - j} fill="#FFD9CF" stroke={K} strokeWidth={2} opacity={xr ? 0.5 : 1} />)}</g>;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      {arms}
      <path d="M-170 140 Q-210 -160 0 -230 Q210 -160 170 140 Q0 200 -170 140 Z" fill={xr ? 'url(#octoX)' : 'url(#octo)'} {...st(8)} />
      {!xr && [[-80, -120, 22], [60, -150, 16], [100, -60, 12], [-40, -40, 14]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#E0705C" opacity={0.6} />)}
      {xr && <g>
        {/* branquias */}
        {[-1, 1].map((sd) => <g key={sd}><path d={`M${sd * 130} -110 q${sd * 30} -40 ${sd * 10} -90 q${-sd * 20} 30 ${-sd * 20} 50`} fill="#F2B1C2" stroke={K} strokeWidth={4} /></g>)}
        {/* vasos con sangre circulando */}
        {[`M-118 -80 Q-60 -40 0 -80`, `M118 -80 Q60 -40 0 -80`, `M0 -80 Q0 -150 0 -200`, `M0 -80 Q-140 -20 -170 130`, `M0 -80 Q140 -20 170 130`].map((d, i) => <g key={i}><path d={d} stroke={K} strokeWidth={16} fill="none" strokeLinecap="round" /><path d={d} stroke={blood} strokeWidth={10} fill="none" strokeLinecap="round" /><path d={d} stroke="#BFE6FF" strokeWidth={6} fill="none" strokeDasharray="8 22" strokeDashoffset={-f * 4} strokeLinecap="round" opacity={0.9} /></g>)}
        {/* tres corazones */}
        {[[-118, -80, 34, 0], [118, -80, 34, 1], [0, -80, 46, 2]].map(([cx, cy, r, i]) => <g key={i} transform={`translate(${cx} ${cy}) scale(${pulse(i)})`}><path d={`M0 ${r * 0.7} C${-r * 1.4} ${-r * 0.2} ${-r * 0.6} ${-r * 1.2} 0 ${-r * 0.4} C${r * 0.6} ${-r * 1.2} ${r * 1.4} ${-r * 0.2} 0 ${r * 0.7} Z`} fill={beat[i] > 0.05 ? 'url(#heart)' : '#8A8A96'} stroke={K} strokeWidth={5} /></g>)}
      </g>}
      {/* ojos con pupila horizontal */}
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 78} 40)`}><ellipse rx={44} ry={eyes === 'wide' ? 48 : 40} fill="#FFF3C4" stroke={K} strokeWidth={6} /><rect x={-24} y={-11} width={48} height={eyes === 'wide' ? 26 : 22} rx={11} fill={K} /><circle cx={-10} cy={-6} r={7} fill="#fff" /></g>)}
      <path d="M-30 100 Q0 116 30 100" {...st(6)} fill="none" />
    </g>
  );
};
/** Molécula de hemocianina con cobre (Cu) que capta oxígeno; o2: 0..1 */
export const Hemo = ({x, y, s = 1, f = 0, o2 = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${f * 0.6})`}>
    {Array.from({length: 6}).map((_, i) => { const a = (i / 6) * Math.PI * 2; return <g key={i}><path d={`M0 0 L${Math.cos(a) * 170} ${Math.sin(a) * 170}`} stroke={K} strokeWidth={12} /><circle cx={Math.cos(a) * 170} cy={Math.sin(a) * 170} r={46} fill={o2 > 0.5 ? '#3B7DD8' : '#C9D7E8'} stroke={K} strokeWidth={6} /></g>; })}
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 44} 0)`}><circle r={42} fill="#E0893A" stroke={K} strokeWidth={6} /><text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={38} fill="#fff">Cu</text></g>)}
    {o2 > 0 && <g transform={`translate(0 ${-110 + (1 - o2) * -140})`} opacity={Math.min(1, o2 * 2)}><circle cx={-26} r={28} fill="#E8553E" stroke={K} strokeWidth={5} /><circle cx={26} r={28} fill="#E8553E" stroke={K} strokeWidth={5} /><text x={0} y={-40} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#fff" stroke={K} strokeWidth={3} paintOrder="stroke">O₂</text></g>}
  </g>
);
/** Túnel de acuario: arco de cristal con el océano detrás. */
export const Tunnel = ({f, children}) => (
  <g>
    <Sea f={f} />
    <path d="M-900 -900 L2000 -900 L2000 2600 L-900 2600 Z M-60 1560 L-60 700 Q540 120 1140 700 L1140 1560 Z" fill="#2C3E50" fillRule="evenodd" />
    <path d="M-60 1560 L-60 700 Q540 120 1140 700 L1140 1560" fill="none" stroke="#9FB3C8" strokeWidth={24} />
    {[200, 540, 880].map((x, i) => <path key={i} d={`M${x} ${i === 1 ? 330 : 470} L${x} 1560`} stroke="#9FB3C8" strokeWidth={14} opacity={0.6} />)}
    <path d="M140 600 Q300 420 460 380" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.4} />
    <rect x={-900} y={1560} width={2900} height={1000} fill="#34495E" stroke={K} strokeWidth={6} />
    <rect x={-900} y={1500} width={2900} height={20} fill="#B9C3CF" stroke={K} strokeWidth={4} />
    {children}
  </g>
);

import React from 'react';
import {INK} from './Egg';
const st = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

export const PDefs = () => (
  <defs>
    <linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6C98B" /><stop offset="0.55" stopColor="#FBE3B6" /><stop offset="1" stopColor="#E8F0D0" /></linearGradient>
    <linearGradient id="pSkyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8DC9E8" /><stop offset="1" stopColor="#E3F2EC" /></linearGradient>
    <linearGradient id="pHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6FA866" /><stop offset="1" stopColor="#3E7A45" /></linearGradient>
    <linearGradient id="pWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7CC3D6" /><stop offset="1" stopColor="#2F7F9C" /></linearGradient>
    <linearGradient id="pGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9C8A5A" /><stop offset="1" stopColor="#6E5E3A" /></linearGradient>
    <linearGradient id="pTrunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A6240" /><stop offset="0.6" stopColor="#6E4A2E" /><stop offset="1" stopColor="#4E331F" /></linearGradient>
    <radialGradient id="pLeaf" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#7DBE6A" /><stop offset="1" stopColor="#2F6B38" /></radialGradient>
    <radialGradient id="pLeafD" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#4E8F52" /><stop offset="1" stopColor="#1F4A29" /></radialGradient>
    <radialGradient id="pSun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF6D8" stopOpacity="1" /><stop offset="1" stopColor="#FFE3A0" stopOpacity="0" /></radialGradient>
    <linearGradient id="pWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A47448" /><stop offset="1" stopColor="#6E4A2E" /></linearGradient>
    <linearGradient id="pThatch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3C27A" /><stop offset="1" stopColor="#B8923E" /></linearGradient>
  </defs>
);
export const SkyP = ({warm = true, sunX = 760, sunY = 420}) => (
  <g>
    <rect x={-600} y={-600} width={2300} height={2400} fill={warm ? 'url(#pSky)' : 'url(#pSkyDay)'} />
    <circle cx={sunX} cy={sunY} r={360} fill="url(#pSun)" />
    {warm && Array.from({length: 7}).map((_, i) => <path key={i} d={`M${sunX} ${sunY} L${sunX - 900 + i * 260} 2000 L${sunX - 820 + i * 260} 2000 Z`} fill="#FFF3D0" opacity={0.12} />)}
  </g>
);
export const TreeP = ({x, y, s = 1, f = 0, dark = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50 0 Q-40 -200 -34 -420 L34 -420 Q40 -200 50 0 Q90 20 120 50 L40 30 L0 56 L-40 30 L-120 50 Q-90 20 -50 0 Z" fill="url(#pTrunk)" {...st(6)} />
    <path d="M-14 -400 Q-8 -200 -18 -40" stroke="#3E2A18" strokeWidth={5} fill="none" opacity={0.5} />
    <g transform={`rotate(${Math.sin(f / 50 + x) * 1.2} 0 -440)`}>
      {[[-150, -430, 150, 100], [150, -440, 160, 104], [0, -540, 210, 140], [-90, -600, 120, 80], [110, -590, 120, 80]].map(([cx, cy, rx, ry], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={dark ? 'url(#pLeafD)' : 'url(#pLeaf)'} {...st(6)} />
      ))}
      <ellipse cx={-40} cy={-600} rx={70} ry={30} fill="#A6D98C" opacity={dark ? 0.2 : 0.45} />
    </g>
    <path d={`M-120 -380 Q-128 -260 -112 ${-190 + Math.sin(f / 22) * 8}`} stroke="#3E7A45" strokeWidth={9} fill="none" />
  </g>
);
export const HutP = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-130, -45, 45, 130].map((px) => <rect key={px} x={px - 10} y={-100} width={20} height={100} fill="url(#pWood)" {...st(5)} />)}
    <rect x={-170} y={-270} width={340} height={180} fill="url(#pWood)" {...st(6)} />
    {[-120, -60, 0, 60, 120].map((px) => <path key={px} d={`M${px} -265 L${px} -95`} stroke="#5A3B22" strokeWidth={5} opacity={0.6} />)}
    <rect x={-36} y={-220} width={72} height={130} fill="#3E2A18" {...st(5)} />
    <rect x={-190} y={-104} width={380} height={20} fill="#7A5232" {...st(5)} />
    <path d="M-230 -258 L0 -420 L230 -258 Z" fill="url(#pThatch)" {...st(6)} />
    {[-170, -110, -50, 10, 70, 130].map((px, i) => <path key={i} d={`M${px} -262 l26 -50`} stroke="#9C7A30" strokeWidth={5} />)}
  </g>
);
/** Río visto en perspectiva desde la orilla. level 0..1, flow = velocidad. */
export const RiverP = ({f, y = 1150, h = 420, level = 1, flow = 1}) => {
  const top = y + (1 - level) * h * 0.65;
  return (
    <g>
      <rect x={-600} y={y - 30} width={2300} height={h + 60} fill="#B79E6A" />
      {level < 0.9 && [[-80, 1], [160, 0.8], [420, 1.15], [700, 0.9], [960, 1.05]].map(([px, sc], i) => <ellipse key={i} cx={px + 80} cy={y + h * 0.5} rx={60 * sc} ry={30 * sc} fill="#9A9284" {...st(5)} opacity={Math.min(1, (0.9 - level) * 4)} />)}
      <path d={`M-600 ${top} ${Array.from({length: 50}).map((_, i) => `L${-600 + i * 50} ${top + Math.sin(i * 0.8 + f / 10) * 7}`).join(' ')} L1700 ${y + h} L-600 ${y + h} Z`} fill="url(#pWater)" {...st(6)} />
      {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${((i * 170 + f * 3 * flow) % 1700) - 300} ${top + 50 + (i % 3) * 80} l90 0`} stroke="#D8F1F7" strokeWidth={7} strokeLinecap="round" opacity={0.85 * Math.min(1, flow)} />)}
    </g>
  );
};
export const GroundP = ({y = 1560}) => (
  <g><rect x={-600} y={y} width={2300} height={1000} fill="url(#pGround)" {...st(6)} />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-100 + i * 150} ${y + 40 + (i % 3) * 60} l14 -28 l14 28`} stroke="#5E7A35" strokeWidth={6} fill="none" />)}</g>
);
/** Selva completa con poblado y río. */
export const JungleP = ({f, level = 1, flow = 1, huts = true, warm = true, riverY = 1150}) => (
  <g>
    <PDefs />
    <SkyP warm={warm} />
    <path d="M-600 900 Q-200 760 200 840 Q600 720 1000 830 Q1400 760 1700 860 L1700 1300 L-600 1300 Z" fill="url(#pHill)" {...st(6)} />
    {[-120, 250, 620, 990].map((x, i) => <TreeP key={i} x={x} y={1180} s={0.7} f={f} dark />)}
    {huts && <><HutP x={160} y={1170} s={0.7} /><HutP x={900} y={1180} s={0.62} /></>}
    <RiverP f={f} y={riverY} h={420} level={level} flow={flow} />
    <GroundP y={riverY + 420} />
  </g>
);
/** Hojas desenfocadas en primer plano (marco cinematográfico). */
export const LeafFrame = ({f = 0, side = 'both', op = 0.95}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: 'blur(7px)', pointerEvents: 'none', zIndex: 20}}>
    <PDefs />
    {(side === 'both' || side === 'left') && <g transform={`translate(${-60 + Math.sin(f / 30) * 8} 1500) rotate(-30)`} opacity={op}><ellipse rx={240} ry={90} fill="url(#pLeafD)" /><ellipse cx={120} cy={-160} rx={200} ry={70} fill="url(#pLeafD)" /></g>}
    {(side === 'both' || side === 'right') && <g transform={`translate(${1120 + Math.sin(f / 26) * 8} 320) rotate(40)`} opacity={op}><ellipse rx={260} ry={96} fill="url(#pLeafD)" /><ellipse cx={-140} cy={140} rx={190} ry={70} fill="url(#pLeafD)" /></g>}
  </svg>
);

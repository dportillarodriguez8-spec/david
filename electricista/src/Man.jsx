import React from 'react';
import {C} from './lib';

const OUT = '#1A2238';
const SKIN = '#E2A47A', SKIN2 = '#C98A62', HAIR = '#141414';
const JACKET = '#27365F', JACKET2 = '#1E2A4A', HIVIS = '#F5D33B', PANTS = '#2B2F38', BOOT = '#3E2E22';
const st = (w = 5) => ({stroke: OUT, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Brazo articulado: s = ángulo del hombro, e = ángulo del codo (0 = colgando). */
const Arm = ({sx, sy, s, e, glove = true, tool}) => (
  <g transform={`rotate(${s} ${sx} ${sy})`}>
    <rect x={sx - 29} y={sy - 10} width={58} height={140} rx={29} fill={JACKET} {...st()} />
    <rect x={sx - 29} y={sy + 70} width={58} height={14} fill={HIVIS} />
    <g transform={`rotate(${e} ${sx} ${sy + 122})`}>
      <rect x={sx - 25} y={sy + 110} width={50} height={128} rx={25} fill={JACKET} {...st()} />
      <rect x={sx - 25} y={sy + 200} width={50} height={12} fill={HIVIS} />
      {tool === 'screwdriver' && <g><rect x={sx - 6} y={sy + 250} width={12} height={90} rx={4} fill="#B8C2D4" {...st(3)} /><rect x={sx - 14} y={sy + 228} width={28} height={50} rx={10} fill={C.orange} {...st(4)} /></g>}
      <ellipse cx={sx} cy={sy + 252} rx={27} ry={28} fill={glove ? '#5D6576' : SKIN} {...st()} />
      <path d={`M${sx - 22} ${sy + 246} L${sx - 30} ${sy + 230}`} {...st(10)} stroke={OUT} />
      <path d={`M${sx - 22} ${sy + 246} L${sx - 30} ${sy + 230}`} stroke={glove ? '#5D6576' : SKIN} strokeWidth={5} strokeLinecap="round" />
    </g>
  </g>
);

/**
 * Electricista adulto (viewBox 0 0 400 900). Estilo ilustración plana, proporciones realistas.
 * pose: idle | point | cross | thumb | work ; expression: smile | wink | surprised | focus | proud
 */
export const Man = ({frame, x = 0, y = 0, scale = 1, pose = 'idle', expression = 'smile', talk = 0, glasses = false, lookX = 0, flip = false, style = {}}) => {
  const breathe = Math.sin(frame / 18) * 3;
  const sway = Math.sin(frame / 30) * 1.2;
  const blinkK = frame % 110; const blink = blinkK < 4 ? [1, 0.4, 0.1, 0.5][blinkK] : 1;
  const browUp = expression === 'surprised' ? -10 : expression === 'focus' ? 4 : 0;
  const arms = {
    idle: {L: [12, -8], R: [-12, 8]},
    point: {L: [12, -8], R: [-118, 10]},
    thumb: {L: [12, -8], R: [-30, 120]},
    work: {L: [-20, 100], R: [-60, 70]},
    cross: {L: [20, -8], R: [-20, 8]},
  }[pose] || {L: [12, -8], R: [-12, 8]};
  const eye = (cx, left) => (expression === 'wink' && !left)
    ? <path d={`M${cx - 10} 186 Q${cx} 178 ${cx + 10} 186`} {...st(5)} fill="none" />
    : <g transform={`translate(${cx} 186) scale(1 ${blink}) translate(${-cx} -186)`}>
        <ellipse cx={cx} cy={186} rx={11} ry={8} fill="#FFFFFF" {...st(3)} />
        <circle cx={cx + lookX} cy={186} r={6} fill="#3A2A1E" />
        <circle cx={cx + lookX + 2} cy={184} r={1.8} fill="#FFF" />
      </g>;
  let mouth;
  if (expression === 'surprised') mouth = <ellipse cx={200} cy={250} rx={10} ry={12 + talk * 6} fill="#5A1E1E" {...st(4)} />;
  else if (expression === 'focus') mouth = <path d="M184 250 L216 248" {...st(5)} fill="none" />;
  else mouth = <path d={`M176 242 Q200 ${236 + 2} 224 242 Q212 ${262 + talk * 8} 200 ${263 + talk * 8} Q188 ${262 + talk * 8} 176 242 Z`} fill="#FFFFFF" {...st(4)} />;
  return (
    <svg viewBox="0 0 400 900" width={400 * scale} height={900 * scale} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, ...style}}>
      <ellipse cx={200} cy={888} rx={130} ry={14} fill="#000" opacity={0.3} />
      <g transform={`rotate(${sway} 200 880)`}>
        {/* piernas y botas */}
        <path d="M110 520 L112 840 L190 840 L196 570 L204 570 L210 840 L288 840 L290 520 Z" fill={PANTS} {...st()} />
        <rect x={114} y={720} width={74} height={16} fill={HIVIS} /><rect x={212} y={720} width={74} height={16} fill={HIVIS} />
        <path d="M106 836 L192 836 L196 876 L96 876 Q92 852 106 836 Z" fill={BOOT} {...st()} />
        <path d="M208 836 L294 836 Q308 852 304 876 L204 876 Z" fill={BOOT} {...st()} />
        {/* brazo trasero */}
        <Arm sx={72} sy={322 + breathe} s={arms.L[0]} e={arms.L[1]} />
        {/* torso: chaqueta de trabajo, hombros anchos */}
        <g transform={`translate(0 ${breathe})`}>
          <path d="M58 334 Q62 288 118 280 L166 268 L234 268 L282 280 Q338 288 342 334 Q362 450 330 536 L70 536 Q38 450 58 334 Z" fill={JACKET} {...st()} />
          <path d="M170 270 L200 330 L230 270" fill="none" {...st(5)} />
          <path d="M200 330 Q206 440 200 534" fill="none" {...st(4)} />
          <path d="M56 404 Q200 420 344 404 L347 428 Q200 446 53 428 Z" fill={HIVIS} {...st(3)} />
          <path d="M54 458 Q200 476 346 458 L344 482 Q200 502 56 482 Z" fill={HIVIS} {...st(3)} />
          {/* parche con el logo */}
          <g transform="translate(228 334)">
            <rect x={0} y={0} width={78} height={46} rx={8} fill={HIVIS} {...st(3)} />
            <path d="M44 6 L28 24 L38 24 L32 40 L50 20 L40 20 Z" fill={OUT} />
          </g>
          {/* cinturón y bolsa de herramientas */}
          <path d="M68 522 Q200 540 332 522 L330 550 Q200 568 70 550 Z" fill="#5A3B22" {...st(4)} />
          <rect x={186} y={532} width={28} height={24} rx={4} fill="#C9A23A" {...st(3)} />
          <path d="M270 548 L310 544 L314 616 L266 616 Z" fill="#6E4A2C" {...st(4)} />
          <rect x={276} y={522} width={8} height={30} rx={3} fill={C.orange} {...st(2)} /><rect x={290} y={516} width={8} height={36} rx={3} fill={C.red} {...st(2)} />
        </g>
        {/* cuello y cabeza */}
        <g transform={`translate(0 ${breathe * 0.8}) rotate(${Math.sin(frame / 40) * 2} 200 270)`}>
          <rect x={164} y={236} width={72} height={48} fill={SKIN2} {...st(4)} />
          <path d="M136 156 Q134 90 200 84 Q266 90 264 156 L262 206 Q256 262 200 272 Q144 262 138 206 Z" fill={SKIN} {...st()} />
          <ellipse cx={136} cy={186} rx={11} ry={19} fill={SKIN} {...st(4)} /><ellipse cx={264} cy={186} rx={11} ry={19} fill={SKIN} {...st(4)} />
          {/* barba de tres días: sombra suave */}
          <path d="M140 200 Q146 262 200 272 Q254 262 260 200 Q252 230 228 236 Q200 230 172 236 Q148 230 140 200 Z" fill={HAIR} opacity={0.22} />
          <path d="M176 236 Q200 228 224 236 Q212 240 200 238 Q188 240 176 236 Z" fill={HAIR} opacity={0.3} />
          {Array.from({length: 26}).map((_, i) => <circle key={i} cx={152 + ((i * 37) % 96)} cy={232 + ((i * 53) % 34)} r={1.4} fill={HAIR} opacity={0.35} />)}
          {/* pelo corto negro */}
          <path d="M132 160 Q122 76 200 70 Q280 76 268 160 Q264 120 240 108 Q206 96 166 106 Q140 116 132 160 Z" fill={HAIR} {...st(4)} />
          <path d="M134 158 L136 190 L143 190 L144 156 Z M266 158 L264 190 L257 190 L256 156 Z" fill={HAIR} />
          {/* cejas gruesas */}
          <path d={`M160 ${168 + browUp} L190 ${164 + browUp}`} stroke={HAIR} strokeWidth={8} strokeLinecap="round" />
          <path d={`M210 ${164 + browUp} L240 ${168 + browUp}`} stroke={HAIR} strokeWidth={8} strokeLinecap="round" />
          {eye(175, true)}{eye(225, false)}
          <path d="M200 192 L194 218 Q200 222 206 218" fill="none" stroke={SKIN2} strokeWidth={4} strokeLinecap="round" />
          {mouth}
          {glasses && <g><path d="M134 184 L266 184" stroke={OUT} strokeWidth={5} /><rect x={152} y={170} width={96} height={32} rx={13} fill="rgba(150,230,255,0.3)" {...st(4)} /><path d="M162 177 L182 177" stroke="#FFF" strokeWidth={4} strokeLinecap="round" /></g>}
        </g>
        {/* brazo delantero / brazos cruzados */}
        {pose === 'cross' ? (
          <g transform={`translate(0 ${breathe})`}>
            <path d="M80 396 Q84 456 156 458 L314 448 Q332 432 314 414 L168 420 Q122 420 120 376 Z" fill={JACKET2} {...st()} />
            <path d="M320 396 Q316 452 244 452 L86 444 Q68 430 86 414 L232 414 Q278 414 280 376 Z" fill={JACKET} {...st()} />
            <ellipse cx={80} cy={430} rx={26} ry={23} fill="#5D6576" {...st(4)} /><ellipse cx={320} cy={432} rx={26} ry={23} fill="#5D6576" {...st(4)} />
          </g>
        ) : <Arm sx={328} sy={322 + breathe} s={arms.R[0]} e={arms.R[1]} tool={pose === 'work' ? 'screwdriver' : undefined} />}
      </g>
    </svg>
  );
};

import React from 'react';
import {C} from './lib';

const OUT = '#1A2238';
const SKIN = '#F2C6A6', SKIN2 = '#DDA98A', HAIR = '#3E3E40', GREY = '#B9B9B9', LINE = '#C48E6E';
const JACKET = '#27365F', JACKET2 = '#1E2A4A', HIVIS = '#F5D33B', PANTS = '#2B2F38', BOOT = '#3E2E22';
const st = (w = 5) => ({stroke: OUT, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Brazo articulado: s = ángulo del hombro, e = ángulo del codo (0 = colgando). */
const Arm = ({sx, sy, s, e, glove = true, tool}) => (
  <g transform={`rotate(${s} ${sx} ${sy})`}>
    <rect x={sx - 26} y={sy - 10} width={52} height={140} rx={26} fill={JACKET} {...st()} />
    <rect x={sx - 26} y={sy + 70} width={52} height={14} fill={HIVIS} />
    <g transform={`rotate(${e} ${sx} ${sy + 122})`}>
      <rect x={sx - 23} y={sy + 110} width={46} height={128} rx={23} fill={JACKET} {...st()} />
      <rect x={sx - 23} y={sy + 200} width={46} height={12} fill={HIVIS} />
      {tool === 'screwdriver' && <g><rect x={sx - 6} y={sy + 250} width={12} height={90} rx={4} fill="#B8C2D4" {...st(3)} /><rect x={sx - 14} y={sy + 228} width={28} height={50} rx={10} fill={C.orange} {...st(4)} /></g>}
      <ellipse cx={sx} cy={sy + 252} rx={25} ry={27} fill={glove ? '#5D6576' : SKIN} {...st()} />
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
  else mouth = <g><path d="M176 242 Q200 262 224 242" stroke={OUT} strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M172 238 l6 6 M228 238 l-6 6" stroke={OUT} strokeWidth={3} strokeLinecap="round" /></g>;
  return (
    <svg viewBox="0 0 400 900" width={400 * scale} height={900 * scale} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, ...style}}>
      <ellipse cx={200} cy={888} rx={130} ry={14} fill="#000" opacity={0.3} />
      <g transform={`rotate(${sway} 200 880)`}>
        {/* piernas y botas */}
        <path d="M118 520 L118 840 L190 840 L196 568 L204 568 L210 840 L282 840 L282 520 Z" fill={PANTS} {...st()} />
        <rect x={120} y={720} width={68} height={16} fill={HIVIS} /><rect x={212} y={720} width={68} height={16} fill={HIVIS} />
        <path d="M106 836 L192 836 L196 876 L96 876 Q92 852 106 836 Z" fill={BOOT} {...st()} />
        <path d="M208 836 L294 836 Q308 852 304 876 L204 876 Z" fill={BOOT} {...st()} />
        {/* brazo trasero */}
        {pose !== 'cross' && <Arm sx={78} sy={322 + breathe} s={arms.L[0]} e={arms.L[1]} />}
        {/* torso: chaqueta de trabajo, hombros anchos */}
        <g transform={`translate(0 ${breathe})`}>
          <path d="M64 332 Q68 288 118 280 L166 268 L234 268 L282 280 Q332 288 336 332 Q348 444 324 534 L76 534 Q52 444 64 332 Z" fill={JACKET} {...st()} />
          <path d="M170 270 L200 330 L230 270" fill="none" {...st(5)} />
          <path d="M200 330 Q206 440 200 534" fill="none" {...st(4)} />
          <path d="M60 404 Q200 416 340 404 L342 428 Q200 442 58 428 Z" fill={HIVIS} {...st(3)} />
          <path d="M60 458 Q200 472 340 458 L338 482 Q200 498 62 482 Z" fill={HIVIS} {...st(3)} />
          {/* parche con el logo */}
          <g transform="translate(224 336)">
            <rect x={0} y={0} width={78} height={46} rx={8} fill={HIVIS} {...st(3)} />
            <path d="M44 6 L28 24 L38 24 L32 40 L50 20 L40 20 Z" fill={OUT} />
          </g>
          {/* cinturón y bolsa de herramientas */}
          <path d="M74 522 Q200 536 326 522 L324 550 Q200 564 76 550 Z" fill="#5A3B22" {...st(4)} />
          <rect x={186} y={532} width={28} height={24} rx={4} fill="#C9A23A" {...st(3)} />
          <path d="M266 548 L306 544 L310 616 L262 616 Z" fill="#6E4A2C" {...st(4)} />
          <rect x={272} y={522} width={8} height={30} rx={3} fill={C.orange} {...st(2)} /><rect x={286} y={516} width={8} height={36} rx={3} fill={C.red} {...st(2)} />
        </g>
        {/* cuello y cabeza */}
        <g transform={`translate(0 ${breathe * 0.8}) rotate(${Math.sin(frame / 40) * 2} 200 270)`}>
          <rect x={164} y={236} width={72} height={48} fill={SKIN2} {...st(4)} />
          {/* cara redonda con mejillas llenas */}
          <path d="M130 160 Q128 92 200 86 Q272 92 270 160 L268 206 Q262 268 200 276 Q138 268 132 206 Z" fill={SKIN} {...st()} />
          <ellipse cx={130} cy={188} rx={11} ry={19} fill={SKIN} {...st(4)} /><ellipse cx={270} cy={188} rx={11} ry={19} fill={SKIN} {...st(4)} />
          <ellipse cx={156} cy={222} rx={18} ry={11} fill="#F0A090" opacity={0.35} /><ellipse cx={244} cy={222} rx={18} ry={11} fill="#F0A090" opacity={0.35} />
          {/* barba muy ligera y canosa */}
          <path d="M150 230 Q160 268 200 274 Q240 268 250 230 Q236 252 200 256 Q164 252 150 230 Z" fill="#8A8A8A" opacity={0.22} />
          <path d="M184 252 Q200 262 216 252 L214 268 Q200 274 186 268 Z" fill="#9A9A9A" opacity={0.35} />
          {Array.from({length: 22}).map((_, i) => <circle key={i} cx={162 + ((i * 37) % 76)} cy={240 + ((i * 53) % 26)} r={1.3} fill="#777" opacity={0.4} />)}
          {/* pelo corto de punta, entrecano */}
          <path d="M128 164 Q118 100 148 84 L156 64 L170 80 L184 58 L198 78 L212 56 L224 78 L240 62 L248 86 Q282 100 272 164 Q266 124 244 112 Q204 100 162 110 Q136 122 128 164 Z" fill={HAIR} {...st(4)} />
          {[[160, 78], [176, 70], [196, 66], [214, 66], [232, 74], [150, 96], [250, 96]].map(([hx, hy], i) => <path key={i} d={`M${hx} ${hy} l${i % 2 ? 6 : -4} 22`} stroke={GREY} strokeWidth={4} strokeLinecap="round" opacity={0.85} />)}
          <path d="M130 162 Q130 136 142 120 L148 134 Q138 146 138 164 Z M270 162 Q270 136 258 120 L252 134 Q262 146 262 164 Z" fill={GREY} />
          <path d="M131 160 L133 192 L141 192 L140 158 Z M269 160 L267 192 L259 192 L260 158 Z" fill={GREY} />
          {/* gafas de sol apoyadas en la cabeza */}
          {!glasses && <g transform="rotate(-3 200 92)">
            <path d="M136 104 Q150 92 156 92 M264 104 Q250 92 244 92" stroke="#222" strokeWidth={5} fill="none" strokeLinecap="round" />
            <rect x={152} y={82} width={42} height={24} rx={10} fill="#1E1E22" {...st(3)} />
            <rect x={206} y={82} width={42} height={24} rx={10} fill="#1E1E22" {...st(3)} />
            <path d="M194 90 Q200 86 206 90" stroke="#222" strokeWidth={4} fill="none" />
            <path d="M160 88 L172 88 M214 88 L226 88" stroke="#9FB4C8" strokeWidth={3} strokeLinecap="round" />
          </g>}
          {/* arrugas suaves de 50 años */}
          <path d="M172 136 Q200 130 228 136" stroke={LINE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M150 194 l-9 -4 M150 200 l-9 3 M250 194 l9 -4 M250 200 l9 3" stroke={LINE} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
          <path d="M168 226 Q160 240 168 252 M232 226 Q240 240 232 252" stroke={LINE} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.6} />
          {/* cejas gruesas */}
          <path d={`M158 ${168 + browUp} L190 ${165 + browUp}`} stroke="#4A4A4A" strokeWidth={7} strokeLinecap="round" />
          <path d={`M210 ${165 + browUp} L242 ${168 + browUp}`} stroke="#4A4A4A" strokeWidth={7} strokeLinecap="round" />
          {eye(175, true)}{eye(225, false)}
          <path d="M200 192 L194 218 Q200 222 206 218" fill="none" stroke={SKIN2} strokeWidth={4} strokeLinecap="round" />
          {mouth}
          {glasses && <g><path d="M134 184 L266 184" stroke={OUT} strokeWidth={5} /><rect x={152} y={170} width={96} height={32} rx={13} fill="rgba(150,230,255,0.3)" {...st(4)} /><path d="M162 177 L182 177" stroke="#FFF" strokeWidth={4} strokeLinecap="round" /></g>}
        </g>
        {/* brazo delantero / brazos cruzados */}
        {pose === 'cross' ? (
          <g transform={`translate(0 ${breathe})`}>
            <path d="M86 396 Q90 454 158 456 L308 446 Q324 432 308 414 L168 420 Q126 420 124 376 Z" fill={JACKET2} {...st()} />
            <path d="M314 396 Q310 450 242 450 L92 442 Q76 430 92 414 L232 414 Q274 414 276 376 Z" fill={JACKET} {...st()} />
            <ellipse cx={86} cy={430} rx={24} ry={22} fill="#5D6576" {...st(4)} /><ellipse cx={314} cy={432} rx={24} ry={22} fill="#5D6576" {...st(4)} />
          </g>
        ) : <Arm sx={322} sy={322 + breathe} s={arms.R[0]} e={arms.R[1]} tool={pose === 'work' ? 'screwdriver' : undefined} />}
      </g>
    </svg>
  );
};

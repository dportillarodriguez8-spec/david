import React from 'react';
import {C} from './lib';

/**
 * Personaje chibi (siempre el mismo diseño).
 * expression: happy | surprised | wow | thinking | wink | excited
 * talk: 0..1 apertura de boca (sincronizada con la voz)
 * armL / armR: ángulo de cada brazo en grados (0 = colgando).
 * pointL / pointR: muestra el dedo índice extendido.
 */
export const Character = ({
  frame, expression = 'happy', talk = 0, armL = 12, armR = -12, pointL = false, pointR = false,
  lookX = 0, lookY = 0, tilt = 0, x = 0, y = 0, scale = 1, flip = false, style = {},
  hair = C.navy2, shirt = C.orange, shirt2 = C.orange2, skin = C.skin, pants = C.navy2, hat, mustache = false, logo = true, hairStyle = 'spiky', id = 'c', glasses = false, stubble = false,
}) => {
  const bob = Math.sin(frame / 7) * 6;
  const squash = 1 + Math.sin(frame / 7) * 0.012;
  const blinkCycle = frame % 97;
  const blink = blinkCycle < 4 ? [1, 0.5, 0.08, 0.5][blinkCycle] : 1;
  const ahoge = Math.sin(frame / 5) * 10;
  const headTilt = tilt + Math.sin(frame / 13) * 2.5;

  const surprised = expression === 'surprised';
  const wow = expression === 'wow' || expression === 'excited';
  const thinking = expression === 'thinking';
  const wink = expression === 'wink';
  const sleep = expression === 'sleep';
  const skeptic = expression === 'skeptic';
  const zombie = expression === 'zombie';
  const yawn = expression === 'yawn';

  const eyeS = surprised ? 1.14 : wow ? 1.08 : 1;
  const browDy = yawn ? -14 : surprised ? -20 : wow ? -12 : thinking ? -6 : 0;
  const lx = (thinking ? -8 : lookX) * 1;
  const ly = (thinking ? -12 : lookY) * 1;

  const Eye = ({cx, left}) => {
    const closed = (wink && left) || sleep || yawn;
    if (closed) {
      return yawn ? <path d={`M${cx - 30} 236 Q${cx} 252 ${cx + 30} 236`} stroke={C.navy} strokeWidth={8} fill="none" strokeLinecap="round" /> : <path d={`M${cx - 30} ${242} Q${cx} ${212} ${cx + 30} ${242}`} stroke={C.navy} strokeWidth={8} fill="none" strokeLinecap="round" />;
    }
    return (
      <g transform={`translate(${cx} 238) scale(${eyeS} ${eyeS * blink}) translate(${-cx} -238)`}>
        <ellipse cx={cx} cy={238} rx={34} ry={42} fill={C.white} stroke={C.navy} strokeWidth={5} />
        {zombie ? <circle cx={cx + lx} cy={242 + ly} r={7} fill={C.navy} /> : <ellipse cx={cx + lx} cy={242 + ly} rx={surprised ? 19 : 25} ry={surprised ? 24 : 31} fill={`url(#irisGrad${id})`} />}
        {!zombie && <circle cx={cx + lx} cy={246 + ly} r={surprised ? 8 : 12} fill={C.navy} />}
        {wow ? (
          <path transform={`translate(${cx + lx - 9} ${232 + ly})`} d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill={C.white} />
        ) : (
          <circle cx={cx + lx - 9} cy={229 + ly} r={9} fill={C.white} />
        )}
        <circle cx={cx + lx + 9} cy={254 + ly} r={4.5} fill={C.white} opacity={zombie ? 0 : 1} />
        {skeptic && <path d={`M${cx - 38} 236 L${cx + 38} 236 L${cx + 38} 190 L${cx - 38} 190 Z`} fill={skin} stroke={C.navy} strokeWidth={5} />}
      </g>
    );
  };

  // boca
  const open = talk;
  let mouth;
  if (yawn) {
    mouth = <g><ellipse cx={200} cy={318} rx={34 + open * 6} ry={30 + open * 26} fill="#7A1F2B" stroke={C.navy} strokeWidth={6} /><ellipse cx={200} cy={334 + open * 18} rx={22} ry={10} fill="#FF7B8A" /></g>;
  } else if (surprised) {
    mouth = <ellipse cx={200} cy={308} rx={14 + open * 5} ry={15 + open * 12} fill="#7A1F2B" stroke={C.navy} strokeWidth={5} />;
  } else if ((sleep || skeptic) && open < 0.15) {
    mouth = <path d={skeptic ? 'M178 308 L222 302' : 'M186 304 Q200 314 214 304'} stroke={C.navy} strokeWidth={6} fill="none" strokeLinecap="round" />;
  } else if (zombie) {
    mouth = <path d={`M172 300 L184 ${310 + open * 10} L196 300 L208 ${310 + open * 10} L220 300 L228 ${306 + open * 8}`} stroke={C.navy} strokeWidth={6} fill="none" strokeLinejoin="round" />;
  } else if (thinking && open < 0.15) {
    mouth = <path d="M182 306 Q200 300 220 310" stroke={C.navy} strokeWidth={6} fill="none" strokeLinecap="round" />;
  } else {
    const w = wow ? 34 : 28;
    const h = (wow ? 22 : 10) + open * 26;
    mouth = (
      <g>
        <path d={`M${200 - w} 298 Q200 ${306} ${200 + w} 298 Q${200 + w * 0.8} ${298 + h} 200 ${300 + h} Q${200 - w * 0.8} ${298 + h} ${200 - w} 298 Z`} fill="#7A1F2B" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
        {h > 16 && <ellipse cx={200} cy={296 + h} rx={w * 0.5} ry={Math.min(9, h * 0.3)} fill="#FF7B8A" />}
      </g>
    );
  }

  const Arm = ({side, angle, point}) => {
    const sx = side === 'L' ? 138 : 262;
    const ax = side === 'L' ? 121 : 245;
    return (
      <g transform={`rotate(${angle} ${sx} 385)`}>
        <rect x={ax} y={372} width={34} height={92} rx={17} fill={shirt} stroke={C.navy} strokeWidth={6} />
        <rect x={ax + 2} y={440} width={30} height={14} rx={6} fill={shirt2} />
        {point && <rect x={ax + 11} y={470} width={13} height={34} rx={6.5} fill={skin} stroke={C.navy} strokeWidth={4} />}
        <circle cx={ax + 17} cy={472} r={19} fill={skin} stroke={C.navy} strokeWidth={5} />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 400 600"
      width={400 * scale}
      height={600 * scale}
      style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, ...style}}
    >
      <defs>
        <linearGradient id={`irisGrad${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E2A4A" />
          <stop offset="1" stopColor="#4F7BFF" />
        </linearGradient>
      </defs>
      <ellipse cx={200} cy={588} rx={115 - bob} ry={13} fill={C.navy} opacity={0.15} />
      <g transform={`translate(0 ${bob}) translate(200 580) scale(${2 - squash} ${squash}) translate(-200 -580)`}>
        {/* piernas */}
        <rect x={160} y={498} width={34} height={70} rx={14} fill={pants} stroke={C.navy} strokeWidth={5} />
        <rect x={206} y={498} width={34} height={70} rx={14} fill={pants} stroke={C.navy} strokeWidth={5} />
        <ellipse cx={172} cy={574} rx={32} ry={15} fill={C.white} stroke={C.navy} strokeWidth={5} />
        <ellipse cx={228} cy={574} rx={32} ry={15} fill={C.white} stroke={C.navy} strokeWidth={5} />
        <Arm side="L" angle={armL} point={pointL} />
        <Arm side="R" angle={armR} point={pointR} />
        {/* cuerpo (sudadera) */}
        <path d="M140 362 Q200 342 260 362 L284 514 Q200 536 116 514 Z" fill={shirt} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
        <path d="M162 458 Q200 468 238 458 L234 500 Q200 508 166 500 Z" fill={shirt2} stroke={C.navy} strokeWidth={4} />
        {logo === 'IP' && <g><circle cx={200} cy={412} r={28} fill={C.yellow} stroke={C.navy} strokeWidth={4} /><text x={200} y={424} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={32} fill={C.navy}>IP</text></g>}
        {logo === true && <circle cx={200} cy={412} r={22} fill={C.white} stroke={C.navy} strokeWidth={4} />}
        {logo === true && <path d="M200 396 Q212 412 212 418 A12 12 0 0 1 188 418 Q188 412 200 396 Z" fill={C.fuel} stroke={C.navy} strokeWidth={3} />}
        {/* cabeza */}
        <g transform={`rotate(${headTilt} 200 340)`}>
          {hairStyle !== 'bald' && hairStyle !== 'short' && <ellipse cx={200} cy={205} rx={170} ry={160} fill={hair} />}
          {hairStyle === 'short' && <ellipse cx={200} cy={190} rx={158} ry={142} fill={hair} />}
          {hairStyle === 'long' && <path d="M40 240 Q20 420 90 430 L110 260 Z M360 240 Q380 420 310 430 L290 260 Z" fill={hair} stroke={C.navy} strokeWidth={4} />}
          {hairStyle === 'spiky' && <path d="M40 240 Q30 330 80 350 L95 260 Z M360 240 Q370 330 320 350 L305 260 Z" fill={hair} />}
          <ellipse cx={200} cy={222} rx={150} ry={138} fill={skin} stroke={C.navy} strokeWidth={6} />
          {hairStyle === 'short' && <g><path d="M50 205 Q40 66 200 50 Q362 64 350 205 Q342 160 318 142 Q262 112 168 128 Q150 112 120 126 Q72 150 50 205 Z" fill={hair} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" /><path d="M150 70 Q180 100 168 128" stroke="#3a3a3a" strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M52 200 L60 250 L74 250 L70 196 Z M348 200 L340 250 L326 250 L330 196 Z" fill={hair} /></g>}
          {hairStyle === 'short' ? null : hairStyle === 'bald' ? <path d="M70 150 Q200 40 330 150" stroke={hair} strokeWidth={22} fill="none" strokeLinecap="round" /> : <path d="M48 200 Q55 68 200 52 Q345 68 352 200 L330 156 L304 194 L276 132 L246 182 L210 118 L178 182 L146 130 L114 192 L76 152 Z" fill={hair} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />}
          {hairStyle === 'spiky' && <path transform={`rotate(${ahoge} 205 58)`} d="M198 60 Q180 6 236 -6 Q212 22 214 60 Z" fill={hair} stroke={C.navy} strokeWidth={4} strokeLinejoin="round" />}
          {/* cejas */}
          <path d={`M108 ${186 + browDy + (thinking ? -8 : 0)} Q140 ${170 + browDy + (thinking ? -8 : 0)} 172 ${184 + browDy}`} stroke={C.navy} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M228 ${184 + browDy} Q260 ${170 + browDy} 292 ${186 + browDy}`} stroke={C.navy} strokeWidth={7} fill="none" strokeLinecap="round" />
          <Eye cx={140} left />
          <Eye cx={260} />
          <ellipse cx={104} cy={290} rx={24} ry={12} fill={C.pink} opacity={0.75} />
          <ellipse cx={296} cy={290} rx={24} ry={12} fill={C.pink} opacity={0.75} />
          {stubble && <path d="M86 270 Q100 340 200 356 Q300 340 314 270 Q290 330 200 338 Q110 330 86 270 Z" fill="#2B2B2B" opacity={0.22} />}
          {glasses && <g><path d="M52 232 L348 232" stroke={C.navy} strokeWidth={10} /><rect x={92} y={196} width={216} height={90} rx={36} fill="rgba(110,220,255,0.28)" stroke={C.navy} strokeWidth={7} /><path d="M196 206 L204 206" stroke={C.navy} strokeWidth={9} /><path d="M112 214 L150 214" stroke={C.white} strokeWidth={7} strokeLinecap="round" opacity={0.8} /></g>}
          {mustache && <path d="M160 286 Q180 270 200 284 Q220 270 240 286 Q220 296 200 290 Q180 296 160 286 Z" fill={hair} stroke={C.navy} strokeWidth={4} />}
          {mouth}
          {hat === 'helmet' && <g><path d="M40 150 Q50 20 200 14 Q350 20 360 150 Z" fill={C.yellow} stroke={C.navy} strokeWidth={7} /><rect x={20} y={138} width={360} height={30} rx={14} fill={C.yellow} stroke={C.navy} strokeWidth={7} /><rect x={185} y={18} width={30} height={124} rx={10} fill="#F2C200" stroke={C.navy} strokeWidth={4} /></g>}
          {zombie && <g opacity={0.8}><path d="M110 140 l40 30 M290 130 l-30 35" stroke="#5E8C4A" strokeWidth={8} strokeLinecap="round" /></g>}
          {surprised && (
            <g opacity={0.9}>
              <path d="M330 90 l14 -30 M352 110 l28 -14 M340 140 l30 4" stroke={C.orange} strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
          {thinking && <path d="M332 60 q12 -20 0 -34 q-14 -16 4 -30" stroke={C.navy} strokeWidth={0} fill="none" />}
        </g>
      </g>
    </svg>
  );
};

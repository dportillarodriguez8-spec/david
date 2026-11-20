import React from 'react';
import {C, sp} from '../../src/lib';
import {FloatingCard} from '../../src/FloatingCards';
import {Character} from '../../src/Character';

export const S = {stroke: C.navy, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};
export const Svg = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
export const Chip = ({f, at, x, y, w, text, bg = C.white, color = C.navy, size = 42, rot = -3, from = 'left'}) => (
  <FloatingCard frame={f} start={at} from={from} x={x} y={y} w={w} rot={rot} pad={16} bg={bg}>
    <div style={{fontSize: size, fontWeight: 700, color, textAlign: 'center', lineHeight: 1.1}}>{text}</div>
  </FloatingCard>
);
export const Stamp = ({f, at, x, y, text, color = C.red, size = 84, rot = -10}) => {
  if (f < at) return null;
  const s = sp(f, at, {damping: 7, stiffness: 260, mass: 0.6});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${2.2 - 1.2 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, border: `10px solid ${color}`, borderRadius: 22, padding: '0 26px', background: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap', zIndex: 20}}>{text}</div>;
};
export const BigNum = ({f, at, x, y, text, size = 180, color = C.orange}) => {
  if (f < at) return null;
  const s = sp(f, at, {damping: 8, stiffness: 220, mass: 0.6});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(-4deg)`, fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, WebkitTextStroke: `6px ${C.navy}`, textShadow: `8px 8px 0 ${C.navy}`, whiteSpace: 'nowrap', zIndex: 15}}>{text}</div>;
};
export const Confetti = ({f, at, n = 40}) => f <= at ? null : <>{Array.from({length: n}).map((_, i) => {
  const t = (f - at) / 30; const r = (q) => { const x = Math.sin(i * 91.7 + q) * 1e4; return x - Math.floor(x); };
  return <div key={i} style={{position: 'absolute', left: 540 + (r(1) - 0.5) * 1300 * Math.min(1, t), top: 300 - 400 * r(2) * Math.min(1, t * 2) + 700 * t * t * (0.4 + r(3) * 0.4), width: 22, height: 12, background: [C.orange, C.teal, C.yellow, C.red][i % 4], border: `3px solid ${C.navy}`, borderRadius: 4, transform: `rotate(${f * 9 + i * 40}deg)`}} />;
})}</>;
export const makeHero = (H) => ({k, f, ...p}) => <Character frame={f + 40} talk={H.mouth(k, f) * 0.6} {...p} />;
/** Mapa simple con un país resaltado y un pin. */
export const MapCard = ({f, at, x, y, w = 460, label, pinX = 0.6, pinY = 0.55, land}) => {
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s}) rotate(-3deg)`, opacity: f < at ? 0 : 1}}>
      <svg viewBox="0 0 400 300" width={w} height={w * 0.75} style={{overflow: 'visible'}}>
        <rect width={400} height={300} rx={26} fill="#BFE3F2" {...S} />
        <path d={land} fill="#9CD07A" {...S} strokeWidth={4} />
        <g transform={`translate(${pinX * 400} ${pinY * 300 - (1 - sp(f, at + 8)) * 120})`}>
          <path d="M0 0 C-30 -36 -26 -70 0 -70 C26 -70 30 -36 0 0 Z" fill={C.red} {...S} strokeWidth={4} /><circle cx={0} cy={-46} r={10} fill={C.white} />
        </g>
      </svg>
      <div style={{marginTop: -30, marginLeft: 20, display: 'inline-block', background: C.yellow, border: `5px solid ${C.navy}`, borderRadius: 14, padding: '2px 16px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.navy, transform: 'rotate(2deg)'}}>{label}</div>
    </div>
  );
};

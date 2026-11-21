import React from 'react';
import {useCurrentFrame, spring} from 'remotion';
import TL from '../timeline.json';
import {INK} from './Egg';

const sp = (f, d = 0, c = {damping: 9, stiffness: 220, mass: 0.6}) => spring({frame: f - d, fps: 30, config: c});
const OUT = (w, col = INK) => Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${col}`; }).join(',');

/** Fondo de rayos (como el "+2500 £"). */
export const Sunburst = ({c1 = '#FFE9B0', c2 = '#F6B868', op = 1}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: op}}>
      <rect width={1080} height={1920} fill={c1} />
      <g transform={`translate(540 900) rotate(${f * 0.6})`}>{Array.from({length: 18}).map((_, i) => <path key={i} transform={`rotate(${i * 20})`} d="M0 0 L-110 -1600 L110 -1600 Z" fill={c2} opacity={0.7} />)}</g>
    </svg>
  );
};
/** Texto grande que salta (verde como "+2500 £", u otro color). */
export const PopText = ({text, at = 0, y = 160, size = 130, color = '#5BE35B', rot = -4}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, textShadow: `${OUT(8)}, 0 14px 0 ${INK}`, transform: `scale(${sp(f, at)}) rotate(${rot}deg)`, zIndex: 40}}>{text}</div>;
};
/** Rótulo dentro de una nube (como "FUN FACT"). */
export const SplashLabel = ({text, at = 0, x = 120, y = 760, color = '#5EC8F2'}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(-10deg)`, zIndex: 40}}>
      <svg width={620} height={300} viewBox="-310 -150 620 300" style={{position: 'absolute', left: -40, top: -90}}>
        <path d="M-250 40 Q-300 -30 -220 -70 Q-200 -140 -110 -120 Q-60 -170 20 -130 Q90 -170 150 -110 Q250 -120 250 -40 Q310 20 240 70 Q230 140 130 120 Q60 160 -20 120 Q-110 160 -170 110 Q-260 120 -250 40 Z" fill={color} stroke={INK} strokeWidth={8} />
      </svg>
      <div style={{position: 'relative', fontFamily: 'Fredoka', fontWeight: 700, fontStyle: 'italic', fontSize: 92, color: '#fff', textShadow: OUT(7), whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};
/** Título rojo que gotea (como "EMPLOYMENT"). */
export const DripTitle = ({text, at = 0, y = 150, size = 120}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, {damping: 12, stiffness: 180});
  const drip = Math.min(1, (f - at) / 30);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', zIndex: 40, transform: `scale(${s})`}}>
      <div style={{display: 'inline-block', position: 'relative', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color: '#E0262E', textShadow: OUT(6, '#3A0A0A'), letterSpacing: 2}}>
        {text}
        <svg width="100%" height={120} style={{position: 'absolute', left: 0, top: size * 0.85, overflow: 'visible'}}>
          {[0.12, 0.3, 0.55, 0.72, 0.9].map((p, i) => <g key={i}><rect x={`${p * 100}%`} y={0} width={12} height={20 + drip * (40 + i * 13)} rx={6} fill="#E0262E" /><circle cx={`calc(${p * 100}% + 6px)`} cy={20 + drip * (40 + i * 13)} r={10} fill="#E0262E" /></g>)}
        </svg>
      </div>
    </div>
  );
};
/** Póster rojo/negro/blanco de alto contraste (como "TRUST 10 MAX"). */
export const RedPoster = ({children}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, background: '#111', overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={`M-200 ${1400 + Math.sin(f / 10) * 10} L1300 600 L1300 900 L-200 1700 Z`} fill="#D7262E" />
        <path d="M-200 300 L1300 1300 L1300 1360 L-200 360 Z" fill="#fff" />
        <path d="M200 -100 L700 2000 L740 2000 L240 -100 Z" fill="#fff" opacity={0.9} />
      </svg>
      {children}
    </div>
  );
};
export const StatTag = ({label, value, at = 0, y = 360}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: 60, top: y, transform: `translateX(${(1 - sp(f, at)) * -900}px) rotate(-6deg)`, display: 'flex', alignItems: 'center', zIndex: 40}}>
      <div style={{background: '#fff', color: '#111', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 86, padding: '6px 28px', border: `6px solid #111`}}>{label}</div>
      <div style={{background: '#111', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 110, padding: '0 26px', border: `6px solid #fff`, marginLeft: -6}}>{value}</div>
    </div>
  );
};

/** Subtítulos: 2–4 palabras en mayúsculas blancas con contorno, en el centro. */
const CH = [];
TL.sentences.forEach((s) => { let cur = []; s.words.forEach((w, i) => { cur.push(w); if (cur.length >= 3 || /[,.:!?…]$/.test(w.w) || i === s.words.length - 1) { CH.push(cur); cur = []; } }); });
CH.forEach((c, i) => { const n = CH[i + 1]; c.start = c[0].s; c.end = n && n[0].s - c[c.length - 1].e < 0.5 ? n[0].s : c[c.length - 1].e + 0.25; });
export const Subs2 = ({top = 1180}) => {
  const f = useCurrentFrame(); const t = f / 30;
  const c = CH.find((x) => t >= x.start - 0.03 && t < x.end);
  if (!c) return null;
  const s = sp(f, Math.round(c.start * 30), {damping: 14, stiffness: 320, mass: 0.4});
  return <div style={{position: 'absolute', left: 40, right: 40, top, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 66, letterSpacing: 1, color: '#fff', textTransform: 'uppercase', textShadow: OUT(6), transform: `scale(${0.9 + 0.1 * s})`, zIndex: 60}}>{c.map((w) => w.w).join(' ')}</div>;
};

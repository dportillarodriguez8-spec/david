import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, spring} from 'remotion';
import TL from './timeline.json';
import {K} from '../../carcel/src/Stick';

const E = Easing.bezier(0.45, 0, 0.25, 1);
/** Cámara por fotogramas clave [{t,s,x,y,r}] + temblor opcional. */
export const Cam = ({keys, shake = 0, children, bg = '#3C9BEA'}) => {
  const f = useCurrentFrame();
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].t && f <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
  if (f > keys[keys.length - 1].t) a = b;
  const p = a === b ? 1 : interpolate(f, [a.t, b.t], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
  const L = (k, d) => (a[k] ?? d) + ((b[k] ?? d) - (a[k] ?? d)) * p;
  const s = L('s', 1), x = L('x', 540), y = L('y', 960), r = L('r', 0);
  const sx = shake ? Math.sin(f * 2.7) * shake : 0, sy = shake ? Math.cos(f * 3.3) * shake : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 + sx}px, ${960 + sy}px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`}}>{children}</div>
    </AbsoluteFill>
  );
};
export const W = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
const OUT = (w, c = K) => Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`; }).join(',');
/** Texto grande que salta en pantalla. */
export const Pop = ({text, at = 0, y = 260, size = 110, color = '#FFD43B', rot = -4, until = 99999}) => {
  const f = useCurrentFrame(); if (f < at || f > until) return null;
  const s = spring({frame: f - at, fps: 30, config: {damping: 9, stiffness: 220, mass: 0.6}});
  return <div style={{position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textShadow: `${OUT(8)}, 0 12px 0 ${K}`, transform: `scale(${s}) rotate(${rot}deg)`, zIndex: 40}}>{text}</div>;
};
/** Bocadillo de diálogo. */
export const Bubble = ({text, at = 0, x = 120, y = 300, w = 600, tail = 'left'}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = spring({frame: f - at, fps: 30, config: {damping: 11, stiffness: 240}});
  return <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s})`, transformOrigin: tail === 'left' ? 'left bottom' : 'right bottom', background: '#fff', border: `7px solid ${K}`, borderRadius: 40, padding: '18px 26px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 52, color: K, textAlign: 'center', zIndex: 35}}>
    {text}
    <div style={{position: 'absolute', bottom: -38, [tail]: 60, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: `40px solid ${K}`}} />
  </div>;
};
/** Subtítulos de una palabra (como la referencia), clave en amarillo. */
const WORDS = TL.sentences.flatMap((s) => s.words);
const KEY = new Set(TL.keywords || []);
export const Subs = ({top = 1180}) => {
  const f = useCurrentFrame(); const t = f / 30;
  const i = WORDS.findIndex((w, j) => t >= w.s - 0.03 && t < (WORDS[j + 1] && WORDS[j + 1].s - w.e < 0.4 ? WORDS[j + 1].s : w.e + 0.2));
  if (i < 0) return null;
  const w = WORDS[i]; const key = KEY.has(w.w.toLowerCase().replace(/[¡!¿?,.:…]/g, ''));
  const s = spring({frame: f - Math.round(w.s * 30), fps: 30, config: {damping: 12, stiffness: 400, mass: 0.35}});
  return <div style={{position: 'absolute', left: 20, right: 20, top, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: key ? 96 : 80, color: key ? '#FFD43B' : '#fff', textShadow: OUT(7), transform: `scale(${0.8 + 0.2 * s})`, zIndex: 60, whiteSpace: 'nowrap'}}>{w.w}</div>;
};
export const Flash = ({color = '#fff', len = 6}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{background: color, opacity: interpolate(f, [0, len], [0.6, 0], {extrapolateRight: 'clamp'}), pointerEvents: 'none', zIndex: 45}} />; };

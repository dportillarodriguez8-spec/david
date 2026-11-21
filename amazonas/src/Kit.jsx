import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing, spring} from 'remotion';
import TL from './timeline.json';
import {INK} from './Toon';

const E = Easing.bezier(0.45, 0, 0.25, 1);
/** Cámara por fotogramas clave: [{t, s, x, y}] (x,y = punto del mundo que queda centrado). */
export const Cam = ({keys, children}) => {
  const f = useCurrentFrame();
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (f >= keys[i].t && f <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
  if (f > keys[keys.length - 1].t) a = b;
  const p = a === b ? 1 : interpolate(f, [a.t, b.t], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
  const s = a.s + (b.s - a.s) * p, x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#7EC8EE'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - x * s}px, ${960 - y * s}px) scale(${s})`}}>{children}</div>
    </AbsoluteFill>
  );
};
export const World = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;

const OUT = (w) => Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${INK}`; }).join(',');
/** Título superior como en la referencia: blanco y amarillo con contorno grueso. */
export const Title = ({lines, top = 120, size = 82, until = 9999}) => {
  const f = useCurrentFrame();
  if (f > until) return null;
  const s = spring({frame: f, fps: 30, config: {damping: 12, stiffness: 160}});
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, lineHeight: 1.05, textShadow: OUT(7), transform: `scale(${0.6 + 0.4 * s})`, zIndex: 30}}>
      {lines.map((l, i) => <div key={i} style={{color: i === 0 ? '#fff' : '#FFD43B'}}>{l}</div>)}
    </div>
  );
};
/** Etiqueta amarilla arriba a la izquierda (como "AÑO 69"). */
export const Tag = ({text}) => {
  const f = useCurrentFrame(); const s = spring({frame: f - 3, fps: 30, config: {damping: 10, stiffness: 200}});
  return <div style={{position: 'absolute', left: 40, top: 70, transform: `scale(${s}) rotate(-4deg)`, transformOrigin: 'left top', background: '#FFD43B', border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 20px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 46, color: INK, zIndex: 30}}>{text}</div>;
};
/** Cartel granate con cinta blanca (como "IMPUESTO DEL PIS"). */
export const Banner = ({top, sub, at = 0, y = 110}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = spring({frame: f - at, fps: 30, config: {damping: 9, stiffness: 200}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', zIndex: 30, transform: `scale(${s}) rotate(-3deg)`}}>
      <div style={{position: 'relative', textAlign: 'center'}}>
        <div style={{background: '#8E1B2C', border: `7px solid ${INK}`, borderRadius: 16, padding: '14px 46px 34px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 84, color: '#FFD43B', textShadow: `4px 4px 0 ${INK}`, boxShadow: `0 10px 0 ${INK}`}}>{top}</div>
        {sub && <div style={{position: 'relative', marginTop: -30, marginLeft: -20, marginRight: -20, background: '#F4EEE2', border: `6px solid ${INK}`, padding: '4px 30px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 50, color: '#B0182B'}}>{sub}</div>}
      </div>
    </div>
  );
};
/** "???" flotando. */
export const Qs = ({x, y, at = 0, n = 3}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <>{Array.from({length: n}).map((_, i) => <div key={i} style={{position: 'absolute', left: x + i * 70, top: y + Math.sin((f + i * 10) / 6) * 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 90 - i * 10, color: '#fff', textShadow: OUT(6), transform: `scale(${spring({frame: f - at - i * 4, fps: 30, config: {damping: 10}})})`}}>?</div>)}</>;
};
export const Sparkles = ({x, y, w = 300, h = 200, n = 6}) => {
  const f = useCurrentFrame();
  return <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>{Array.from({length: n}).map((_, i) => { const t = (f / 20 + i / n) % 1; const px = x + ((i * 97) % w), py = y + ((i * 53) % h); return <path key={i} transform={`translate(${px} ${py}) scale(${Math.sin(t * Math.PI) * 1.1})`} d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" fill="#FFF7C2" stroke={INK} strokeWidth={3} />; })}</svg>;
};

/** Subtítulos de 1–2 palabras, blanco con contorno negro, en el centro (como la referencia). */
const CH = [];
TL.sentences.forEach((s) => { let cur = []; s.words.forEach((w, i) => { cur.push(w); if (cur.length >= 2 || /[,.:!?…]$/.test(w.w) || i === s.words.length - 1) { CH.push(cur); cur = []; } }); });
CH.forEach((c, i) => { const n = CH[i + 1]; c.start = c[0].s; c.end = n && n[0].s - c[c.length - 1].e < 0.5 ? n[0].s : c[c.length - 1].e + 0.25; });
export const Subs = ({top = 1150}) => {
  const f = useCurrentFrame(); const t = f / 30;
  const c = CH.find((x) => t >= x.start - 0.03 && t < x.end);
  if (!c) return null;
  const s = spring({frame: f - Math.round(c.start * 30), fps: 30, config: {damping: 12, stiffness: 300, mass: 0.4}});
  return <div style={{position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 92, color: '#fff', textShadow: OUT(7), transform: `scale(${0.85 + 0.15 * s})`, zIndex: 50, whiteSpace: 'nowrap'}}>{c.map((w) => w.w).join(' ')}</div>;
};

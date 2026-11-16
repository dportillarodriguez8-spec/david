import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, ease, sp} from './lib';

const outline = (w, c = C.black) => `${w}px ${w}px 0 ${c}, -${w}px ${w}px 0 ${c}, ${w}px -${w}px 0 ${c}, -${w}px -${w}px 0 ${c}, 0 ${w + 4}px 0 ${c}`;

/** Rótulo grande "PASO X" que golpea la pantalla y se reduce a una etiqueta. */
export const StepBadge = ({n, title, len}) => {
  const f = useCurrentFrame();
  const s = sp(f, 0, {damping: 9, stiffness: 220, mass: 0.6});
  const shrink = ease(f, 26, 38);
  const scale = (0.3 + 0.7 * s) * (1 - 0.45 * shrink);
  const top = 760 - shrink * 590;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${scale}) rotate(${-3 + (1 - s) * 12}deg)`, transformOrigin: 'center top'}}>
      <div style={{fontFamily: 'Anton', fontSize: 150, lineHeight: 1, color: C.black, background: C.yellow, padding: '6px 40px 0', borderRadius: 12, border: `8px solid ${C.black}`, boxShadow: `14px 14px 0 ${C.black}`}}>PASO {n}<span style={{fontSize: 70, opacity: 0.6}}>/5</span></div>
      <div style={{marginTop: 20, fontFamily: 'Anton', fontSize: 86, color: C.white, textShadow: outline(5), letterSpacing: 2, textAlign: 'center', maxWidth: 1000}}>{title}</div>
    </div>
  );
};

/** Pegatina sarcástica. */
export const Sticker = ({at = 0, x, y, text, rot = -6, bg = C.white, color = C.black, size = 54, w}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f, at, {damping: 8, stiffness: 240, mass: 0.5});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot + Math.sin(f / 9) * 1.5}deg)`, fontFamily: 'Anton', fontSize: size, lineHeight: 1.05, color, background: bg, padding: '12px 22px 6px', borderRadius: 14, border: `6px solid ${C.black}`, boxShadow: `10px 10px 0 rgba(0,0,0,0.85)`, textAlign: 'center'}}>{text}</div>
  );
};

/** Etiqueta técnica con línea guía (diseño conceptual). */
export const Callout = ({at, x, y, tx, ty, text}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = ease(f, at, at + 8);
  const s = sp(f, at + 4);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={tx} cy={ty} r={14 * s} fill={C.cyan} stroke={C.black} strokeWidth={4} />
        <circle cx={tx} cy={ty} r={14 + ((f - at) % 20) * 2} fill="none" stroke={C.cyan} strokeWidth={3} opacity={1 - ((f - at) % 20) / 20} />
        <line x1={tx} y1={ty} x2={tx + (x - tx) * p} y2={ty + (y - ty) * p} stroke={C.cyan} strokeWidth={6} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y - 40, transform: `translateX(-50%) scale(${s})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 40, color: C.black, background: C.cyan, padding: '8px 20px', borderRadius: 10, border: `5px solid ${C.black}`, whiteSpace: 'nowrap'}}>{text}</div>
    </>
  );
};

/** Lista de comprobación que se marca al ritmo de la voz. */
export const Checklist = ({items, x = 70, y = 330, w = 640, title, delay = 0}) => {
  const f = useCurrentFrame();
  const enter = sp(f, delay);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateX(${(1 - enter) * -800}px) rotate(-2deg)`, background: 'rgba(255,255,255,0.94)', border: `7px solid ${C.black}`, borderRadius: 22, padding: '22px 28px', boxShadow: `12px 12px 0 rgba(0,0,0,0.85)`}}>
      {title && <div style={{fontFamily: 'Anton', fontSize: 56, color: C.black, marginBottom: 8}}>{title}</div>}
      {items.map((it, i) => {
        const on = f >= it.at;
        const s = sp(f, it.at, {damping: 8, stiffness: 260, mass: 0.5});
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, margin: '8px 0', opacity: on ? 1 : 0.35}}>
            <div style={{width: 54, height: 54, borderRadius: 10, border: `5px solid ${C.black}`, background: on ? (it.hot ? C.yellow : C.green) : C.white, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {on && <svg width={40} height={40} viewBox="0 0 40 40" style={{transform: `scale(${s})`}}><path d="M6 21 L16 31 L35 9" stroke={C.black} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            </div>
            <div style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: it.hot ? 46 : 40, color: C.black, textTransform: 'uppercase', transform: on ? `scale(${0.9 + 0.1 * s})` : 'none', transformOrigin: 'left center'}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Texto titular con efecto glitch. */
export const GlitchTitle = ({at = 0, text, y = 300, size = 120, color = C.white, bg}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = sp(f, at, {damping: 9, stiffness: 240, mass: 0.6});
  const g = (f - at) < 10 || (f % 23 < 2) ? 1 : 0;
  const layer = (dx, c, op) => (
    <div style={{position: 'absolute', left: 0, right: 0, transform: `translateX(${dx * g}px)`, color: c, opacity: op * g}}>{text}</div>
  );
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 1.02, transform: `scale(${s})`, textShadow: g ? 'none' : outline(6)}}>
      {bg && <div style={{position: 'absolute', inset: '-10px -10px', background: bg, transform: 'rotate(-2deg)', border: `7px solid ${C.black}`}} />}
      {layer(-10, C.red, 0.85)}
      {layer(10, C.cyan, 0.85)}
      <div style={{position: 'relative', color, textShadow: bg ? 'none' : outline(6)}}>{text}</div>
    </div>
  );
};

export const Flash = ({len = 6, color = '#fff'}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: color, opacity: ease(f, 0, len, 0.7, 0), pointerEvents: 'none'}} />;
};

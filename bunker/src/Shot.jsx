import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ease} from './lib';

// Movimientos de cámara distintos para cada plano
const MOVES = [
  {s: [1.18, 1.0], x: [0, 0], y: [0, 0]},
  {s: [1.0, 1.15], x: [-30, 30], y: [0, 0]},
  {s: [1.12, 1.12], x: [60, -60], y: [0, 0]},
  {s: [1.05, 1.2], x: [0, 0], y: [40, -40]},
  {s: [1.2, 1.05], x: [-40, 0], y: [-30, 20]},
];

/** Imagen a pantalla completa con movimiento de cámara, sacudidas y tinte opcional. */
export const Shot = ({img, len, idx = 0, shakeAt = [], tint, flip = false, zoomPunch}) => {
  const f = useCurrentFrame();
  const m = MOVES[idx % MOVES.length];
  const p = ease(f, 0, len, 0, 1, (t) => t);
  let s = m.s[0] + (m.s[1] - m.s[0]) * p;
  if (zoomPunch != null) s *= 1 + 0.12 * ease(f, zoomPunch, zoomPunch + 6);
  let x = m.x[0] + (m.x[1] - m.x[0]) * p;
  let y = m.y[0] + (m.y[1] - m.y[0]) * p;
  shakeAt.forEach((t0) => {
    const k = f - t0;
    if (k >= 0 && k < 18) { const a = (18 - k) * 1.6; x += Math.sin(k * 2.9) * a; y += Math.cos(k * 3.7) * a; }
  });
  const enter = ease(f, 0, 5);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <Img src={staticFile(`img/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${s * (1.06 - 0.06 * enter)}) ${flip ? 'scaleX(-1)' : ''}`, filter: `contrast(1.08) saturate(1.05) blur(${(1 - enter) * 6}px)`}} />
      {tint && <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} />}
    </AbsoluteFill>
  );
};

/** Grano de película + viñeta + barrido de luz. */
export const FilmLook = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.13, mixBlendMode: 'overlay'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 12} /></filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

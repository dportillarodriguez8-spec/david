import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, sp, ease, lin} from './lib';

const rand = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Fondo melocotón con formas que flotan (variante distinta por escena). */
export const Background = ({frame, seed = 1, tint = C.bg}) => {
  const shapes = Array.from({length: 16}).map((_, i) => {
    const kind = Math.floor(rand(i, seed) * 4);
    const x = rand(i + 3, seed) * 1080;
    const y = (rand(i + 7, seed) * 2200 - frame * (0.6 + rand(i, seed + 2) * 1.4) + 4000) % 2200 - 140;
    const r = 18 + rand(i + 11, seed) * 46;
    const col = [C.white, C.orange2, C.teal, C.yellow][Math.floor(rand(i + 5, seed) * 4)];
    const rot = frame * (rand(i, seed + 9) - 0.5) * 2;
    return {kind, x, y, r, col, rot, op: 0.18 + rand(i + 1, seed) * 0.22};
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #FBE3D6 0%, ${tint} 55%, ${C.bg2} 100%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <pattern id={`dots${seed}`} width="44" height="44" patternUnits="userSpaceOnUse" patternTransform={`translate(${frame * 0.4} ${frame * 0.6})`}>
            <circle cx="6" cy="6" r="3.2" fill={C.navy} opacity="0.07" />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill={`url(#dots${seed})`} />
        {shapes.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`} opacity={s.op}>
            {s.kind === 0 && <circle r={s.r} fill={s.col} />}
            {s.kind === 1 && <path d={`M${-s.r} 0 L${s.r} 0 M0 ${-s.r} L0 ${s.r}`} stroke={s.col} strokeWidth={s.r * 0.35} strokeLinecap="round" />}
            {s.kind === 2 && <path d={`M${-s.r} 0 Q${-s.r / 2} ${-s.r / 2} 0 0 T${s.r} 0`} stroke={s.col} strokeWidth={s.r * 0.25} fill="none" strokeLinecap="round" />}
            {s.kind === 3 && <rect x={-s.r / 2} y={-s.r / 2} width={s.r} height={s.r} rx={s.r * 0.25} fill="none" stroke={s.col} strokeWidth={s.r * 0.2} />}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Contenedor de escena: fondo propio + transición de entrada + cámara.
 * transition: punch | zoom | slide | iris | up | flash | spin
 * camera: {scale, x, y, rot} se aplica al contenido (no a los subtítulos).
 */
export const Scene = ({frame, transition = 'punch', seed = 1, camera = {}, children, overlay, tint}) => {
  const p = sp(frame, 0, {damping: 16, stiffness: 120, mass: 0.7});
  const q = ease(frame, 0, 12);
  let outer = {}; let clip;
  switch (transition) {
    case 'punch': outer = {transform: `scale(${1.35 - 0.35 * p})`}; break;
    case 'zoom': outer = {transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -10}deg)`, opacity: Math.min(1, q * 2)}; break;
    case 'slide': outer = {transform: `translateX(${(1 - p) * 1080}px) rotate(${(1 - p) * 6}deg)`}; break;
    case 'up': outer = {transform: `translateY(${(1 - p) * 1920}px)`}; break;
    case 'spin': outer = {transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * 180}deg)`, opacity: Math.min(1, q * 3)}; break;
    case 'iris': clip = `circle(${q * 1300}px at 540px 820px)`; break;
    default: break;
  }
  const {scale = 1, x = 0, y = 0, rot = 0, ox = 540, oy = 960} = camera;
  return (
    <AbsoluteFill style={{...outer, clipPath: clip, overflow: 'hidden'}}>
      <Background frame={frame} seed={seed} tint={tint} />
      <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`, transformOrigin: `${ox}px ${oy}px`}}>
        {children}
      </AbsoluteFill>
      {overlay}
      {transition === 'flash' && <AbsoluteFill style={{background: C.white, opacity: lin(frame, [0, 10], [1, 0])}} />}
    </AbsoluteFill>
  );
};

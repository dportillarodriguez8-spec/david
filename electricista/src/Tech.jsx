import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, ease, sp, lin} from './lib';

const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Fondo tecnológico: degradado oscuro, rejilla en perspectiva, pistas de circuito con pulsos de neón. */
export const TechBackground = ({frame, seed = 1, accent = C.cyan}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${C.bgDark2} 0%, ${C.bgDark} 70%)`, overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {/* rejilla en perspectiva */}
      <g opacity={0.35}>
        {Array.from({length: 13}).map((_, i) => <line key={'v' + i} x1={540} y1={1100} x2={-900 + i * 240} y2={1920} stroke={C.magenta} strokeWidth={2} />)}
        {Array.from({length: 10}).map((_, i) => {
          const k = ((i + (frame / 20)) % 10) / 10; const y = 1100 + Math.pow(k, 2) * 820;
          return <line key={'h' + i} x1={0} y1={y} x2={1080} y2={y} stroke={C.magenta} strokeWidth={2} opacity={k} />;
        })}
      </g>
      {/* pistas de circuito */}
      {Array.from({length: 9}).map((_, i) => {
        const x = rnd(i, seed) * 1080, y = rnd(i + 4, seed) * 1100;
        const d = `M${x} ${y} l${80 + rnd(i + 1, seed) * 140} 0 l60 60 l0 ${80 + rnd(i + 2, seed) * 120}`;
        const t = ((frame / 40 + rnd(i + 3, seed)) % 1);
        return (
          <g key={i} opacity={0.5}>
            <path d={d} stroke={accent} strokeWidth={3} fill="none" opacity={0.35} />
            <circle cx={x} cy={y} r={6} fill="none" stroke={accent} strokeWidth={3} opacity={0.6} />
            <path d={d} stroke={accent} strokeWidth={5} fill="none" pathLength={1} strokeDasharray="0.12 0.88" strokeDashoffset={-t} style={{filter: `drop-shadow(0 0 6px ${accent})`}} />
          </g>
        );
      })}
      {/* partículas */}
      {Array.from({length: 26}).map((_, i) => (
        <circle key={'p' + i} cx={rnd(i + 9, seed) * 1080} cy={(rnd(i + 7, seed) * 2000 - frame * (0.5 + rnd(i, seed))) % 2000 + (frame * (0.5 + rnd(i, seed)) > rnd(i + 7, seed) * 2000 ? 2000 : 0)} r={2 + rnd(i + 2, seed) * 3} fill={i % 3 ? C.cyan : C.magenta} opacity={0.5} />
      ))}
    </svg>
    {/* luces de neón laterales */}
    <AbsoluteFill style={{background: `radial-gradient(circle at 0% 20%, ${C.magenta}33 0%, transparent 35%), radial-gradient(circle at 100% 70%, ${C.cyan}33 0%, transparent 40%)`}} />
  </AbsoluteFill>
);

/** Escena con transición de entrada y cámara dinámica. */
export const TechScene = ({frame, transition = 'punch', seed = 1, camera = {}, children, accent, overlay}) => {
  const p = sp(frame, 0, {damping: 16, stiffness: 140, mass: 0.6});
  const q = ease(frame, 0, 8);
  let outer = {}; let clip;
  switch (transition) {
    case 'punch': outer = {transform: `scale(${1.3 - 0.3 * p})`}; break;
    case 'whip': outer = {transform: `translateX(${(1 - p) * 1080}px) skewX(${(1 - p) * -18}deg)`, filter: `blur(${(1 - q) * 18}px)`}; break;
    case 'zoom': outer = {transform: `scale(${0.5 + 0.5 * p}) rotate(${(1 - p) * -12}deg)`, opacity: Math.min(1, q * 2)}; break;
    case 'up': outer = {transform: `translateY(${(1 - p) * 1920}px)`}; break;
    case 'iris': clip = `circle(${q * 1300}px at 540px 900px)`; break;
    case 'spin': outer = {transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * 120}deg)`, opacity: Math.min(1, q * 3)}; break;
    default: break;
  }
  const {scale = 1, x = 0, y = 0, rot = 0, ox = 540, oy = 960} = camera;
  return (
    <AbsoluteFill style={{...outer, clipPath: clip, overflow: 'hidden'}}>
      <TechBackground frame={frame} seed={seed} accent={accent} />
      <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`, transformOrigin: `${ox}px ${oy}px`}}>{children}</AbsoluteFill>
      {overlay}
      {transition === 'flash' && <AbsoluteFill style={{background: C.white, opacity: lin(frame, [0, 8], [0.9, 0])}} />}
      {/* destello de luz de neón en el corte */}
      <AbsoluteFill style={{background: `linear-gradient(120deg, transparent 30%, ${C.cyan}55 50%, transparent 70%)`, opacity: lin(frame, [0, 3, 10], [0, 1, 0]), mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** Chispas doradas (velocidad ajustable para cámara lenta). */
export const Sparks = ({frame, x, y, count = 40, speed = 1, start = 0, spread = 1, seed = 3, size = 1}) => {
  const t = Math.max(0, frame - start) * speed;
  return (
    <g>
      {Array.from({length: count}).map((_, i) => {
        const life = 26 + rnd(i, seed) * 30;
        const born = rnd(i + 5, seed) * 30;
        const k = ((t - born) % (life + 30) + (life + 30)) % (life + 30);
        if (t < born || k > life) return null;
        const a = -Math.PI / 2 + (rnd(i + 1, seed) - 0.5) * Math.PI * 1.6 * spread;
        const v = (7 + rnd(i + 2, seed) * 12) * size;
        const px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 0.35 * k * k * size;
        const vx = Math.cos(a) * v, vy = Math.sin(a) * v + 0.7 * k * size;
        const len = 2.2 * speed + 0.6;
        const op = 1 - k / life;
        return <line key={i} x1={px} y1={py} x2={px - vx * len} y2={py - vy * len} stroke={i % 4 ? '#FFD36B' : '#FFFFFF'} strokeWidth={(3 + rnd(i + 3, seed) * 4) * size} strokeLinecap="round" opacity={op} style={{filter: 'drop-shadow(0 0 6px #FFB020)'}} />;
      })}
      <circle cx={x} cy={y} r={(30 + Math.sin(t) * 6) * size} fill="#FFF3B0" opacity={0.85} style={{filter: 'blur(6px)'}} />
    </g>
  );
};

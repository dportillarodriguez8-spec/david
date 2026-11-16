import React from 'react';
import {C, sp, ease} from './lib';

/** Tarjeta flotante tipo "sticker" que entra desde un lateral y flota. */
export const FloatingCard = ({frame, start = 0, from = 'left', x, y, w = 420, children, rot = -3, exitAt, bg = C.white, accent = C.orange, pad = 26, z = 5}) => {
  const s = sp(frame, start, {damping: 13, stiffness: 120, mass: 0.8});
  const dir = from === 'left' ? -1 : from === 'right' ? 1 : 0;
  const dy = from === 'bottom' ? 1 : from === 'top' ? -1 : 0;
  const out = exitAt != null ? ease(frame, exitAt, exitAt + 9) : 0;
  const float = Math.sin((frame + x) / 14) * 9;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, zIndex: z,
        transform: `translate(${(1 - s) * dir * 900 + out * dir * -900}px, ${(1 - s) * dy * 700 + float}px) rotate(${rot + Math.sin(frame / 20) * 1.5 + (1 - s) * dir * 20}deg) scale(${1 - out * 0.3})`,
        opacity: frame < start ? 0 : 1 - out,
        background: bg, borderRadius: 30, border: `6px solid ${C.navy}`, boxShadow: `10px 12px 0 ${C.navy}`,
        padding: pad, fontFamily: 'Fredoka, sans-serif', color: C.navy,
      }}
    >
      <div style={{position: 'absolute', top: -16, left: 30, width: 70, height: 26, background: accent, borderRadius: 8, border: `4px solid ${C.navy}`, transform: 'rotate(-4deg)'}} />
      {children}
    </div>
  );
};

export const CardTitle = ({children, size = 44}) => (
  <div style={{fontSize: size, fontWeight: 700, lineHeight: 1.1}}>{children}</div>
);
export const Tag = ({children, size = 40, color = C.orange}) => (
  <span style={{background: color, color: C.white, borderRadius: 12, padding: '2px 14px', WebkitTextStroke: `1.5px ${C.navy}`, fontWeight: 700, fontSize: size, display: 'inline-block'}}>{children}</span>
);

/** Flecha dibujada a mano que se traza progresivamente. */
export const HandArrow = ({frame, start = 0, dur = 12, from, to, bend = 0.25, color = C.navy, width = 9, head = 30}) => {
  const p = ease(frame, start, start + dur);
  const [x1, y1] = from; const [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bend, cy = my + dx * bend;
  // tangente final para la punta
  const tx = x2 - cx, ty = y2 - cy; const L = Math.hypot(tx, ty) || 1;
  const ux = tx / L, uy = ty / L;
  const hp = ease(frame, start + dur * 0.8, start + dur + 4);
  const wob = Math.sin(frame / 3) * 1.2;
  const hx1 = x2 - head * (ux * 0.9 - uy * 0.55), hy1 = y2 - head * (uy * 0.9 + ux * 0.55);
  const hx2 = x2 - head * (ux * 0.9 + uy * 0.55), hy2 = y2 - head * (uy * 0.9 - ux * 0.55);
  return (
    <g style={{opacity: frame < start ? 0 : 1}}>
      <path d={`M${x1} ${y1} Q${cx + wob} ${cy - wob} ${x2} ${y2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />
      <path d={`M${hx1} ${hy1} L${x2} ${y2} L${hx2} ${hy2}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hp} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Círculo naranja dibujado a mano que resalta algo. */
export const HandCircle = ({frame, start = 0, cx, cy, r = 60, color = C.orange, width = 10}) => {
  const p = ease(frame, start, start + 14);
  const pulse = 1 + Math.sin((frame - start) / 4) * 0.05 * (frame > start + 14 ? 1 : 0);
  const d = `M${cx + r} ${cy} C${cx + r} ${cy + r * 0.6} ${cx + r * 0.5} ${cy + r * 1.02} ${cx - r * 0.1} ${cy + r} C${cx - r * 0.8} ${cy + r * 0.95} ${cx - r * 1.05} ${cy + r * 0.4} ${cx - r * 1.0} ${cy - r * 0.1} C${cx - r * 0.95} ${cy - r * 0.8} ${cx - r * 0.3} ${cy - r * 1.05} ${cx + r * 0.2} ${cy - r} C${cx + r * 0.85} ${cy - r * 0.9} ${cx + r * 1.15} ${cy - r * 0.35} ${cx + r * 1.05} ${cy + r * 0.25}`;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pulse}) translate(${-cx} ${-cy})`} style={{opacity: frame < start ? 0 : 1}}>
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Estallido cómic ("¡CLIC!", etc.). */
export const Burst = ({frame, start, x, y, text, size = 220, color = C.yellow, rot = -8}) => {
  const s = sp(frame, start, {damping: 8, stiffness: 220, mass: 0.6});
  if (frame < start) return null;
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2; const r = i % 2 ? size * 0.36 : size * 0.5;
    pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`);
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + Math.sin(frame / 3) * 2}) scale(${s})`}>
      <polygon points={pts.join(' ')} fill={color} stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={size * 0.08} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size * 0.22} fill={C.navy}>{text}</text>
    </g>
  );
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, FPS, sp} from './lib';

const KEY = new Set(['manguera', 'gasolina', 'depósito', 'lleno', 'inteligente', 'sistema', 'combustible', 'fluya', 'boquilla', 'mecanismo', 'detecta', 'abertura', 'detección', 'presión', 'aire', 'automático', 'detiene', 'flujo', 'instante', 'persona', 'parar', 'gasolinera', 'truco', 'ingeniería', 'curioso', 'sorprendente', 'interior']);
const norm = (w) => w.toLowerCase().replace(/[¡!¿?,.:]/g, '');

// agrupa las palabras en bloques cortos (máx. 3 palabras o hasta signo de puntuación)
const CHUNKS = [];
TL.sentences.forEach((s) => {
  const tokens = s.text.split(/\s+/);
  const words = s.words.map((w, i) => ({...w, tok: tokens[i] ?? w.w}));
  let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const punct = /[,:!?]$/.test(w.tok);
    if (cur.length >= 3 || punct || i === words.length - 1) {
      CHUNKS.push(cur); cur = [];
    }
  });
});
CHUNKS.forEach((c, i) => {
  c.start = c[0].s;
  const next = CHUNKS[i + 1];
  c.end = next && next.start - c[c.length - 1].e < 0.6 ? next.start : c[c.length - 1].e + 0.35;
});

export const Subtitles = ({top = 1262}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunk = CHUNKS.find((c) => t >= c.start - 0.03 && t < c.end);
  if (!chunk) return null;
  const f0 = Math.round(chunk.start * FPS);
  const s = sp(frame, f0 - 1, {damping: 12, stiffness: 260, mass: 0.5});
  const chars = chunk.reduce((a, w) => a + w.tok.length, 0);
  const fs = chars > 18 ? 54 : chars > 13 ? 64 : 74;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', gap: 14, transform: `scale(${0.75 + 0.25 * s}) translateY(${(1 - s) * 20}px)`, zIndex: 50}}>
      {chunk.map((w, i) => {
        const active = t >= w.s - 0.02 && t < (chunk[i + 1] ? chunk[i + 1].s : chunk.end);
        const key = KEY.has(norm(w.tok));
        return (
          <span key={i} style={{
            fontFamily: 'Fredoka', fontWeight: 700, fontSize: fs, lineHeight: 1.15, padding: '0 14px', borderRadius: 16,
            color: active ? C.white : key ? C.orange : C.navy,
            background: active ? (key ? C.orange : C.navy) : 'transparent',
            WebkitTextStroke: active ? 'none' : `3px ${C.white}`, paintOrder: 'stroke fill',
            textShadow: active ? 'none' : `0 4px 0 ${C.white}, 0 -2px 0 ${C.white}, 3px 0 0 ${C.white}, -3px 0 0 ${C.white}`,
            transform: active ? 'scale(1.08) rotate(-2deg)' : 'none',
            boxShadow: active ? `5px 6px 0 ${C.navy}` : 'none',
            textTransform: 'uppercase',
          }}>{w.tok}</span>
        );
      })}
    </div>
  );
};

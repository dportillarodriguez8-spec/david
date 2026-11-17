import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, sp} from '../../src/lib';

const norm = (w) => w.toLowerCase().replace(/[¡!¿?,.:…]/g, '');
const chunks = (TL) => {
  const CH = [];
  TL.sentences.forEach((s) => {
    let cur = [];
    s.words.forEach((w, i) => { cur.push(w); if (cur.length >= 3 || /[,.:!?…]$/.test(w.w) || i === s.words.length - 1) { CH.push(cur); cur = []; } });
  });
  CH.forEach((c, i) => { const n = CH[i + 1]; c.start = c[0].s; c.end = n && n[0].s - c[c.length - 1].e < 0.6 ? n[0].s : c[c.length - 1].e + 0.35; });
  return CH;
};
const cache = new WeakMap();

/** Subtítulos palabra a palabra (mismo estilo que el vídeo de la manguera). */
export const Subtitles = ({TL, top = 1262}) => {
  const frame = useCurrentFrame();
  if (!cache.has(TL)) cache.set(TL, {CH: chunks(TL), KEY: new Set(TL.keywords || [])});
  const {CH, KEY} = cache.get(TL);
  const t = frame / 30;
  const c = CH.find((x) => t >= x.start - 0.03 && t < x.end);
  if (!c) return null;
  const s = sp(frame, Math.round(c.start * 30) - 1, {damping: 12, stiffness: 260, mass: 0.5});
  const chars = c.reduce((a, w) => a + w.w.length, 0);
  const fs = chars > 18 ? 54 : chars > 13 ? 64 : 74;
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top, display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', gap: 14, transform: `scale(${0.75 + 0.25 * s}) translateY(${(1 - s) * 20}px)`, zIndex: 50}}>
      {c.map((w, i) => {
        const active = t >= w.s - 0.02 && t < (c[i + 1] ? c[i + 1].s : c.end);
        const key = KEY.has(norm(w.w));
        return (
          <span key={i} style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: fs, lineHeight: 1.15, padding: '0 14px', borderRadius: 16, textTransform: 'uppercase', whiteSpace: 'nowrap',
            color: active ? C.white : key ? C.orange : C.navy, background: active ? (key ? C.orange : C.navy) : 'transparent',
            textShadow: active ? 'none' : `0 4px 0 ${C.white}, 0 -2px 0 ${C.white}, 3px 0 0 ${C.white}, -3px 0 0 ${C.white}`,
            transform: active ? 'scale(1.08) rotate(-2deg)' : 'none', boxShadow: active ? `5px 6px 0 ${C.navy}` : 'none'}}>{w.w}</span>
        );
      })}
    </div>
  );
};

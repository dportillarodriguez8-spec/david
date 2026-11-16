import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, FPS, sp} from './lib';

const HOT = new Set(['apocalipsis', 'zombi', 'búnker', 'jardín', 'vecino', 'salvar', 'lugar', 'adecuado', 'derrumbamientos', 'profesional', 'seguro', 'estructura', 'resistente', 'agua', 'ventilación', 'piscina', 'subterránea', 'cama', 'iluminación', 'comunicación', 'provisiones', 'suelo', 'potable', 'alimentos', 'linterna', 'radio', 'botiquín', 'abrelatas', 'salida', 'exterior', 'refugio', 'trampa', 'familia', 'secreta', 'uno']);
const norm = (w) => w.toLowerCase().replace(/[¡!¿?,.:]/g, '');
const CH = [];
TL.sections.forEach((s) => {
  let cur = [];
  s.words.forEach((w, i) => {
    cur.push(w);
    if (cur.length >= 3 || /[,.:!?]$/.test(w.w) || i === s.words.length - 1) { CH.push(cur); cur = []; }
  });
});
CH.forEach((c, i) => { const n = CH[i + 1]; c.start = c[0].s; c.end = n && n[0].s - c[c.length - 1].e < 0.5 ? n[0].s : c[c.length - 1].e + 0.3; });

export const Subtitles = ({top = 1190}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = CH.find((x) => t >= x.start - 0.02 && t < x.end);
  if (!c) return null;
  const s = sp(f, Math.round(c.start * FPS) - 1, {damping: 10, stiffness: 300, mass: 0.45});
  const chars = c.reduce((a, w) => a + w.w.length, 0);
  const fs = chars > 20 ? 78 : chars > 14 ? 90 : 104;
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 30px', transform: `scale(${0.7 + 0.3 * s}) rotate(${(1 - s) * -4}deg)`, zIndex: 40}}>
      {c.map((w, i) => {
        const active = t >= w.s - 0.02 && t < (c[i + 1] ? c[i + 1].s : c.end);
        const hot = HOT.has(norm(w.w));
        return (
          <span key={i} style={{fontFamily: 'Montserrat', fontWeight: 900, fontSize: fs, lineHeight: 1.12, textTransform: 'uppercase', color: active ? C.green : hot ? C.yellow : C.white,
            WebkitTextStroke: `${Math.round(fs / 7)}px ${C.black}`, paintOrder: 'stroke fill', textShadow: `0 8px 0 ${C.black}`,
            transform: active ? 'scale(1.07) translateY(-4px)' : 'scale(1)', display: 'inline-block', filter: hot && !active ? 'brightness(0.95)' : 'none'}}>{w.w}</span>
        );
      })}
    </div>
  );
};

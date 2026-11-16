import React from 'react';
import {C, sp, ease} from './lib';

/**
 * Texto grande en azul oscuro con entrada palabra a palabra.
 * parts: [{t:'¿CÓMO SABE'}, {t:'CUÁNDO PARAR?', hl:true}]  (hl = rectángulo naranja)
 */
export const AnimatedText = ({frame, parts, start = 0, size = 96, top = 150, stagger = 3, width = 980, exitAt, shake = 0, align = 'center', lineHeight = 1.18, textColor = C.navy, glow}) => {
  let idx = 0;
  const exit = exitAt != null ? ease(frame, exitAt, exitAt + 8) : 0;
  const shakeX = shake ? Math.sin(frame * 2.3) * shake * Math.max(0, 1 - (frame - start) / 12) : 0;
  return (
    <div
      style={{
        position: 'absolute', left: (1080 - width) / 2, top, width, textAlign: align,
        fontFamily: 'Fredoka, Baloo 2, sans-serif', fontWeight: 700, fontSize: size, lineHeight,
        color: textColor, letterSpacing: 1, opacity: 1 - exit, transform: `translate(${shakeX}px, ${-exit * 40}px)`,
        display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `${size * 0.12}px ${size * 0.25}px`,
      }}
    >
      {parts.flatMap((p, pi) => [
        p.nl ? <div key={`nl${pi}`} style={{flexBasis: '100%', height: 0}} /> : null,
        ...p.t.split(' ').map((w, wi) => {
          const i = idx++;
          const s = sp(frame, start + i * stagger, {damping: 10, stiffness: 170, mass: 0.6});
          const bar = p.hl ? ease(frame, start + i * stagger + 2, start + i * stagger + 9) : 0;
          return (
            <span
              key={`${pi}-${wi}`}
              style={{
                position: 'relative', display: 'inline-block', padding: p.hl ? `0 ${size * 0.12}px` : 0,
                transform: `translateY(${(1 - s) * 60}px) scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)`,
                opacity: Math.min(1, s * 1.5),
                textShadow: p.hl ? 'none' : glow || `0 5px 0 rgba(255,255,255,0.75)`,
              }}
            >
              {p.hl && (
                <span
                  style={{
                    position: 'absolute', left: 0, right: 0, top: '6%', bottom: '2%', background: C.orange,
                    borderRadius: size * 0.16, transform: `scaleX(${bar}) rotate(-1.5deg)`, transformOrigin: 'left center',
                    boxShadow: `6px 6px 0 ${C.navy}`, zIndex: -1,
                  }}
                />
              )}
              <span style={{position: 'relative', color: p.hl ? C.white : textColor, WebkitTextStroke: p.hl ? `2px ${C.navy}` : undefined}}>{w}</span>
            </span>
          );
        }),
      ])}
    </div>
  );
};

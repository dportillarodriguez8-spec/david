import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Audio, getRemotionEnvironment} from 'remotion';
import TL from './timeline.json';
import {Guy} from './Guy';

const FPS = 30;
const E = Easing.bezier(0.42, 0, 0.58, 1);
const XF = 14; // fotogramas de fundido cruzado

/** Movimientos de cámara: cada uno devuelve [escala, dx, dy, rotY] en función de p (0..1). */
const MOVES = {
  pushin: (p) => [1.0 + 0.14 * p, 0, 0, 0],
  pullout: (p) => [1.14 - 0.14 * p, 0, 0, 0],
  panR: (p) => [1.16, -50 + 100 * p, 0, 0],
  panL: (p) => [1.16, 50 - 100 * p, 0, 0],
  tiltU: (p) => [1.18, 0, 55 - 110 * p, 0],
  tiltD: (p) => [1.18, 0, -55 + 110 * p, 0],
  doczoom: (p) => [1.05 + 0.32 * p, 0, -6 * p, 0],
  parallax: (p) => [1.06 + 0.1 * p, -12 + 24 * p, 0, -2 + 4 * p],
  still: (p) => [1.03 + 0.03 * p, 0, 0, 0],
};

/** Un plano: fondo desenfocado (para fotos que no son 16:9) + imagen completa con movimiento. */
const Shot = ({s}) => {
  const f = useCurrentFrame();
  const len = s.frames;
  const p = interpolate(f, [0, len], [0, 1], {extrapolateRight: 'clamp', easing: E});
  const [sc, dx, dy, ry] = (MOVES[s.move] || MOVES.still)(p);
  const op = interpolate(f, [0, XF, len, len + XF], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const src = staticFile(`img/${s.file}`);
  const ar = s.w / s.h; const wide = ar > 1.6;
  const tone = s.archive ? 'sepia(0.25) contrast(1.05) brightness(0.95)' : 'saturate(0.82) contrast(1.04)';
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', perspective: 1400}}>
      {!wide && <Img src={src} style={{position: 'absolute', inset: -60, width: 2040, height: 1200, objectFit: 'cover', filter: `blur(38px) brightness(0.45) ${tone}`}} />}
      <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotateY(${ry}deg)`, transformOrigin: s.origin || '50% 50%'}}>
        <Img src={src} style={{width: 1920, height: 1080, objectFit: wide ? 'cover' : 'contain', filter: tone, boxShadow: wide ? 'none' : '0 30px 80px rgba(0,0,0,0.6)'}} />
      </AbsoluteFill>
      {s.recreation && <div style={{position: 'absolute', right: 40, top: 34, fontFamily: 'Inter', fontWeight: 600, fontSize: 22, letterSpacing: 3, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '6px 14px'}}>RECREACIÓN / ILUSTRACIÓN</div>}
      {s.caption && <div style={{position: 'absolute', right: 40, top: 34, fontFamily: 'Inter', fontWeight: 600, fontSize: 20, letterSpacing: 2, color: '#f3ead8', background: 'rgba(0,0,0,0.5)', padding: '6px 14px'}}>{s.caption}</div>}
      <div style={{position: 'absolute', right: 40, top: s.caption || s.recreation ? 80 : 30, fontFamily: 'Inter', fontSize: 15, color: 'rgba(255,255,255,0.6)', maxWidth: 900, textAlign: 'right', textShadow: '0 1px 6px rgba(0,0,0,0.9)'}}>{s.credit}</div>
    </AbsoluteFill>
  );
};

/** Tarjeta de capítulo: número, título y fecha. */
const Card = ({c}) => {
  const f = useCurrentFrame(); const len = c.frames;
  const op = interpolate(f, [0, 10, len - 12, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const ls = interpolate(f, [0, len], [6, 14]);
  return (
    <AbsoluteFill style={{background: '#070707', opacity: op, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 26, letterSpacing: 10, color: '#b89b6a'}}>{c.kicker}</div>
      <div style={{fontFamily: 'Cormorant', fontWeight: 700, fontSize: 112, letterSpacing: ls, color: '#f3ead8', marginTop: 10, textAlign: 'center', lineHeight: 1.05}}>{c.title}</div>
      <div style={{width: interpolate(f, [8, 40], [0, 380], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), height: 2, background: '#b89b6a', margin: '26px 0'}} />
      <div style={{fontFamily: 'Cormorant', fontStyle: 'italic', fontWeight: 600, fontSize: 44, color: '#d8cdb8'}}>{c.sub}</div>
    </AbsoluteFill>
  );
};

/** Rótulo de fecha y lugar (abajo a la izquierda). */
const Lower = ({l}) => {
  const f = useCurrentFrame(); const len = l.frames;
  const op = interpolate(f, [0, 15, len - 15, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = interpolate(f, [0, 20], [-30, 0], {extrapolateRight: 'clamp', easing: E});
  return (
    <div style={{position: 'absolute', left: 70, top: 60, opacity: op, transform: `translateX(${x}px)`, borderLeft: '3px solid #b89b6a', paddingLeft: 22}}>
      <div style={{fontFamily: 'Cormorant', fontWeight: 700, fontSize: 50, color: '#f3ead8', textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>{l.top}</div>
      <div style={{fontFamily: 'Inter', fontWeight: 400, fontSize: 26, letterSpacing: 2, color: '#e3d6bd', textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>{l.bottom}</div>
    </div>
  );
};

/** Frase destacada (subtítulo selectivo) o dato en pantalla. */
const Key = ({k}) => {
  const f = useCurrentFrame(); const len = k.frames;
  const op = interpolate(f, [0, 10, len - 10, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const big = k.style === 'big';
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: big ? 'center' : 'flex-end', paddingBottom: big ? 0 : 230, opacity: op}}>
      <div style={{fontFamily: big ? 'Cormorant' : 'Inter', fontWeight: big ? 700 : 600, fontSize: big ? 84 : 34, color: k.color || '#f3ead8', textAlign: 'center', maxWidth: 1500, lineHeight: 1.15, letterSpacing: big ? 2 : 1, textShadow: '0 3px 18px rgba(0,0,0,0.95)', background: big ? 'none' : 'rgba(0,0,0,0.45)', padding: big ? 0 : '10px 26px'}}>{k.text}</div>
    </AbsoluteFill>
  );
};

/** Narrador en pantalla: personaje con la boca sincronizada con la voz. */
const MOUTHS = ['flat', 'smile', 'open', 'o'];
const Narrator = () => {
  const f = useCurrentFrame();
  const m = +(TL.mouth[f] || 0);
  const talking = m > 0;
  const g = Math.sin(f / 23) * (talking ? 10 : 3);
  const card = TL.cards.some((c) => f >= c.start - 6 && f < c.start + c.frames + 6);
  const op = card ? 0 : 1;
  return (
    <div style={{position: 'absolute', left: 0, bottom: 0, width: 460, height: 560, opacity: op, transition: 'none'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 45% 85%, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 70%)'}} />
      <Guy who="narrador" id="nar" x={40} y={60} s={0.76} f={f} mouth={MOUTHS[m]} eyes={talking && f % 240 > 200 ? 'wide' : 'dot'} look={Math.sin(f / 97) * 0.4}
        arms={[14 + (talking ? g : 0), 10, -14 - (talking ? Math.sin(f / 31 + 1) * 16 : 0), -10 - (talking ? 30 + Math.sin(f / 19) * 20 : 0)]} />
    </div>
  );
};

/** Subtítulos: todo el guion narrado, en la parte inferior. */
const Sub = ({t}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 4, t.frames - 3, t.frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 470, right: 70, bottom: 56, display: 'flex', justifyContent: 'center', opacity: op}}>
      <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 40, lineHeight: 1.3, color: '#fff', textAlign: 'center', background: 'rgba(0,0,0,0.62)', padding: '8px 22px', borderRadius: 6, maxWidth: 1300}}>{t.text}</div>
    </div>
  );
};

/** Grano de película + viñeteado. */
const Grain = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /></filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Doc = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {TL.shots.map((s, i) => <Sequence key={`s${i}`} from={s.start} durationInFrames={s.frames + XF} name={`plano ${s.id}`}><Shot s={s} /></Sequence>)}
    <Grain />
    {TL.lowers.map((l, i) => <Sequence key={`l${i}`} from={l.start} durationInFrames={l.frames}><Lower l={l} /></Sequence>)}
    {TL.keys.map((k, i) => <Sequence key={`k${i}`} from={k.start} durationInFrames={k.frames}><Key k={k} /></Sequence>)}
    <Narrator />
    {TL.subs.map((t, i) => <Sequence key={`t${i}`} from={t.start} durationInFrames={t.frames}><Sub t={t} /></Sequence>)}
    {TL.cards.map((c, i) => <Sequence key={`c${i}`} from={c.start} durationInFrames={c.frames}><Card c={c} /></Sequence>)}
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('mix.wav')} />}
  </AbsoluteFill>
);

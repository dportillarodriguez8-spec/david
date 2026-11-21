import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Stick} from './Stick';
import {Defs, Sky, Grass, PrisonOut, Yard, Corridor, Cell, Bars, Office, Desk} from './Sets';
import {Cam, W, Pop, Bubble, Flash} from './Kit';

export const H = makeHelpers(TL);
export const yS = (s, g = 1560) => g - 780 * s;
export const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
/** Varios planos dentro de una frase: cortes en los fotogramas dados. */
export const Cuts = ({at, parts}) => {
  const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++;
  const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1];
  return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 6 && <Flash len={6} />}</>;
};
export const headOf = (x, s, who = 'preso') => ({x: x + 200 * s, y: yS(s) + ({preso: 398, director: 278, guardia: 308}[who]) * s});

// 0. Gancho: plano aéreo de la prisión → el director habla
export const C0 = () => { const k = 0; const L = H.sLen(k); return <Cuts at={[48]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.55, x: 540, y: 900, r: -4}, {t: 48, s: 0.95, x: 540, y: 1000, r: 0}]}><W><Defs /><PrisonOut f={f} /></W><Stick who="director" x={450} y={yS(0.5, 1300)} s={0.5} f={f} eyes="line" /></Cam>,
  ({f, g}) => <Cam keys={[{t: 0, s: 1.25, ...headOf(300, 1.1, 'director'), y: headOf(300, 1.1, 'director').y + 120}, {t: L - 48, s: 1.6, ...headOf(300, 1.1, 'director')}]}><W><Defs /><PrisonOut f={g} /></W><Stick who="director" x={300} y={yS(1.1)} s={1.1} f={g} eyes="sly" mouth={talk(k, g, 'smirk')} arms={[60, 100, -60, -100]} /></Cam>]} />; };

// 1. Levantó la prisión… recompensa
export const C1 = () => { const k = 1; const L = H.sLen(k); const rec = H.ev(k, 'recompensa'); return <Cuts at={[rec - 22]} parts={[
  ({f}) => { const x = -100 + f * 6; return <Cam keys={[{t: 0, s: 0.9, x: 300, y: 1150}, {t: rec, s: 0.9, x: 300 + rec * 6, y: 1150}]}><W><Defs /><PrisonOut f={f} /></W><Stick who="director" x={x} y={yS(0.8)} s={0.8} f={f} walk={f / 4} eyes="sly" mouth="smirk" arms={[20, 20, -20, -20]} /></Cam>; },
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 20, s: 1.5, x: 780, y: 1300}, {t: 80, s: 1.55, x: 780, y: 1300}]}><W><Defs /><Office f={f} /></W><Stick who="director" x={170} y={yS(1.0, 1500)} s={1.0} f={f} eyes="happy" mouth="grin" arms={[20, 20, -100, -40]} /><W><Desk money /></W></Cam><Pop text="¡RECOMPENSA!" at={4} y={250} color="#5BE35B" /></>]} />; };

// 2. Muros, puertas y guardias (tres cortes rápidos)
export const C2 = () => { const k = 2; const mu = H.ev(k, 'muros'), pu = H.ev(k, 'puertas'), gu = H.ev(k, 'guardias'); return <Cuts at={[pu - 4, gu - 4]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, x: 540, y: 1200, r: 6}, {t: 40, s: 1.4, x: 540, y: 700, r: 0}]}><W><Defs /><PrisonOut f={f} /></W></Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.5, x: 540, y: 1000}, {t: 40, s: 1.3, x: 540, y: 1050}]} shake={f < 14 && f > 6 ? 6 : 0}><W><Defs /><PrisonOut f={f} gate={1 - Math.min(1, f / 10)} /></W></Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 300, y: 1150}, {t: 60, s: 1.0, x: 700, y: 1150}]}><W><Defs /><Yard f={f} /></W>{[0, 1, 2, 3].map((i) => <Stick key={i} who="guardia" x={-200 + i * 300 + f * 4} y={yS(0.75)} s={0.75} f={f + i * 7} walk={(f + i * 5) / 4} eyes="line" arms={[20, 0, -20, 0]} />)}</Cam>]} />; };

// 3. Todos soñaban con escapar… ninguno lo conseguía
export const C3 = () => { const k = 3; const nin = H.ev(k, 'ninguno'); return <Cuts at={[nin - 8]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.15, x: 540, y: 1250}, {t: 60, s: 1.25, x: 540, y: 1200}]}><W><Defs /><Yard f={f} /></W>{[[60, 0.8], [380, 0.85], [700, 0.8]].map(([x, s], i) => <Stick key={i} who="otro" x={x} y={yS(s)} s={s} f={f + i * 9} eyes="line" mouth="frown" look={i - 1} arms={[150, 20, -150, -20]} />)}</Cam>,
  ({f}) => { const jump = Math.max(0, Math.sin(Math.min(1, f / 26) * Math.PI)) * 260; const fall = f > 26 ? Math.min(90, (f - 26) * 9) : 0; return <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1150}, {t: 40, s: 1.2, x: 540, y: 1250}]}><W><Defs /><Yard f={f} /></W><Stick who="otro" x={380} y={yS(0.9) - jump} s={0.9} f={f} eyes={fall ? 'wide' : 'angry'} mouth={fall ? 'o' : 'open'} arms={[160, 0, -160, 0]} tilt={fall} /></Cam>; }]} />; };

// 4. Llega él: bajito, mayor, despistado… y muy listo
export const C4 = () => { const k = 4; const el = H.ev(k, 'el'), li = H.ev(k, 'listo'); return <Cuts at={[el + 26]} parts={[
  ({f}) => { const x = 380 - 200 + Math.min(200, f * 4); return <><Cam keys={[{t: 0, s: 0.9, x: 540, y: 1050}, {t: 40, s: 1.2, x: 560, y: 1150}]}><W><Defs /><PrisonOut f={f} gate={Math.min(1, f / 12)} /></W><Stick who="preso" x={x} y={yS(0.7, 1300)} s={0.7} f={f} walk={f < 50 ? f / 4 : 0} eyes="line" mouth="smile" /></Cam><Pop text="¡ÉL!" at={el - 4} y={300} size={140} /></>; },
  ({f, g}) => <Cam keys={[{t: 0, s: 1.4, ...headOf(340, 1.1)}, {t: 90, s: 1.9, ...headOf(340, 1.1)}]}><W><Defs /><Corridor f={g} /></W><Stick who="preso" x={340} y={yS(1.1)} s={1.1} f={g} eyes={g < li ? 'line' : 'sly'} mouth={g < li ? 'flat' : 'smirk'} look={g < li ? Math.sin(g / 10) : 0.6} arms={[15, 10, -15, -10]} /></Cam>]} />; };

// 5. Los demás se desesperan; él, tan tranquilo, chincha al guardia
export const C5 = () => { const k = 5; const tr = H.ev(k, 'tranquilo'), gu = H.ev(k, 'guardia5'); return <Cuts at={[tr - 14, gu - 10]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1200}, {t: 50, s: 1.4, x: 540, y: 1150}]}><W><Defs /><Cell f={f} /></W><Stick who="otro" x={300} y={yS(1.0)} s={1.0} f={f} eyes="closed" mouth="open" arms={[165, 30, -165, -30]} tilt={Math.sin(f / 4) * 4} /><W><Bars /></W></Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 420, y: 1300}, {t: 60, s: 1.2, x: 420, y: 1300}]}><W><Defs /><Cell f={f} /></W><g /><div style={{position: 'absolute', left: 140, top: 900, transform: 'rotate(-90deg)', transformOrigin: '200px 400px'}}><Stick who="preso" x={0} y={0} s={0.9} f={f} eyes="closed" mouth="smile" arms={[170, 60, -170, -60]} /></div></Cam>,
  ({f}) => { const poke = Math.max(0, Math.sin(f / 4)) * 40; return <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 50, s: 1.1, x: 540, y: 1150}]}><W><Defs /><Corridor f={f} /></W><Stick who="preso" x={60} y={yS(0.85)} s={0.85} f={f} eyes="sly" mouth="grin" arms={[15, 10, -80 - poke * 0.4, -10]} look={1} /><Stick who="guardia" x={560} y={yS(0.95)} s={0.95} f={f} eyes={f % 30 < 15 ? 'angry' : 'line'} mouth="frown" look={-1} tilt={-poke * 0.08} /></Cam>; }]} />; };

// 6. "Oiga, ¿estas llaves son suyas?"
export const C6 = () => { const k = 6; const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.05, x: 380, y: 1150}, {t: L, s: 1.35, ...headOf(140, 1.05)}]}>
    <W><Defs /><Corridor f={0} /></W>
    <Stick who="preso" x={140} y={yS(1.05)} s={1.05} f={useCurrentFrame()} eyes="sly" mouth={talk(k, useCurrentFrame(), 'smirk')} arms={[15, 10, -110, -30]} prop="keys" look={1} />
    <Stick who="guardia" x={700} y={yS(1.2)} s={1.2} f={useCurrentFrame()} eyes="line" mouth="flat" look={-1} blur={2} />
  </Cam><Bubble text="¿Estas llaves son suyas?" at={2} x={80} y={330} w={620} /></>); };

// 7. "¡Devuélvamelas ahora mismo!"
export const C7 = () => { const k = 7; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.3, ...headOf(300, 1.15, 'guardia')}, {t: 10, s: 1.75, ...headOf(300, 1.15, 'guardia')}, {t: 60, s: 1.8, ...headOf(300, 1.15, 'guardia')}]} shake={f < 20 ? 7 : 2}>
    <W><Defs /><Corridor f={f} /></W>
    <Stick who="guardia" x={300} y={yS(1.15)} s={1.15} f={f} eyes="angry" mouth={talk(k, f, 'open')} arms={[150, 20, -150, -20]} />
  </Cam>); };

// 8. El director se reía de él
export const C8 = () => { const k = 8; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: H.sLen(k), s: 1.2, x: 500, y: 1100}]}>
    <W><Defs /><Office f={f} /></W>
    <Stick who="director" x={300} y={yS(1.05, 1500)} s={1.05} f={f} eyes="happy" mouth="grin" arms={[60 + Math.sin(f / 3) * 10, 90, -60 - Math.sin(f / 3) * 10, -90]} tilt={Math.sin(f / 3) * 3} />
    <W><Desk money={false} /></W>
  </Cam>); };

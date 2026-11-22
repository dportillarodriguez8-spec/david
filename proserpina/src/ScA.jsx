import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Stick} from '../../carcel/src/Stick';
import {Defs, Meadow, Underworld, Olympus} from './World';
import {Cam, W, Pop, Bubble, Flash} from './Kit';

export const H = makeHelpers(TL);
export const yS = (s, g = 1560) => g - 780 * s;
export const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
export const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 6 && <Flash len={6} />}</>; };
const HEAD = {preso: 398, director: 278, guardia: 308, proserpina: 308};
export const head = (x, s, who, g = 1560) => ({x: x + 200 * s, y: yS(s, g) + HEAD[who] * s});
// reparto con vestuario (mismos modelos)
export const Pluton = (p) => <Stick who="preso" outfit="pluton" {...p} />;
export const Ceres = (p) => <Stick who="director" outfit="ceres" {...p} />;
export const Mercurio = (p) => <Stick who="guardia" outfit="mercurio" {...p} />;
export const Pros = (p) => <Stick who="proserpina" {...p} />;
const Tears = ({x, y, f}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>{[0, 1].map((i) => { const t = ((f / 12) + i * 0.5) % 1; return <g key={i}><path d={`M${x - 70 + i * 140} ${y + t * 120} q-10 18 0 26 q10 -8 0 -26 Z`} fill="#6EC8FF" stroke="#151515" strokeWidth={3} opacity={1 - t} /></g>; })}</svg>;

// 0. Gancho
export const P0 = () => { const k = 0; const tr = H.ev(k, 'triste0'); return <Cuts at={[90, tr - 16]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 0.85, x: 540, y: 950}, {t: 90, s: 1.05, x: 540, y: 1200}]}><W><Defs /><Meadow f={f} /></W></Cam><Pop text="¿POR QUÉ EXISTE" at={-8} y={250} size={92} color="#fff" rot={0} /><Pop text="EL INVIERNO?" at={-4} y={350} size={110} rot={0} /></>,
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: 50, s: 1.6, ...head(340, 0.9, 'preso')}]}><W><Defs /><Meadow f={f + 90} /></W><Pluton x={340} y={yS(0.9)} s={0.9} f={f} eyes="sly" mouth="smirk" arms={[15, 10, -60, -100]} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.3, ...head(320, 1.0, 'director')}, {t: 70, s: 1.7, ...head(320, 1.0, 'director')}]}><W><Defs /><Meadow f={f} w={0.7} /></W><Ceres x={320} y={yS(1.0)} s={1.0} f={f} eyes="closed" mouth="frown" arms={[130, 70, -130, -70]} /></Cam><Tears x={540} y={760} f={f} /><Pop text="¡UNA MADRE TRISTE!" at={4} y={260} size={90} color="#6EC8FF" /></>]} />; };

// 1. Proserpina, hija de Ceres, entre flores
export const P1 = () => { const k = 1; const ce = H.ev(k, 'ceres1'); return <Cuts at={[ce - 6]} parts={[
  ({f}) => { const x = -40 + f * 3; return <><Cam keys={[{t: 0, s: 1.1, x: 300, y: 1200}, {t: 90, s: 1.1, x: 300 + 270, y: 1200}]}><W><Defs /><Meadow f={f} /></W><Pros x={x} y={yS(0.9)} s={0.9} f={f} walk={f / 5} eyes="happy" mouth="smile" look={1} arms={[30, 20, -30, -20]} /></Cam><Pop text="PROSERPINA" at={6} y={260} size={100} color="#FF9CC0" rot={-3} /></>; },
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1200}, {t: 80, s: 1.15, x: 560, y: 1250}]}><W><Defs /><Meadow f={f + 90} /></W><Ceres x={520} y={yS(1.0)} s={1.0} f={f} eyes="happy" mouth="grin" arms={[150, 20, -40, -60]} look={-1} /><Pros x={120} y={yS(0.8)} s={0.8} f={f} eyes="happy" mouth="smile" look={1} arms={[20, 10, -110, -10]} /></Cam><Pop text="CERES, DIOSA DE LA AGRICULTURA" at={4} y={240} size={64} color="#FFD43B" rot={0} /></>]} />; };

// 2. Recogía flores… la tierra se abrió
export const P2 = () => { const k = 2; const ab = H.ev(k, 'abrio'); return <Cuts at={[ab - 6]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, ...head(380, 0.9, 'proserpina'), y: 1350}, {t: 60, s: 1.7, x: 560, y: 1380}]}><W><Defs /><Meadow f={f} /></W><Pros x={380} y={yS(0.9)} s={0.9} f={f} eyes="happy" mouth="smile" tilt={18} arms={[20, 10, -150, -20]} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: 30, s: 0.95, x: 540, y: 1300}]} shake={Math.max(0, 14 - f * 0.4)}><W><Defs /><Meadow f={f} crack={Math.min(1, f / 10)} /></W><Pros x={120} y={yS(0.8)} s={0.8} f={f} eyes="wide" mouth="o" arms={[150, 10, -150, -10]} look={1} /></Cam><Pop text="¡CRAAAC!" at={2} y={300} size={130} color="#FF5A4E" /></>]} />; };

// 3. Plutón: "¡Tú te vienes conmigo al inframundo!"
export const P3 = () => { const k = 3; const f = useCurrentFrame(); const rise = Math.min(1, f / 14); return (
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1250}, {t: 14, s: 1.45, ...head(360, 1.0, 'preso')}, {t: H.sLen(k), s: 1.55, ...head(360, 1.0, 'preso')}]}>
    <W><Defs /><Meadow f={f + 200} crack={1} /></W>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1520, overflow: 'hidden'}}><Pluton x={360} y={yS(1.0) + (1 - rise) * 600} s={1.0} f={f} eyes="angry" mouth={talk(k, f, 'grin')} arms={[20, 10, -110, -10]} /></div>
  </Cam>); };

// 4. Se la llevó a su reino bajo tierra (bajada al inframundo)
export const P4 = () => { const k = 4; const re = H.ev(k, 'reino'); return <Cuts at={[re - 14]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1300}, {t: 50, s: 1.4, x: 540, y: 1700}]}><W><Defs /><Meadow f={f + 240} crack={1} /></W><Pluton x={300 + f * 2} y={yS(0.9) + f * 6} s={0.9} f={f} eyes="sly" mouth="smirk" arms={[20, 10, -70, -40]} /><Pros x={480 + f * 2} y={yS(0.8) + f * 6} s={0.8} f={f} eyes="wide" mouth="o" arms={[160, 10, -160, -10]} tilt={10} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.6, x: 540, y: 500}, {t: 50, s: 1.0, x: 540, y: 1150}]} bg="#170F2A"><W><Defs /><Underworld f={f} /></W><Pluton x={300} y={yS(0.75, 1500)} s={0.75} f={f} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} /><Pros x={560} y={yS(0.7, 1500)} s={0.7} f={f} eyes="wide" mouth="frown" look={-1} /></Cam><Pop text="EL INFRAMUNDO" at={8} y={260} size={100} color="#7FFFE0" rot={0} /></>]} />; };

// 5. Ceres la buscó por todas partes (corre por el campo)
export const P5 = () => { const k = 5; const f = useCurrentFrame(); const x = -200 + f * 9; return (
  <Cam keys={[{t: 0, s: 1.0, x: 300, y: 1200}, {t: H.sLen(k), s: 1.0, x: 300 + H.sLen(k) * 9, y: 1200}]}>
    <W><Defs /><Meadow f={f} w={0.15} /></W>
    <Ceres x={x} y={yS(0.95)} s={0.95} f={f} walk={f / 2.5} eyes="wide" mouth="o" look={Math.sin(f / 6)} arms={[60, 40, -60, -40]} />
  </Cam>); };

// 6. "¡Proserpina! ¿Dónde estás?"
export const P6 = () => { const k = 6; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...head(320, 1.0, 'director')}, {t: H.sLen(k), s: 1.9, ...head(320, 1.0, 'director')}]} shake={2}>
    <W><Defs /><Meadow f={f + 300} w={0.25} /></W>
    <Ceres x={320} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'open')} arms={[140, 100, -140, -100]} />
  </Cam><Tears x={540} y={820} f={f} /></>); };

// 7. Tan triste que dejó de cuidar los campos
export const P7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const w = 0.25 + (f / L) * 0.25; return (<>
  <Cam keys={[{t: 0, s: 1.5, x: 540, y: 1300}, {t: L, s: 1.0, x: 540, y: 1150}]}>
    <W><Defs /><Meadow f={f} w={w} /></W>
    <Ceres x={330} y={yS(0.8) - 60} s={0.8} f={f} sit eyes="closed" mouth="frown" arms={[150, 90, -150, -90]} />
  </Cam><Tears x={540} y={1060} f={f} /></>); };

import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Stick, K} from '../../carcel/src/Stick';
import {PDefs, Shark, Trilobite, SeaScorpion, Orthocone, OldSea, DeepSea, BarrenLand, Forest, Holo, Warp, FirstTree} from './Prehistory';
import {Cam, W, Pop, Bubble, Flash} from './Kit';

export const H = makeHelpers(TL);
export const yS = (s, g = 1560) => g - 780 * s;
export const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
export const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 6 && <Flash len={6} />}</>; };
const HEAD = {preso: 398, director: 278, guardia: 308};
export const head = (x, s, who, g = 1560) => ({x: x + 200 * s, y: yS(s, g) + HEAD[who] * s});
export const Prota = (p) => <Stick who="preso" outfit="visitante" {...p} />;
export const Bigote = (p) => <Stick who="director" outfit="cientifico" {...p} />;
export const Guardia = (p) => <Stick who="guardia" {...p} />;
export const Tag = ({text, at = 0, f, color = '#FFD43B'}) => f < at ? null : <div style={{position: 'absolute', left: 40, top: 150, transform: `scale(${Math.min(1, (f - at) / 6)}) rotate(-3deg)`, transformOrigin: 'left top', background: color, border: `6px solid ${K}`, borderRadius: 16, padding: '6px 22px', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 46, color: K, zIndex: 40}}>{text}</div>;

// 0. Gancho: tiburón hacia la cámara
export const P0 = () => { const f = useCurrentFrame(); const L = H.sLen(0); const p = f / L; return (<>
  <Cam keys={[{t: 0, s: 1, x: 540, y: 960}, {t: L, s: 1.1, x: 540, y: 960}]} bg="#04162E"><W><PDefs /><DeepSea f={f} /><Shark x={540 - 160 * (1 - p)} y={980} s={0.9 + p * 1.8} f={f} rot={-8} mouth={p > 0.6 ? 1 : 0} /></W></Cam>
  <Pop text="¡TIBURONES ANTES" at={-8} y={240} size={100} color="#fff" rot={0} /><Pop text="QUE LOS ÁRBOLES!" at={-2} y={350} size={100} color="#5BE35B" rot={0} /></>); };

// 1. Paseo por el bosque y aparece el holograma
export const P1 = () => { const k = 1; const ar = H.ev(k, 'arb1'); const f = useCurrentFrame(); const x = -120 + Math.min(f, ar) * 5; const on = Math.min(1, Math.max(0, (f - 30) / 10)); return (
  <Cam keys={[{t: 0, s: 1.0, x: 300, y: 1150}, {t: ar, s: 1.0, x: 300 + ar * 5, y: 1150}, {t: H.sLen(k), s: 1.1, x: 420 + ar * 5, y: 1050}]} bg="#3C9BEA">
    <W><PDefs /><Forest f={f} /><Holo x={x + 520} y={760} f={f} on={on}><Shark x={-40} y={0} s={0.55} f={f} /></Holo></W>
    <Prota x={x} y={yS(0.95)} s={0.95} f={f} walk={f < ar ? f / 4 : 0} eyes={f < 34 ? 'line' : 'wide'} mouth={f < 34 ? 'smile' : 'o'} look={1} />
  </Cam>); };

// 2. "¡Eso no puede ser verdad!" (reacción de los tres)
export const P2 = () => { const k = 2; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 10, s: 1.5, ...head(380, 0.95, 'preso')}, {t: H.sLen(k), s: 1.6, ...head(380, 0.95, 'preso')}]} shake={2} bg="#3C9BEA">
    <W><PDefs /><Forest f={f + 160} /></W>
    <Bigote x={-60} y={yS(0.95)} s={0.95} f={f} eyes="wide" mouth="o" look={1} />
    <Prota x={380} y={yS(0.95)} s={0.95} f={f} eyes="wide" mouth={talk(k, f, 'open')} arms={[150, 30, -150, -30]} />
    <Guardia x={760} y={yS(0.95)} s={0.95} f={f} eyes="wide" mouth="open" look={-1} tilt={-6} />
  </Cam>); };

// 3. "Pues lo es. Viajemos al pasado." → túnel del tiempo
export const P3 = () => { const k = 3; const pa = H.ev(k, 'pasado'); return <Cuts at={[pa - 2]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.3, ...head(300, 1.0, 'director')}, {t: 40, s: 1.5, ...head(300, 1.0, 'director')}]} bg="#3C9BEA"><W><PDefs /><Forest f={f + 200} /><Holo x={880} y={700} f={f}><Shark x={-40} y={0} s={0.55} f={f} /></Holo></W><Bigote x={300} y={yS(1.0)} s={1.0} f={f} eyes="sly" mouth={talk(k, f, 'smirk')} arms={[15, 10, -110, -20]} look={1} /></Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960, r: 0}, {t: 60, s: 1.4, x: 540, y: 960, r: 0}]} bg="#0B0620"><W><Warp f={f} label="-400.000.000" /></W></Cam>]} />; };

// 4. Océano prehistórico: trilobites, escorpiones marinos…
export const P4 = () => { const k = 4; const tr = H.ev(k, 'trilo'), es = H.ev(k, 'escorp'); const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.4, x: 540, y: 700}, {t: 40, s: 1.0, x: 540, y: 1100}, {t: tr, s: 1.0, x: 540, y: 1150}, {t: tr + 12, s: 1.7, x: 360, y: 1500}, {t: es - 6, s: 1.6, x: 360, y: 1500}, {t: es + 6, s: 1.2, x: 700, y: 1100}, {t: H.sLen(k), s: 1.25, x: 760, y: 1080}]} bg="#1F6E78">
    <W><PDefs /><OldSea f={f} />
      {[[300, 1520, 1.0, -10], [520, 1570, 0.8, 15], [120, 1590, 0.7, 40]].map(([x, y, s, r], i) => <Trilobite key={i} x={x} y={y} s={s} f={f + i * 20} rot={r} />)}
      <SeaScorpion x={700} y={1150} s={1.4} f={f} />
      <Orthocone x={120} y={700} s={1.1} f={f} />
    </W>
  </Cam>
  <Tag text="HACE +400 MILLONES DE AÑOS" at={10} f={f} />
  <Pop text="TRILOBITES" at={tr} y={1380} size={80} color="#F2A33A" rot={-3} until={es - 6} />
  <Pop text="ESCORPIONES MARINOS" at={es} y={1380} size={72} color="#FF8A5B" rot={3} /></>); };

// 5. …y entre ellos ya nadaban los antepasados de los tiburones
export const P5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.2, x: 300, y: 1000}, {t: L, s: 1.2, x: 300 + L * 7, y: 940}]} bg="#1F6E78">
    <W><PDefs /><OldSea f={f + 200} /><Shark x={100 + f * 7} y={1000} s={0.95} f={f} old /><Trilobite x={300 + L * 3} y={1560} s={0.5} f={f} /></W>
  </Cam>
  <Pop text="LOS PRIMEROS TIBURONES" at={4} y={260} size={84} color="#5BE35B" rot={-2} /></>); };

// 6. En tierra: ni un solo bosque, solo plantas diminutas y hongos gigantes
export const P6 = () => { const k = 6; const bo = H.ev(k, 'bosque6'), ho = H.ev(k, 'hongos'); const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.6, x: 540, y: 1700}, {t: 24, s: 1.0, x: 540, y: 1100}, {t: ho - 6, s: 1.0, x: 540, y: 1150}, {t: ho + 8, s: 1.5, x: 80, y: 1150}, {t: H.sLen(k), s: 1.55, x: 80, y: 1100}]} bg="#E9A86A">
    <W><PDefs /><BarrenLand f={f} /></W>
    {[['preso', 320], ['director', 560], ['guardia', 780]].map(([w, x], i) => <Stick key={w} who={w} outfit={w === 'preso' ? 'visitante' : w === 'director' ? 'cientifico' : undefined} x={x} y={yS(0.55, 1500)} s={0.55} f={f + i * 9} eyes="wide" mouth="o" look={-1} />)}
  </Cam>
  <Pop text="¡NI UN BOSQUE!" at={bo - 2} y={260} size={110} color="#FF5A4E" until={ho - 8} />
  <Pop text="HONGOS GIGANTES" at={ho} y={260} size={96} color="#F2D9A0" rot={3} /></>); };

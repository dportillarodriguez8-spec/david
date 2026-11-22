import React from 'react';
import {useCurrentFrame, AbsoluteFill} from 'remotion';
import {Defs, Meadow, Underworld, Olympus} from './World';
import {Cam, W, Pop, Bubble, Flash} from './Kit';
import {H, yS, talk, Cuts, head, Pluton, Ceres, Mercurio, Pros} from './ScA';

// 8. Las flores desaparecen, los árboles pierden las hojas… la Tierra se congela
export const P8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const co = H.ev(k, 'congelo'); const w = 0.5 + Math.min(1, f / co) * 0.5; return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1250, r: -3}, {t: L, s: 0.9, x: 540, y: 1050, r: 0}]} shake={f > co && f < co + 12 ? 6 : 0} bg="#5C6478">
    <W><Defs /><Meadow f={f} w={w} /></W>
  </Cam><Pop text="¡INVIERNO!" at={co} y={300} size={140} color="#BFE6FF" /></>); };

// 9. Llega Mercurio corriendo (alas en los pies)
export const P9 = () => { const k = 9; const f = useCurrentFrame(); const x = -260 + f * 12; return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 260, y: 1200}, {t: H.sLen(k), s: 1.0, x: 260 + H.sLen(k) * 12, y: 1200}]} bg="#5C6478">
    <W><Defs /><Meadow f={f} w={1} /></W>
    <Mercurio x={x} y={yS(0.95) - Math.abs(Math.sin(f / 3)) * 30} s={0.95} f={f} walk={f / 2} eyes="wide" mouth="open" arms={[70, 50, -70, -50]} look={1} />
  </Cam><Pop text="MERCURIO" at={6} y={270} size={110} color="#FFD43B" /></>); };

// 10. "¡Mensaje urgente!" … y resbala en el hielo
export const P10 = () => { const k = 10; const ur = H.ev(k, 'urgente'); return <Cuts at={[ur + 8]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.3, ...head(320, 1.0, 'guardia')}, {t: 30, s: 1.6, ...head(320, 1.0, 'guardia')}]} bg="#5C6478"><W><Defs /><Meadow f={f} w={1} /></W><Mercurio x={320} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'open')} arms={[150, 30, -110, -20]} /></Cam>,
  ({f, g}) => { const fall = Math.min(1, f / 10); return <><Cam keys={[{t: 0, s: 1.1, x: 540, y: 1250}, {t: 50, s: 1.15, x: 540, y: 1300}]} shake={f > 8 && f < 18 ? 8 : 0} bg="#5C6478"><W><Defs /><Meadow f={g} w={1} /></W><Mercurio x={360 + fall * 80} y={yS(1.0)} s={1.0} f={g} eyes={fall < 1 ? 'wide' : 'closed'} mouth={talk(k, g, 'o')} arms={[160, 20, -160, -20]} tilt={-fall * 85} /></Cam><Pop text="¡PATAPLÁN!" at={8} y={300} size={120} color="#fff" /><Bubble text="¡Los dioses quieren un acuerdo!" at={14} x={100} y={460} w={720} /></>; }]} />; };

// 11. El acuerdo en el palacio de los dioses
export const P11 = () => { const k = 11; const ma = H.ev(k, 'madre'), inf = H.ev(k, 'infra11'); const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 0.7, x: 540, y: 700}, {t: 30, s: 1.0, x: 540, y: 1150}, {t: L, s: 1.08, x: 540, y: 1180}]} bg="#FFE9C8">
    <W><Defs /><Olympus f={f} /></W>
    <Ceres x={-40} y={yS(0.85, 1500)} s={0.85} f={f} eyes={f > ma ? 'happy' : 'line'} mouth={f > ma ? 'grin' : 'flat'} look={1} arms={[20, 10, -60, -60]} />
    <Pros x={360} y={yS(0.75, 1500)} s={0.75} f={f} eyes="dot" mouth="smile" look={f < inf ? -1 : 1} />
    <Pluton x={700} y={yS(0.75, 1500)} s={0.75} f={f} eyes={f > inf ? 'happy' : 'line'} mouth={f > inf ? 'grin' : 'frown'} look={-1} arms={[15, 10, -15, -10]} />
  </Cam>
  <Pop text="CON SU MADRE" at={ma - 4} y={230} size={84} color="#FFD43B" rot={-3} until={inf - 6} />
  <Pop text="EN EL INFRAMUNDO" at={inf - 4} y={230} size={84} color="#7FFFE0" rot={3} /></>); };

// 12. Volvía → florecía; se marchaba → frío (cambio de invierno a primavera y vuelta)
export const P12 = () => { const k = 12; const fl = H.ev(k, 'florecia'), fr = H.ev(k, 'frio'); return <Cuts at={[fr - 16]} parts={[
  ({f}) => { const w = 1 - Math.min(1, f / Math.max(10, fl)); return <><Cam keys={[{t: 0, s: 1.1, x: 540, y: 1200}, {t: 80, s: 1.25, x: 540, y: 1280}]}><W><Defs /><Meadow f={f} w={w} /></W><Ceres x={180} y={yS(0.9)} s={0.9} f={f} eyes="happy" mouth="grin" arms={[90, 30, -150, -20]} look={1} /><Pros x={540} y={yS(0.8)} s={0.8} f={f} eyes="happy" mouth="grin" arms={[140, 20, -40, -10]} look={-1} /></Cam><Pop text="¡PRIMAVERA!" at={fl - 4} y={260} size={120} color="#FF9CC0" /></>; },
  ({f}) => { const w = Math.min(1, f / 30); return <><Cam keys={[{t: 0, s: 1.25, x: 540, y: 1280}, {t: 50, s: 1.0, x: 540, y: 1150}]} bg="#5C6478"><W><Defs /><Meadow f={f + 100} w={w} /></W><Ceres x={180} y={yS(0.9)} s={0.9} f={f} eyes="closed" mouth="frown" arms={[20, 10, -20, -10]} /></Cam><Pop text="…Y LLEGA EL FRÍO" at={6} y={260} size={96} color="#BFE6FF" /></>; }]} />; };

// 13. Así nacieron las estaciones: el paisaje recorre las cuatro estaciones mientras la cámara gira alrededor
export const P13 = () => { const k = 13; const f = useCurrentFrame(); const L = H.sLen(k); const p = f / L;
  const seq = [0, 0.04, 0.45, 1]; const i = Math.min(3, Math.floor(p * 4)); const t = p * 4 - i; const prev = i ? seq[i - 1] : 0; const w = prev + (seq[i] - prev) * Math.min(1, t * 2.5);
  const names = [['PRIMAVERA', '#FF9CC0'], ['VERANO', '#FFD43B'], ['OTOÑO', '#F2A33A'], ['INVIERNO', '#BFE6FF']];
  return (<>
    <Cam keys={[{t: 0, s: 1.3, x: 300, y: 1150, r: -6}, {t: L / 2, s: 1.05, x: 540, y: 1100, r: 0}, {t: L, s: 1.3, x: 780, y: 1150, r: 6}]}><W><Defs /><Meadow f={f} w={w} /></W></Cam>
    {names.map(([n, c], j) => <Pop key={n} text={n} at={Math.round((j / 4) * L) + 2} until={Math.round(((j + 1) / 4) * L) - 1} y={300} size={120} color={c} rot={j % 2 ? 3 : -3} />)}
  </>); };

// 14. Plutón a cámara: "¡Yo solo quería un reino tranquilo!"
export const P14 = () => { const k = 14; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.2, ...head(340, 1.0, 'preso', 1500)}, {t: H.sLen(k), s: 1.7, ...head(340, 1.0, 'preso', 1500)}]} bg="#170F2A">
    <W><Defs /><Underworld f={f} /></W>
    <Pluton x={340} y={yS(1.0, 1500)} s={1.0} f={f} eyes="sad" mouth={talk(k, f, 'frown')} arms={[100, 60, -100, -60]} />
  </Cam>); };

// 15. Final: "¡ya sabes a quién echarle la culpa!" + llamada a la acción
export const P15 = () => { const k = 15; const cu = H.ev(k, 'culpa'); return <Cuts at={[cu - 20]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.95, x: 540, y: 1150}, {t: 80, s: 1.1, x: 540, y: 1200}]} bg="#5C6478"><W><Defs /><Meadow f={f} w={1} /></W><Ceres x={40} y={yS(0.85)} s={0.85} f={f} eyes="closed" mouth="frown" arms={[130, 70, -130, -70]} /><Mercurio x={560} y={yS(0.85)} s={0.85} f={f} eyes="wide" mouth="o" arms={[20, 0, -20, 0]} tilt={Math.sin(f / 4) * 10} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.4, ...head(380, 0.9, 'preso')}, {t: 20, s: 1.0, x: 540, y: 1200}, {t: 120, s: 0.95, x: 540, y: 1180}]} bg="#5C6478"><W><Defs /><Meadow f={f + 100} w={1} /></W><Pluton x={380} y={yS(0.9)} s={0.9} f={f} eyes="sly" mouth="grin" arms={[15, 10, -100, -10]} look={1} /><Mercurio x={720} y={yS(0.8)} s={0.8} f={f} eyes="closed" mouth="o" tilt={-Math.min(1, f / 10) * 85} /></Cam><Pop text="¡DALE LIKE Y SUSCRÍBETE" at={6} y={220} size={84} color="#fff" rot={0} /><Pop text="PARA MÁS MITOS!" at={12} y={320} size={96} color="#FFD43B" rot={0} /></>]} />; };

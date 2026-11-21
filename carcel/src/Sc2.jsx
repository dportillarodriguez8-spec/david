import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Stick} from './Stick';
import {Defs, PrisonOut, Corridor, Cell, Bars, Office, Desk, Closet, Outside} from './Sets';
import {Cam, W, Pop, Bubble} from './Kit';
import {H, yS, talk, Cuts, headOf} from './Sc1';

// 9. "Ese viejo no saldrá de aquí jamás."
export const C9 = () => { const k = 9; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.2, ...headOf(380, 1.1, 'director'), y: headOf(380, 1.1, 'director').y + 200}, {t: H.sLen(k), s: 1.7, ...headOf(380, 1.1, 'director')}]}>
    <W><Defs /><Office f={f} /></W>
    <Stick who="director" x={380} y={yS(1.1, 1500)} s={1.1} f={f} eyes="sly" mouth={talk(k, f, 'smirk')} arms={[20, 10, -115, -10]} look={1} />
  </Cam>); };

// 10. Una noche… la celda apareció vacía
export const C10 = () => { const k = 10; const va = H.ev(k, 'vacia'); return <Cuts at={[va - 18]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.75, x: 540, y: 900}, {t: va, s: 1.0, x: 540, y: 1000}]} bg="#0E1838"><W><Defs /><PrisonOut f={f} night /></W></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: 14, s: 1.7, x: 380, y: 1380}, {t: 80, s: 1.75, x: 380, y: 1380}]} bg="#0E1838"><W><Defs /><Cell f={f} night /></W></Cam><Pop text="¡VACÍA!" at={14} y={320} size={150} color="#FF5A4E" /></>]} />; };

// 11. "¿¡Dónde se ha metido!?"
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const a = Math.PI + Math.sin(f / 6) * 0.6; return (
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1150}, {t: 8, s: 1.45, ...headOf(560, 1.0, 'guardia')}, {t: 60, s: 1.5, ...headOf(560, 1.0, 'guardia')}]} shake={3} bg="#1A2140">
    <W><Defs /><Corridor f={f} night beam={{x: 600, y: 1150, a}} /></W>
    <Stick who="guardia" x={560} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'o')} arms={[20, 10, -100, -10]} prop="flash" look={Math.sin(f / 6)} />
  </Cam>); };

// 12. Lo buscó: debajo de la cama, detrás de la puerta… ¡hasta en un armario!
export const C12 = () => { const k = 12; const ca = H.ev(k, 'cama'), pu = H.ev(k, 'puerta'), ar = H.ev(k, 'armario'); return <Cuts at={[ca - 6, pu - 6, ar - 8]} parts={[
  ({f}) => { const x = -150 + f * 9; return <Cam keys={[{t: 0, s: 1.0, x: 360, y: 1150}, {t: 40, s: 1.0, x: 720, y: 1150}]} bg="#1A2140"><W><Defs /><Corridor f={f} night beam={{x: x + 260, y: 1150, a: 0}} /></W><Stick who="guardia" x={x} y={yS(0.9)} s={0.9} f={f} walk={f / 3} eyes="wide" mouth="o" arms={[20, 10, -90, 0]} prop="flash" look={1} /></Cam>; },
  ({f}) => <Cam keys={[{t: 0, s: 1.3, x: 420, y: 1350}, {t: 40, s: 1.4, x: 420, y: 1380}]} bg="#1C2448"><W><Defs /><Cell f={f} night /></W><Stick who="guardia" x={560} y={yS(0.85, 1500)} s={0.85} f={f} eyes="wide" mouth="o" arms={[100, 0, -60, 0]} prop="flash" tilt={-48 - Math.sin(f / 5) * 4} look={-1} /></Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.2, x: 540, y: 1150}, {t: 40, s: 1.3, x: 540, y: 1150}]} bg="#1C2448"><W><Defs /><Cell f={f} night bed={false} /><g transform={`translate(${200 - Math.min(1, f / 8) * 260} 0)`}><rect x={-40} y={300} width={300} height={1200} fill="#5E3A1E" stroke="#151515" strokeWidth={6} /></g></W><Stick who="guardia" x={330} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth="open" arms={[20, 0, -60, -20]} look={-1} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1100}, {t: 10, s: 1.25, x: 540, y: 1050}, {t: 60, s: 1.3, x: 540, y: 1050}]} bg="#1C2448"><W><Defs /><rect x={-800} y={-800} width={2700} height={3400} fill="#2A3460" /><Closet open={Math.min(1, f / 8)} /></W><Stick who="guardia" x={80} y={yS(0.95)} s={0.95} f={f} eyes="wide" mouth="o" arms={[20, 0, -100, -10]} look={1} /></Cam><Pop text="¿¡EN EL ARMARIO!?" at={6} y={250} size={92} color="#FFD43B" /></>]} />; };

// 13. Y a la mañana siguiente…
export const C13 = () => { const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 300}, {t: H.sLen(13), s: 1.0, x: 540, y: 1000}]}><W><Defs /><Outside f={f} /></W></Cam>); };

// 14. Fuera, en un banco… comiéndose un bocadillo
export const C14 = () => { const k = 14; const bo = H.ev(k, 'bocadillo'); return <Cuts at={[bo - 18]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.9, x: 540, y: 1100}, {t: 80, s: 1.3, x: 560, y: 1350}]}><W><Defs /><Outside f={f} /></W><Stick who="preso" x={380} y={yS(0.7, 1640) - 70} s={0.7} f={f} sit eyes="happy" mouth="smile" arms={[15, 10, -60, -60]} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.6, ...headOf(380, 0.7), y: yS(0.7, 1640) - 70 + 398 * 0.7}, {t: 80, s: 1.9, x: headOf(380, 0.7).x, y: yS(0.7, 1640) - 70 + 398 * 0.7}]}><W><Defs /><Outside f={f} /></W><Stick who="preso" x={380} y={yS(0.7, 1640) - 70} s={0.7} f={f} sit eyes="happy" mouth="chew" arms={[15, 10, -30, -130]} prop="sandwich" /></Cam><Pop text="ÑAM" at={6} y={300} size={120} color="#fff" rot={6} /></>]} />; };

// 15. El director no podía creérselo… perdió su apuesta
export const C15 = () => { const k = 15; const cr = H.ev(k, 'creer'), ap = H.ev(k, 'apuesta'); return <Cuts at={[cr + 4, ap - 10]} parts={[
  ({f}) => { const x = -300 + Math.min(1, f / 30) * 420; return <Cam keys={[{t: 0, s: 1.0, x: 400, y: 1150}, {t: 30, s: 1.0, x: 520, y: 1150}]}><W><Defs /><Outside f={f} /></W><Stick who="director" x={x} y={yS(0.85, 1640)} s={0.85} f={f} walk={f < 30 ? f / 4 : 0} eyes={f < 26 ? 'line' : 'wide'} mouth={f < 26 ? 'smirk' : 'o'} look={1} /><Stick who="preso" x={600} y={yS(0.7, 1640) - 70} s={0.7} f={f} sit eyes="happy" mouth="chew" arms={[15, 10, -30, -130]} prop="sandwich" look={-1} /></Cam>; },
  ({f}) => <Cam keys={[{t: 0, s: 1.6, ...headOf(120, 0.85, 'director'), y: yS(0.85, 1640) + 278 * 0.85}, {t: 60, s: 2.4, x: 120 + 200 * 0.85, y: yS(0.85, 1640) + 278 * 0.85}]}><W><Defs /><Outside f={f} /></W><Stick who="director" x={120} y={yS(0.85, 1640)} s={0.85} f={0} eyes="wide" mouth="o" look={1} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.1, x: 540, y: 1250}, {t: 50, s: 1.15, x: 540, y: 1250}]}><W><Defs /><Outside f={f} /></W><Stick who="director" x={120} y={yS(0.85, 1640)} s={0.85} f={f} eyes="wide" mouth="o" look={1} tilt={Math.min(1, f / 20) * -8} /></Cam><Pop text="APUESTA PERDIDA" at={4} y={280} size={100} color="#FF5A4E" /></>]} />; };

// 16. "La verdad… esperaba que fuese más difícil." + llamada a la acción
export const C16 = () => { const k = 16; const L = H.sLen(k); const di = H.ev(k, 'dificil'); return <Cuts at={[di + 18]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 1.5, x: 600 + 140, y: yS(0.7, 1640) - 70 + 398 * 0.7}, {t: di, s: 1.9, x: 600 + 140, y: yS(0.7, 1640) - 70 + 398 * 0.7}]}><W><Defs /><Outside f={f} /></W><Stick who="preso" x={600} y={yS(0.7, 1640) - 70} s={0.7} f={f} sit eyes="sly" mouth={talk(k, f, 'smirk')} arms={[15, 10, -30, -130]} prop="sandwich" look={-1} /></Cam><Bubble text="Esperaba que fuese más difícil…" at={6} x={100} y={280} w={700} tail="right" /></>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.05, x: 540, y: 1250}, {t: 120, s: 0.95, x: 540, y: 1200}]}><W><Defs /><Outside f={f + 100} /></W><Stick who="director" x={80} y={yS(0.85, 1640)} s={0.85} f={f} eyes="closed" mouth="o" tilt={-Math.min(1, f / 14) * 85} /><Stick who="preso" x={600} y={yS(0.7, 1640) - 70} s={0.7} f={f} sit eyes="happy" mouth="chew" arms={[15, 10, -30, -130]} prop="sandwich" look={-1} /></Cam><Pop text="¡DALE LIKE Y SUSCRÍBETE" at={6} y={230} size={84} color="#fff" rot={0} /><Pop text="PARA MÁS HISTORIAS!" at={12} y={330} size={84} color="#FFD43B" rot={0} /></>]} />; };

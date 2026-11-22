import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Guy, INK} from './Guy';
import {LikeSub} from './Lux';
import {ParkAerial, ParkGround, SlideRide, slideX, Olympic, Tanker, Tank, FilterRoom, Splash, Icon, Water, PDefs, SlideTower, Palm} from './Park';
import {Cam, W, Flash} from './Kit';
import {PopText, SplashLabel} from './Fx';

const H = makeHelpers(TL);
const G = 1600;
const yG = (s, g = G) => g - 740 * s;
const face = (x, s, g = G) => ({x: x + 200 * s, y: yG(s, g) + 185 * s});
const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 5 && <Flash len={5} />}</>; };
const fmt = (v) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/** Cifra grande de litros con contador. */
const Liters = ({f, at = 0, to, unit, pre = '', y = 210, color = '#5EC8F2', sub = 'L'}) => {
  if (f < at) return null; const p = Math.min(1, (f - at) / 20); const v = to * (1 - Math.pow(1 - p, 3));
  return <><PopText text={`${pre}${fmt(v)} ${sub}`} at={at} y={y} size={to >= 1e6 ? 122 : 140} color={color} rot={-3} />{unit && <PopText text={unit} at={at + 6} y={y + 160} size={66} color="#fff" rot={0} />}</>;
};
const Ov = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 20}}>{children}</svg>;

// 0. Plano aéreo espectacular del parque
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 0.42, x: 540, y: 900, r: -14}, {t: 70, s: 0.6, x: 560, y: 900, r: -4}, {t: 120, s: 1.0, x: 540, y: 1500, r: 4}, {t: L, s: 1.25, x: 540, y: 1650, r: 6}]} bg="#4E9E3C">
    <W><ParkAerial f={f} /></W>
  </Cam>
  <PopText text="¿CUÁNTA AGUA" at={4} y={170} size={110} color="#fff" rot={0} />
  <PopText text="NECESITA UN" at={10} y={290} size={80} color="#fff" rot={0} />
  <PopText text="PARQUE ACUÁTICO?" at={14} y={380} size={100} color="#5EC8F2" rot={-2} /></>); };

// 1. La visitante pregunta (primer plano, giro alrededor)
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1150, r: -6}, {t: 12, s: 2.2, ...face(340, 1.0), r: 0}, {t: L, s: 2.4, ...face(340, 1.0), r: 5}]} bg="#3FA9F5">
    <W><ParkGround f={f + 40} /></W>
    <Guy who="visi" x={340} y={yG(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'o')} arms={[150, 30, -60, -90]} look={-0.4} />
  </Cam>); };

// 2. Aparece el trabajador del parque
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const wx = Math.max(560, 1150 - f * 22); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 640, y: 1200, r: 4}, {t: 30, s: 1.05, x: 560, y: 1180, r: 0}, {t: L, s: 1.5, ...face(560, 0.95), r: -4}]} bg="#3FA9F5">
    <W><ParkGround f={f + 120} /></W>
    <Guy who="visi" x={60} y={yG(0.95)} s={0.95} f={f} eyes="dot" mouth="o" look={1} />
    <Guy who="staff" x={wx} y={yG(0.95)} s={0.95} f={f} walk={wx > 560 ? f / 3 : 0} eyes="happy" mouth={talk(k, f, 'grin')} arms={f > 40 ? [15, 10, -150, 40] : [20, 20, -20, -20]} look={-1} />
  </Cam></>); };

// 3. Recorrido: travelling por los toboganes → piscina olímpica → piscina de olas
export const C3 = () => { const k = 3; const ol = H.ev(k, 'olimp'); const oa = H.ev(k, 'olas3'); return <Cuts at={[ol - 8, oa - 26]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.75, x: 200, y: 900, r: -3}, {t: 50, s: 0.8, x: 760, y: 950, r: 3}]} bg="#3FA9F5">
    <W><ParkGround f={f + 200} /></W>
    <Guy who="staff" x={200 + f * 7} y={yG(0.7)} s={0.7} f={f} walk={f / 3} eyes="happy" mouth={talk(k, f, 'smile')} look={1} />
    <Guy who="visi" x={-60 + f * 7} y={yG(0.7)} s={0.7} f={f} walk={f / 3 + 1} eyes="wide" mouth="o" look={1} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 0.75, x: 540, y: 960, r: 20}, {t: 80, s: 0.95, x: 540, y: 1000, r: 0}]} bg="#E3C58E">
    <W><Olympic f={f} /></W>
  </Cam><Liters f={f} at={8} to={2500000} unit="PISCINA OLÍMPICA" /><PopText text="50 × 25 × 2 m" at={20} y={1660} size={66} color="#FFD43B" rot={0} /></>,
  ({f}) => { const wave = Math.max(0, (f - 26)) * 10; return <><Cam keys={[{t: 0, s: 1.3, x: 540, y: 1300}, {t: 26, s: 1.0, x: 540, y: 1200, r: -3}, {t: 60, s: 0.9, x: 540, y: 1150, r: 3}]} shake={f > 26 && f < 40 ? 7 : 0} bg="#3FA9F5">
    <W><ParkGround f={f + 300} pool={false} /><Water x={-1400} y={1300} w={3880} h={1800} f={f} amp={30} waves={10} />
      <path d={`M-1400 ${1500 - Math.min(wave, 300)} Q540 ${1250 - Math.min(wave, 300)} 2480 ${1500 - Math.min(wave, 300)} L2480 3200 L-1400 3200 Z`} fill="#1F9BD0" opacity={f > 26 ? 0.75 : 0} /></W>
    <Guy who="visi" x={150} y={yG(0.8, 1700) + Math.sin(f / 6) * 20} s={0.8} f={f} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} />
    <Guy who="staff" x={600} y={yG(0.8, 1720) + Math.sin(f / 6 + 1) * 20} s={0.8} f={f} eyes="wide" mouth="open" arms={[120, 40, -120, -40]} look={-1} />
  </Cam><PopText text="PISCINA DE OLAS" at={0} y={200} size={100} color="#fff" rot={-2} /><PopText text="¡AÚN MÁS!" at={26} y={330} size={110} color="#FFD43B" rot={3} /></>; },
]} />; };

// 4. Bajada por el tobogán (la cámara la sigue) → plano aéreo: 10 millones de litros almacenados
export const C4 = () => { const k = 4; const dz = H.ev(k, 'diez'); return <Cuts at={[dz - 24]} parts={[
  ({f}) => { const y = 200 + f * 26; return <Cam keys={[{t: 0, s: 1.0, x: slideX(200), y: 200, r: -8}, {t: 100, s: 1.0, x: slideX(200 + 100 * 26), y: 200 + 100 * 26, r: 8}]} bg="#3FA9F5">
    <W><SlideRide f={f} /></W>
    <Guy who="visi" x={slideX(y) - 200 * 0.7} y={y - 500 * 0.7} s={0.7} f={f} eyes="happy" mouth="open" arms={[160, 10, -160, -10]} tilt={Math.cos(y / 300) * 25} />
  </Cam>; },
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1300, r: 6}, {t: 30, s: 0.45, x: 540, y: 900, r: -4}, {t: 80, s: 0.42, x: 560, y: 900, r: -8}]} bg="#4E9E3C">
    <W><ParkAerial f={f + 100} /><g opacity={0.35 + 0.25 * Math.sin(f / 4)}><path d="M-140 1290 Q540 1110 1220 1290 L1420 2360 Q540 2640 -340 2360 Z" fill="#fff" /></g></W>
  </Cam><Liters f={f} at={20} to={10000000} unit="AGUA ALMACENADA" color="#5BE35B" pre="≈ " /></>,
]} />; };

// 5. «¡¿Diez millones?!» + LLAMADA A LA ACCIÓN a mitad
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const li = H.ev(k, 'like'); return (<>
  <Cam keys={[{t: 0, s: 1.2, x: 540, y: 1150}, {t: 8, s: 2.5, ...face(340, 1.0)}, {t: li - 12, s: 2.3, ...face(340, 1.0)}, {t: li, s: 1.25, x: 540, y: 1250}, {t: L, s: 1.3, x: 540, y: 1250}]} shake={f < 16 ? 9 : 0} bg="#3FA9F5">
    <W><ParkGround f={f + 400} /></W>
    <Guy who="visi" x={340} y={yG(1.0)} s={1.0} f={f} eyes={f < li ? 'wide' : 'happy'} mouth={talk(k, f, 'o')} arms={f < li ? [150, 60, -150, -60] : [15, 10, -150, 60]} />
  </Cam>
  <SplashLabel text="¡10 MILLONES!" at={4} x={170} y={250} color="#2A6FB0" />
  {f >= li - 8 && <LikeSub f={f - li + 8} />}</>); };

// 6. Más de 300 camiones cisterna
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const ca = H.ev(k, 'camiones'); const n = Math.min(60, Math.max(1, Math.floor((f - 4) * 1.8))); return (<>
  <Cam keys={[{t: 0, s: 1.6, x: 540, y: 1000}, {t: ca, s: 0.7, x: 540, y: 1100, r: -4}, {t: L, s: 0.6, x: 600, y: 1150, r: 4}]} bg="#9FDBFF">
    <W><PDefs /><rect x={-1400} y={-1400} width={3880} height={2400} fill="url(#psky)" /><rect x={-1400} y={1000} width={3880} height={3000} fill="#8E97A8" />
      {Array.from({length: n}).map((_, i) => <Tanker key={i} x={-500 + (i % 6) * 420 + (Math.floor(i / 6) % 2) * 120} y={1150 + Math.floor(i / 6) * 150 - f * 0} s={0.75} f={f} />)}
      <Tanker x={540 - Math.max(0, 30 - f) * 30} y={1050} s={1.4} f={f} /></W>
  </Cam>
  <PopText text="+300" at={ca} y={200} size={170} color="#FFD43B" rot={-3} />
  <PopText text="CAMIONES CISTERNA" at={ca + 4} y={390} size={72} color="#fff" rot={0} />
  <PopText text="≈ 30.000 L CADA UNO" at={ca + 14} y={480} size={56} color="#5EC8F2" rot={0} /></>); };

// 7. Almacenada ≠ gastada cada día
export const C7 = () => { const k = 7; const al = H.ev(k, 'almac'); const me = H.ev(k, 'menos'); return <Cuts at={[al + 30]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, ...face(560, 0.95)}, {t: 40, s: 1.4, ...face(560, 0.95), r: -3}, {t: 80, s: 1.5, ...face(560, 0.95), r: 3}]} bg="#3FA9F5">
    <W><ParkGround f={f + 500} /></W>
    <Guy who="visi" x={-40} y={yG(0.9)} s={0.9} f={f} eyes="dot" mouth="flat" look={1} blur={2} />
    <Guy who="staff" x={560} y={yG(0.95)} s={0.95} f={f} eyes="dot" mouth={talk(k, f, 'smile')} arms={[100, 70, -15, -10]} look={-0.3} />
  </Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 0.9, x: 540, y: 1100}, {t: 100, s: 1.0, x: 540, y: 1080}]} bg="#2A6FB0">
    <W><PDefs /><rect x={-1400} y={-1400} width={3880} height={5000} fill="#BFE8FF" /><rect x={-1400} y={1500} width={3880} height={2000} fill="#E3C58E" />
      <Tank x={330} y={1500} w={460} h={900} lvl={1} f={f} label="ALMACENADA" />
      <Tank x={830} y={1500} w={220} h={900 * 0.12} lvl={g > me ? 1 : 0.5 + 0.5 * Math.min(1, f / 40)} f={f} label="AL DÍA" /></W>
  </Cam><PopText text="ALMACENADA ≠ GASTADA" at={2} y={200} size={78} color="#fff" rot={-2} />{g > me && <PopText text="¡MUCHO MENOS!" at={me - (al + 30)} y={320} size={96} color="#FFD43B" rot={3} />}</>,
]} />; };

// 8. ¿Dónde se pierde el agua? (la cámara salta a cada icono)
const ICONS = [['sun', 'EVAPORACIÓN', 'evap', 260, 560], ['drop', 'SALPICADURAS', 'salp', 820, 560], ['shower', 'DUCHAS', 'duchas', 220, 1000], ['bucket', 'LIMPIEZA', 'limp', 860, 1000], ['filter', 'LAVADO DE FILTROS', 'filt8', 540, 1380]];
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const T = ICONS.map((c) => H.ev(k, c[2]));
  const keys = [{t: 0, s: 1.0, x: 540, y: 1000}]; ICONS.forEach((c, i) => { keys.push({t: T[i] - 2, s: 1.0 + 0.0 * i, x: 540, y: 1000}); keys.push({t: T[i] + 5, s: 1.35, x: c[3], y: c[4] + 130, r: i % 2 ? 4 : -4}); }); keys.push({t: L, s: 0.95, x: 540, y: 1000});
  const ks = keys.filter((a, i) => i === 0 || a.t > keys[i - 1].t);
  return (
    <Cam keys={ks} bg="#9FDBFF">
      <W><ParkGround f={f + 600} /><rect x={-1400} y={-1400} width={3880} height={5000} fill="#0E3A5A" opacity={0.35} />
        {ICONS.map(([kind, lab, , x, y], i) => f >= T[i] - 2 && <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, (f - T[i] + 2) / 6)})`}><Icon kind={kind} x={0} y={0} f={f} /><text y={170} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={lab.length > 12 ? 46 : 54} fill="#fff" stroke={INK} strokeWidth={9} paintOrder="stroke">{lab}</text></g>)}
        {f > T[0] && Array.from({length: 6}).map((_, i) => { const t = ((f - T[0]) / 25 + i / 6) % 1; return <path key={i} d={`M${200 + i * 24} ${700 - t * 160} q14 -20 0 -40 q-14 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - t) * 0.8} />; })}
      </W>
      <Guy who="staff" x={340} y={yG(0.55, 1820)} s={0.55} f={f} eyes="happy" mouth={talk(k, f, 'smile')} arms={[120, 30, -120, -30]} />
    </Cam>); };

// 9. Se repone ~3 % al día: ~300.000 L ≈ 10 camiones
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const tr = H.ev(k, 'tres'); const tc = H.ev(k, 'tresc'); const dz = H.ev(k, 'diez9'); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...face(600, 0.9)}, {t: tr - 10, s: 1.3, ...face(600, 0.9)}, {t: tr, s: 0.95, x: 540, y: 1150, r: -3}, {t: dz - 4, s: 0.95, x: 540, y: 1150, r: 3}, {t: dz + 8, s: 0.7, x: 540, y: 1250}, {t: L, s: 0.72, x: 560, y: 1250}]} bg="#9FDBFF">
    <W><ParkGround f={f + 700} />
      {f >= tr && <Tank x={250} y={1560} w={300} h={560} lvl={0.97 + 0.03 * Math.min(1, Math.max(0, (f - tr - 10) / 30))} f={f} label="+3 %" />}
      {f >= tr && <path d={`M250 960 L250 ${1000}`} stroke="#5EC8F2" strokeWidth={24} strokeDasharray="20 16" strokeDashoffset={-f * 6} />}
      {f >= dz && Array.from({length: 10}).map((_, i) => <Tanker key={i} x={-400 + (i % 5) * 470 + Math.max(0, dz + 14 - f) * 40} y={2000 + Math.floor(i / 5) * 190} s={0.75} f={f} />)}</W>
    <Guy who="staff" x={600} y={yG(0.9)} s={0.9} f={f} eyes={f > tr ? 'happy' : 'dot'} mouth={talk(k, f, 'smile')} arms={[15, 10, -100, -70]} look={-1} />
  </Cam>
  <PopText text="≈ 3 % AL DÍA" at={tr} y={200} size={120} color="#FFD43B" rot={-3} />
  <Liters f={f} at={tc} to={300000} pre="≈ " y={350} color="#5EC8F2" />
  <PopText text="≈ 10 CAMIONES" at={dz} y={520} size={80} color="#fff" rot={0} /></>); };

// 10. «¿Y el resto del agua?»
export const C10 = () => { const k = 10; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.3, x: 500, y: 1150, r: 6}, {t: 8, s: 2.4, ...face(340, 1.0), r: 0}, {t: H.sLen(k), s: 2.6, ...face(340, 1.0), r: -4}]} bg="#3FA9F5">
    <W><ParkGround f={f + 800} /></W>
    <Guy who="visi" x={340} y={yG(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'o')} arms={[60, 100, -60, -100]} look={0.5} tilt={Math.sin(f / 4) * 3} />
  </Cam>); };

// 11. Sala de máquinas: filtros de arena → desinfección → vuelve a la piscina
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); const ar = H.ev(k, 'arena'); const de = H.ev(k, 'desinf'); const vu = H.ev(k, 'vuelve'); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...face(-60, 0.8, 1560)}, {t: 30, s: 0.95, x: 330, y: 1100}, {t: ar, s: 1.3, x: 330, y: 1050, r: -3}, {t: de, s: 1.3, x: 860, y: 1080, r: 3}, {t: vu, s: 0.85, x: 760, y: 1200}, {t: L, s: 0.75, x: 800, y: 1250, r: -2}]} bg="#36404E">
    <W><FilterRoom f={f} show={3} />
      {f >= vu && <g transform={`translate(1250 1500)`}><Water x={-200} y={-120} w={700} h={400} f={f} /><rect x={-200} y={-140} width={700} height={24} fill="#fff" stroke={INK} strokeWidth={5} /></g>}
      {f >= vu && <g transform={`translate(700 700) rotate(${f * 6})`}><path d="M-120 0 A120 120 0 1 1 0 120" stroke="#5BE35B" strokeWidth={26} fill="none" strokeLinecap="round" /><path d="M-30 100 L0 140 L30 100 Z" transform="rotate(-90 0 120) translate(0 0)" fill="#5BE35B" /></g>}</W>
    <Guy who="staff" x={-60} y={yG(0.8, 1560)} s={0.8} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[15, 10, -150, 40]} look={1} />
  </Cam>
  <PopText text="¡SE REUTILIZA!" at={H.ev(k, 'reut')} y={190} size={104} color="#5BE35B" rot={-3} />
  {f >= ar && f < de + 4 && <PopText text="FILTRO DE ARENA" at={ar} y={330} size={74} color="#E8C98A" rot={0} />}
  {f >= de && <PopText text="DESINFECCIÓN" at={de} y={330} size={74} color="#fff" rot={0} />}
  {f >= vu && <PopText text="VARIAS VECES AL DÍA" at={vu} y={430} size={66} color="#5EC8F2" rot={0} />}</>); };

// 12. «¡El agua del tobogán ha dado más vueltas que yo!» (mareo cómico)
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const L = H.sLen(k); const vt = H.ev(k, 'vueltas'); return (<>
  <Cam keys={[{t: 0, s: 1.6, ...face(340, 1.0)}, {t: vt - 4, s: 1.9, ...face(340, 1.0), r: 0}, {t: vt + 10, s: 2.3, ...face(340, 1.0), r: 18}, {t: L, s: 2.2, ...face(340, 1.0), r: -12}]} shake={f > vt ? 4 : 0} bg="#3FA9F5">
    <W><ParkGround f={f + 900} /></W>
    <Guy who="visi" x={340} y={yG(1.0)} s={1.0} f={f} eyes={f > vt ? 'closed' : 'happy'} mouth={talk(k, f, 'grin')} arms={[40, 70, -40, -70]} tilt={f > vt ? Math.sin(f / 3) * 8 : 0} />
  </Cam>
  {f > vt && <Ov>{[0, 1, 2].map((i) => { const a = f / 6 + i * 2.1; return <text key={i} x={540 + Math.cos(a) * 200} y={560 + Math.sin(a) * 60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={80} fill="#FFD43B" stroke={INK} strokeWidth={6} paintOrder="stroke">★</text>; })}</Ov>}</>); };

const WV = (g) => 1920 - 2000 * (g < 12 ? g / 12 : Math.max(0, 1 - (g - 12) / 16));
// 13. Final cómico: baja por el tobogán, empapa al trabajador + CTA
export const C13 = () => { const k = 13; const f = useCurrentFrame(); const L = H.sLen(k); const fi = H.ev(k, 'fin'); const hit = 44; return (<>
  <Cuts at={[hit - 4, fi - 2]} parts={[
    ({f: g}) => { const y = 200 + g * 30; return <Cam keys={[{t: 0, s: 1.1, x: slideX(200), y: 200, r: 8}, {t: 40, s: 1.1, x: slideX(1400), y: 1400, r: -8}]} bg="#3FA9F5"><W><SlideRide f={g} /></W><Guy who="visi" x={slideX(y) - 140} y={y - 350} s={0.7} f={g} eyes="happy" mouth="open" arms={[160, 10, -160, -10]} tilt={Math.cos(y / 300) * 25} /></Cam>; },
    ({f: g}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250, r: -3}, {t: 70, s: 0.95, x: 540, y: 1200, r: 3}]} shake={g < 14 ? 10 : 0} bg="#3FA9F5">
      <W><ParkGround f={g + 1000} /><Splash x={300} y={1690} f={g} s={1.6} n={18} /></W>
      <Guy who="staff" x={560} y={yG(0.9)} s={0.9} f={g} eyes={g < 30 ? 'closed' : 'angry'} mouth={g < 30 ? 'o' : 'flat'} arms={[60, 100, -60, -100]} look={-1} />
      <Guy who="visi" x={180} y={yG(0.85, 1900) + Math.sin(g / 6) * 14} s={0.85} f={g} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} />
      {g > 2 && <g>{Array.from({length: 12}).map((_, i) => { const t = (g / 20 + i / 12) % 1; return <ellipse key={i} cx={640 + (i % 4) * 60} cy={900 + t * 600} rx={8} ry={14} fill="#5EC8F2" opacity={1 - t} />; })}</g>}
    </Cam>,
    ({f: g}) => <><Cam keys={[{t: 0, s: 2.6, ...face(560, 0.9)}, {t: 60, s: 2.8, ...face(560, 0.9)}]} shake={g < 10 ? 12 : 0} bg="#3FA9F5"><W><ParkGround f={g + 1100} /></W><Guy who="staff" x={560} y={yG(0.9)} s={0.9} f={g} eyes="closed" mouth="o" arms={[60, 100, -60, -100]} /></Cam>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><path d={`M0 ${WV(g)} Q270 ${WV(g) - 60} 540 ${WV(g)} T1080 ${WV(g)} L1080 1920 L0 1920 Z`} fill="#1F9BD0" opacity={0.85} /></svg>
      <PopText text="¡SPLASH!" at={2} y={560} size={140} color="#fff" rot={-6} /></>,
  ]} />
  <PopText text="¿QUÉ LUGAR" at={2} y={170} size={100} color="#fff" rot={0} />
  <PopText text="ANALIZAMOS DESPUÉS?" at={6} y={285} size={84} color="#5EC8F2" rot={0} />
  {f >= H.ev(k, 'like2') - 10 && <LikeSub f={f - H.ev(k, 'like2') + 10} />}</>); };

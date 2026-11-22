import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Guy, INK} from './Guy';
import {Bill, Coin, LDefs, LikeSub} from './Lux';
import {SpaceBg, ShipInside, CoffeeCup, BigWatch, Payslip, Earth} from './Space';
import {Cam, W, Flash} from './Kit';
import {PopText, SplashLabel} from './Fx';

const H = makeHelpers(TL);
const yG = (s, g = 1560) => g - 740 * s;
const face = (x, s, g = 1560) => ({x: x + 200 * s, y: yG(s, g) + 185 * s});
const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 5 && <Flash len={5} />}</>; };
const fmt = (v, dec) => { const [e, fr] = v.toFixed(dec).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + fr : ''); };
const Amount = ({f, at = 0, to, dec = 2, unit, y = 230, color = '#5BE35B'}) => {
  if (f < at) return null; const p = to >= 100 ? Math.min(1, (f - at) / 18) : 1; const v = to * (1 - Math.pow(1 - p, 3));
  return <><PopText text={`${fmt(v, dec)} €`} at={at} y={y} size={to >= 10000 ? 140 : 150} color={color} rot={-3} /><PopText text={unit} at={at + 6} y={y + 170} size={70} color="#fff" rot={0} /></>;
};
/** Flotación: deriva suave arriba/abajo y balanceo. */
const fl = (f, a = 18, p = 0) => Math.sin(f / 16 + p) * a;
const sp = (f, a = 5, p = 0) => Math.sin(f / 21 + p) * a;
/** Billetes saliendo disparados en ingravidez desde (cx,cy). */
const ZeroGBills = ({f, cx, cy, n = 16, from = 0}) => <g>{Array.from({length: n}).map((_, i) => { const t = f - from - i * 2; if (t < 0) return null; const a = i * 2.4; const v = 9 + (i % 4) * 3; return <Bill key={i} x={cx + Math.cos(a) * v * t} y={cy + Math.sin(a) * v * t} s={0.8} r={t * (i % 2 ? 6 : -5) + i * 40} />; })}</g>;

// 0. Gancho: flotando junto a la Tierra → zoom rápido a la cara
export const C0 = () => { const k = 0; const es = H.ev(k, 'espacio'); return (<>
  <Cuts at={[es - 18, H.ev(k, 'astro0') - 8]} parts={[
    ({f}) => <Cam keys={[{t: 0, s: 0.75, x: 540, y: 1000, r: -6}, {t: 14, s: 0.8, x: 540, y: 1000, r: -4}, {t: 30, s: 2.6, ...face(340, 0.9, 1400), r: 3}, {t: 70, s: 2.8, ...face(340, 0.9, 1400), r: 5}]} bg="#070B22">
      <W><SpaceBg f={f} earth={{x: 540, y: 2100, r: 950}} moon={{x: 900, y: 260, r: 70}} station={{x: 260, y: 420, s: 0.45}} /></W>
      <Guy who="astro" x={340} y={yG(0.9, 1400) + fl(f)} s={0.9} f={f} float spin={sp(f, 8)} eyes={f > 30 ? 'wide' : 'dot'} mouth={talk(k, f, 'smile')} arms={[60, 40, -60, -40]} />
    </Cam>,
    ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 300, y: 1000}, {t: 60, s: 1.1, x: 780, y: 1000}]} bg="#070B22">
      <W><SpaceBg f={f + 70} earth={{x: 700, y: 1950, r: 800}} station={{x: 900, y: 520, s: 0.7}} par={1.2} /></W>
      <Guy who="astro" x={120 + f * 8} y={yG(0.85, 1450) + fl(f)} s={0.85} f={f} float spin={-10 + sp(f, 6)} eyes="happy" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} look={1} />
    </Cam>,
    ({f}) => <><Cam keys={[{t: 0, s: 1.4, ...face(340, 1.0, 1520)}, {t: 8, s: 2.2, ...face(340, 1.0, 1520)}, {t: 90, s: 2.4, ...face(340, 1.0, 1520), r: 4}]} bg="#070B22">
      <W><SpaceBg f={f + 140} earth={{x: 540, y: 2000, r: 900}} /></W>
      <Guy who="astro" x={340} y={yG(1.0, 1520) + fl(f, 8)} s={1.0} f={f} float eyes="money" mouth={talk(k, f, 'grin')} arms={[40, 70, -40, -70]} />
    </Cam></>,
  ]} />
  <PopText text="¿CUÁNTO GANA" at={2} y={170} size={108} color="#fff" rot={0} />
  <PopText text="UN ASTRONAUTA?" at={8} y={290} size={108} color="#FFD43B" rot={-2} /></>); };

// 1. Reloj espacial: sueldo anual de referencia y por segundo
export const C1 = () => { const k = 1; const su = H.ev(k, 'sueldo'); const sg = H.ev(k, 'seg'); return <Cuts at={[su - 8, sg - 60, sg - 14]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1100, r: -8}, {t: 60, s: 1.4, ...face(380, 0.95, 1500), r: 6}]} bg="#070B22">
    <W><SpaceBg f={f + 200} earth={{x: 200, y: 1900, r: 850}} moon={{x: 880, y: 380, r: 90}} /></W>
    <Guy who="astro" x={380} y={yG(0.95, 1500) + fl(f)} s={0.95} f={f} float spin={sp(f)} eyes="dot" mouth={talk(k, f, 'flat')} arms={[100, -150, -20, -10]} look={-0.6} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 0.9, x: 540, y: 1150, r: 4}, {t: 120, s: 1.15, x: 600, y: 1200, r: -4}]} bg="#070B22">
    <W><SpaceBg f={f + 270} earth={{x: 540, y: 2050, r: 950}} station={{x: 250, y: 600, s: 0.6}} /><LDefs />{Array.from({length: 10}).map((_, i) => <Bill key={i} x={120 + i * 100 + Math.sin(f / 20 + i) * 30} y={760 + Math.cos(f / 18 + i * 1.7) * 160} s={0.6} r={f * (i % 2 ? 1.5 : -1.5) + i * 36} />)}</W>
    <Guy who="astro" x={540} y={yG(0.8, 1650) + fl(f)} s={0.8} f={f} float spin={sp(f, 6)} eyes="money" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} look={-1} />
  </Cam><PopText text="78.820,68 €" at={0} y={220} size={140} color="#5BE35B" rot={-3} /><PopText text="NETOS AL AÑO" at={6} y={380} size={70} color="#fff" rot={0} /></>,
  ({f}) => <Cam keys={[{t: 0, s: 1.3, x: 420, y: 1250}, {t: 50, s: 1.9, x: 380, y: 1140}]} bg="#070B22">
    <W><SpaceBg f={f + 400} earth={{x: 800, y: 1900, r: 800}} /></W>
    <Guy who="astro" x={340} y={yG(1.0, 1560) + fl(f, 10)} s={1.0} f={f} float eyes="wide" mouth="o" arms={[110, -150, -20, -10]} look={-0.7} />
  </Cam>,
  ({f}) => <><BigWatch f={f} txt="0,0025 €" /><Amount f={f} at={10} to={0.0025} dec={4} unit="POR SEGUNDO" color="#C98A3A" /></>,
]} />; };

// 2. Por minuto: 0,15 € (seguimiento lateral; monedas flotando)
export const C2 = () => { const k = 2; const mi = H.ev(k, 'min'); return <Cuts at={[mi - 6]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.2, x: 360, y: 1100}, {t: 40, s: 1.3, x: 640, y: 1100}]} bg="#070B22">
    <W><SpaceBg f={f + 500} earth={{x: 540, y: 2000, r: 900}} par={1.4} /></W>
    <Guy who="astro" x={200 + f * 6} y={yG(0.9, 1500) + fl(f)} s={0.9} f={f} float spin={-12} eyes="dot" mouth="flat" arms={[100, -150, -20, -10]} look={-0.5} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 2.0, ...face(340, 1.0)}, {t: 60, s: 1.6, ...face(340, 1.0)}]} bg="#070B22">
    <W><SpaceBg f={f + 560} earth={{x: 540, y: 2000, r: 900}} /><LDefs />{Array.from({length: 6}).map((_, i) => <Coin key={i} x={180 + i * 150} y={700 + Math.sin(f / 10 + i) * 80 - f * 2} s={0.7} f={f + i * 4} />)}</W>
    <Guy who="astro" x={340} y={yG(1.0) + fl(f, 8)} s={1.0} f={f} float eyes="sad" mouth="sad" arms={[15, 10, -90, -80]} prop="coin" />
  </Cam><Amount f={f} at={0} to={0.15} unit="POR MINUTO" color="#C98A3A" /></>,
]} />; };

// 3. «¡Ni siquiera me da para un café!» (taza que se escapa flotando)
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const ca = H.ev(k, 'cafe'); return (
  <Cam keys={[{t: 0, s: 1.3, x: 560, y: 1050}, {t: 10, s: 2.2, ...face(300, 1.0, 1500)}, {t: ca, s: 2.3, ...face(300, 1.0, 1500)}, {t: ca + 6, s: 1.3, x: 640, y: 1000}, {t: H.sLen(k), s: 1.4, x: 680, y: 980}]} shake={f > ca && f < ca + 10 ? 8 : 0} bg="#070B22">
    <W><SpaceBg f={f + 640} earth={{x: 300, y: 2000, r: 900}} /><CoffeeCup x={760 + Math.max(0, f - ca) * 5} y={820 - Math.max(0, f - ca) * 4} r={f * 3} s={1.1} f={f} /></W>
    <Guy who="astro" x={300} y={yG(1.0, 1500) + fl(f, 8)} s={1.0} f={f} float eyes={f > ca ? 'wide' : 'angry'} mouth={talk(k, f, 'sad')} arms={[40, 70, -110, -30]} look={0.6} tilt={Math.sin(f / 3) * 2} />
  </Cam>); };

// 4. Dentro de la nave revisando paneles: por hora y por día
export const C4 = () => { const k = 4; const ho = H.ev(k, 'hora'); const di = H.ev(k, 'dia'); return <Cuts at={[ho - 22, di - 16]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 0.95, x: 200, y: 1100}, {t: 60, s: 1.05, x: 620, y: 1100}]} bg="#8E97A8">
    <W><ShipInside f={f} /></W>
    <Guy who="astro" helmet={false} x={-80 + f * 7} y={yG(0.9, 1620) + fl(f, 10)} s={0.9} f={f} float spin={-6} eyes="dot" mouth={talk(k, f, 'flat')} arms={[30, 20, -100, -40]} look={1} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.5, x: 560, y: 1150}, {t: 60, s: 1.8, ...face(360, 0.95, 1620)}]} bg="#8E97A8">
    <W><ShipInside f={f + 60} /></W>
    <Guy who="astro" helmet={false} x={360} y={yG(0.95, 1620) + fl(f, 8)} s={0.95} f={f} float eyes="happy" mouth={talk(k, f, 'smile')} arms={[30, 20, -120, -60]} look={-1} />
  </Cam><Amount f={f} at={20} to={9} unit="POR HORA" /></>,
  ({f}) => <><Cam keys={[{t: 0, s: 0.85, x: 540, y: 1150, r: -6}, {t: 70, s: 1.1, x: 640, y: 1050, r: 5}]} bg="#8E97A8">
    <W><ShipInside f={f + 120} /></W>
    <Guy who="astro" helmet={false} x={120} y={yG(0.85, 1600) + fl(f, 14)} s={0.85} f={f} float spin={sp(f, 10)} eyes="money" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} />
    <Guy who="astro2" helmet={false} x={600} y={yG(0.8, 1560) + fl(f, 14, 2)} s={0.8} f={f} float spin={20 + sp(f, 14, 1)} eyes="wide" mouth="o" arms={[120, 40, -120, -40]} look={-1} />
  </Cam><Amount f={f} at={16} to={215.95} unit="POR DÍA" /></>,
]} />; };

// 5. LLAMADA A LA ACCIÓN a mitad del vídeo: se gira, señala a cámara y zoom rápido
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const li = H.ev(k, 'like'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150, r: -4}, {t: 10, s: 2.3, ...face(340, 1.0, 1620)}, {t: li - 10, s: 2.0, ...face(340, 1.0, 1620)}, {t: li, s: 1.2, x: 540, y: 1250}, {t: L, s: 1.3, x: 540, y: 1250}]} shake={f < 12 ? 6 : 0} bg="#8E97A8">
    <W><ShipInside f={f + 200} /></W>
    <Guy who="astro" helmet={false} x={340} y={yG(1.0, 1620) + fl(f, 6)} s={1.0} f={f} float eyes={f < 12 ? 'wide' : 'happy'} mouth={talk(k, f, 'grin')} arms={[15, 10, -150, 60]} look={0} />
  </Cam>
  <SplashLabel text="¡ESPERA!" at={0} x={300} y={260} color="#E0262E" />
  {f >= li - 8 && <LikeSub f={f - li + 8} />}</>); };

// 6. Semana: el compañero cuenta billetes y salen volando por la nave
export const C6 = () => { const k = 6; const se = H.ev(k, 'semana'); return <Cuts at={[se - 22]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, ...face(400, 0.95, 1600)}, {t: 40, s: 1.0, x: 540, y: 1100, r: -5}]} bg="#8E97A8">
    <W><ShipInside f={f + 300} /><LDefs /><ZeroGBills f={f} cx={680} cy={1080} from={22} n={18} /></W>
    <Guy who="astro2" helmet={false} x={400} y={yG(0.95, 1600) + fl(f, 10)} s={0.95} f={f} float spin={sp(f, 8)} eyes={f > 22 ? 'wide' : 'happy'} mouth={f > 22 ? 'o' : 'smile'} arms={[40, 60, -60 + Math.sin(f / 3) * 18, -80]} prop="bills" />
  </Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150, r: 4}, {t: 70, s: 1.15, x: 480, y: 1100, r: -4}]} bg="#8E97A8">
    <W><ShipInside f={f + 370} /><LDefs /><ZeroGBills f={g} cx={640} cy={1080} n={26} /></W>
    <Guy who="astro2" helmet={false} x={460 + Math.sin(f / 6) * 60} y={yG(0.85, 1560) + fl(f, 20)} s={0.85} f={f} float spin={f * 4} eyes="wide" mouth="open" arms={[150, 20, -150, -20]} />
    <Guy who="astro" helmet={false} x={20} y={yG(0.9, 1650)} s={0.9} f={f} float eyes="happy" mouth="grin" arms={[40, 70, -40, -70]} look={1} tilt={Math.sin(f / 3) * 4} />
  </Cam><Amount f={f} at={22} to={1515.78} unit="POR SEMANA" /></>,
]} />; };

// 7. Mes: entra el comandante con la tablet y la nómina
export const C7 = () => { const k = 7; const me = H.ev(k, 'mes'); return <Cuts at={[me - 8]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 760, y: 1150}, {t: 40, s: 1.3, x: 600, y: 1100}]} bg="#8E97A8">
    <W><ShipInside f={f + 450} /></W>
    <Guy who="astro" helmet={false} x={140} y={yG(0.9, 1620) + fl(f, 8)} s={0.9} f={f} float eyes="wide" mouth="o" look={1} />
    <Guy who="comandante" x={1100 - Math.min(f, 34) * 14} y={yG(1.0, 1620) + fl(f, 6)} s={1.0} f={f} float spin={-8} eyes="dot" mouth="smile" arms={[20, 10, -70, -70]} prop="tablet" look={-1} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.2, x: 540, y: 1150}, {t: 90, s: 1.35, x: 540, y: 1100}]} bg="#8E97A8"><W><ShipInside f={f + 500} /></W></Cam><Payslip f={f} /><Amount f={f} at={6} to={6568.39} unit="AL MES" y={160} /></>,
]} />; };

// 8. «¡Ahora entiendo por qué quería ser astronauta!»
export const C8 = () => { const k = 8; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.4, ...face(300, 1.0, 1620)}, {t: 8, s: 2.2, ...face(300, 1.0, 1620)}, {t: H.sLen(k), s: 2.4, ...face(300, 1.0, 1620), r: -4}]} shake={f < 10 ? 5 : 0} bg="#8E97A8">
    <W><ShipInside f={f + 600} /></W>
    <Guy who="comandante" x={680} y={yG(0.85, 1560)} s={0.85} f={f} float blur={3} eyes="happy" mouth="smile" prop="tablet" arms={[20, 10, -70, -70]} />
    <Guy who="astro" helmet={false} x={300} y={yG(1.0, 1620) + fl(f, 6)} s={1.0} f={f} float eyes="money" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} />
  </Cam>); };

// 9. Año: flotando frente a la Tierra con la cifra gigante detrás
export const C9 = () => { const k = 9; const an = H.ev(k, 'anio'); const L = H.sLen(k); const Big = ({f}) => { const p = Math.min(1, Math.max(0, (f - (an - 60)) / 20)); const v = 78820.68 * (1 - Math.pow(1 - p, 3)); return <g transform={`translate(540 600) scale(${0.6 + 0.4 * p})`} opacity={p}><text textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={200} fill="#5BE35B" stroke={INK} strokeWidth={16} paintOrder="stroke">{fmt(v, 2)} €</text><text y={130} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={100} fill="#fff" stroke={INK} strokeWidth={12} paintOrder="stroke">AL AÑO</text></g>; };
  return <Cuts at={[an - 60]} parts={[
    ({f}) => <Cam keys={[{t: 0, s: 0.9, x: 380, y: 1100, r: -5}, {t: 70, s: 1.1, x: 700, y: 1050, r: 4}]} bg="#070B22">
      <W><SpaceBg f={f + 700} earth={{x: 540, y: 1700, r: 700}} moon={{x: 160, y: 380, r: 80}} par={1.0} /></W>
      <Guy who="astro" x={-60 + f * 6} y={yG(0.8, 1300) + fl(f, 20)} s={0.8} f={f} float spin={10 + sp(f, 10)} eyes="dot" mouth={talk(k, f, 'smile')} arms={[100, 20, -100, -20]} look={1} />
    </Cam>,
    ({f, g}) => <Cam keys={[{t: 0, s: 2.0, ...face(360, 0.9, 1500)}, {t: 50, s: 1.6, ...face(360, 0.9, 1500)}, {t: 64, s: 0.85, x: 540, y: 1050}, {t: L, s: 0.9, x: 540, y: 1080}]} shake={f > 60 && f < 72 ? 8 : 0} bg="#070B22">
      <W><SpaceBg f={g + 700} earth={{x: 540, y: 1900, r: 900}} /><Big f={g} /></W>
      <Guy who="astro" x={360} y={yG(0.9, 1500) + fl(f, 12)} s={0.9} f={f} float spin={sp(f, 5)} eyes={f > 60 ? 'happy' : 'wide'} mouth={f > 60 ? 'grin' : talk(k, f, 'o')} arms={f > 60 ? [150, 20, -150, -20] : [15, 10, -15, -10]} />
    </Cam>,
  ]} />; };

// 10. «¡Y encima puedo ver la Tierra desde el espacio!» (por encima del hombro)
export const C10 = () => { const k = 10; const ti = H.ev(k, 'tierra'); return <Cuts at={[ti - 6]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, ...face(380, 1.0, 1500)}, {t: 40, s: 1.9, ...face(380, 1.0, 1500)}]} bg="#070B22">
    <W><SpaceBg f={f + 900} earth={{x: 540, y: 2000, r: 900}} /></W>
    <Guy who="astro" x={380} y={yG(1.0, 1500) + fl(f, 6)} s={1.0} f={f} float eyes="happy" mouth={talk(k, f, 'grin')} arms={[40, 70, -110, 40]} look={-0.5} />
  </Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1000}, {t: 60, s: 1.15, x: 540, y: 1040}]} bg="#070B22">
    <W><SpaceBg f={f + 940} earth={{x: 620, y: 980, r: 480}} moon={{x: 200, y: 380, r: 60}} /></W>
    <Guy who="astro" x={-170} y={yG(1.6, 2380) + fl(f, 6)} s={1.6} f={f} float eyes="happy" mouth={talk(k, f, 'grin')} look={1} blur={2} />
  </Cam>,
]} />; };

// 11. Se aleja flotando; el compañero intenta atraparlo; CTA final y corte cómico
export const C11 = () => { const k = 11; const fi = H.ev(k, 'fin'); return (<><Cuts at={[60, fi - 4]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1100, r: -3}, {t: 60, s: 0.9, x: 540, y: 1050, r: 3}]} bg="#070B22">
    <W><SpaceBg f={f + 1000} earth={{x: 540, y: 2050, r: 950}} station={{x: 820, y: 520, s: 0.55}} /></W>
    <Guy who="astro" x={420 + f * 3} y={yG(0.7, 1350) - f * 4 + fl(f, 10)} s={0.7} f={f} float spin={f * 1.5} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} />
    <Guy who="astro2" x={60 + f * 2} y={yG(0.75, 1600) + fl(f, 10, 1)} s={0.75} f={f} float spin={30} eyes="wide" mouth="open" arms={[160, 10, -40, -20]} look={1} />
  </Cam>,
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 480, y: 1000, r: 4}, {t: 110, s: 0.95, x: 640, y: 950, r: -4}]} bg="#070B22">
    <W><SpaceBg f={f + 1060} earth={{x: 400, y: 2000, r: 900}} par={1.5} /></W>
    <Guy who="astro" x={600 + f * 2.5} y={yG(0.6, 1100) - f * 2 + fl(f, 10)} s={0.6} f={f} float spin={60 + f * 2} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} />
    <Guy who="astro2" x={140 + f * 3} y={yG(0.85, 1650) - f * 1.2 + fl(f, 14, 2)} s={0.85} f={f} float spin={-40 + Math.sin(f / 4) * 25} eyes={f % 40 < 20 ? 'wide' : 'angry'} mouth="open" arms={[170 + Math.sin(f / 3) * 15, 10, -170 - Math.sin(f / 3) * 15, -10]} look={1} />
  </Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 0.9, x: 540, y: 1100}, {t: 8, s: 2.6, ...face(340, 1.0, 1560)}, {t: 120, s: 2.7, ...face(340, 1.0, 1560)}]} shake={f < 16 ? 12 : 0} bg="#070B22">
    <W><SpaceBg f={f + 1200} earth={{x: 540, y: 2000, r: 900}} /></W>
    <Guy who="astro2" x={340} y={yG(1.0)} s={1.0} f={f} float spin={f < 10 ? 20 - f * 2 : 0} eyes="closed" mouth="o" arms={[150, 60, -150, -60]} />
    {f > 6 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><g transform={`translate(${face(340, 1.0).x + 40} ${face(340, 1.0).y - 60})`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.9}>{[0, 50, 110, 170, 230, 300].map((a, i) => <path key={i} d={`M0 0 L${Math.cos(a / 57.3) * 150} ${Math.sin(a / 57.3) * 150} L${Math.cos(a / 57.3 + 0.3) * 260} ${Math.sin(a / 57.3 + 0.3) * 260}`} />)}</g></svg>}
  </Cam>{f > 4 && <PopText text="¡PLONK!" at={4} y={470} size={110} color="#FF9CC0" rot={-8} />}</>,
]} />
  <PopText text="¿QUÉ SUELDO" at={H.ev(k, 'despues') - 26} y={170} size={100} color="#fff" rot={0} />
  <PopText text="CALCULAMOS DESPUÉS?" at={H.ev(k, 'despues') - 22} y={285} size={84} color="#FFD43B" rot={0} />
  <ByeCTA k={k} fi={fi} /></>); };
const ByeCTA = ({fi}) => { const f = useCurrentFrame(); return f >= fi - 50 ? <LikeSub f={f - fi + 50} /> : null; };

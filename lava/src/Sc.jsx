import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Guy, INK} from './Guy';
import {LikeSub} from './Lux';
import {Volcano, LavaGround, CrossSection, Race, Silica, Cooling, Smoke, Embers, VDefs} from './Volc';
import {Cam, W, Flash} from './Kit';
import {PopText, SplashLabel} from './Fx';

const H = makeHelpers(TL);
const G = 1760;
const yG = (s, g = G) => g - 740 * s;
const face = (x, s, g = G) => ({x: x + 200 * s, y: yG(s, g) + 185 * s});
const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 5 && <Flash len={5} color="#FFD08A" />}</>; };
const Label = ({text, x, y, at, f, size = 54, color = '#fff'}) => f < at ? null : <text x={x} y={y} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size * Math.min(1, 0.4 + (f - at) / 8)} fill={color} stroke={INK} strokeWidth={10} paintOrder="stroke">{text}</text>;

// 0. Volcán en erupción (plano general → acercamiento con temblor)
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const er = H.ev(k, 'erup'); return (<>
  <Cam keys={[{t: 0, s: 0.6, x: 540, y: 1000, r: -6}, {t: er - 6, s: 0.9, x: 540, y: 800, r: 0}, {t: L, s: 1.15, x: 540, y: 700, r: 4}]} shake={f > H.ev(k, 'volcan') ? (f > er ? 10 : 4) : 0} bg="#2A1838">
    <W><Volcano f={f} erupt={f < er ? 0.25 : Math.min(1.2, 0.25 + (f - er) / 10)} flow={0.05 + f / 400} /></W>
  </Cam>
  <PopText text="¿POR QUÉ LA LAVA" at={4} y={170} size={96} color="#fff" rot={0} />
  <PopText text="VA TAN DESPACIO?" at={10} y={280} size={104} color="#FF9A1A" rot={-2} /></>); };

// 1. La exploradora lo ve avanzar lentamente
export const C1 = () => { const k = 1; const de = H.ev(k, 'despacio'); const le = H.ev(k, 'lenta'); return <Cuts at={[de - 10]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.3, x: 640, y: 1250, r: 4}, {t: 40, s: 2.2, ...face(420, 1.0), r: -2}]} bg="#2A1838">
    <W><LavaGround f={f} front={-200 + f * 0.6} /></W>
    <Guy who="explo" x={420} y={yG(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'o')} arms={[150, 40, -60, -90]} look={-0.6} />
  </Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 0.8, x: 300, y: 1300}, {t: 120, s: 0.95, x: 520, y: 1350, r: 3}]} bg="#2A1838">
    <W><LavaGround f={g} front={-100 + g * 0.6} /></W>
    <Guy who="explo" x={620} y={yG(0.85)} s={0.85} f={f} eyes="dot" mouth={talk(k, f, 'flat')} arms={[30, 20, -110, -40]} look={-1} />
  </Cam>{g >= le && <PopText text="¿A CÁMARA LENTA?" at={le - (de - 10)} y={220} size={96} color="#FFD43B" rot={-3} />}</>,
]} />; };

// 2. Aparece la vulcanóloga… y la cámara se mete en el volcán
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const dn = H.ev(k, 'dentro'); const wx = Math.max(560, 1150 - f * 18); return <Cuts at={[dn - 12]} parts={[
  ({f: g}) => <Cam keys={[{t: 0, s: 1.0, x: 640, y: 1350, r: -3}, {t: 40, s: 1.0, x: 540, y: 1330}, {t: 80, s: 1.5, ...face(560, 0.95), r: 3}]} bg="#2A1838">
    <W><LavaGround f={g + 130} front={0 + g * 0.6} /></W>
    <Guy who="explo" x={60} y={yG(0.95)} s={0.95} f={g} eyes="dot" mouth="o" look={1} />
    <Guy who="vulca" x={wx} y={yG(0.95)} s={0.95} f={g} walk={wx > 560 ? g / 3 : 0} eyes="happy" mouth={talk(k, g, 'smile')} arms={g > 40 ? [15, 10, -150, 40] : [20, 20, -20, -20]} look={-1} />
  </Cam>,
  ({f: g}) => <Cam keys={[{t: 0, s: 0.9, x: 540, y: 900}, {t: L - dn + 12, s: 7, x: 540, y: 540, r: 10}]} bg="#2A1838">
    <W><Volcano f={g + 200} erupt={1} flow={0.7} /></W>
  </Cam>,
]} />; };

// 3. Interior: la roca se funde → MAGMA (cámara baja a las profundidades)
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const fu = H.ev(k, 'funde'); const mg = H.ev(k, 'magma'); return (<>
  <Cam keys={[{t: 0, s: 1.6, x: 540, y: 300}, {t: 40, s: 1.0, x: 540, y: 1300, r: -3}, {t: fu, s: 1.4, x: 540, y: 2150, r: 3}, {t: L, s: 1.7, x: 540, y: 2150, r: -2}]} bg="#2A1838">
    <W><CrossSection f={f} melt={Math.min(1, Math.max(0, (f - fu + 30) / 40))} />
      <Label text="CORTEZA" x={180} y={620} at={10} f={f} />
      <Label text="MANTO" x={760} y={2000} at={50} f={f} color="#FFD43B" />
      <Label text="MUCHOS KM" x={850} y={1150} at={H.ev(k, 'km')} f={f} size={48} />
      <path d="M850 1190 L850 1820" stroke="#fff" strokeWidth={8} strokeDasharray="20 16" opacity={f > H.ev(k, 'km') ? 1 : 0} /></W>
  </Cam>
  <PopText text="ROCA FUNDIDA" at={fu} y={200} size={96} color="#fff" rot={0} />
  <PopText text="= MAGMA" at={mg} y={320} size={130} color="#FF9A1A" rot={-3} /></>); };

// 4. Sube porque es menos denso → cámara magmática (la cámara sigue a una burbuja)
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const su = H.ev(k, 'sube'); const ca = H.ev(k, 'camara'); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 2000, r: 3}, {t: su, s: 1.2, x: 560, y: 1700}, {t: ca, s: 1.0, x: 540, y: 1250, r: -3}, {t: L, s: 1.15, x: 540, y: 1180, r: 2}]} bg="#2A1838">
    <W><CrossSection f={f} melt={1} rise={Math.min(1, f / 40)} chamber={Math.min(1, Math.max(0, (f - ca + 20) / 20))} />
      <Label text="CÁMARA MAGMÁTICA" x={540} y={990} at={ca} f={f} size={60} color="#FFD43B" /></W>
  </Cam>
  <PopText text="MENOS DENSO" at={10} y={200} size={100} color="#fff" rot={0} />
  <PopText text="¡SUBE!" at={su} y={320} size={110} color="#FF9A1A" rot={0} /></>); };

// 5. Presión → erupción: la cámara sube por la chimenea y sale al exterior
export const C5 = () => { const k = 5; const sa = H.ev(k, 'sale'); const lv = H.ev(k, 'lava5'); return <Cuts at={[sa + 26]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 1.3, x: 540, y: 1180}, {t: sa, s: 1.4, x: 540, y: 1150}, {t: sa + 24, s: 1.1, x: 540, y: 200, r: 6}]} shake={f < sa ? 3 + f / 8 : 8} bg="#2A1838">
    <W><CrossSection f={f} melt={1} rise={1} chamber={1 + Math.min(0.15, f / 300)} erupt={f < sa ? 0 : Math.min(1, (f - sa) / 20)} /></W>
  </Cam><PopText text="¡PRESIÓN!" at={H.ev(k, 'presion')} y={220} size={120} color="#FF4A2A" rot={-4} /></>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 2.2, x: 540, y: 500}, {t: 30, s: 0.75, x: 540, y: 950, r: -4}, {t: 120, s: 0.85, x: 540, y: 900, r: 4}]} shake={f < 20 ? 10 : 2} bg="#2A1838">
    <W><Volcano f={g + 300} erupt={1.3} flow={0.4 + f / 200} /></W>
  </Cam>{g >= lv && <><PopText text="MAGMA → LAVA" at={lv - sa - 26} y={220} size={110} color="#FFD43B" rot={-3} /></>}</>,
]} />; };

// 6. LLAMADA A LA ACCIÓN a mitad + «¿por qué no corre como el agua?»
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const li = H.ev(k, 'like'); return (<>
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1300, r: -4}, {t: 10, s: 2.3, ...face(340, 1.0)}, {t: li + 30, s: 2.1, ...face(340, 1.0)}, {t: li + 44, s: 1.2, x: 540, y: 1350}, {t: L, s: 1.4, ...face(340, 1.0), r: 4}]} shake={f < 12 ? 6 : 0} bg="#2A1838">
    <W><LavaGround f={f + 400} front={150 + f * 0.6} /></W>
    <Guy who="explo" x={340} y={yG(1.0)} s={1.0} f={f} eyes={f < 12 ? 'wide' : f > li + 50 ? 'dot' : 'happy'} mouth={talk(k, f, 'grin')} arms={f < li + 50 ? [15, 10, -150, 60] : [60, 100, -60, -100]} />
  </Cam>
  <SplashLabel text="¡ESPERA!" at={0} x={300} y={250} color="#E0262E" />
  {f >= li - 8 && f < li + 60 && <LikeSub f={f - li + 8} />}
  {f > li + 60 && <PopText text="¿Y COMO EL AGUA?" at={li + 60} y={300} size={90} color="#5EC8F2" rot={2} />}</>); };

// 7. Viscosidad: carrera agua vs lava
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const mi = H.ev(k, 'miles'); return (<>
  <Cam keys={[{t: 0, s: 1.4, x: 300, y: 700, r: -4}, {t: 40, s: 1.0, x: 540, y: 960}, {t: L, s: 1.1, x: 640, y: 1000, r: 3}]} bg="#2A2034">
    <W><Race f={f} items={[{label: 'AGUA', color: '#5EC8F2', speed: 26}, {label: 'LAVA', color: '#FF8A1A', speed: 1.3}]} /></W>
  </Cam>
  <PopText text="VISCOSIDAD" at={H.ev(k, 'visc')} y={170} size={110} color="#FFD43B" rot={-2} />
  <PopText text="MILES DE VECES" at={mi} y={1500} size={84} color="#fff" rot={0} />
  <PopText text="MÁS ESPESA" at={mi + 4} y={1600} size={96} color="#FF8A1A" rot={0} /></>); };

// 8. Sílice: basáltica (miel caliente) vs rica en sílice (pasta de dientes)
export const C8 = () => { const k = 8; const si = H.ev(k, 'silice'); const mi = H.ev(k, 'miel'); return <Cuts at={[mi - 16]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 1.3, x: 540, y: 1000, r: 6}, {t: 90, s: 1.0, x: 540, y: 960, r: -4}]} bg="#2A2034">
    <W><rect x={-1400} y={-1400} width={3880} height={5000} fill="#2A2034" /><Silica x={300} y={960} f={f} n={2} s={0.9} /><Silica x={790} y={960} f={f} n={9} s={0.9} />
      <Label text="POCA SÍLICE" x={300} y={1290} at={si} f={f} size={50} /><Label text="MUCHA SÍLICE" x={790} y={1290} at={si + 8} f={f} size={50} color="#FFD43B" /></W>
  </Cam><PopText text="+ SÍLICE = + ESPESA" at={si} y={190} size={92} color="#FFD43B" rot={-2} /></>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 960, r: 3}, {t: 90, s: 1.1, x: 600, y: 1000, r: -3}]} bg="#2A2034">
    <W><Race f={f} items={[{label: 'BASÁLTICA ~1.100 °C', color: '#FF8A1A', speed: 6}, {label: 'RICA EN SÍLICE ~800 °C', color: '#C8461A', speed: 1.2}]} /></W>
  </Cam><PopText text="COMO MIEL CALIENTE" at={0} y={190} size={74} color="#FFD43B" rot={0} />{g >= H.ev(k, 'pasta') && <PopText text="COMO PASTA DE DIENTES" at={H.ev(k, 'pasta') - mi + 16} y={1560} size={68} color="#fff" rot={0} />}</>,
]} />; };

// 9. Llega a zona rocosa y se enfría: costra que la frena
export const C9 = () => { const k = 9; const en = H.ev(k, 'enfria'); const co = H.ev(k, 'costra'); return <Cuts at={[en - 8]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 200, y: 1400}, {t: 60, s: 1.2, x: 520, y: 1450, r: 3}]} bg="#2A1838">
    <W><LavaGround f={f + 600} front={500 + f * 0.6} crust={0.4} /></W>
    <Guy who="vulca" x={700} y={yG(0.8)} s={0.8} f={f} eyes="dot" mouth={talk(k, f, 'smile')} arms={[15, 10, -100, -60]} look={-1} />
  </Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 1.3, x: 540, y: 900, r: -4}, {t: 120, s: 1.0, x: 540, y: 960, r: 4}]} bg="#E0261A">
    <W><Cooling f={f} cool={Math.min(1, f / 80)} /></W>
  </Cam><PopText text="SE ENFRÍA" at={0} y={190} size={100} color="#5EC8F2" rot={-2} />{g >= co && <PopText text="COSTRA = FRENO" at={co - en + 8} y={320} size={100} color="#fff" rot={2} />}</>,
]} />; };

// 10. Más despacio que una persona caminando (travelling lateral)
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const ca = H.ev(k, 'caminando'); const ex = 100 + f * 5; return (<>
  <Cam keys={[{t: 0, s: 0.95, x: 400, y: 1350}, {t: L, s: 0.95, x: 400 + L * 4.2, y: 1350}]} bg="#2A1838">
    <W><LavaGround f={f + 700} front={250 + f * 0.6} crust={0.6} /></W>
    <Guy who="explo" x={ex} y={yG(0.85)} s={0.85} f={f} walk={f / 3} eyes="happy" mouth="smile" look={1} />
  </Cam>
  <PopText text="PERSONA ≈ 5 km/h" at={10} y={190} size={110} color="#fff" rot={0} />
  <PopText text="MUCHAS COLADAS: MÁS LENTAS" at={ca - 30} y={320} size={64} color="#FF9A1A" rot={0} /></>); };

// 11. «¡O sea, que podría escapar andando!»
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (
  <Cam keys={[{t: 0, s: 1.4, x: 540, y: 1250, r: 6}, {t: 8, s: 2.3, ...face(340, 1.0), r: 0}, {t: L, s: 2.5, ...face(340, 1.0), r: -5}]} bg="#2A1838">
    <W><LavaGround f={f + 800} front={-200} crust={0.6} /></W>
    <Guy who="explo" x={340} y={yG(1.0) - Math.abs(Math.sin(f / 5)) * 30} s={1.0} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} />
  </Cam>); };

// 12. Final cómico: se acerca, el sombrero empieza a humear y sale corriendo + CTA
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const L = H.sLen(k); const ac = H.ev(k, 'acercarte'); const fi = H.ev(k, 'fin'); const run = f > ac + 20; const ex = run ? 440 + (f - ac - 20) * 14 : 440 - Math.min(f, 30) * 4; return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1350, r: -3}, {t: ac, s: 1.5, ...face(320, 0.95), r: 3}, {t: ac + 20, s: 0.95, x: 540, y: 1350}, {t: L, s: 0.9, x: 640, y: 1350, r: 3}]} shake={f > ac && f < ac + 16 ? 8 : 0} bg="#2A1838">
    <W><LavaGround f={f + 900} front={300 + f * 0.6} crust={0.6} />{f > ac - 10 && <Smoke x={ex + 180} y={yG(0.95) + 10} f={f * 2} n={6} spread={0.25} dark />}</W>
    <Guy who="vulca" x={760} y={yG(0.9)} s={0.9} f={f} eyes={f < ac ? 'angry' : 'happy'} mouth={talk(k, f, 'flat')} arms={[15, 10, -150, 40]} look={-1} />
    <Guy who="explo" x={ex} y={yG(0.95) - (run ? Math.abs(Math.sin(f / 3)) * 40 : 0)} s={0.95} f={f} walk={run ? f / 1.5 : 0} eyes={f > ac ? 'wide' : 'dot'} mouth={f > ac ? 'open' : 'smile'} arms={run ? [160, 20, -160, -20] : [15, 10, -15, -10]} flip={!run} look={run ? 1 : -1} />
  </Cam>
  {f > ac && f < ac + 40 && <PopText text="¡QUEMA!" at={ac} y={600} size={140} color="#FF4A2A" rot={-8} />}
  <PopText text="¿QUÉ FENÓMENO" at={ac + 40} y={170} size={100} color="#fff" rot={0} />
  <PopText text="EXPLICAMOS DESPUÉS?" at={ac + 44} y={285} size={84} color="#FF9A1A" rot={0} />
  {f >= ac + 60 && <LikeSub f={f - ac - 60} />}
  {f >= fi && f < fi + 8 && <div style={{position: 'absolute', inset: 0, background: '#FFD08A', opacity: 0.7 * (1 - (f - fi) / 8), zIndex: 50}} />}</>); };

import React from 'react';
import {useCurrentFrame, Img, staticFile, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop, Poll} from './Ui';
import {Flash} from './Kit';
import {Simple as Toony} from './Simple';
import {lerp, L3} from '../../shared/3d/kit';
import {Door, Suitcase, Table, Laptop, Monitors, Books, Parcel, Key, LiveChart, Balance, People, Tag, Memory} from './Story';
import {TStage as Stage, Room, Street, House, Outside, DayLight, NightLight} from './Sets';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const BG = '#14121C';
const PI = Math.PI;
/** Suelo de dentro de casa (para las escenas de la puerta). */
const InFloor = ({c = '#B07A4E'}) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}><planeGeometry args={[10, 8]} /><meshStandardMaterial color={c} /></mesh>;

// 0. Gancho: 20 años después, su padre llama a la puerta
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const p = ev(k, 'puerta0'); return (<>
  <Stage cam={L3(f, 0, L, [0.9, 2.5, 2.6], [0.55, 2.35, 1.2])} look={[0, 2.1, -2.6]} fov={42} bg={BG}>
    <DayLight k={0.9} /><Outside /><InFloor />
    <Door pos={[0, 0, -2]} open={lerp(f, 4, 22, 0, 1)} hall={false} />
    <Toony who="padreViejo" pos={[0, 0, -3.1]} eyes="open" brows={-0.8} arms={[12, 12]} mouth={f > p ? 0.25 * Math.abs(Math.sin(f / 3)) : 0} speed={0.6} />
    <Toony who="leoRico" pos={[-0.42, 0, 0]} rotY={PI} arms={[10, 10]} />
  </Stage>
  <Pop text="20 AÑOS DESPUÉS…" at={ev(k, 'veinte0') - 4} y={190} size={96} color="#FFD43B" />
  <Pop text="ABANDONADO A LOS 8" at={6} y={330} size={64} color="#fff" rot={2} />
</>); };

// 1. La noche que se fue: «vuelvo pronto»
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const v = ev(k, 'volvio1'); const z = lerp(f, 0, L - 4, 0.2, -3.0); return (<>
  <Stage cam={L3(f, 0, L, [-0.9, 2.0, 3.2], [-0.7, 1.9, 2.7])} look={[-0.25, 1.6, -1.4]} fov={46} bg={BG}>
    <NightLight /><Outside night /><InFloor c="#8A6A4E" />
    <pointLight position={[0, 3.2, 0.5]} intensity={5} distance={6} color="#FFC98A" />
    <Door pos={[0, 0, -2]} open={lerp(f, 0, 12, 0.3, 1) * (f > v ? lerp(f, v, v + 6, 1, 0) : 1)} hall={false} />
    <Toony who="padre" pos={[-0.25, 0, z]} rotY={PI} anim="walk" arms={[10, 10]} />
    <Suitcase pos={[0.22, 0, z + 0.05]} rotY={PI} />
    <Toony who="leoNino" pos={[-0.85, 0, 1.3]} rotY={PI + 0.25} eyes={f > v ? 'closed' : 'wide'} brows={-0.8} anim={f > v ? 'cry' : 'idle'} />
  </Stage>
  <Memory amt={0.55} />
  {f > v && f < v + 4 && <Flash color="#000" />}
  <Pop text="«VUELVO PRONTO»" at={ev(k, 'pronto1') - 6} y={200} size={100} color="#fff" />
  <Pop text="NUNCA VOLVIÓ" at={v} y={330} size={110} color="#FF5A5A" rot={3} />
</>); };

// 2. Su madre, dos trabajos y las facturas
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const fa = ev(k, 'facturas2'); return (<>
  <Stage cam={f < fa ? L3(f, 0, fa, [0.4, 2.5, 4.2], [0.2, 2.4, 3.6]) : L3(f, fa, L, [0.9, 3.0, 2.6], [0.6, 2.9, 2.1])} look={f < fa ? [0, 1.9, -0.3] : [-0.1, 1.5, -0.3]} fov={44} bg={BG}>
    <Room night kind="salon" wall="#C9B8E0" floor="#8A6A4E" />
    <Table pos={[0, 0, 0.1]} bills={f < fa ? 5 : 11} lamp />
    <Toony who="madre" pos={[-0.3, 0, -0.75]} eyes="closed" brows={-0.8} anim="cry" speed={0.5} />
    <Toony who="leoNino" pos={[1.45, 0, 0.6]} rotY={-1.9} brows={-0.6} />
  </Stage>
  <Memory amt={0.45} />
  <Pop text="2 TRABAJOS" at={10} y={190} size={110} color="#FFD43B" />
  <Pop text="FACTURAS" at={fa} y={330} size={100} color="#FF5A5A" rot={3} />
</>); };

// 3. A los 17, un móvil viejo y la bolsa
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const b = ev(k, 'bolsa3'); return (<>
  <Stage cam={L3(f, 0, L, [0.8, 2.4, 3.2], [0.4, 2.3, 2.6])} look={[0, 2.25, 0]} fov={44} bg={BG}>
    <Room night kind="cuarto" wall="#9EC8E8" />
    <Toony who="leoTeen" pos={[0, 0, 0]} rotY={0.25} phone arms={[10, 75]} eyes={f > b ? 'wide' : 'open'} look={-0.2} />
    <pointLight position={[0.1, 2.1, 0.6]} intensity={2.2} distance={1.6} color="#8FC0FF" />
  </Stage>
  <LiveChart at={b - 4} y={1370} h={420} />
  <Pop text="17 AÑOS" at={ev(k, 'diecisiete3') - 4} y={170} size={90} color="#FFD43B" rot={-3} />
  <Pop text="VELAS VERDES" at={ev(k, 'verdes3')} y={300} size={70} color="#26C281" rot={0} />
  <Pop text="VELAS ROJAS" at={ev(k, 'rojas3')} y={390} size={70} color="#EF4B5A" rot={0} />
</>); };

// 4. Gana, gana… y lo pierde todo
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const b = ev(k, 'bien4'), t = ev(k, 'tambien4'), d = ev(k, 'todo4'); const lose = f >= d; return (<>
  <Stage cam={lose ? L3(f, d, L, [0.2, 2.4, 2.3], [0.1, 2.38, 1.8]) : L3(f, 0, d, [0.9, 2.4, 3.3], [0.6, 2.35, 2.7])} look={[0, 2.25, 0]} fov={44} bg={BG}>
    <Room night kind="cuarto" wall="#9EC8E8" />
    <Toony who="leoTeen" pos={[0, 0, 0]} rotY={0.2} phone={!lose} arms={lose ? [10, 10] : [10, 75]} anim={lose ? 'scared' : f > b ? 'laugh' : 'idle'} eyes={lose ? 'wide' : f > b ? 'happy' : 'open'} brows={lose ? -0.9 : 0} />
    <pointLight position={[0.1, 2.1, 0.6]} intensity={lose ? 0.6 : 2.2} distance={1.6} color={lose ? '#FF6060' : '#8FC0FF'} />
  </Stage>
  <LiveChart at={0} y={1370} h={420} crash={d} />
  <Balance at={2} y={170} value={f < b ? '500 €' : f < t ? '620 €' : f < d ? '930 €' : '0 €'} color={lose ? '#EF4B5A' : '#26C281'} label="SU CUENTA" />
  {lose && f < d + 5 && <Flash color="#FF3030" />}
  <Pop text="¡LO PERDIÓ TODO!" at={d + 2} y={380} size={92} color="#FF5A5A" rot={0} />
</>); };

// 5. La verdad: la mayoría pierde dinero
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.2, 3.0], [0, 2.15, 2.6])} look={[0, 1.95, -0.6]} fov={46} bg={BG}>
    <Room night kind="cuarto" wall="#9EC8E8" />
    <Toony who="leoTeen" pos={[0, 0, -0.6]} rotY={0} anim="cry" eyes="closed" speed={0.6} />
  </Stage>
  <Memory amt={0.6} />
  <People at={ev(k, 'mayoria5') - 14} n={8} y={150} />
  <Pop text="LA MAYORÍA PIERDE" at={ev(k, 'mayoria5') + 10} y={1440} size={96} color="#FF5A5A" rot={-3} />
  <Tag text="ESMA: 74–89 % de cuentas minoristas de CFD pierden dinero" at={ev(k, 'mayoria5') + 10} y={1660} />
</>); };

// 6. Estudiar: riesgo, paciencia, 1 %
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const e = ev(k, 'estudiar6'), u = ev(k, 'uno6'); return (<>
  <Stage cam={L3(f, 0, L, [1.5, 2.9, 3.6], [1.0, 2.7, 3.0])} look={[0, 2.0, -0.5]} fov={44} bg={BG}>
    <Room night kind="estudio" wall="#F2D7B0" />
    <Table pos={[0, 0, 0]} lamp />
    <Laptop pos={[0.1, 1.16, 0.15]} rotY={PI} trend={0.6} />
    <Books pos={[-0.75, 1.16, 0.1]} n={5} />
    <Books pos={[-0.35, 1.16, 0.3]} n={2} />
    <Toony who="leoJoven" pos={[0.1, 0, -0.95]} rotY={0} look={Math.sin(f / 25) * 0.15} eyes="open" brows={0.4} />
  </Stage>
  <Pop text="GESTIÓN DEL RIESGO" at={e + 14} y={180} size={84} color="#FFD43B" />
  <Pop text="PACIENCIA" at={e + 40} y={300} size={84} color="#5EC8F2" rot={3} />
  <Pop text="MÁX. 1 % POR OPERACIÓN" at={u} y={1520} size={72} color="#fff" rot={0} />
  <Tag text="Historia inspiradora · no es consejo financiero" at={4} y={1660} />
</>); };

// 7. Repartidor de día, mercados de noche
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const n = ev(k, 'noche7'); const day = f < n; const x = lerp(f, 0, n, -1.6, 1.4); return (<>
  {day ? <Stage cam={[x + 1.4, 2.2, 4.2]} look={[x, 1.6, 0]} fov={44} bg={BG}>
    <Street />
    <Toony who="leoJoven" pos={[x, 0, 0]} rotY={PI / 2} anim="walk" arms={[60, 60]} />
    <Parcel pos={[x + 0.45, 1.55, 0]} />
  </Stage> : <Stage cam={L3(f, n, L, [0.9, 2.6, 3.0], [0.5, 2.5, 2.5])} look={[0, 2.05, -0.6]} fov={44} bg={BG}>
    <Room night kind="estudio" wall="#F2D7B0" />
    <Table pos={[0, 0, 0]} lamp />
    <Laptop pos={[0.1, 1.16, 0.15]} rotY={PI} trend={1} />
    <Books pos={[-0.75, 1.16, 0.1]} n={6} />
    <Toony who="leoJoven" pos={[0.1, 0, -0.95]} eyes="open" brows={0.5} speed={0.7} />
  </Stage>}
  <Pop text={day ? 'DE DÍA: REPARTIDOR' : 'DE NOCHE: MERCADOS'} at={day ? 4 : n} y={190} size={84} color={day ? '#F2A23A' : '#5EC8F2'} />
  {!day && <Pop text={`AÑO ${Math.min(7, 1 + Math.floor((f - n) / 6))}…`} at={ev(k, 'anos7') - 10} y={1520} size={100} color="#fff" rot={0} />}
</>); };

// 8. El millón… y una casa para su madre
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const m = ev(k, 'millon8'), c = ev(k, 'casa8'); const home = f >= c; const val = Math.round(lerp(f, 0, m, 12000, 1000000)); return (<>
  {!home ? <Stage cam={L3(f, 0, c, [0.9, 2.5, 4.4], [0.5, 2.4, 3.6])} look={[0, 2.0, 0]} fov={44} bg={BG}>
    <Room kind="oficina" wall="#E8E4DC" floor="#9A7A5A" />
    <Table pos={[0, 0, -0.1]} />
    <Monitors pos={[0, 1.16, -0.4]} />
    <Toony who="leoRico" pos={[0.1, 0, 0.75]} rotY={f > m ? 0.3 : PI} eyes={f > m ? 'happy' : 'open'} arms={f > m ? [150, 150] : [10, 10]} />
  </Stage> : <Stage cam={L3(f, c, L, [0.3, 2.6, 7.4], [0.2, 2.4, 6.2])} look={[0, 2.1, 0.5]} fov={44} bg={BG}>
    <House />
    <Toony who="madre" pos={[-0.6, 0, 2.2]} rotY={0.3} anim="laugh" eyes="happy" />
    <Toony who="leoRico" pos={[0.65, 0, 2.2]} rotY={-0.35} eyes="happy" arms={[10, 70]} />
    <Key pos={[0.1, 2.1, 2.8]} spin={f / 6} />
  </Stage>}
  <Balance at={2} y={190} value={`${val.toLocaleString('es-ES')} €`} label="SU CUENTA" />
  {f > m && f < m + 5 && <Flash color="#FFE9A0" />}
  {home && <Pop text="UNA CASA PARA MAMÁ 🏡" at={c} y={1520} size={78} color="#FFD43B" rot={0} />}
</>); };

// 9. Un hombre aparece frente al porche: su padre
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const p = ev(k, 'padre9'), a = ev(k, 'ayuda9'); const z = lerp(f, 0, p, 6.0, 2.4); return (<>
  <Stage cam={f < p ? L3(f, 0, p, [1.6, 2.7, 8.2], [1.3, 2.6, 7.4]) : L3(f, p, L, [0.35, 2.85, 0.5], [0.3, 2.8, 0.9])} look={f < p ? [0, 2.0, 1.2] : [-0.45, 2.3, 2.4]} fov={f < p ? 44 : 56} bg={BG}>
    <House doorOpen={lerp(f, 0, 14, 0, 1)} />
    <Toony who="leoRico" pos={[0.3, 0.45, -0.5]} rotY={0} eyes={f > p ? 'wide' : 'open'} arms={[10, 10]} />
    <Toony who="padreViejo" pos={[-0.45, 0, z]} rotY={PI} anim={f < p ? 'walk' : undefined} brows={-0.9} eyes="open" mouth={f > a - 4 && f < a + 20 ? 0.4 * Math.abs(Math.sin(f / 2.5)) : 0} arms={f > a ? [12, 40] : [12, 12]} speed={0.6} />
  </Stage>
  <Pop text="PAPÁ…" at={p} y={190} size={120} color="#fff" />
  <Pop text="PIDE AYUDA" at={a} y={330} size={96} color="#FFD43B" rot={3} />
</>); };

// 10. «No te guardo rencor… lo construyó mi madre» (desde el porche)
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const r = ev(k, 'rencor10'), m = ev(k, 'madre10'); const wide = f >= m - 12; return (<>
  <Stage cam={wide ? L3(f, m - 12, L, [1.4, 2.8, 6.6], [1.1, 2.7, 5.8]) : L3(f, 0, m, [0.6, 2.5, 3.6], [0.55, 2.55, 2.9])} look={wide ? [0, 2.1, 0.6] : [0.3, 2.75, -0.5]} fov={wide ? 44 : 38} bg={BG}>
    <House doorOpen={1} />
    <Toony who="leoRico" pos={[0.3, 0.45, -0.5]} rotY={0} mouth={mo(k, f)} eyes="open" brows={0.2} speed={0.8} />
    {wide && <Toony who="madre" pos={[-0.7, 0.45, -1.05]} rotY={0.35} eyes="happy" />}
    <Toony who="padreViejo" pos={[-0.6, 0, 2.4]} rotY={PI} brows={-0.9} speed={0.5} />
  </Stage>
  <Pop text="SIN RENCOR" at={r} y={190} size={110} color="#5EC8F2" />
  <Pop text="«LO CONSTRUYÓ MI MADRE»" at={m} y={330} size={74} color="#F48FA0" rot={2} />
</>); };

// 11. El padre se queda abajo, mirando a su hijo en el porche
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); const mi = ev(k, 'mirando11'); const close = f >= mi; return (<>
  <Stage cam={close ? L3(f, mi, L, [-1.7, 3.6, 5.6], [-1.55, 3.5, 5.1]) : L3(f, 0, mi, [-1.6, 2.4, 7.4], [-1.2, 2.5, 6.0])} look={close ? [0.1, 2.6, -0.4] : [0, 2.1, 0.4]} fov={close ? 38 : 44} bg={BG}>
    <House doorOpen={1} night />
    <Toony who="leoRico" pos={[0.3, 0.45, -0.5]} rotY={-0.15} eyes="open" brows={-0.2} />
    <Toony who="madre" pos={[-0.55, 0.45, -0.75]} rotY={0.25} eyes="open" />
    <Toony who="padreViejo" pos={[-0.75, 0, 2.4]} rotY={PI} look={close ? -0.1 : 0} brows={-0.9} speed={0.4} />
  </Stage>
  <Memory amt={0.35} />
  <Pop text="SE QUEDÓ MIRANDO…" at={mi} y={190} size={84} color="#fff" />
</>); };

// 12. «Edit» final: cortes al ritmo del beat (150 BPM = 12 fotogramas por golpe) + pregunta + sígueme
const BT = 12;
const SHOTS = [
  ['p11', 12, 'LEO HOY'], ['p13', 12], ['p10', 6], ['p15', 6],
  ['p3', 12, 'DISCIPLINA'], ['p14', 12], ['p2', 6], ['p9', 6],
  ['p1', 12, 'PACIENCIA'], ['p16', 12], ['p7', 6], ['p5', 6],
  ['p6', 12, 'LIBERTAD'], ['p8', 12], ['COUNT', 36],
];
const LOOP = ['p14', 'p16', 'p13', 'p11', 'p10', 'p6', 'p3', 'p8'];
const shotAt = (f) => {
  let t = 0;
  for (let i = 0; i < SHOTS.length; i++) { const [img, d, txt] = SHOTS[i]; if (f < t + d) return {i, img, d, txt, lf: f - t}; t += d; }
  const j = Math.floor((f - t) / (BT * 2)); return {i: SHOTS.length + j, img: LOOP[j % LOOP.length], d: BT * 2, lf: (f - t) % (BT * 2), calm: true};
};
const rnd = (n) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
const Photo = ({img, lf, d, i, calm}) => {
  const k = Math.exp(-lf / (calm ? 6 : 3));
  const sc = 1.13 + (calm ? 0.12 : 0.28) * k + (lf / d) * 0.06;
  const rot = (i % 2 ? 1 : -1) * 2.2 * k;
  const sh = lf < 4 && !calm ? (rnd(i * 7 + lf) - 0.5) * 40 : 0, sv = lf < 4 && !calm ? (rnd(i * 13 + lf) - 0.5) * 30 : 0;
  const bw = d === 6 && i % 4 === 3;
  const st = (extra) => ({position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '50% 18%', transform: `translate(${sh + (extra || 0)}px, ${sv}px) rotate(${rot}deg) scale(${sc})`});
  const split = !calm && lf < 5 ? (5 - lf) * 6 : 0;
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000', filter: bw ? 'grayscale(1) contrast(1.35)' : 'contrast(1.15) saturate(1.25)'}}>
    <Img src={staticFile(`fotos/${img}.jpg`)} style={st()} />
    {split > 0 && <><Img src={staticFile(`fotos/${img}.jpg`)} style={{...st(split), opacity: 0.3, mixBlendMode: 'screen', filter: 'sepia(1) saturate(6) hue-rotate(-40deg)'}} />
      <Img src={staticFile(`fotos/${img}.jpg`)} style={{...st(-split), opacity: 0.3, mixBlendMode: 'screen', filter: 'sepia(1) saturate(6) hue-rotate(160deg)'}} /></>}
  </AbsoluteFill>;
};
const Slam = ({text, lf}) => {
  const k = Math.max(0, 1 - lf / 4);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: Math.min(130, 880 / (text.length * 0.66)), whiteSpace: 'nowrap', color: '#fff', letterSpacing: 4, transform: `scale(${1 + 0.35 * k * k})`, opacity: lf < 1 ? 0.6 : 1, textShadow: '0 0 0 #000, 6px 6px 0 #000, -6px -6px 0 #000, 6px -6px 0 #000, -6px 6px 0 #000, 0 14px 30px rgba(0,0,0,0.7)', zIndex: 42}}>{text}</div>;
};
const Count = ({lf}) => {
  const p = Math.min(1, lf / 26); const e = 1 - Math.pow(1 - p, 3);
  const v = Math.round(500 + (1000000 - 500) * e);
  const pts = Array.from({length: 40}, (_, j) => { const x = j / 39; const y = Math.pow(x, 2.2) + Math.sin(j * 1.7) * 0.03; return `${60 + x * 960},${1250 - y * 520}`; }).slice(0, Math.max(2, Math.round(40 * e)));
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #10301E 0%, #050807 70%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><polyline points={pts.join(' ')} fill="none" stroke="#2BE07A" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 18px #2BE07A)'}} /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 70, color: '#9FF5C4'}}>DE 500 € A…</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: p >= 1 ? 150 : 140, color: p >= 1 ? '#FFD43B' : '#fff', textShadow: '0 8px 0 #000', transform: `scale(${p >= 1 ? 1 + 0.15 * Math.exp(-(lf - 26) / 3) : 1})`}}>{v.toLocaleString('es-ES')} €</div>
  </AbsoluteFill>;
};
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const sh = shotAt(f); const cta = Math.round((TL.sentences[12].start - TL.scenes[12].start) * 30); return (<>
  {sh.img === 'COUNT' ? <Count lf={sh.lf} /> : <Photo {...sh} />}
  {!sh.calm && sh.img !== 'COUNT' && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)'}} />}
  {sh.calm && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.1) 60%, rgba(0,0,0,0.6) 100%)'}} />}
  {sh.lf < 3 && sh.d >= 12 && <AbsoluteFill style={{background: '#fff', opacity: (3 - sh.lf) / 3 * (sh.calm ? 0.5 : 0.9), zIndex: 41}} />}
  {sh.txt && <Slam text={sh.txt} lf={sh.lf} />}
  {f >= cta - 10 && <Poll at={cta - 10} a="LE AYUDO" b="CIERRO LA PUERTA" y={230} />}
  <Pop text="¡SÍGUEME!" at={ev(k, 'sigueme12')} y={1540} size={120} color="#FFD43B" rot={0} />
  <Tag text="Imágenes ilustrativas" at={0} y={1760} />
</>); };

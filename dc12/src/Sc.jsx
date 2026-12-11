import React from 'react';
import {useCurrentFrame, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Stage} from '../../shared/3d/World';
import {lerp, L3} from '../../shared/3d/kit';
import {TStage, Room, Street, House} from '../../dc11/src/Sets';
import {Simple as P} from '../../dc11/src/Simple';
import {Monitors, Tag} from '../../dc11/src/Story';
import {NetGlobe, Cafe, Hospital, Airport} from './Places';
import {Hud, Holo, WifiOff, Glitch, Counter, Chips, Board, Bars, Screens, Meter, Feed, CY, RD, GR} from './Fx';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const PI = Math.PI;
const SPACE = '#03050E';
const Dark = ({a = 0.55}) => <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(3,6,18,${a * 0.5}) 0%, rgba(3,6,18,${a}) 70%)`, zIndex: 25}} />;
const Grid = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{background: SPACE}}>
  <div style={{position: 'absolute', left: -540, right: -540, top: 900, height: 1400, transform: 'perspective(600px) rotateX(62deg)', transformOrigin: 'top', backgroundImage: 'linear-gradient(rgba(57,230,255,0.35) 2px, transparent 2px), linear-gradient(90deg, rgba(57,230,255,0.35) 2px, transparent 2px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${(f * 4) % 90}px`}} />
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(57,100,255,0.25) 0%, rgba(0,0,0,0) 60%)'}} />
</AbsoluteFill>; };
const Src = ({text, at = 0}) => <Tag text={text} at={at} y={1760} />;

// 0. Gancho: te despiertas y no hay Internet
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const d = ev(k, 'desap0'); return (<>
  <TStage cam={L3(f, 0, L, [0.9, 2.6, 4.6], [0.4, 2.6, 3.2])} look={[0, 2.3, 0]} fov={44} bg="#9FD4FF">
    <Room wall="#B9D8F0" kind="cuarto" />
    <P who="yo" pos={[0, 0, 0]} rotY={0.1} phone arms={[10, 70]} eyes={f > d ? 'wide' : 'open'} brows={f > d ? 0.6 : 0} mouth={f > d ? 0.35 : 0} />
  </TStage>
  {f > d && <Dark a={0.45} />}
  <WifiOff at={d} y={250} size={360} />
  <Glitch amt={lerp(f, d - 2, d + 3, 0, 1) * lerp(f, d + 10, d + 20, 1, 0.25)} />
  <Pop text="INTERNET: 0 %" at={ev(k, 'planeta0') - 6} y={800} size={110} color={RD} rot={0} />
  <Hud clock="07:00" />
</>); };

// 1. 5.500 millones de personas desconectadas
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const m = ev(k, 'millones1'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.4, 10.5], [0, 0.2, 8.6])} look={[0, -0.3, 0]} fov={42} bg={SPACE}>
    <NetGlobe r={1.15} off={lerp(f, m - 20, L - 10, 0, 1)} spin={f * 0.012} />
  </Stage>
  <Counter at={m - 16} to={5500000000} dur={30} y={240} size={112} label="PERSONAS DESCONECTADAS" color={RD} />
  <Glitch amt={lerp(f, ev(k, 'golpe1') - 2, ev(k, 'golpe1') + 8, 0.8, 0)} />
  <Src text="Fuente: UIT (ONU), 2024" at={m - 10} />
  <Hud clock="07:01" />
</>); };

// 2. Bancos: pagar el café
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const n = ev(k, 'nada2'), t = ev(k, 'tarjetas2'), e = ev(k, 'efectivo2'); return (<>
  <TStage cam={f < t ? L3(f, 0, t, [1.6, 2.5, 4.2], [1.3, 2.3, 3.4]) : L3(f, t, L, [-0.4, 3.0, 5.6], [-0.2, 2.9, 5.0])} look={f < t ? [0.4, 1.6, 0.3] : [0, 2.0, 0]} fov={44} bg="#E9C9A0">
    <Cafe err={f >= n ? 1 : 0} />
    <P who="camarero" pos={[-0.3, 0, -0.9]} rotY={0} eyes={f >= n ? 'wide' : 'open'} arms={f >= n ? [30, 30] : [10, 10]} brows={f >= n ? 0.6 : 0} />
    <P who="yo" pos={[0.75, 0, 1.25]} rotY={PI - 0.35} phone={f < e} arms={f < e ? [10, 70] : [10, 55]} />
    {f >= e && <mesh position={[0.6, 1.3, 0.75]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.32, 0.02, 0.16]} /><meshStandardMaterial color="#5FB86A" /></mesh>}
  </TStage>
  <Pop text="PAGO RECHAZADO" at={n} y={200} size={96} color={RD} rot={-3} />
  <Chips y={1420} items={[{at: t, icon: '💳', label: 'TARJETA', ok: false}, {at: t + 9, icon: '📱', label: 'BIZUM', ok: false}, {at: t + 18, icon: '🏧', label: 'CAJEROS', ok: false}, {at: e, icon: '💶', label: 'EFECTIVO', ok: true}]} />
  <Hud clock="08:15" />
</>); };

// 3. Hospital: historiales que no cargan → papel
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const c = ev(k, 'cargan3'), pa = ev(k, 'papel3'); return (<>
  <TStage cam={L3(f, 0, L, [1.0, 2.7, 5.4], [0.6, 2.6, 4.4])} look={[0.5, 2.0, -0.6]} fov={46} bg="#CDEDEA">
    <Hospital err={f >= c - 10 ? 1 : 0} />
    <P who="medica" pos={[0.2, 0, -0.2]} rotY={f < pa ? 0.9 : 0.15} eyes={f >= c && f < pa ? 'wide' : 'open'} brows={f >= c ? 0.5 : 0} arms={f >= pa ? [10, 60] : [10, 10]} look={f < pa ? 0.3 : 0} />
    {f >= pa && <group position={[0.55, 1.45, 0.3]} rotation={[-0.9, 0.2, 0]}><mesh><boxGeometry args={[0.36, 0.48, 0.02]} /><meshStandardMaterial color="#8A5A3A" /></mesh><mesh position={[0, -0.02, 0.012]}><boxGeometry args={[0.3, 0.38, 0.01]} /><meshStandardMaterial color="#FFFFFF" /></mesh></group>}
  </TStage>
  <Holo at={c - 12} x={140} y={300} w={800} color={RD} until={pa - 2}>
    <div style={{fontSize: 52, fontWeight: 700, textAlign: 'center'}}>⚠ HISTORIAL CLÍNICO</div>
    <div style={{fontSize: 40, textAlign: 'center', color: RD, marginTop: 6}}>NO DISPONIBLE · SIN RED</div>
  </Holo>
  <Pop text="📋 PAPEL Y BOLÍGRAFO" at={pa} y={250} size={84} color="#FFD43B" rot={-2} />
  <Hud clock="10:30" />
</>); };

// 4. No es ciencia ficción: julio de 2024
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const y = ev(k, 'y2024'), o = ev(k, 'ocho4'), v = ev(k, 'vuelos4'); return (<>
  <Grid />
  <Pop text="JULIO 2024" at={y - 6} y={200} size={130} color={CY} rot={0} />
  <Screens at={o - 26} y={390} n={40} dur={40} />
  <Counter at={o - 4} to={8500000} dur={26} y={880} size={120} label="ORDENADORES BLOQUEADOS" color="#5A9BFF" />
  <Chips y={1420} items={[0, 1, 2].map((i) => ({at: v - 6 + i * 6, icon: '✈', label: 'CANCELADO', ok: false}))} />
  <Src text="Fallo de CrowdStrike · 19/07/2024" at={y} />
  <Hud clock="10:45" />
</>); };

// 5. Aeropuerto: los aviones vuelan, pero colapso en tierra
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const r = ev(k, 'radio5'), c = ev(k, 'colapsan5'); const wide = f >= c - 20; return (<>
  <TStage cam={wide ? L3(f, c - 20, L, [0.4, 3.6, 8.6], [0.2, 3.3, 7.4]) : L3(f, 0, c - 20, [2.2, 3.4, 6.6], [1.4, 3.6, 5.6])} look={wide ? [0, 2.0, -1] : [-0.5, 3.6, -4]} fov={48} bg="#8FCBF5">
    <Airport />
    <P who="viajera" pos={[-1.2, 0, 0.4]} rotY={PI * 0.9} look={-0.2} />
    <P who="viajero" pos={[0.1, 0, 1.0]} rotY={PI} anim={wide ? 'scared' : undefined} />
    <P who="yo" pos={[1.3, 0, 0.6]} rotY={PI + 0.3} phone arms={[10, 70]} />
    {wide && <><P who="oficinista" pos={[2.4, 0, -1.0]} rotY={0} arms={[40, 40]} eyes="wide" /><P who="vecina" pos={[-2.4, 0, 1.6]} rotY={0.4} anim="scared" /></>}
  </TStage>
  <Board at={8} cancelAt={20} y={300} />
  <Holo at={r - 4} x={150} y={940} w={780} color={GR} until={c - 22}>
    <div style={{fontSize: 46, fontWeight: 700, textAlign: 'center'}}>📡 RADIO + RADAR</div>
    <div style={{fontSize: 40, textAlign: 'center', color: GR}}>LOS AVIONES SIGUEN VOLANDO</div>
  </Holo>
  <Pop text="COLAPSO EN TIERRA" at={c - 6} y={1400} size={96} color={RD} rot={0} />
  <Hud clock="12:00" />
</>); };

// 6. Oficina: sin correo ni nube
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const p = ev(k, 'para6'), t = ev(k, 'tres6'); return (<>
  <TStage cam={L3(f, 0, L, [0.6, 2.8, 5.8], [0.3, 2.7, 4.8])} look={[0, 1.9, -0.8]} fov={46} bg="#F2E6D0">
    <Room wall="#E6EEF4" floor="#9A8A7A" kind="oficina" />
    <mesh position={[0, 0.75, -1.15]}><boxGeometry args={[3.6, 0.08, 0.9]} /><meshStandardMaterial color="#C8A882" /></mesh>
    {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 0.37, -1.15]}><boxGeometry args={[0.08, 0.74, 0.8]} /><meshStandardMaterial color="#8A6A4A" /></mesh>)}
    <Monitors pos={[0, 0.79, -1.35]} />
    <P who="oficinista" pos={[-0.9, 0, 0.1]} rotY={f >= p ? 0.5 : PI * 0.95} anim={f >= p ? 'scared' : undefined} />
    <P who="jefa" pos={[1.0, 0, 0.3]} rotY={-0.4} eyes={f >= p ? 'wide' : 'open'} brows={f >= p ? 0.7 : 0} arms={f >= p ? [60, 60] : [10, 10]} mouth={f >= p ? 0.4 : 0} />
  </TStage>
  {f >= p && <Dark a={0.4} />}
  <Chips y={260} items={[{at: p - 24, icon: '📧', label: 'CORREO', ok: false}, {at: p - 14, icon: '☁', label: 'NUBE', ok: false}]} />
  <Counter at={t - 4} to={300000000000} dur={30} y={560} size={92} prefix="+" label="EMAILS AL DÍA" color={CY} />
  <Src text="Fuente: The Radicati Group, 2024" at={t} />
  <Hud clock="15:00" />
</>); };

// 7. Redes sociales en silencio · 2021
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const y = ev(k, 'y2021'), c = ev(k, 'caos7'); return (<>
  <TStage cam={L3(f, 0, L, [-2.8, 2.7, 7.6], [-2.4, 2.6, 6.2])} look={[-2.2, 2.0, 0]} fov={46} bg="#5FA8E8">
    <Street />
    <P who="vecino" pos={[-3.5, 0, 0.3]} rotY={0.3} phone arms={[10, 70]} brows={-0.5} />
    <P who="viajera" pos={[-2.2, 0, 0.6]} rotY={0} phone arms={[10, 70]} eyes="closed" brows={-0.6} />
    <P who="yo" pos={[-0.9, 0, 0.2]} rotY={-0.3} phone arms={[10, 70]} brows={-0.5} />
  </TStage>
  <Feed at={6} y={300} />
  <Holo at={y - 4} x={110} y={860} w={860} color={MGc}>
    <div style={{fontSize: 46, fontWeight: 700, textAlign: 'center'}}>4 OCT 2021 · 6 HORAS</div>
    <div style={{fontSize: 38, textAlign: 'center', color: '#FFB0D0'}}>sin WhatsApp, Instagram ni Facebook</div>
  </Holo>
  <Glitch amt={lerp(f, c - 2, c + 2, 0, 0.9) * lerp(f, c + 6, c + 16, 1, 0)} />
  <Src text="Caída de Meta, 4/10/2021" at={y} />
  <Hud clock="18:00" />
</>); };
const MGc = '#FF3D8B';

// 8. Llamadas y SMS… con la red saturada
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const s = ev(k, 'saturada8'); return (<>
  <TStage cam={L3(f, 0, L, [0.8, 2.6, 4.0], [0.5, 2.6, 3.3])} look={[0, 2.35, 0]} fov={44} bg="#2A2440">
    <Room night wall="#9EC8E8" kind="salon" />
    <P who="abuelo" pos={[0, 0, 0]} rotY={0.15} phone arms={[10, 75]} mouth={f < s ? 0.3 * Math.abs(Math.sin(f / 3)) : 0} eyes={f >= s ? 'wide' : 'open'} brows={f >= s ? 0.5 : 0} />
  </TStage>
  <Chips y={260} items={[{at: 4, icon: '📞', label: 'LLAMADAS', ok: true}, {at: 12, icon: '✉', label: 'SMS', ok: true}]} />
  <Meter at={14} red={s} y={1400} />
  <Hud clock="19:30" />
</>); };

// 9. Los que más sufrirían
export const C9 = () => { const k = 9; const f = useCurrentFrame(); return (<>
  <Grid />
  <Bars y={360} title="▲ LOS MÁS AFECTADOS" items={[
    {at: ev(k, 'bancos9'), icon: '🏦', label: 'BANCOS', v: 0.97},
    {at: ev(k, 'tiendas9'), icon: '🛒', label: 'TIENDAS ONLINE', v: 0.95},
    {at: ev(k, 'logistica9'), icon: '🚚', label: 'LOGÍSTICA', v: 0.9},
    {at: ev(k, 'logistica9') + 14, icon: '✈', label: 'TRANSPORTE', v: 0.72},
    {at: ev(k, 'logistica9') + 22, icon: '🏥', label: 'HOSPITALES', v: 0.62},
  ]} />
  <Src text="Valoración orientativa" at={ev(k, 'bancos9')} />
  <Hud clock="20:00" />
</>); };

// 10. Por la noche: la gente sale a la calle
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const v = ev(k, 'vecinos10'); return (<>
  <TStage cam={L3(f, 0, L, [2.4, 3.4, 11.5], [1.6, 3.2, 10.0])} look={[0, 1.8, 1.8]} fov={44} bg="#141A40">
    <House night />
    <P who="vecina" pos={[-1.0, 0, 3.0]} rotY={0.7} anim="laugh" />
    <P who="yo" pos={[0.2, 0, 3.6]} rotY={-0.3} eyes="happy" mouth={0.3 * Math.abs(Math.sin(f / 4))} />
    <P who="abuelo" pos={[1.2, 0, 2.6]} rotY={-1.0} eyes="happy" arms={[10, 35]} />
    <P who="vecino" pos={[-0.3, 0.45, -0.6]} rotY={0.2} eyes="happy" />
  </TStage>
  <Pop text="SIN PANTALLAS 🌙" at={4} y={220} size={92} color="#FFD43B" rot={-3} />
  <Pop text="HABLANDO CON LOS VECINOS" at={v - 10} y={1400} size={72} color="#fff" rot={0} />
  <Hud clock="21:00" />
</>); };

// 11. Vuelve la conexión + pregunta + sígueme
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.3, 8.4], [0, 0.5, 10.0])} look={[0, 0.1, 0]} fov={42} bg={SPACE}>
    <NetGlobe r={1.4} off={lerp(f, 0, 40, 1, 0)} spin={1.2 + f * 0.012} />
  </Stage>
  <Pop text="¿QUÉ HARÍAS TÚ?" at={2} y={200} size={110} color="#FFD43B" rot={-3} />
  <Pop text="24 H SIN INTERNET" at={16} y={360} size={80} color={CY} rot={2} />
  <Pop text="💬 COMENTA" at={ev(k, 'comentarios11') - 6} y={1400} size={90} color="#fff" rot={0} />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sigueme11')} y={1560} size={120} color="#FFD43B" rot={0} />
  <Hud clock="07:00" online={f > 40} />
</>); };

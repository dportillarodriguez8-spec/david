import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Guy, INK} from './Guy';
import {Bill, Coin, Mansion, Office, MoneyRoom, Garage, SportsCar} from './Lux';
import {Cam, W} from './Kit';
import {PopText, Sunburst, SplashLabel} from './Fx';
import {H, yG, face, talk, Cuts, Amount} from './ScA';

const Rain = ({f, n = 16}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 30}}>{Array.from({length: n}).map((_, i) => { const t = f - i * 2; if (t < 0) return null; return <Bill key={i} x={(i * 173) % 1000 + 40 + Math.sin(t / 8 + i) * 40} y={-100 + ((t * 14) % 2100)} s={0.9} r={t * 4 + i * 30} />; })}</svg>;

// 8. 19.178 € por semana (contrapicado de la mansión, lluvia de billetes, el multimillonario se sorprende)
export const S8 = () => { const k = 8; const se = H.ev(k, 'semana'); return <Cuts at={[se - 34]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, x: 540, y: 1300, r: 4}, {t: 40, s: 1.0, x: 540, y: 900, r: 0}]} bg="#F6B66E"><W><Mansion f={f} /></W><Guy who="guarda" x={260} y={yG(0.7, 1420)} s={0.7} f={f} walk={f / 4} eyes="dot" mouth="smile" shades /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.3, ...face(380, 0.95, 1500)}, {t: 70, s: 1.05, x: 540, y: 1150}]} bg="#F6B66E"><W><Mansion f={f + 60} /></W><Guy who="rico" x={380} y={yG(0.95, 1500)} s={0.95} f={f} eyes="wide" mouth="o" arms={[120, 40, -120, -40]} /></Cam><Rain f={f} /><Amount f={f} at={26} to={19178} unit="POR SEMANA" /></>]} />; };

// 9. "¡¿Cuánto?!" (primerísimo primer plano del multimillonario)
export const S9 = () => { const k = 9; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.8, ...face(360, 1.0, 1500)}, {t: 8, s: 2.7, ...face(360, 1.0, 1500)}, {t: H.sLen(k), s: 2.8, ...face(360, 1.0, 1500)}]} shake={6} bg="#F6B66E">
    <W><Mansion f={f + 100} /></W>
    <Guy who="rico" x={360} y={yG(1.0, 1500)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'open')} arms={[150, 40, -150, -40]} />
  </Cam>); };

// 10. 83.333 € al mes (garaje de deportivos: travelling y celebración)
export const S10 = () => { const k = 10; const me = H.ev(k, 'mes'); return <Cuts at={[me - 30]} parts={[
  ({f}) => { const x = -100 + f * 6; return <Cam keys={[{t: 0, s: 1.0, x: 360, y: 1250}, {t: 90, s: 1.0, x: 360 + 90 * 6, y: 1250}]} bg="#1E2028"><W><Garage f={f} /></W><Guy who="guarda" x={x} y={yG(0.85, 1700)} s={0.85} f={f} walk={f / 4} shades eyes="dot" mouth="smile" look={1} arms={[20, 20, -20, -20]} /></Cam>; },
  ({f}) => <><Cam keys={[{t: 0, s: 0.9, x: 540, y: 1300, r: -8}, {t: 80, s: 1.2, ...face(380, 0.9, 1700), r: 6}]} bg="#1E2028"><W><Garage f={f + 90} /></W><Guy who="guarda" x={380} y={yG(0.9, 1700) - Math.abs(Math.sin(f / 5)) * 40} s={0.9} f={f} eyes="happy" mouth="grin" arms={[150 + Math.sin(f / 3) * 15, 20, -150 - Math.sin(f / 3) * 15, -20]} /></Cam><Amount f={f} at={22} to={83333} unit="AL MES" /></>]} />; };

// 11. Tras 365 días… ¡un millón de euros! (montaña de dinero, mansión con piscina; plano general)
export const S11 = () => { const k = 11; const f = useCurrentFrame(); const an = H.ev(k, 'anio'); const L = H.sLen(k); const h = Math.min(1, Math.max(0.05, (f - 10) / (an))); return (<>
  <Cam keys={[{t: 0, s: 1.7, ...face(560, 0.7, 1800)}, {t: an - 6, s: 1.0, x: 540, y: 1200}, {t: an + 4, s: 0.72, x: 540, y: 1150}, {t: L, s: 0.78, x: 540, y: 1180}]} shake={f > an && f < an + 12 ? 6 : 0} bg="#F6B66E">
    <W><Mansion f={f} pool mountain={h} /></W>
    <Guy who="guarda" x={560} y={yG(0.7, 1800)} s={0.7} f={f} eyes={f > an ? 'happy' : 'dot'} mouth={f > an ? 'grin' : 'smile'} arms={f > an ? [150, 20, -150, -20] : [15, 10, -15, -10]} />
  </Cam>
  <PopText text="1.000.000 €" at={an} y={230} size={160} color="#FFD43B" rot={-3} />
  <PopText text="EN UN AÑO" at={an + 6} y={410} size={84} color="#fff" rot={0} /></>); };

// 12. "¿Y tú nunca descansas?" (oficina; por encima del hombro)
export const S12 = () => { const k = 12; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.1, x: 560, y: 1150}, {t: H.sLen(k), s: 1.35, ...face(560, 1.0)}]} bg="#E9E2D6">
    <W><Office f={f} /></W>
    <Guy who="rico" x={560} y={yG(1.0)} s={1.0} f={f} eyes="sad" mouth={talk(k, f, 'flat')} arms={[15, 10, -70, -60]} look={-1} />
    <Guy who="guarda" x={-180} y={yG(1.5) + 300} s={1.5} f={f} blur={2} />
  </Cam>); };

// 13. "¡Por ese sueldo, ni parpadeo!" (primer plano, ojos sin parpadear; el compañero dormido detrás)
export const S13 = () => { const k = 13; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...face(300, 1.0)}, {t: H.sLen(k), s: 2.0, ...face(300, 1.0)}]} bg="#E9E2D6">
    <W><Office f={f + 60} /></W>
    <Guy who="socio" x={700} y={yG(0.8)} s={0.8} f={f} eyes="closed" mouth="o" tilt={-12} blur={1.5} />
    <Guy who="guarda" x={300} y={yG(1.0)} s={1.0} f={f + 50} eyes="wide" mouth={talk(k, f, 'grin')} arms={[15, 10, -100, -30]} />
  </Cam>
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{[0, 1, 2].map((i) => { const t = (f / 30 + i / 3) % 1; return <text key={i} x={880 + t * 40} y={700 - t * 120} fontFamily="Fredoka" fontWeight={700} fontSize={50 + t * 30} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={1 - t}>Z</text>; })}</svg></>); };

// 14. Cierre: ¿Qué trabajo calculamos después? + like y suscríbete
export const S14 = () => { const k = 14; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1300, r: -3}, {t: L, s: 0.82, x: 540, y: 1250, r: 3}]} bg="#F6B66E">
    <W><Mansion f={f + 200} pool mountain={1} /></W>
    <Guy who="rico" x={-40} y={yG(0.75, 1820)} s={0.75} f={f} eyes="wide" mouth="o" look={1} />
    <Guy who="guarda" x={360} y={yG(0.8, 1840)} s={0.8} f={f} eyes="happy" mouth="grin" arms={[150, 20, -150, -20]} />
    <Guy who="socio" x={740} y={yG(0.75, 1820)} s={0.75} f={f} eyes="money" mouth="grin" look={-1} />
  </Cam>
  <PopText text="¿QUÉ TRABAJO" at={0} y={200} size={100} color="#fff" rot={0} />
  <PopText text="CALCULAMOS DESPUÉS?" at={4} y={310} size={86} color="#FFD43B" rot={0} />
  <PopText text="¡DALE LIKE Y SUSCRÍBETE!" at={36} y={1480} size={78} color="#fff" rot={0} /></>); };

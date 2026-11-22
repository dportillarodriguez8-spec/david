import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Guy, INK} from './Guy';
import {LDefs, Bill, Coin, Mansion, CarInside, Office, MoneyRoom, Garage, LikeSub, SportsCar} from './Lux';
import {Cam, W, Flash} from './Kit';
import {PopText, Sunburst, SplashLabel} from './Fx';

export const H = makeHelpers(TL);
export const yG = (s, g = 1560) => g - 740 * s;
export const face = (x, s, g = 1560) => ({x: x + 200 * s, y: yG(s, g) + 185 * s});
export const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
export const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 5 && <Flash len={5} />}</>; };
/** Cantidad grande con contador que sube. */
export const Amount = ({f, at = 0, to, dec = 0, unit, y = 230, color = '#5BE35B'}) => {
  if (f < at) return null; const p = to >= 100 ? Math.min(1, (f - at) / 18) : 1; const v = to * (1 - Math.pow(1 - p, 3));
  const [ent, frac] = v.toFixed(dec).split('.'); const txt = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + frac : '');
  return <><PopText text={`${txt} €`} at={at} y={y} size={150} color={color} rot={-3} /><PopText text={unit} at={at + 6} y={y + 170} size={70} color="#fff" rot={0} /></>;
};
const Rain = ({f, n = 14, from = 0}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 30}}>{Array.from({length: n}).map((_, i) => { const t = f - from - i * 2; if (t < 0) return null; return <Bill key={i} x={(i * 173) % 1000 + 40 + Math.sin(t / 8 + i) * 40} y={-100 + t * 14} s={0.9} r={t * 4 + i * 30} />; })}</svg>;

// 0. Gancho: primer plano → zoom out a la mansión
export const S0 = () => { const f = useCurrentFrame(); const L = H.sLen(0); return (<>
  <Cam keys={[{t: 0, s: 3.0, ...face(380, 0.75, 1400)}, {t: 18, s: 2.8, ...face(380, 0.75, 1400)}, {t: 40, s: 0.85, x: 540, y: 1000}, {t: L, s: 0.9, x: 540, y: 1020}]} bg="#F6B66E">
    <W><Mansion f={f} /></W>
    <Guy who="guarda" x={380} y={yG(0.75, 1400)} s={0.75} f={f} shades eyes="dot" mouth="flat" arms={[30, 60, -30, -60]} />
  </Cam>
  <PopText text="1.000.000 €" at={-4} y={220} size={150} color="#5BE35B" rot={-3} />
  <PopText text="AL AÑO" at={4} y={390} size={84} color="#fff" rot={0} /></>); };

// 1. ¿Cuánto gana cada segundo? (mira el reloj; cámara gira alrededor)
export const S1 = () => { const f = useCurrentFrame(); const L = H.sLen(1); return (<>
  <Cam keys={[{t: 0, s: 1.15, x: 520, y: 1150, r: -6}, {t: L, s: 1.45, ...face(320, 1.0), r: 6}]} bg="#E9E2D6">
    <W><Office f={f} /></W>
    <Guy who="guarda" x={320} y={yG(1.0)} s={1.0} f={f} eyes="dot" mouth="flat" arms={[100, -150, -15, -10]} look={-0.5} />
  </Cam>
  <SplashLabel text="¿POR SEGUNDO?" at={8} x={150} y={300} color="#5EC8F2" /></>); };

// 2. 3 céntimos por segundo
export const S2 = () => { const k = 2; const tr = H.ev(k, 'tres'); return <Cuts at={[tr - 6]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.4, ...face(340, 1.0)}, {t: 40, s: 1.7, ...face(340, 1.0)}]} bg="#E9E2D6"><W><Office f={f + 60} /></W><Guy who="guarda" x={340} y={yG(1.0)} s={1.0} f={f} eyes="wide" mouth="o" arms={[15, 10, -90, -80]} prop="coin" /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 2.6, x: face(340, 1.0).x + 60, y: face(340, 1.0).y + 260}, {t: 50, s: 2.2, x: face(340, 1.0).x + 40, y: face(340, 1.0).y + 200}]} bg="#E9E2D6"><W><Office f={f + 100} /></W><Guy who="guarda" x={340} y={yG(1.0)} s={1.0} f={f} eyes="sad" mouth="sad" arms={[15, 10, -90, -80]} prop="coin" /></Cam><Amount f={f} at={0} to={0.03} dec={2} unit="POR SEGUNDO" color="#C98A3A" /></>]} />; };

// 3. Compañero: "¡Eso no da ni para un chicle!"
export const S3 = () => { const k = 3; const f = useCurrentFrame(); const ch = H.ev(k, 'chicle'); const bub = Math.max(0, Math.min(1, (f - ch) / 12)); return (
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 12, s: 1.5, ...face(520, 0.95)}, {t: H.sLen(k), s: 1.6, ...face(520, 0.95)}]} bg="#E9E2D6">
    <W><Office f={f + 140} /></W>
    <Guy who="guarda" x={60} y={yG(0.95)} s={0.95} f={f} eyes="sad" mouth="flat" look={1} />
    <Guy who="socio" x={520} y={yG(0.95)} s={0.95} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[40, 70, -40, -70]} look={-1} tilt={Math.sin(f / 3) * 3} />
    {bub > 0 && <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><circle cx={face(520, 0.95).x} cy={face(520, 0.95).y + 60} r={bub < 1 ? 20 + bub * 70 : 0} fill="#FF9CC0" stroke={INK} strokeWidth={5} />{bub >= 1 && <text x={face(520, 0.95).x} y={face(520, 0.95).y + 80} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={60} fill="#FF5A8A" stroke={INK} strokeWidth={4} paintOrder="stroke">¡POP!</text>}</svg>}
  </Cam>); };

// 4. 1,90 € por minuto (mira el reloj y caen monedas)
export const S4 = () => { const k = 4; const f = useCurrentFrame(); const mi = H.ev(k, 'minuto'); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 320 + 200, y: 1150}, {t: H.sLen(k), s: 1.05, x: 540, y: 1150}]} bg="#E9E2D6">
    <W><Office f={f + 200} />{Array.from({length: 12}).map((_, i) => { const t = f - i * 4; return t > 0 ? <Coin key={i} x={620 + (i % 4) * 90} y={Math.min(1440 - (i % 3) * 30, 600 + t * 18)} s={0.8} f={f + i * 5} /> : null; })}</W>
    <Guy who="guarda" x={140} y={yG(1.0)} s={1.0} f={f} eyes="dot" mouth="smile" arms={[100, -150, -15, -10]} look={1} />
  </Cam><Amount f={f} at={mi - 4} to={1.9} dec={2} unit="POR MINUTO" /></>); };

// 5. 114 € por hora (en el coche de lujo)
export const S5 = () => { const k = 5; const ho = H.ev(k, 'hora'); return <Cuts at={[ho - 30]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.4, x: 540, y: 1300}, {t: 40, s: 1.0, x: 540, y: 1100}]} bg="#2A1A12"><W><CarInside f={f} /></W><Guy who="guarda" x={340} y={yG(0.95, 1650)} s={0.95} f={f} eyes="dot" mouth="flat" shades arms={[15, 10, -15, -10]} /></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 2.0, ...face(340, 0.95, 1650)}, {t: 60, s: 2.2, ...face(340, 0.95, 1650)}]} bg="#2A1A12"><W><CarInside f={f + 60} /></W><Guy who="guarda" x={340} y={yG(0.95, 1650)} s={0.95} f={f} eyes="money" mouth="grin" arms={[100, -150, -15, -10]} /></Cam><Amount f={f} at={22} to={114} unit="POR HORA" /></>]} />; };

// 6. 2.740 € por día (contando billetes en la habitación del dinero; plano cenital del montón)
export const S6 = () => { const k = 6; const di = H.ev(k, 'dia'); return <Cuts at={[di - 20]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.05, x: 540, y: 1150}, {t: 60, s: 1.25, x: 400, y: 1250}]} bg="#3A3F4E"><W><MoneyRoom f={f} fill={0.3 + f / 200} /></W><Guy who="guarda" x={460} y={yG(0.95)} s={0.95} f={f} eyes="happy" mouth="smile" arms={[40, 60, -60 + Math.sin(f / 3) * 15, -80]} prop="bills" /></Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1300, r: 0}, {t: 70, s: 1.5, x: 300, y: 1400, r: -10}]} bg="#2A2D36"><W><MoneyRoom f={g} fill={0.6 + f / 150} /></W></Cam><Amount f={f} at={14} to={2740} unit="POR DÍA" /></>]} />; };

// 7. LLAMADA A LA ACCIÓN a mitad del vídeo
export const S7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const li = H.ev(k, 'like'); return (<>
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1150}, {t: L, s: 2.0, ...face(340, 1.0)}]} bg="#E9E2D6">
    <W><Office f={f} /></W>
    <Guy who="guarda" x={340} y={yG(1.0)} s={1.0} f={f} eyes={f < 10 ? 'wide' : 'dot'} mouth={talk(k, f, 'grin')} arms={[15, 10, -150, 60]} look={0} />
  </Cam>
  <SplashLabel text="¡ESPERA!" at={0} x={300} y={260} color="#E0262E" />
  {f >= li - 8 && <LikeSub f={f - li + 8} />}</>); };

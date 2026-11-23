import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Kid} from './Kid';
import {Pop} from './Ui';
import {Cam, W, Flash} from './Kit';
import {Sky, BodyFill, LossCard, Kidneys, Urine, Blood, Heart, Thermo, Brain, Pinch, Sun, Snow, Hud} from './Body';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const G = 1760;
const yG = (s, g = G) => g - 800 * s;
const face = (x, s, g = G) => ({x: x + 200 * s, y: yG(s, g) + 230 * s});
const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? (H.mouth(k, f) > 0.6 ? 'open' : 'o') : base);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const Panel = ({children, bg = '#1E2A44'}) => <><rect x={-400} y={-400} width={1880} height={2720} fill={bg} /><g opacity={0.08}>{Array.from({length: 14}).map((_, i) => <circle key={i} cx={(i * 197) % 1080} cy={(i * 331) % 1920} r={80 + (i % 4) * 30} fill="#fff" />)}</g>{children}</>;

// 0. Gancho: 3 días sin agua
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const tr = ev(k, 'tres0'); return (<>
  <Cam keys={[{t: 0, s: 1.9, ...face(340, 1.1)}, {t: L, s: 1.1, x: 540, y: 1100}]}>
    <W><Sky heat={1} f={f} /></W>
    <Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms={[10, 6, -60, -100]} bottle="empty" eyes="wide" mouth={talk(k, f, 'o')} sweat />
  </Cam>
  <Pop text="3 DÍAS" at={tr} y={170} size={190} color="#5EC8F2" />
  <Pop text="SIN AGUA" at={tr + 4} y={370} size={120} color="#fff" rot={3} />
</>); };

// 1. 60 % de agua
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const se = ev(k, 'sesenta1'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: H.sLen(k), s: 1.06, x: 540, y: 960}]}>
    <W><Panel><BodyFill level={lerp(f, 0, se + 6, 0, 0.6)} y={1000} s={1.25} /></Panel></W>
  </Cam>
  <Pop text={`${Math.round(lerp(f, 0, se + 6, 0, 60))}%`} at={0} y={180} size={200} color="#5EC8F2" rot={0} />
  <Pop text="DE TU PESO ES AGUA" at={se} y={410} size={74} color="#fff" rot={-2} />
</>); };

// 2. Pérdidas: orina, sudor, aliento
export const C2 = () => { const k = 2; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}]}>
    <W><Panel bg="#20304E">
      <g transform="translate(540 700) scale(1.45) translate(-540 -700)"><LossCard at={ev(k, 'orinar2')} x={540} y={700} icon="pee" label="ORINA" />
      </g><g transform="translate(540 1550) scale(1.35) translate(-540 -1550)"><LossCard at={ev(k, 'sudar2')} x={350} y={1550} icon="sweat" label="SUDOR" />
      <LossCard at={ev(k, 'respirar2')} x={730} y={1550} icon="breath" label="ALIENTO" /></g>
    </Panel></W>
  </Cam>
  <Pop text="-2,5 L AL DÍA" at={ev(k, 'litros2')} y={200} size={130} color="#5EC8F2" />
</>); };

// 3. Primeras horas: -2 %
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const cb = ev(k, 'cabeza3'); return (<>
  <Cam keys={[{t: 0, s: 1.15, x: 540, y: 1100}, {t: cb, s: 1.7, ...face(340, 1.1)}, {t: L, s: 1.8, ...face(340, 1.1)}]} shake={f > cb && f < cb + 10 ? 8 : 0}>
    <W><Sky heat={1} f={f} /></W>
    <Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms={f > cb ? 'face' : [10, 6, -60, -100]} bottle={f > cb ? undefined : 'empty'} eyes={f > cb ? 'closed' : 'worried'} mouth={talk(k, f, 'worried')} />
    {f > cb && <W>{[0, 1, 2].map((i) => <path key={i} transform={`translate(${470 + i * 70} ${1000 - (i === 1 ? 40 : 0)}) rotate(${-20 + i * 20})`} d="M0 0 L20 -40 L5 -40 L25 -90" stroke="#FFD43B" strokeWidth={14} fill="none" strokeLinecap="round" />)}</W>}
  </Cam>
  <Hud day="HORA 6" loss={f >= ev(k, 'dos3') ? 2 : 1} />
  <Pop text="SED" at={ev(k, 'sed3')} y={300} size={130} color="#FFD43B" rot={-6} />
</>); };

// 4. Riñones en modo ahorro + color de la orina
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const os = ev(k, 'oscuro4'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}]}>
    <W><Panel bg="#2A2440">
      <Kidneys at={0} y={760} />
      <Urine at={ev(k, 'ahorro4') + 4} k={lerp(f, os - 10, os + 14, 1, 5)} y={1460} />
    </Panel></W>
  </Cam>
  <Hud day="HORA 12" loss={3} />
  <Pop text="MODO AHORRO" at={ev(k, 'ahorro4')} y={230} size={104} color="#5BE35B" rot={-3} />
</>); };

// 5. Día 1: boca seca, sangre espesa
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const es = ev(k, 'espesa5'); return (<>
  <Cam keys={[{t: 0, s: 1.6, ...face(340, 1.1)}, {t: es - 10, s: 1.4, ...face(340, 1.1)}, {t: es - 6, s: 1.0, x: 540, y: 960}, {t: L, s: 1.05, x: 540, y: 960}]}>
    {f < es - 6 ? <><W><Sky heat={1.5} f={f} /></W><Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms="shrug" eyes="worried" mouth="flat" dry pale={0.3} /></>
      : <W><Panel bg="#3A1C24"><Blood thick={lerp(f, es - 6, es + 30, 0, 1)} y={1000} /></Panel></W>}
  </Cam>
  <Hud day="DÍA 1" loss={4} />
  {f >= es - 6 && <Pop text="SANGRE MÁS ESPESA" at={es - 2} y={260} size={86} color="#FF6A6A" rot={-2} />}
</>); };

// 6. CTA a mitad de vídeo
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const lk = ev(k, 'like6'); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1150}, {t: H.sLen(k), s: 1.15, x: 540, y: 1100}]}>
    <W><Sky heat={0} f={f} /></W>
    <Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms={[10, 6, -150, -40]} eyes="happy" mouth={talk(k, f, 'grin')} />
  </Cam>
  {f >= lk && <svg width={300} height={300} viewBox="-150 -150 300 300" style={{position: 'absolute', left: 390, top: 240, transform: `scale(${Math.min(1.15, (f - lk) / 5)})`, zIndex: 50}}><circle r={130} fill="#E0262E" stroke="#1E1A22" strokeWidth={10} /><path d="M-60 -10 L-20 -10 L-20 70 L-60 70 Z M-10 70 L50 70 Q70 70 72 50 L82 -6 Q84 -26 64 -26 L22 -26 L28 -60 Q30 -84 8 -84 L-10 -10 Z" fill="#fff" /></svg>}
  <Pop text="¡ESPERA!" at={ev(k, 'espera6')} y={120} size={120} color="#FFD43B" />
</>); };

// 7. Día 2: corazón acelerado, mareo
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const ma = ev(k, 'mareas7'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: ma - 6, s: 1.0, x: 540, y: 960}, {t: ma, s: 1.5, ...face(340, 1.1)}, {t: L, s: 1.6, ...face(340, 1.1), r: Math.sin(L / 9) * 6}]}>
    {f < ma - 4 ? <W><Panel bg="#2A1A2E"><Heart bpm={lerp(f, ev(k, 'corazón7'), ma - 10, 72, 115)} y={820} /></Panel></W>
      : <><W><Sky heat={2} f={f} /></W><Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms="face" eyes="closed" mouth="worried" bump dry pale={0.5} /></>}
  </Cam>
  <Hud day="DÍA 2" loss={6} />
  {f >= ma && <Pop text="MAREOS" at={ma} y={300} size={130} color="#B98BFF" rot={Math.sin(f / 4) * 6} />}
</>); };

// 8. Sin sudor, temperatura, piel
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const el = ev(k, 'elasticidad8'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}]}>
    {f < el - 8 ? <W><Sky heat={2} f={f} /><Thermo v={lerp(f, ev(k, 'temperatura8') - 10, el - 10, 0.35, 0.85)} x={540} y={900} /></W>
      : <W><Panel bg="#3A2A22"><Pinch up={lerp(f, el - 8, el + 10, 0, 1)} y={820} /></Panel></W>}
  </Cam>
  <Hud day="DÍA 2" loss={7} />
  {f < el - 8 && <Pop text="CASI SIN SUDOR" at={ev(k, 'sudar8')} y={220} size={92} color="#FFD43B" />}
  {f >= el - 8 && <Pop text="LA PIEL NO VUELVE" at={el - 6} y={240} size={88} color="#fff" />}
</>); };

// 9. Día 3: -10 %, confusión, riñones
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const ri = ev(k, 'riñones9'); const di = ev(k, 'diez9'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: L, s: 1.08, x: 540, y: 960}]} shake={f > di ? 3 : 0}>
    <W><Panel bg="#3A0E14">{f < ri - 4 ? <Brain y={900} conf={f > ev(k, 'confusión9') - 4 ? 1 : 0} /> : <Kidneys at={ri - 4} y={900} warn />}</Panel></W>
  </Cam>
  {f % 20 < 10 && f > di && <div style={{position: 'absolute', inset: 0, background: 'rgba(224,38,46,0.12)', zIndex: 5}} />}
  <Hud day="DÍA 3" loss={f >= di ? 10 : 8} />
  <Pop text="-10%" at={di} y={230} size={190} color="#FF5A5A" />
  <Pop text="PELIGRO REAL" at={ri} y={1550} size={90} color="#FFD43B" rot={0} />
</>); };

// 10. Regla de los 3 días
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const ca = ev(k, 'calor10'); const fr = ev(k, 'frío10'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}]}>
    <W><Panel bg="#1E2A44">
      <g transform={`scale(${Math.min(1, f / 8)})`} style={{transformOrigin: '540px 640px'}}><text x={540} y={720} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={260} fill="#5EC8F2" stroke="#1E1A22" strokeWidth={22} paintOrder="stroke">≈3</text><text x={540} y={830} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={90} fill="#fff" stroke="#1E1A22" strokeWidth={14} paintOrder="stroke">DÍAS</text></g>
      {f >= ca && <g><Sun x={290} y={1480} s={Math.min(1.3, (f - ca) / 5)} /><text x={290} y={1680} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#FFB23F" stroke="#1E1A22" strokeWidth={10} paintOrder="stroke">MENOS</text></g>}
      {f >= fr && <g><Snow x={790} y={1480} s={Math.min(1, (f - fr) / 5)} /><text x={790} y={1680} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#5EC8F2" stroke="#1E1A22" strokeWidth={10} paintOrder="stroke">ALGO MÁS</text></g>}
    </Panel></W>
  </Cam>
  <Pop text="LA REGLA DE LOS 3" at={2} y={180} size={92} color="#FFD43B" />
</>); };

// 11. Bebe agua + síguenos
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); const be = ev(k, 'bebe11'); const sg = ev(k, 'síguenos11'); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1150}, {t: be, s: 1.6, ...face(340, 1.1)}, {t: sg - 10, s: 1.6, ...face(340, 1.1)}, {t: L, s: 1.1, x: 540, y: 1100}]}>
    <W><Sky heat={0} f={f} /></W>
    <Kid who="alex" x={340} y={yG(1.1)} s={1.1} f={f} arms={f > be ? [10, 6, -150, -130] : [10, 6, -60, -100]} bottle="full" eyes={f > be ? 'happy' : 'open'} mouth={f > be ? 'grin' : talk(k, f, 'smile')} />
  </Cam>
  {f >= be && f < be + 5 && <Flash color="#BFEFFF" />}
  <Pop text="¡BEBE AGUA!" at={be} y={200} size={130} color="#5EC8F2" />
  <Pop text="¡SÍGUENOS!" at={sg} y={1560} size={110} color="#FFD43B" rot={0} />
</>); };

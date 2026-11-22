import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Stick, K} from '../../carcel/src/Stick';
import {ODefs, Sea, Octopus, Hemo, Tunnel} from './Ocean';
import {Cam, W, Pop, Bubble, Flash} from './Kit';

export const H = makeHelpers(TL);
export const yS = (s, g = 1560) => g - 780 * s;
export const talk = (k, f, base = 'flat') => (H.mouth(k, f) > 0.22 ? 'open' : base);
export const Cuts = ({at, parts}) => { const f = useCurrentFrame(); let i = 0; while (i < at.length && f >= at[i]) i++; const P = parts[i]; const t0 = i === 0 ? 0 : at[i - 1]; return <><P f={f - t0} g={f} />{i > 0 && f - t0 < 6 && <Flash len={6} />}</>; };
const HEAD = {preso: 398, director: 278, guardia: 308};
export const head = (x, s, who, g = 1560) => ({x: x + 200 * s, y: yS(s, g) + HEAD[who] * s});
export const Visitante = (p) => <Stick who="preso" outfit="visitante" {...p} />;
export const Cientifico = (p) => <Stick who="director" outfit="cientifico" {...p} />;
export const Guardia = (p) => <Stick who="guardia" {...p} />;
/** Etiqueta con flecha. */
export const Label = ({text, x, y, tx, ty, at = 0, f, color = '#FFD43B'}) => {
  if (f < at) return null; const p = Math.min(1, (f - at) / 8);
  return <g opacity={p}><path d={`M${x} ${y} L${x + (tx - x) * p} ${y + (ty - y) * p}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" /><circle cx={tx} cy={ty} r={12 * p} fill="#fff" stroke={K} strokeWidth={4} /><rect x={x - text.length * 12.5 - 24} y={y - 46} width={text.length * 25 + 48} height={76} rx={20} fill={color} stroke={K} strokeWidth={6} /><text x={x} y={y + 8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={K}>{text}</text></g>;
};

// 0. Gancho: el pulpo nadando
export const P0 = () => { const k = 0; const f = useCurrentFrame(); const az = H.ev(k, 'azul0'); return (<>
  <Cam keys={[{t: 0, s: 1.25, x: 540, y: 1000}, {t: H.sLen(k), s: 1.05, x: 600, y: 950}]} bg="#1478B8">
    <W><Sea f={f * 2} /><Octopus x={540 + f * 1.5} y={860 - f * 1.2} s={1.1} f={f} swim={0.6} rot={-20} /></W>
  </Cam>
  <Pop text="3 CORAZONES" at={-6} y={240} size={120} color="#FF7BA8" rot={-3} />
  <Pop text="¡SANGRE AZUL!" at={az - 2} y={1450} size={120} color="#7FE3FF" rot={3} /></>); };

// 1. Es el pulpo… tres corazones (cámara alrededor y al ojo)
export const P1 = () => { const k = 1; const im = H.ev(k, 'imposible'); return <Cuts at={[im - 30]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1050, r: -8}, {t: 80, s: 1.1, x: 540, y: 1050, r: 8}]} bg="#1478B8"><W><Sea f={f} /><Octopus x={540} y={980} s={1.15} f={f} /></W></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.6, x: 540, y: 1000}, {t: 40, s: 3.0, x: 450, y: 1030}]} bg="#1478B8"><W><Sea f={f + 80} /><Octopus x={540} y={980} s={1.15} f={f + 80} eyes="wide" /></W></Cam><Pop text="¿IMPOSIBLE?" at={6} y={300} size={120} color="#fff" /></>]} />; };

// 2. "¿Tres corazones? ¡Yo con uno ya tengo bastante!"
export const P2 = () => { const k = 2; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 14, s: 1.45, ...head(330, 1.0, 'preso')}, {t: H.sLen(k), s: 1.55, ...head(330, 1.0, 'preso')}]} bg="#1478B8">
    <W><Tunnel f={f}><Octopus x={820} y={700} s={0.6} f={f} /></Tunnel></W>
    <Visitante x={330} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'grin')} arms={[60, 100, -60, -100]} look={0.5} />
  </Cam>); };

// 3. Dos corazones → branquias (el científico lo explica)
export const P3 = () => { const k = 3; const br = H.ev(k, 'branquias'); return <Cuts at={[br - 34]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1150}, {t: 30, s: 1.3, ...head(420, 1.0, 'director')}]} bg="#1478B8"><W><Tunnel f={f}><Octopus x={240} y={760} s={0.55} f={f} /></Tunnel></W><Cientifico x={420} y={yS(1.0)} s={1.0} f={f} eyes="line" mouth={talk(k, f, 'smile')} arms={[15, 10, -120, -20]} look={-1} /></Cam>,
  ({f, g}) => <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1000}, {t: 60, s: 1.25, x: 540, y: 980}]} bg="#0A3C70"><W><Sea f={g} reef={false} fish={false} dark={0.3} /><Octopus x={540} y={980} s={1.6} f={g} mode="xray" beat={[1, 1, 0.3]} />
    <Label text="2 CORAZONES BRANQUIALES" x={540} y={420} tx={351} ty={852} at={br - 34 + 4 - (br - 34)} f={f} />
    <Label text="BRANQUIAS = OXÍGENO" x={540} y={1500} tx={750} ty={700} at={20} f={f} color="#7FE3FF" /></W></Cam>]} />; };

// 4. El tercero → resto del cuerpo
export const P4 = () => { const k = 4; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.25, x: 540, y: 980}, {t: 20, s: 1.8, x: 540, y: 880}, {t: H.sLen(k), s: 1.9, x: 540, y: 880}]} bg="#0A3C70">
    <W><Sea f={f} reef={false} fish={false} dark={0.3} /><Octopus x={540} y={980} s={1.6} f={f} mode="xray" beat={[0.3, 0.3, 1]} />
      <Label text="CORAZÓN SISTÉMICO" x={540} y={640} tx={540} ty={852} at={4} f={f} color="#FF7BA8" /></W>
  </Cam>); };

// 5. Su sangre no es roja… ¡es azul!
export const P5 = () => { const k = 5; const az = H.ev(k, 'azul5'); return <Cuts at={[az - 4]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: 40, s: 1.15, x: 540, y: 960}]} bg="#0A3C70"><W><ODefs /><rect x={-900} y={-900} width={2900} height={3400} fill="#0E2A55" /><path d="M540 520 C420 720 380 860 540 960 C700 860 660 720 540 520 Z" transform="translate(0 200) scale(1)" fill="#D62B3A" stroke={K} strokeWidth={8} /><path d="M360 640 L720 1300 M720 640 L360 1300" stroke="#fff" strokeWidth={30} strokeLinecap="round" opacity={Math.min(1, f / 10)} /></W></Cam><Pop text="¿ROJA?" at={2} y={300} size={130} color="#FF5A4E" /></>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.6, x: 540, y: 1100}, {t: 8, s: 1.0, x: 540, y: 1000}, {t: 60, s: 1.05, x: 540, y: 1000}]} shake={f < 10 ? 6 : 0} bg="#0A3C70"><W><ODefs /><rect x={-900} y={-900} width={2900} height={3400} fill="#0E2A55" />{Array.from({length: 12}).map((_, i) => <circle key={i} cx={540 + Math.cos(i) * (200 + f * 6)} cy={1100 + Math.sin(i) * (200 + f * 6)} r={14} fill="#7FE3FF" opacity={Math.max(0, 1 - f / 30)} />)}<path d="M540 720 C420 920 380 1060 540 1160 C700 1060 660 920 540 720 Z" fill="#2F6FD6" stroke={K} strokeWidth={8} /><path d="M490 880 Q470 960 500 1020" stroke="#BFE6FF" strokeWidth={18} strokeLinecap="round" fill="none" /></W></Cam><Pop text="¡AZUL!" at={0} y={300} size={170} color="#7FE3FF" /></>]} />; };

// 6. Hemocianina: cobre en lugar de hierro
export const P6 = () => { const k = 6; const he = H.ev(k, 'hemo'), co = H.ev(k, 'cobre'); return <Cuts at={[he - 6]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.2, ...head(380, 1.0, 'director')}, {t: 30, s: 1.4, ...head(380, 1.0, 'director')}]} bg="#1478B8"><W><Tunnel f={f} /></W><Cientifico x={380} y={yS(1.0)} s={1.0} f={f} eyes="line" mouth={talk(k, f, 'smile')} arms={[15, 10, -140, -40]} /></Cam>,
  ({f, g}) => <><Cam keys={[{t: 0, s: 0.8, x: 540, y: 960}, {t: 60, s: 1.05, x: 540, y: 960}]} bg="#0E2A55"><W><ODefs /><rect x={-900} y={-900} width={2900} height={3400} fill="#0E2A55" />{Array.from({length: 20}).map((_, i) => <circle key={i} cx={(i * 137) % 1100} cy={(i * 251 + g * 2) % 1920} r={3} fill="#7FE3FF" opacity={0.5} />)}<Hemo x={540} y={960} s={1.3} f={g} o2={0} /></W></Cam>
    <Pop text="HEMOCIANINA" at={2} y={260} size={110} color="#7FE3FF" rot={0} />
    <Pop text="Cu = COBRE" at={co - (he - 6) - 2} y={1440} size={100} color="#F2A33A" rot={-3} />
    <Pop text="(nosotros: hierro)" at={co - (he - 6) + 14} y={1570} size={64} color="#fff" rot={0} /></>]} />; };

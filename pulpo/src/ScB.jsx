import React from 'react';
import {useCurrentFrame} from 'remotion';
import {K} from '../../carcel/src/Stick';
import {ODefs, Sea, Octopus, Hemo, Tunnel} from './Ocean';
import {Cam, W, Pop, Bubble} from './Kit';
import {H, yS, talk, Cuts, head, Visitante, Cientifico, Guardia, Label} from './ScA';

/** Electrocardiograma: se aplana cuando stop=1. */
const ECG = ({f, x = 90, y = 1360, w = 900, stop = 0, color = '#5BE35B'}) => {
  const pts = Array.from({length: 120}).map((_, i) => { const t = (i + f * 2) % 40; const spike = t > 18 && t < 22 ? (t === 20 ? -120 : t === 21 ? 60 : -30) : 0; const amp = i / 120 < 1 - stop ? 1 : 0; return `${i ? 'L' : 'M'}${x + (i / 119) * w} ${y + spike * amp}`; }).join(' ');
  return <g><rect x={x - 30} y={y - 180} width={w + 60} height={300} rx={30} fill="#0B1A12" stroke={K} strokeWidth={6} opacity={0.9} /><path d={pts} stroke={stop > 0.5 ? '#FF5A4E' : color} strokeWidth={8} fill="none" strokeLinejoin="round" /></g>;
};

// 7. Con oxígeno… se vuelve azul
export const P7 = () => { const k = 7; const f = useCurrentFrame(); const ox = H.ev(k, 'oxigeno7'); const o2 = Math.min(1, Math.max(0, (f - ox + 6) / 24)); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: H.sLen(k), s: 1.3, x: 540, y: 900}]} bg="#0E2A55">
    <W><ODefs /><rect x={-900} y={-900} width={2900} height={3400} fill="#0E2A55" /><Hemo x={540} y={900} s={1.3} f={f + 60} o2={o2} />
      <path d="M100 1420 L980 1420" stroke={K} strokeWidth={60} strokeLinecap="round" /><path d="M100 1420 L980 1420" stroke={o2 > 0.5 ? '#2F6FD6' : '#C9D7E8'} strokeWidth={44} strokeLinecap="round" /><path d="M100 1420 L980 1420" stroke="#fff" strokeWidth={10} strokeDasharray="14 30" strokeDashoffset={-f * 5} opacity={0.7} /></W>
  </Cam><Pop text="+ OXÍGENO = AZUL" at={H.ev(k, 'azul7') - 4} y={260} size={96} color="#7FE3FF" rot={0} /></>); };

// 8. El guardia: "¿Tres corazones y encima diferente a nosotros?"
export const P8 = () => { const k = 8; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 12, s: 1.45, ...head(330, 1.0, 'guardia')}, {t: H.sLen(k), s: 1.55, ...head(330, 1.0, 'guardia')}]} bg="#1478B8">
    <W><Tunnel f={f}><Octopus x={820} y={720} s={0.55} f={f} eyes="wide" /></Tunnel></W>
    <Guardia x={330} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'o')} arms={[20, 10, -150, -150 + Math.sin(f / 3) * 15]} look={Math.sin(f / 10)} />
  </Cam>
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{[0, 1, 2].map((i) => <text key={i} x={640 + i * 80} y={470 + Math.sin(f / 6 + i) * 12} fontFamily="Fredoka" fontWeight={700} fontSize={110 - i * 15} fill="#fff" stroke={K} strokeWidth={6} paintOrder="stroke">?</text>)}</svg></>); };

// 9. "¡Este pulpo tiene más vida que yo!"
export const P9 = () => { const k = 9; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.15, x: 600, y: 1100}, {t: H.sLen(k), s: 1.3, x: 600, y: 1080}]} bg="#1478B8">
    <W><Tunnel f={f}><Octopus x={780} y={820} s={0.8} f={f} eyes="wide" rot={Math.sin(f / 5) * 8} /></Tunnel></W>
    <Visitante x={120} y={yS(1.0)} s={1.0} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[15, 10, -150 + Math.sin(f / 3) * 20, -20]} look={1} />
  </Cam>); };

// 10. Cuando nada, el corazón sistémico deja de latir
export const P10 = () => { const k = 10; const na = H.ev(k, 'nada'), la = H.ev(k, 'latir'); return <Cuts at={[na - 6]} parts={[
  ({f}) => <><Cam keys={[{t: 0, s: 1.3, x: 540, y: 1000}, {t: 40, s: 1.0, x: 540, y: 1000}]} bg="#1478B8"><W><Sea f={f} /><Octopus x={540} y={1000} s={1.1} f={f} eyes="calm" /></W></Cam><Pop text="EL DATO MÁS INESPERADO" at={4} y={260} size={78} color="#FFD43B" rot={0} /></>,
  ({f, g}) => { const stop = Math.min(1, Math.max(0, (f - (la - na) + 10) / 8)); return <><Cam keys={[{t: 0, s: 1.0, x: 540, y: 900}, {t: 80, s: 1.0, x: 700, y: 700}]} bg="#1478B8"><W><Sea f={g * 2} /><Octopus x={500 + f * 3} y={1000 - f * 4} s={0.9} f={g} mode="xray" swim={1} beat={[1, 1, 1 - stop]} rot={-25} /><g transform={`translate(${160 + f * 3} ${f * -4})`}><ECG f={g} stop={stop} y={1380} w={760} /></g></W></Cam><Pop text="¡DEJA DE LATIR!" at={la - na} y={260} size={110} color="#FF5A4E" /></>; }]} />; };

// 11. Por eso nadar le agota… prefiere arrastrarse
export const P11 = () => { const k = 11; const ar = H.ev(k, 'arrastrarse'); return <Cuts at={[ar - 14]} parts={[
  ({f}) => <Cam keys={[{t: 0, s: 1.6, x: 540, y: 980}, {t: 40, s: 1.8, x: 540, y: 980}]} bg="#1478B8"><W><Sea f={f} /><Octopus x={540} y={1000} s={1.0} f={f * 0.4} eyes="calm" rot={Math.sin(f / 10) * 4} />{[0, 1].map((i) => <path key={i} d={`M${430 + i * 220} 960 q-10 20 0 30 q10 -10 0 -30 Z`} fill="#7FE3FF" stroke={K} strokeWidth={3} transform={`translate(0 ${(f * 2) % 40})`} />)}</W></Cam>,
  ({f}) => <><Cam keys={[{t: 0, s: 1.0, x: 400, y: 1250}, {t: 70, s: 1.0, x: 640, y: 1250}]} bg="#1478B8"><W><Sea f={f} /><Octopus x={300 + f * 4} y={1320} s={0.75} f={f} eyes="calm" /></W></Cam><Pop text="MEJOR ANDANDO" at={4} y={280} size={100} color="#FFD43B" /></>]} />; };

// 12. "¡Definitivamente, los pulpos son de otro planeta!"
export const P12 = () => { const k = 12; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...head(380, 0.9, 'preso')}, {t: 16, s: 1.0, x: 540, y: 1150}, {t: H.sLen(k), s: 1.05, x: 540, y: 1150}]} bg="#1478B8">
    <W><Tunnel f={f}><Octopus x={540} y={700} s={0.6} f={f} eyes="wide" /><g transform={`translate(${880} ${420 + Math.sin(f / 8) * 20})`}><circle r={70} fill="#B57BFF" stroke={K} strokeWidth={6} /><ellipse rx={120} ry={26} fill="none" stroke="#FFD43B" strokeWidth={10} transform="rotate(-15)" /></g></Tunnel></W>
    <Cientifico x={-60} y={yS(0.9)} s={0.9} f={f} eyes="wide" mouth="o" arms={[150, 20, -150, -20]} look={1} />
    <Visitante x={380} y={yS(0.9)} s={0.9} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} />
    <Guardia x={720} y={yS(0.9)} s={0.9} f={f} eyes="wide" mouth="open" arms={[20, 0, -20, 0]} tilt={Math.sin(f / 4) * 8} look={-1} />
  </Cam><Pop text="¡DE OTRO PLANETA!" at={10} y={250} size={100} color="#B57BFF" /></>); };

// 13. Final con pregunta y llamada a la acción
export const P13 = () => { const k = 13; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1100}, {t: H.sLen(k), s: 0.95, x: 540, y: 1050}]} bg="#1478B8">
    <W><Sea f={f} /><Octopus x={540} y={950} s={1.0} f={f} eyes="wide" rot={Math.sin(f / 6) * 10} /></W>
  </Cam>
  <Pop text="¿TÚ LO SABÍAS?" at={2} y={230} size={110} color="#fff" rot={0} />
  <Pop text="¡DALE LIKE Y SUSCRÍBETE" at={40} y={1420} size={78} color="#fff" rot={0} />
  <Pop text="PARA MÁS DATOS CURIOSOS!" at={46} y={1520} size={78} color="#FFD43B" rot={0} /></>); };

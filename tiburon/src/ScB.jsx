import React from 'react';
import {useCurrentFrame} from 'remotion';
import {K} from '../../carcel/src/Stick';
import {PDefs, Shark, BarrenLand, Forest, DeepSea, Holo, FirstTree} from './Prehistory';
import {Cam, W, Pop} from './Kit';
import {H, yS, talk, Cuts, head, Prota, Bigote, Guardia, Tag} from './ScA';

// 7. Los primeros árboles: hace unos 385 millones de años (línea temporal)
export const P7 = () => { const k = 7; const tr = H.ev(k, 'tres'); const f = useCurrentFrame(); const p = Math.min(1, f / 30), q = Math.min(1, Math.max(0, (f - tr + 6) / 14)); return (<>
  <Cam keys={[{t: 0, s: 1.25, x: 540, y: 1000}, {t: H.sLen(k), s: 1.35, x: 540, y: 1020}]} bg="#20304A">
    <W><PDefs /><rect x={-900} y={-900} width={2900} height={3400} fill="#20304A" />
      <path d={`M100 1000 L${100 + 880 * p} 1000`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      {[[0, '-500 M'], [0.25, '-450'], [0.5, '-400'], [0.75, '-350'], [1, '-300 M']].map(([t, l], i) => p >= t && <g key={i}><path d={`M${100 + 880 * t} 980 L${100 + 880 * t} 1020`} stroke="#fff" strokeWidth={8} /><text x={100 + 880 * t} y={1080} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#fff">{l}</text></g>)}
      {/* tiburones: más de 400 M */}
      <g opacity={p}><path d="M430 980 L430 820" stroke="#7FE3FF" strokeWidth={8} /><g transform="translate(430 720)"><Shark x={0} y={0} s={0.4} f={f} /></g><text x={430} y={620} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#7FE3FF" stroke={K} strokeWidth={6} paintOrder="stroke">+400 M</text></g>
      {/* árboles: 385 M */}
      <g opacity={q}><path d="M606 1020 L606 1180" stroke="#5BE35B" strokeWidth={8} /><FirstTree x={606} y={1500} s={0.7} g={q} f={f} /><text x={606} y={1530} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#5BE35B" stroke={K} strokeWidth={6} paintOrder="stroke">~385 M</text></g>
    </W>
  </Cam>
  <Pop text="PRIMERO LOS TIBURONES" at={tr + 10} y={260} size={84} color="#FFD43B" rot={0} /></>); };

// 8. Guardia: "¿Los tiburones ya estaban aquí antes que los bosques?"
export const P8 = () => { const k = 8; const f = useCurrentFrame(); return (
  <Cam keys={[{t: 0, s: 1.1, x: 540, y: 1200}, {t: 10, s: 1.55, ...head(340, 1.0, 'guardia')}, {t: H.sLen(k), s: 1.65, ...head(340, 1.0, 'guardia')}]} shake={3} bg="#E9A86A">
    <W><PDefs /><BarrenLand f={f + 100} /></W>
    <Guardia x={340} y={yS(1.0)} s={1.0} f={f} eyes="wide" mouth={talk(k, f, 'open')} arms={[150, 40, -150, -40]} />
  </Cam>); };

// 9. "¡Más tiempo aquí que los muebles de mi casa!"
export const P9 = () => { const k = 9; const mu = H.ev(k, 'muebles'); const f = useCurrentFrame(); const ch = Math.min(1, Math.max(0, (f - mu + 4) / 6)); return (<>
  <Cam keys={[{t: 0, s: 1.4, ...head(220, 1.0, 'preso')}, {t: mu - 4, s: 1.5, ...head(220, 1.0, 'preso')}, {t: mu + 6, s: 1.05, x: 560, y: 1150}, {t: H.sLen(k), s: 1.1, x: 560, y: 1150}]} bg="#E9A86A">
    <W><PDefs /><BarrenLand f={f + 140} />
      <g transform={`translate(760 1560) scale(${ch})`}><rect x={-140} y={-200} width={280} height={60} rx={20} fill="#9A5A36" stroke={K} strokeWidth={6} /><rect x={-150} y={-150} width={300} height={90} rx={24} fill="#B86E44" stroke={K} strokeWidth={6} /><rect x={-170} y={-300} width={340} height={130} rx={30} fill="#9A5A36" stroke={K} strokeWidth={6} /><rect x={-150} y={-60} width={20} height={60} fill="#5A3B22" /><rect x={130} y={-60} width={20} height={60} fill="#5A3B22" />{[0, 1, 2].map((i) => <path key={i} d={`M${-160 + i * 40} -300 q20 -40 50 -10`} stroke="#ccc" strokeWidth={4} fill="none" />)}</g></W>
    <Prota x={220} y={yS(1.0)} s={1.0} f={f} eyes="sly" mouth={talk(k, f, 'grin')} arms={[15, 10, -100, -10]} look={1} />
  </Cam><Pop text="¡MI SOFÁ ES MÁS NUEVO!" at={mu + 8} y={260} size={78} color="#FFD43B" /></>); };

// 10. Los árboles se extienden y la Tierra se llena de bosques (lapso de tiempo)
export const P10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const g = Math.min(1, f / (L * 0.85)); const year = Math.round(385 - g * 85); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1300}, {t: L, s: 0.9, x: 540, y: 1000}]} bg="#E9A86A">
    <W><PDefs /><BarrenLand f={f} trees={g} /></W>
  </Cam>
  <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 96, color: '#fff', textShadow: '0 6px 0 #151515, 4px 0 0 #151515, -4px 0 0 #151515, 0 -4px 0 #151515'}}>HACE {year} M AÑOS</div></>); };

// 11. Los tiburones han sobrevivido a enormes cambios
export const P11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 300, y: 1000}, {t: L, s: 1.15, x: 300 + L * 8, y: 960}]} bg="#04162E">
    <W><PDefs /><DeepSea f={f} /><Shark x={60 + f * 8} y={1000} s={1.15} f={f} /><Shark x={-200 + f * 6} y={600} s={0.4} f={f + 30} /></W>
  </Cam><Pop text="¡SUPERVIVIENTES!" at={H.ev(k, 'cientos') - 6} y={260} size={110} color="#7FE3FF" /></>); };

// 12. "¡Este animal es prácticamente una reliquia viviente!"
export const P12 = () => { const k = 12; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.45, ...head(380, 0.95, 'preso')}, {t: 14, s: 1.0, x: 540, y: 1150}, {t: H.sLen(k), s: 1.05, x: 540, y: 1150}]} bg="#3C9BEA">
    <W><PDefs /><Forest f={f + 300} /><Holo x={540} y={560} f={f}><Shark x={-40} y={0} s={0.55} f={f} /></Holo></W>
    <Bigote x={-60} y={yS(0.95)} s={0.95} f={f} eyes="happy" mouth="grin" look={1} arms={[20, 10, -60, -60]} />
    <Prota x={380} y={yS(0.95)} s={0.95} f={f} eyes="happy" mouth={talk(k, f, 'grin')} arms={[150, 20, -150, -20]} />
    <Guardia x={760} y={yS(0.95)} s={0.95} f={f} eyes="wide" mouth="o" look={-1} />
  </Cam><Pop text="RELIQUIA VIVIENTE" at={H.ev(k, 'reliquia') - 4} y={250} size={100} color="#FFD43B" /></>); };

// 13. Cierre
export const P13 = () => { const k = 13; const f = useCurrentFrame(); return (<>
  <Cam keys={[{t: 0, s: 1.2, x: 540, y: 960}, {t: H.sLen(k), s: 1.0, x: 540, y: 960}]} bg="#04162E">
    <W><PDefs /><DeepSea f={f} /><Shark x={240 + f * 4} y={1000} s={1.0} f={f} rot={-6} /></W>
  </Cam>
  <Pop text="¿CONOCÍAS ESTE DATO?" at={0} y={240} size={96} color="#fff" rot={0} />
  <Pop text="¡DALE LIKE Y SUSCRÍBETE" at={14} y={1420} size={78} color="#fff" rot={0} />
  <Pop text="PARA MÁS DATOS CURIOSOS!" at={20} y={1520} size={78} color="#FFD43B" rot={0} /></>); };

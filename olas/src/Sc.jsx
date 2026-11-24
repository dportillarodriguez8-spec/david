import React from 'react';
import {useCurrentFrame, interpolate, Easing, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Kid, INK} from './Kid';
import {Pop, NameTag, OUT} from './Ui';
import {Flash} from './Kit';
import {Ocean} from './Ocean';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
const talk = (k, f, base = 'smile') => (H.mouth(k, f) > 0.22 ? (H.mouth(k, f) > 0.6 ? 'open' : 'o') : base);
const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});
const Lbl = ({x, y, text, size = 60, color = '#fff'}) => <text x={x} y={y} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={size / 7} paintOrder="stroke">{text}</text>;
const Svg = ({children, z = 2}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, zIndex: z, overflow: 'visible'}}>{children}</svg>;
/** Zoom 2D sobre todo el plano (para planos de reacción). */
const Zoom = ({s = 1, ox = 540, oy = 960, children}) => <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</AbsoluteFill>;

/** Arena de la playa en primer plano, con orilla espumosa. */
const Sand = ({y = 1300, f = 0, towel = false}) => (
  <Svg z={0}>
    <path d={`M-20 ${y + 30 + Math.sin(f / 12) * 10} Q300 ${y - 10 + Math.sin(f / 10) * 12} 600 ${y + 20} T1100 ${y} L1100 1940 L-20 1940 Z`} fill="#F1F7F7" opacity={0.85} />
    <path d={`M-20 ${y + 60} Q300 ${y + 30} 600 ${y + 52} T1100 ${y + 36} L1100 1940 L-20 1940 Z`} fill="#E9C98E" />
    <path d={`M-20 ${y + 60} Q300 ${y + 30} 600 ${y + 52} T1100 ${y + 36}`} stroke="#D3AE6E" strokeWidth={10} fill="none" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={(i * 263) % 1080} cy={y + 120 + ((i * 137) % 520)} r={3 + (i % 3)} fill="#C99E5E" opacity={0.6} />)}
    {towel && <g transform={`translate(160 ${y + 440}) rotate(-6)`}><rect width={760} height={170} rx={16} fill="#E0262E" {...st(6)} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={40 + i * 150} y={0} width={60} height={170} fill="#fff" />)}<rect width={760} height={170} rx={16} fill="none" {...st(6)} /></g>}
  </Svg>
);
const Wind = ({f, y0 = 300, n = 7, op = 1}) => <Svg z={3}>{Array.from({length: n}).map((_, i) => { const x = ((f * (18 + i * 3) + i * 300) % 1600) - 300; const y = y0 + i * 120; return <path key={i} d={`M${x} ${y} q120 -30 240 0 t240 0`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75 * op} />; })}</Svg>;
const Card = ({at, f, x, y, title, icon}) => { if (f < at) return null; const s = Math.min(1, (f - at) / 6); return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-300} y={-90} width={600} height={180} rx={36} fill="#16141A" stroke="#5EC8F2" strokeWidth={8} opacity={0.92} />{icon}<Lbl x={60} y={22} text={title} size={58} /></g>; };

// 0. La ola gigante aparece en el horizonte
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const g = ev(k, 'gigantesca0'); return (<>
  <Ocean cam={L3(f, 0, L, [0, 2.4, 40], [0, 2.0, 30])} look={[0, 5, -60]} amp={0.9} big={lerp(f, 0, g + 10, 2, 17)} bigZ={lerp(f, 0, L, -95, -70)} preset="dusk" fov={lerp(f, 0, L, 60, 48)} />
  {f > g && f < g + 4 && <Flash />}
</>); };

// 1. Hugo, en la orilla, pregunta
export const C1 = () => { const k = 1; const f = useCurrentFrame(); return (<>
  <Zoom s={lerp(f, 0, H.sLen(k), 1.25, 1.1)} oy={1100}>
    <Ocean cam={[0, 1.8, 30]} look={[0, 5, -60]} amp={0.9} big={17} bigZ={-68 + f * 0.05} preset="dusk" fov={50} />
    <Sand y={1180} f={f} />
    <Kid who="hugo" x={300} y={760} s={1.15} f={f} arms={[10, 6, -100, -10]} eyes="wide" mouth={talk(k, f, 'o')} look={-0.4} />
  </Zoom>
</>); };

// 2. Aparece la oceanógrafa
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const vi = ev(k, 'viento2'); const mx = lerp(f, 0, 14, 1150, 560); return (<>
  <Zoom s={lerp(f, 0, L, 1.0, 1.12)} ox={700} oy={1000}>
    <Ocean cam={[0, 1.8, 30]} look={[0, 5, -60]} amp={0.9} big={lerp(f, 0, L, 17, 10)} bigZ={-67} preset="dusk" fov={50} />
    <Sand y={1180} f={f} />
    <Kid who="hugo" x={60} y={800} s={1.1} f={f} arms="idle" eyes="open" mouth="o" look={0.6} />
    <Kid who="marina" x={mx} y={760} s={1.15} f={f} arms={f > vi ? [10, 6, -110, -20] : 'wave'} eyes="happy" mouth={talk(k, f, 'smile')} flip look={0} />
    {f > vi && <Wind f={f} y0={260} n={5} />}
  </Zoom>
  <NameTag name="MARINA" sub="(oceanógrafa)" at={ev(k, 'oceanógrafa2') - 4} y={150} />
</>); };

// 3. Plano aéreo: el viento pasa su energía al mar
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Ocean cam={L3(f, 0, L, [-10, 30, 50], [8, 9, -10])} look={L3(f, 0, L, [0, 0, -20], [10, 0, -70])} amp={1.3} preset="day" fov={58} />
  <Wind f={f} y0={420} n={8} />
  <Svg z={4}>{f > ev(k, 'empuja3') && <g transform={`translate(540 ${1520}) scale(${Math.min(1, (f - ev(k, 'empuja3')) / 6)})`}><path d="M-300 0 L200 0 L200 -50 L320 30 L200 110 L200 60 L-300 60 Z" fill="#fff" {...st(8)} /><Lbl x={-40} y={52} text="VIENTO" size={58} color="#2A8BD6" /></g>}</Svg>
  <Pop text="ENERGÍA" at={ev(k, 'energía3')} y={220} size={130} color="#FFD43B" />
</>); };

// 4. Inmersión: las partículas giran, la energía avanza
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const dive = 26; const under = f > dive * 0.72; const ci = ev(k, 'círculo4'); return (<>
  <Ocean cam={L3(f, 0, dive, [0, 9, 20], [0, -7, 12])} look={L3(f, 0, dive, [0, 0, -10], [0, -2, -10])} amp={1.1} preset="day" under={under} fov={60} />
  {under && <Svg z={3}>
    <defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFF2FF" stopOpacity="0.35" /><stop offset="1" stopColor="#BFF2FF" stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 260 + Math.sin(f / 20 + i) * 30} -20 L${60 + i * 260} 1400 L${200 + i * 260} 1400 Z`} fill="url(#ray)" />)}
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => { const cx = 180 + c * 240, cy = 560 + r * 300, R = 80 * Math.pow(0.6, r); const a = -f / 9 + c * 1.57; const show = f > ci - 10;
      return <g key={`${r}${c}`} opacity={show ? 1 : 0}><circle cx={cx} cy={cy} r={R} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="10 12" opacity={0.6} /><circle cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={16 - r * 3} fill="#FFD43B" {...st(4)} /></g>; }))}
    {f > ev(k, 'energía4') - 6 && <g transform={`translate(${lerp(f, ev(k, 'energía4') - 6, L, -200, 1100)} 420)`}><path d="M-160 -40 L60 -40 L60 -90 L180 0 L60 90 L60 40 L-160 40 Z" fill="#FFD43B" {...st(8)} /></g>}
  </Svg>}
  {f > dive * 0.6 && f < dive * 0.85 && <Flash color="#BFEFFF" />}
  <Pop text="EL AGUA GIRA" at={ci} y={170} size={110} color="#fff" />
  <Pop text="LA ENERGÍA AVANZA" at={ev(k, 'energía4')} y={1560} size={84} color="#FFD43B" rot={0} />
</>); };

// 5. Tres factores: fuerza, duración, distancia
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const gr = ev(k, 'grandes5'); return (<>
  <Ocean cam={L3(f, 0, L, [0, 14, 40], [0, 10, 25])} look={[0, 1, -30]} amp={lerp(f, 0, gr + 10, 1.0, 2.6)} preset="storm" fov={58} />
  <Wind f={f * 1.6} y0={240} n={8} op={lerp(f, 0, gr, 0.4, 1)} />
  <Svg z={4}>
    <Card at={ev(k, 'fuerte5')} f={f} x={540} y={520} title="FUERZA" icon={<path d="M-240 -20 q40 -30 80 0 t80 0 M-240 30 q40 -30 80 0" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" />} />
    <Card at={ev(k, 'tiempo5')} f={f} x={540} y={740} title="DURACIÓN" icon={<g transform="translate(-180 0)"><circle r={52} fill="#fff" {...st(6)} /><path d="M0 0 L0 -34 M0 0 L24 10" {...st(7)} /></g>} />
    <Card at={ev(k, 'distancia5')} f={f} x={540} y={960} title="DISTANCIA" icon={<path d="M-250 0 L-110 0 M-250 0 l26 -22 M-250 0 l26 22 M-110 0 l-26 -22 M-110 0 l-26 22" stroke="#fff" strokeWidth={10} strokeLinecap="round" />} />
  </Svg>
  <Pop text="= OLAS MÁS GRANDES" at={gr} y={1520} size={82} color="#FFD43B" rot={0} />
</>); };

// 6. Corte lateral: el fondo frena la ola, crece y rompe
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const ro = ev(k, 'rompe6');
  const X = lerp(f, 0, ro, 120, 820); const hgt = lerp(f, 0, ro, 60, 300); const wl = lerp(f, 0, ro, 260, 130);
  const bed = (x) => 1500 - Math.max(0, (x - 300)) * 0.75;
  const surf = Array.from({length: 109}).map((_, i) => { const x = i * 10; const d = (x - X) / wl; const h = hgt * Math.exp(-d * d) * (x < 980 ? 1 : 0); return `${x},${900 - h}`; }).join(' ');
  return (<>
    <AbsoluteFill style={{background: 'linear-gradient(#8FD3F5, #DDF3FF 45%)'}} />
    <Svg>
      <polygon points={`0,1920 ${surf} 1080,900 1080,1920`} fill="#1E8FC4" />
      <polyline points={surf} fill="none" stroke="#E9FBFF" strokeWidth={10} />
      <path d={`M0 1500 L300 1500 L1080 ${bed(1080)} L1080 1920 L0 1920 Z`} fill="#D9B77A" {...st(6)} />
      {f > ev(k, 'costa6') && f < ro && <g><path d={`M${X - 40} ${bed(X) - 20} L${X - 120} ${bed(X) - 20}`} stroke="#E0262E" strokeWidth={14} strokeLinecap="round" /><Lbl x={540} y={1760} text="EL FONDO FRENA" size={70} color="#E0262E" /></g>}
      {f >= ro && <g transform={`translate(${X + 40} ${900 - hgt + 20}) scale(${Math.min(1.3, (f - ro) / 5)})`}>{Array.from({length: 10}).map((_, i) => <circle key={i} cx={Math.cos(i) * 60 + i * 8} cy={-Math.abs(Math.sin(i * 2)) * 70} r={26 - i} fill="#fff" {...st(4)} />)}</g>}
    </Svg>
    <Pop text="CRECE" at={ev(k, 'crece6')} y={230} size={140} color="#FFD43B" />
    {f >= ro && <Pop text="¡Y ROMPE!" at={ro} y={420} size={130} color="#fff" rot={4} />}
  </>); };

// 7. Hugo pregunta por los tsunamis
export const C7 = () => { const k = 7; const f = useCurrentFrame(); return (<>
  <Zoom s={1.55} ox={520} oy={860}>
    <Ocean cam={[0, 1.8, 30]} look={[0, 5, -60]} amp={0.9} preset="dusk" fov={50} />
    <Sand y={1180} f={f} />
    <Kid who="hugo" x={300} y={760} s={1.15} f={f} arms="pray" eyes="worried" mouth={talk(k, f, 'worried')} />
  </Zoom>
  <Pop text="¿TSUNAMI?" at={ev(k, 'tsunami7')} y={180} size={150} color="#FF5A5A" />
</>); };

// 8. Ola normal frente a tsunami (corte del océano)
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const te = ev(k, 'terremoto8'); const en = ev(k, 'entero8'); const quake = f > te && f < te + 40 ? Math.sin(f * 2.4) * 10 : 0;
  const Panel = ({y0, title, tsu}) => (
    <g transform={`translate(0 ${y0})`}>
      <rect x={40} y={0} width={1000} height={700} rx={30} fill="#0F4C6E" {...st(6)} />
      <path d={`M40 ${120 + Math.sin(f / 6) * (tsu ? 6 : 16)} ${Array.from({length: 21}).map((_, i) => `L${40 + i * 50} ${120 + Math.sin(f / 6 + i * (tsu ? 0.15 : 0.9)) * (tsu ? 6 : 16)}`).join(' ')} L1040 0 L40 0 Z`} fill="#BFE8FF" />
      <path d={`M40 ${620 + (tsu ? quake : 0)} L1040 ${620 - (tsu ? quake : 0)} L1040 700 L40 700 Z`} fill="#8A6A44" />
      {Array.from({length: tsu ? 4 : 2}).map((_, r) => [0, 1, 2, 3, 4].map((c) => { const cx = 160 + c * 190, cy = 190 + r * 120; const a = f / 8 + c; const R = tsu ? 30 : 34 * Math.pow(0.45, r);
        return <circle key={`${r}${c}`} cx={cx + Math.cos(a) * R + (tsu && f > en ? (f - en) * 2 % 60 : 0)} cy={cy + Math.sin(a) * R} r={10} fill="#FFD43B" />; }))}
      {tsu && f > en && [0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 200} 580 L${200 + i * 200} 170`} stroke="#fff" strokeWidth={10} strokeDasharray="20 16" strokeDashoffset={-f * 3} opacity={0.7} />)}
      <Lbl x={540} y={-24} text={title} size={62} color={tsu ? '#FF5A5A' : '#5EC8F2'} />
    </g>
  );
  return (<>
    <AbsoluteFill style={{background: '#0A2236'}} />
    <Svg><Panel y0={300} title="OLA NORMAL: SOLO LA SUPERFICIE" /><Panel y0={1130} title="TSUNAMI: TODO EL OCÉANO" tsu /></Svg>
    {f > te && f < te + 14 && <Flash color="#FFB0A0" />}
    <Pop text="TERREMOTO" at={te} y={1720} size={90} color="#FFD43B" rot={0} />
  </>); };

// 9. Tsunami: rápido como un avión, y en la costa no para
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const av = ev(k, 'avión9'); const co = ev(k, 'costa9'); return (<>
  {f < co - 4 ? <>
    <Ocean cam={L3(f, 0, co, [0, 60, 30], [0, 45, 0])} look={[0, 0, -40]} amp={0.5} preset="day" fov={60} />
    <Svg z={3}><g opacity={0.8}>{[0, 1].map((i) => <ellipse key={i} cx={540} cy={1000} rx={(f * 9 + i * 160) % 700} ry={((f * 9 + i * 160) % 700) * 0.45} fill="none" stroke="#fff" strokeWidth={6} />)}</g>
      {f > av - 6 && <g transform={`translate(${lerp(f, av - 6, co, -150, 1250)} 520) rotate(8)`}><path d="M-110 0 L110 -8 Q140 0 110 8 Z M-20 -4 L-70 -80 L-40 -80 L30 -4 Z M-20 4 L-70 80 L-40 80 L30 4 Z M-100 -2 L-130 -40 L-110 -40 L-80 -2 Z" fill="#fff" {...st(6)} /></g>}</Svg>
    <Pop text="≈ 800 KM/H" at={av} y={200} size={130} color="#FFD43B" />
  </> : <>
    <AbsoluteFill style={{background: 'linear-gradient(#7EC8EE, #CFEFFF 50%)'}} />
    <Svg>
      <path d={`M0 ${lerp(f, co, L, 1100, 820)} L${lerp(f, co, L, 420, 1080)} ${lerp(f, co, L, 1100, 820)} L${lerp(f, co, L, 420, 1080)} 1920 L0 1920 Z`} fill="#1E7FB0" />
      <path d="M0 1260 L1080 1000 L1080 1920 L0 1920 Z" fill="#D9B77A" opacity={0.55} />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${520 + i * 170} ${1050 - i * 40})`}><rect x={-60} y={-120} width={120} height={120} fill="#F4EAD8" {...st(5)} /><path d="M-75 -120 L0 -180 L75 -120 Z" fill="#C8372D" {...st(5)} /></g>)}
      {[0, 1, 2].map((i) => <path key={i} transform={`translate(${((f - co) * 14 + i * 220) % 900} ${980 + i * 60})`} d="M0 0 L90 0 L90 -26 L140 10 L90 46 L90 20 L0 20 Z" fill="#fff" opacity={0.85} />)}
    </Svg>
    <Pop text="NO PARA DE ENTRAR" at={co} y={230} size={100} color="#FF5A5A" />
  </>}
</>); };

// 10. Remate: Hugo se queda en la toalla
export const C10 = () => { const k = 10; const f = useCurrentFrame(); return (<>
  <Zoom s={1.12} oy={1200}>
    <Ocean cam={[0, 1.8, 30]} look={[0, 5, -60]} amp={0.8} preset="day" fov={50} />
    <Sand y={1180} f={f} towel />
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `rotate(${lerp(f, 0, 12, 0, 84)}deg)`, transformOrigin: '250px 1640px'}}><Kid who="hugo" x={60} y={880} s={0.95} f={f} arms="hide" eyes="happy" mouth={talk(k, f, 'grin')} bob={false} /></div>
    <Kid who="marina" x={720} y={760} s={0.95} f={f} arms="hips" eyes="happy" mouth="grin" flip />
  </Zoom>
  <Pop text="PLAN: TOALLA" at={ev(k, 'toalla10')} y={220} size={120} color="#FFD43B" />
</>); };

// 11. Llamada a la acción
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Zoom s={lerp(f, 0, L, 1.35, 1.15)} ox={700} oy={950}>
    <Ocean cam={[0, 1.8, 30]} look={[0, 5, -60]} amp={0.8} preset="day" fov={50} />
    <Sand y={1180} f={f} />
    <Kid who="marina" x={480} y={760} s={1.15} f={f} arms={[10, 6, -150, -30]} eyes="happy" mouth={talk(k, f, 'grin')} flip />
  </Zoom>
  <Pop text="¡SÍGUENOS!" at={ev(k, 'síguenos11')} y={200} size={130} color="#FFD43B" />
</>); };

import React from 'react';
import {useCurrentFrame, interpolate, Easing, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop, NameTag} from './Ui';
import {Flash} from './Kit';
import {Stage, Stars, Moon, Burst, SkyDome, Garden, Toony, Earth, Beach} from './World';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const MOON = [0, 60, -200];
/** Varios planos dentro de una escena: [{t, c0, c1, l0, l1, fov}] → cámara del plano activo. */
const shots = (f, L, list) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1].t) i++; const S = list[i]; const end = i < list.length - 1 ? list[i + 1].t : L; return {cam: L3(f, S.t, end, S.c0, S.c1), look: L3(f, S.t, end, S.l0, S.l1 || S.l0), fov: S.fov || 45}; };
const Night = ({light = 1, moon = 1, stars = 1, children}) => <><SkyDome /><Stars op={0.5 + 0.5 * stars} /><Moon pos={MOON} s={moon} /><Garden light={light} />{children}</>;
const Dark = ({v}) => <AbsoluteFill style={{background: `rgba(0,0,10,${v})`, pointerEvents: 'none'}} />;

// 0. La Luna desaparece
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const d = ev(k, 'desapareciera0'); const p = (f - d) / 18; const ms = f < d ? 1 : Math.max(0, 1 - p * 3); return (<>
  <Stage cam={L3(f, 0, L, [0.4, 1.4, 5], [0.2, 1.6, 4])} look={L3(f, 0, L, [0, 14, -100], [0, 22, -100])} fov={lerp(f, 0, d, 55, 42)}>
    <Night moon={ms} light={1 - Math.min(1, Math.max(0, p)) * 0.5}><Burst pos={MOON} p={p} /><Toony who="lucia" pos={[-0.6, 0, 1.2]} rotY={Math.PI * 0.95} look={0} /></Night>
  </Stage>
  {f > d && f < d + 4 && <Flash color="#DDE6FF" />}
</>); };

// 1. Lucía, desconcertada
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-0.6, 2.4, 7], c1: [-0.6, 2.1, 3.2], l0: [-0.6, 2.0, 0], fov: 40}, {t: Math.round(L * 0.55), c0: [1.8, 1.2, 3.4], c1: [1.2, 1.4, 2.8], l0: [-0.6, 2.2, 0], fov: 44}])}>
    <Night moon={0} light={0.55}><Toony who="lucia" pos={[-0.6, 0, 0]} mouth={mo(k, f)} eyes="wide" brows={-0.6} arms={[150 + Math.sin(f / 4) * 10, 150 + Math.cos(f / 4) * 10]} look={Math.sin(f / 9) * 0.5} bounce={Math.abs(Math.sin(f / 5)) * 0.08} /></Night>
  </Stage>
  <Pop text="¿¡Y LA LUNA!?" at={ev(k, 'luna1')} y={180} size={120} color="#FFD43B" />
</>); };

// 2. Aparece el astrofísico
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const px = lerp(f, 0, 22, 5, 0.9); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-3, 2.4, 8], c1: [0.3, 2.0, 6.0], l0: [0.1, 1.7, 0], fov: 42}, {t: ev(k, 'mar2') - 20, c0: [0.4, 2.2, 3.6], c1: [0.7, 2.1, 2.9], l0: [0.9, 2.0, 0], fov: 42}])}>
    <Night moon={0} light={0.55}>
      <Toony who="lucia" pos={[-1.0, 0, 0]} rotY={0.35} eyes="open" brows={-0.3} look={0.3} arms={[15, 15]} />
      <Toony who="profe" pos={[px, Math.abs(Math.sin(f / 3)) * (f < 22 ? 0.08 : 0), 0]} rotY={-0.35} mouth={mo(k, f)} eyes={f > ev(k, 'mar2') ? 'happy' : 'open'} arms={f > ev(k, 'experimento2') ? [15, 120] : [15, 15]} look={-0.25} />
    </Night>
  </Stage>
  <NameTag name="DR. RAMOS" sub="(astrofísico)" at={8} y={150} />
</>); };

// 3. Espacio: la Luna tira de los océanos
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const a = f / 90; const mp = [Math.sin(a) * 42, 0, Math.cos(a) * 42 - 10]; const so = ev(k, 'sol3'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 40, 80], c1: [-26, 14, 40], l0: [0, 0, -6], fov: 45}, {t: Math.round(L * 0.5), c0: [30, 6, 28], c1: [22, 3, 22], l0: [0, 0, 0], fov: 50}])} bg="#02030A">
    <Stars n={1600} />
    <ambientLight intensity={0.25} /><directionalLight position={[80, 20, 40]} intensity={2.2} />
    <Earth pos={[0, 0, 0]} r={10} spin={f / 40} bulge={0.32} bulgeDir={a} />
    <Moon pos={mp} r={2.8} />
    {f > so && <Moon pos={[90, 25, 20]} r={6} s={Math.min(1, (f - so) / 8)} />}
  </Stage>
  <Pop text="MAREAS" at={ev(k, 'mareas3')} y={180} size={140} color="#5EC8F2" />
  {f > so && <Pop text="+ EL SOL" at={so} y={360} size={90} color="#FFD43B" rot={3} />}
</>); };

// 4. Sin Luna: mareas tres veces más débiles
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const tr = ev(k, 'tres4'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-30, 10, 30], c1: [0, 18, 40], l0: [0, 0, -4], fov: 46}, {t: ev(k, 'tres4') + 4, c0: [12, 2, 24], c1: [18, 8, 34], l0: [0, 0, 0], fov: 46}])} bg="#02030A">
    <Stars n={1600} />
    <ambientLight intensity={0.25} /><directionalLight position={[80, 20, 40]} intensity={2.2} />
    <Earth r={10} spin={f / 40 + 2} bulge={lerp(f, 0, tr, 0.32, 0.1)} bulgeDir={1.4} />
    <Burst pos={[38, 0, 6]} p={f / 14} r={2.8} />
  </Stage>
  <Pop text="×3 MÁS DÉBILES" at={tr} y={180} size={110} color="#FFD43B" />
  <Pop text="COSTAS DISTINTAS" at={ev(k, 'costas4')} y={1560} size={84} color="#fff" rot={0} />
</>); };

// 5. Noches mucho más oscuras
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const os = ev(k, 'oscuras5'); const li = lerp(f, 0, os, 1, 0.08); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 7, 14], c1: [0, 3, 8], l0: [0, 1.6, 0], fov: 50}, {t: ev(k, 'estrellas5'), c0: [-1.0, 2.0, 3.4], c1: [-1.2, 2.1, 2.6], l0: [-1.0, 2.0, 0], fov: 42}])}>
    <Night moon={lerp(f, 0, 20, 1, 0)} light={li} stars={1}>
      <Toony who="lucia" pos={[-1.0, 0, 0]} rotY={0.2} eyes={li < 0.3 ? 'wide' : 'open'} brows={-0.5} arms={[15, li < 0.3 ? 70 : 15]} phone={li < 0.3} />
      <Toony who="profe" pos={[1.0, 0, 0]} rotY={-0.2} mouth={mo(k, f)} arms={[15, 15]} />
      {li < 0.3 && <pointLight position={[-0.5, 1.5, 1.0]} intensity={8} distance={6} color="#fff6d0" />}
    </Night>
  </Stage>
  <Dark v={lerp(f, 0, os, 0, 0.45)} />
  <Pop text="SOLO ESTRELLAS" at={ev(k, 'estrellas5')} y={180} size={104} color="#DDE6FF" />
</>); };

// 6. Tortugas y corales desorientados
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const de = ev(k, 'desorientados6'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.8, 0.35, 4.2], c1: [-0.4, 0.3, 3.0], l0: [0, 0.1, 0], l1: [0, 0.2, -4], fov: 55}, {t: ev(k, 'corales6') - 4, c0: [0, 3.2, 8], c1: [0.6, 1.4, 5.2], l0: [0, 0.2, -6], fov: 50}])}>
    <SkyDome top="#04081C" hor="#14204A" /><Stars />
    <Moon pos={[0, 30, -200]} r={12} s={f < de - 20 ? 1 : 0} />
    <Beach light={f < de - 20 ? 1 : 0.15} lost={f < de - 20 ? 0 : 1} />
  </Stage>
  <Pop text="CRÍAS DE TORTUGA" at={ev(k, 'tortuga6')} y={180} size={90} color="#9BE37A" />
  {f > de - 20 && <Pop text="¿¿POR DÓNDE??" at={de - 16} y={330} size={100} color="#FFD43B" rot={4} />}
</>); };

// 7. El eje de la Tierra se tambalea
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const va = ev(k, 'variar7'); const wob = f < va ? 0.41 + Math.sin(f / 12) * 0.02 : 0.41 + Math.sin((f - va) / 14) * lerp(f, va, va + 40, 0.02, 0.55); const es = ev(k, 'estaciones7'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 30, 90], c1: [0, 8, 58], l0: [0, 0, 0], fov: 42}, {t: ev(k, 'eje7') + 6, c0: [6, 22, 22], c1: [-6, 18, 26], l0: [0, 6, 0], fov: 50}, {t: ev(k, 'variar7') - 4, c0: [40, 0, 40], c1: [-30, 10, 50], l0: [0, 0, 0], fov: 45}])} bg="#02030A">
    <Stars n={1600} />
    <ambientLight intensity={0.3} /><directionalLight position={[80, 20, 40]} intensity={2.2} />
    <Earth r={10} spin={f / 25} tilt={wob} axis />
  </Stage>
  <Pop text={f < va ? 'EJE ≈ 23°' : 'EJE: ¿?'} at={ev(k, 'eje7')} y={180} size={120} color={f < va ? '#FFD43B' : '#FF5A5A'} />
  {f > es && <Pop text="CLIMA Y ESTACIONES" at={es} y={1560} size={80} color="#fff" rot={0} />}
</>); };

// 8. Lucía se da cuenta
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.4, 2.6, 6], [-0.6, 2.1, 3.0])} look={[-0.6, 2.0, 0]} fov={40}>
    <Night moon={0} light={0.5}><Toony who="lucia" pos={[-0.6, 0, 0]} mouth={mo(k, f)} eyes="open" brows={-0.8} arms={[15, 140]} look={Math.sin(f / 20) * 0.2} tilt={0.08} /></Night>
  </Stage>
  <Pop text="¡ES IMPORTANTE!" at={ev(k, 'fotos8')} y={180} size={110} color="#FFD43B" />
</>); };

// 9. «El equilibrista del planeta»
export const C9 = () => { const k = 9; const f = useCurrentFrame(); return (<>
  <Stage cam={[0.9 + Math.sin(f / 22) * 4, 2.1, Math.cos(f / 22) * 4.6]} look={[0.9, 1.6, 0]} fov={46}>
    <Night moon={0} light={0.55}><Toony who="profe" pos={[0.9, 0, 0]} mouth={mo(k, f)} eyes="happy" arms={[95, 95]} tilt={Math.sin(f / 6) * 0.18} /></Night>
  </Stage>
  <Pop text="EQUILIBRISTA" at={ev(k, 'equilibrista9')} y={180} size={120} color="#FFD43B" />
</>); };

// 10. La Luna vuelve… para la foto
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const vu = ev(k, 'vuelva10'); const fi = ev(k, 'filtro10'); const ms = f < vu ? 0 : Math.min(1, (f - vu) / 8); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 6], [0, 1.4, 4.5])} look={L3(f, 0, L, [0, 4, -40], [0, 10, -60])} fov={50}>
    <Night moon={ms} light={0.5 + 0.5 * ms}><Burst pos={MOON} p={1 - (f - vu) / 14} /><Toony who="lucia" pos={[-0.3, 0, 1.4]} rotY={0} mouth={mo(k, f)} eyes="happy" arms={[15, 160]} phone /></Night>
  </Stage>
  {f > fi && f < fi + 5 && <Flash />}
  <Pop text="#SINFILTRO" at={fi + 2} y={200} size={110} color="#F0457A" />
</>); };

// 11. Llamada a la acción
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.0, 5.5], [0, 2.6, 9])} look={L3(f, 0, L, [0, 1.8, 0], [0, 6, -40])} fov={48}>
    <Night moon={1} light={1}>
      <Toony who="lucia" pos={[-1.0, 0, 0]} rotY={0.25} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 20]} />
      <Toony who="profe" pos={[1.0, 0, 0]} rotY={-0.25} mouth={mo(k, f)} eyes="happy" arms={[150 + Math.cos(f / 3) * 20, 15]} />
    </Night>
  </Stage>
  <Pop text="¡SÍGUENOS!" at={ev(k, 'síguenos11')} y={200} size={130} color="#FFD43B" />
</>); };

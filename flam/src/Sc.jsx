import React, {useMemo} from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop, NameTag} from './Ui';
import {Flash} from './Kit';
import {Stage, SkyDome, Toony} from './World';
import {Flamingo, Chick, Lake, Shrimp, Alga, Carrot, Flow} from './Flam';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const shots = (f, L, list) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1].t) i++; const S = list[i]; const end = i < list.length - 1 ? list[i + 1].t : L; return {cam: L3(f, S.t, end, S.c0, S.c1), look: L3(f, S.t, end, S.l0, S.l1 || S.l0), fov: S.fov || 45}; };
const Sky = () => <SkyDome top="#4F9FE0" hor="#F6E6D0" />;
const FLOCK = (() => { let s = 5; const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; return Array.from({length: 16}).map((_, i) => ({pos: [(R() - 0.5) * 16, 0, -1 - R() * 14], rotY: (R() - 0.5) * 2.4, ph: i, dip: R() < 0.3 ? 1 : 0, one: R() < 0.25})); })();
const Flock = ({skip = -1}) => <>{FLOCK.map((b, i) => i === skip ? null : <Flamingo key={i} {...b} dip={b.dip} oneLeg={b.one} />)}</>;
const World = ({children, f}) => <><Sky /><Lake f={f} />{children}</>;

// 0. Primer plano de un flamenco
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (
  <Stage cam={L3(f, 0, L, [1.3, 2.3, 2.6], [0.6, 2.25, 1.9])} look={[0, 2.2, 0.7]} fov={40}>
    <World f={f}><Flamingo pos={[0, 0, 0]} p={1} look={Math.sin(f / 18) * 0.5} /><Flock skip={0} /></World>
  </Stage>); };

// 1. Lucía en la orilla, con la bandada detrás
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.1, 12.2], [2.5, 3.6, 15.5])} look={L3(f, 0, L, [0, 2.0, 9], [0, 1.5, 4])} fov={45}>
    <World f={f}><Flock /><Toony who="lucia" pos={[0, 0.14, 9]} rotY={0.2} mouth={mo(k, f)} eyes="wide" brows={-0.4} arms={[20, 120]} bounce={Math.abs(Math.sin(f / 5)) * 0.05} /></World>
  </Stage>
  <Pop text="¡TODOS ROSAS!" at={ev(k, 'rosas1')} y={180} size={120} color="#F2709C" />
</>); };

// 2. «¿Nacen así? ¿Los pintan? ¿Toman el sol?»
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const pi = ev(k, 'pintan2'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-2.2, 2.3, 13.6], c1: [-1.6, 2.2, 13.0], l0: [0, 1.8, 9], fov: 42}, {t: pi, c0: [2.0, 2.1, 13.4], c1: [1.5, 2.2, 12.8], l0: [0, 1.8, 9], fov: 42}])}>
    <World f={f}><Flock /><Toony who="lucia" pos={[0, 0.14, 9]} rotY={f < pi ? -0.4 : 0.4} mouth={mo(k, f)} eyes="open" brows={-0.6} arms={f < pi ? [100, 20] : [20, 100]} tilt={f < pi ? 0.08 : -0.08} /></World>
  </Stage>
  <Pop text="¿PINTADOS?" at={pi} y={200} size={110} color="#FFD43B" rot={-6} />
  <Pop text="¿MORENOS?" at={pi + 22} y={360} size={100} color="#F2A23A" rot={5} />
</>); };

// 3. Entra el cuidador
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const x = lerp(f, 0, 14, 4, 1.2); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.2, 15], [0.6, 2.1, 13.4])} look={[0.6, 1.8, 9]} fov={44}>
    <World f={f}><Flock /><Toony who="lucia" pos={[-0.9, 0.14, 9]} rotY={0.45} eyes="open" look={0.3} arms={[15, 15]} /><Toony who="cuidador" pos={[x, 0.14 + (f < 14 ? Math.abs(Math.sin(f / 2.5)) * 0.08 : 0), 9]} rotY={-0.45} mouth={mo(k, f)} eyes="happy" arms={f > 14 ? [15, 140] : [15, 15]} /></World>
  </Stage>
  <NameTag name="MARIO" sub="(cuidador)" at={6} y={150} />
  <Pop text="¡LA COMIDA!" at={ev(k, 'comen3')} y={330} size={110} color="#5BE35B" />
</>); };

// 4. Travelling entre flamencos → cabeza del revés filtrando
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const rv = ev(k, 'revés4'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-7, 1.6, 2], c1: [2, 1.6, -3], l0: [0, 1.4, -6], l1: [4, 1.2, -8], fov: 50}, {t: rv - 4, c0: [1.8, 1.0, -2.5], c1: [1.2, 0.7, -2.0], l0: [0, 0.5, -3.3], fov: 45}])}>
    <World f={f}><Flock skip={3} /><Flamingo pos={[0, 0, -4]} rotY={0} dip={lerp(f, rv - 6, rv + 10, 0, 1)} /></World>
  </Stage>
  <Pop text="¡COMO UN COLADOR!" at={ev(k, 'colador4')} y={200} size={96} color="#5EC8F2" />
</>); };

// 5. Bajo el agua: algas y artemia
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k);
  const food = useMemo(() => { let s = 3; const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; return Array.from({length: 22}).map((_, i) => ({pos: [(R() - 0.5) * 1.6, -0.05 - R() * 0.6, -3.3 + (R() - 0.5) * 1.2], sh: i % 2 === 0, rot: R() * 6})); }, []);
  return (<>
    <Stage cam={L3(f, 0, L, [0.9, -0.15, -1.9], [0.5, -0.1, -2.3])} look={[0, -0.05, -3.4]} fov={50} bg="#2E7F94">
      <hemisphereLight args={['#BFEFFF', '#2E5E6A', 1.2]} /><directionalLight position={[2, 10, 4]} intensity={1.0} />
      <fog attach="fog" args={['#3A8FA2', 1, 6]} />
      <Flamingo pos={[0, 0, -4]} dip={1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, -3]}><planeGeometry args={[20, 20]} /><meshToonMaterial color="#8A7A5A" /></mesh>
      {food.map((x, i) => { const pp = [x.pos[0] + Math.sin(f / 20 + i) * 0.1, x.pos[1] + Math.cos(f / 25 + i) * 0.05, x.pos[2]]; return x.sh ? (f > ev(k, 'artemia5') - 10 || i < 6 ? <Shrimp key={i} pos={pp} rot={x.rot} s={0.6} ph={i} /> : null) : <Alga key={i} pos={pp} ph={i} />; })}
    </Stage>
    <Pop text="ALGAS" at={ev(k, 'algas5')} y={200} size={110} color="#3FB48A" rot={-4} />
    <Pop text="ARTEMIA" at={ev(k, 'artemia5')} y={340} size={110} color="#F28A3A" rot={4} />
  </>); };

// 6. Carotenoides: de la comida al flamenco (y a las zanahorias)
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const ca = ev(k, 'carotenoides6'); const za = ev(k, 'zanahorias6'); return (<>
  <Stage cam={L3(f, 0, L, [2.6, 1.6, 2.4], [3.4, 1.8, 3.4])} look={[0, 1.2, 0]} fov={48}>
    <World f={f}>
      <Flamingo pos={[0, 0, 0]} rotY={0.6} p={lerp(f, ca, L, 0.25, 0.7)} base="#F2F0EE" dip={0.25} />
      {[0, 1, 2, 3, 4].map((i) => <Shrimp key={i} pos={[-1.4 + i * 0.25, 0.3 + Math.sin(f / 9 + i) * 0.1, 1.6]} rot={0.3} s={1.4} ph={i} />)}
      <Flow a={[-1.0, 0.4, 1.6]} b={[0.4, 1.3, 0.4]} p={lerp(f, ca - 6, ca + 20, 0, 1)} n={24} r={0.05} />
      {f > za && <Carrot pos={[1.6, 1.6 + Math.sin(f / 8) * 0.05, 1.4]} s={Math.min(1.2, (f - za) / 6)} rot={f / 20} />}
    </World>
  </Stage>
  <Pop text="CAROTENOIDES" at={ca} y={200} size={110} color="#FF7A2A" />
  {f > za && <Pop text="¡COMO EN LAS ZANAHORIAS!" at={za} y={1560} size={72} color="#fff" rot={0} />}
</>); };

// 7. El color llega a plumas, piel y patas
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const pl = ev(k, 'plumas7'); const ms = ev(k, 'más7'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.4, 1.8, 5.0], c1: [1.2, 1.6, 4.0], l0: [0, 1.3, 0], fov: 48}, {t: pl, c0: [2.2, 0.5, 1.6], c1: [1.6, 0.6, 1.2], l0: [0, 0.6, 0], fov: 50}, {t: ms, c0: [0, 2.0, 5], c1: [0, 1.8, 3.6], l0: [0, 1.5, 0], fov: 48}])}>
    <World f={f}>
      <Flamingo pos={[0, 0, 0]} rotY={0.3} p={lerp(f, 0, L, 0.45, 1)} base="#F2F0EE" oneLeg={f > ms} />
      <Flow a={[0, 1.15, 0.2]} b={[0.35, 1.25, -0.2]} p={1} n={12} col="#FF5A8A" r={0.035} />
      <Flow a={[0, 1.0, 0]} b={[0.1, 0.15, 0.05]} p={f > pl ? 1 : 0} n={10} col="#FF5A8A" r={0.03} />
    </World>
  </Stage>
  <Pop text="PLUMAS · PIEL · PATAS" at={pl} y={200} size={84} color="#F2709C" />
  <Pop text="+ COMIDA = + ROSA" at={ms} y={1560} size={96} color="#FFD43B" rot={0} />
</>); };

// 8. Etapas: polluelo, joven y adulto
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const po = ev(k, 'polluelos8'); const an = ev(k, 'años8'); return (<>
  <Stage cam={L3(f, 0, L, [-2.6, 1.1, 3.4], [2.2, 1.4, 4.2])} look={L3(f, 0, L, [-1.6, 0.6, 0], [1.4, 1.3, 0])} fov={46}>
    <World f={f}>
      <Chick pos={[-1.8, 0.12, 0.3]} rotY={0.3} s={1.1} />
      <Flamingo pos={[0, 0, 0]} rotY={0.3} s={0.8} p={0.2} base="#C9C6C2" ph={2} />
      <Flamingo pos={[1.8, 0, -0.2]} rotY={0.3} p={1} ph={4} />
    </World>
  </Stage>
  <Pop text="POLLUELO: GRIS" at={po} y={200} size={90} color="#D0D0D0" />
  <Pop text="ADULTO: ~3 AÑOS" at={an} y={1560} size={90} color="#F2709C" rot={0} />
</>); };

// 9. Leche de buche: los padres se quedan pálidos
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const le = ev(k, 'leche9'); const pa = ev(k, 'pálidos9'); return (<>
  <Stage cam={L3(f, 0, L, [3.2, 1.4, 1.0], [2.5, 1.2, 0.8])} look={[0.3, 0.8, 0.5]} fov={46}>
    <World f={f}>
      <Flamingo pos={[0, 0, 0]} rotY={0.4} p={lerp(f, le, pa + 10, 1, 0.45)} dip={0.55} />
      <Chick pos={[0.55, 0.12, 0.9]} rotY={Math.PI + 0.4} s={1.0} />
      <Flow a={[0.45, 1.0, 1.0]} b={[0.55, 0.75, 1.0]} p={f > le ? 1 : 0} n={8} col="#E0262E" r={0.03} />
    </World>
  </Stage>
  <Pop text="«LECHE» DE BUCHE" at={le} y={200} size={96} color="#E0262E" />
  <Pop text="PAPÁS PÁLIDOS" at={pa} y={1560} size={96} color="#fff" rot={0} />
</>); };

// 10. Sin pigmentos, cada pluma nueva sale más pálida
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 4.2], [0.8, 1.5, 3.2])} look={[0, 1.3, 0]} fov={46}>
    <World f={f}>
      <Flamingo pos={[0, 0, 0]} rotY={0.2} p={lerp(f, 0, L, 1, 0.25)} />
      {Array.from({length: 8}).map((_, i) => { const t = ((f / 45 + i / 8) % 1); return <mesh key={i} position={[Math.sin(i * 2 + f / 15) * 0.6, 1.3 - t * 1.2, 0.3 + Math.cos(i) * 0.3]} rotation={[f / 10 + i, 0, i]} scale={[0.06, 0.015, 0.14]}><sphereGeometry args={[1, 8, 6]} /><meshToonMaterial color="#F6E4EA" /></mesh>; })}
    </World>
  </Stage>
  <Pop text="CADA VEZ MÁS PÁLIDO" at={ev(k, 'pálida10') - 10} y={200} size={90} color="#F6E4EA" />
</>); };

// 11. «Pues yo llevo una semana comiendo zanahorias…»
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.3, 14.2], [0, 2.2, 12.8])} look={[0, 1.9, 9]} fov={40}>
    <World f={f}><Flock /><Toony who="lucia" pos={[0, 0.14, 9]} mouth={mo(k, f)} eyes="open" brows={-0.3} arms={[15, 120]} skin="#F2C29A" /><Carrot pos={[0.62, 1.35, 9.2]} s={0.45} /></World>
  </Stage>
  <Pop text="¿¿ZANAHORIAS??" at={ev(k, 'zanahorias11')} y={200} size={110} color="#F2821E" />
</>); };

// 12. Final cómico: Lucía se pone naranja + llamada a la acción
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const L = H.sLen(k); const ti = ev(k, 'tiñe12'); const skin = f < ti ? '#F2C29A' : (f < ti + 12 ? '#F2B27A' : '#F3A055'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.3, 2.3, 14], c1: [0.3, 2.2, 12.6], l0: [0.3, 1.9, 9], fov: 44}, {t: ti + 6, c0: [-0.9, 2.2, 11.6], c1: [-0.8, 2.1, 10.9], l0: [-0.8, 2.1, 9], fov: 40}, {t: ev(k, 'síguenos12') - 6, c0: [0.3, 2.6, 15], c1: [0.3, 3.0, 17], l0: [0.3, 1.6, 6], fov: 46}])}>
    <World f={f}><Flock />
      <Toony who="lucia" pos={[-0.8, 0.14, 9]} rotY={0.3} eyes={f > ti ? 'wide' : 'open'} brows={-0.6} arms={f > ti ? [140, 140] : [15, 15]} skin={skin} />
      <Toony who="cuidador" pos={[1.2, 0.14, 9]} rotY={-0.35} mouth={mo(k, f)} eyes="happy" arms={[15, 130]} bounce={Math.abs(Math.sin(f / 4)) * 0.05} />
    </World>
  </Stage>
  {f > ti && f < ti + 4 && <Flash color="#FFC890" />}
  <Pop text="¡MODO ZANAHORIA!" at={ti + 4} y={200} size={100} color="#F2821E" />
  <Pop text="¡SÍGUENOS!" at={ev(k, 'síguenos12')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

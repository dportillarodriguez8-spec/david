import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop, NameTag} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from './World';
import {Shelf, Sign, Cart, Hall, Checkout, Receipt, Fly, Bottle} from './Store';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const shots = (f, L, list) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1].t) i++; const S = list[i]; const end = i < list.length - 1 ? list[i + 1].t : L; return {cam: L3(f, S.t, end, S.c0, S.c1), look: L3(f, S.t, end, S.l0, S.l1 || S.l0), fov: S.fov || 45}; };
const walkB = (f) => Math.abs(Math.sin(f / 4)) * 0.05;
const BG = '#F4F4F0';

// 0. «Vengo a por una botella de agua. Solo una.»
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const z = lerp(f, 0, L, 9, 4.5); const door = lerp(f, 0, 14, 0, 1.4); return (<>
  <Stage cam={[0.4, 2.3, z - 4.2]} look={[0, 1.9, z]} fov={46} bg={BG}>
    <Hall />
    <mesh position={[-0.75 - door, 1.3, 8]}><boxGeometry args={[1.5, 2.6, 0.06]} /><meshPhysicalMaterial color="#CFEFFF" transparent opacity={0.35} /></mesh>
    <mesh position={[0.75 + door, 1.3, 8]}><boxGeometry args={[1.5, 2.6, 0.06]} /><meshPhysicalMaterial color="#CFEFFF" transparent opacity={0.35} /></mesh>
    <Toony who="cliente" pos={[0, walkB(f), z]} rotY={Math.PI} mouth={mo(k, f)} eyes="happy" arms={[15, f > ev(k, 'una0') ? 160 : 20]} />
  </Stage>
  <Pop text="SOLO UNA COSA" at={ev(k, 'una0')} y={200} size={110} color="#5EC8F2" />
</>); };

// 1. Llenando el carro sin darse cuenta (travelling lateral)
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const z = lerp(f, 0, L, -2.2, -7.5); const hits = [10, 28, 44, 60, 76, 92, 104].filter((t) => t < L); const fill = hits.filter((t) => f > t + 12).length * 3; return (<>
  <Stage cam={[-1.3, 3.3, z + 4.8]} look={[-2.0, 0.9, z - 1.4]} fov={52} bg={BG}>
    <Hall />
    <Cart pos={[-1.5, 0, z - 0.4]} rot={Math.PI / 2} fill={fill} />
    <Toony who="cliente" pos={[-2.45, walkB(f), z]} rotY={Math.PI} eyes={f % 40 < 20 ? 'happy' : 'open'} mouth={mo(k, f)} arms={[80 + Math.sin(f / 3) * 20, 60]} look={Math.sin(f / 10) * 0.6} />
    {hits.map((t, i) => <Fly key={i} a={[i % 2 ? -1.2 : -2.8, 1.5, z - 1.6]} b={[-1.5, 1.0, z - 0.4]} p={(f - t) / 12} c={['#F2A23A', '#E0262E', '#FFD43B', '#5BE35B'][i % 4]} />)}
    <Sign pos={[-2.8, 2.0, z - 2]} rot={Math.PI / 2} />
  </Stage>
  <Pop text="¡GALLETAS!" at={ev(k, 'galletas1')} y={200} size={100} color="#F2A23A" rot={-5} />
  <Pop text="¡OFERTA!" at={ev(k, 'oferta1')} y={330} size={110} color="#E0262E" rot={5} />
</>); };

// 2. Aparece el empleado (pequeñito)
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const up = lerp(f, 0, 10, -1.4, 0); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-2.0, 2.6, -1.8], c1: [-2.0, 2.3, -2.6], l0: [-2.0, 1.3, -6.2], fov: 48}, {t: ev(k, 'ejem2') + 4, c0: [-1.4, 1.0, -3.3], c1: [-1.5, 0.95, -3.7], l0: [-1.6, 0.9, -5.4], fov: 46}])} bg={BG}>
    <Hall />
    <Cart pos={[-2.4, 0, -7.0]} rot={Math.PI / 2} fill={21} />
    <Toony who="cliente" pos={[-2.4, 0, -5.8]} rotY={0.3} eyes="wide" arms={[15, 15]} look={0.4} />
    <Toony who="empleado" s={0.55} pos={[-1.55, up, -5.4]} rotY={-0.4} mouth={mo(k, f)} eyes="happy" brows={0.3} arms={[15, f > 14 ? 150 : 20]} bounce={walkB(f)} />
  </Stage>
  <NameTag name="TONI" sub="(reponedor)" at={ev(k, 'ejem2') + 2} y={150} />
  <Pop text="NADA ES CASUALIDAD" at={ev(k, 'casualidad2')} y={330} size={86} color="#FFD43B" />
</>); };

// 3. La balda a la altura de los ojos
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const oj = ev(k, 'ojos3'); const ba = ev(k, 'barato3'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 1.5, 4.6], c1: [0, 1.5, 3.4], l0: [0, 1.5, 0], fov: 48}, {t: oj, c0: [1.0, 1.65, 2.0], c1: [-1.0, 1.6, 1.8], l0: [0, 1.6, 0], fov: 48}, {t: ba - 4, c0: [0.6, 0.6, 1.8], c1: [-0.6, 0.45, 1.6], l0: [0, 0.3, 0], fov: 50}])} bg={BG}>
    <Hall aisles={0} />
    <Shelf pos={[0, 0, 0]} w={4.5} seed={9} eye={f > oj ? 1 : 0} />
    <Toony who="empleado" s={0.55} pos={[1.6, 0, 1.0]} rotY={-0.6} mouth={mo(k, f)} eyes="happy" arms={[15, f > oj ? 110 : 30]} />
  </Stage>
  <Pop text="ALTURA DE LOS OJOS" at={oj} y={200} size={96} color="#FFD43B" />
  <Pop text="MÁS BARATO: ABAJO" at={ba} y={1560} size={96} color="#5BE35B" rot={0} />
</>); };

// 4. Carteles de oferta
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const ca = ev(k, 'carteles4'); return (<>
  <Stage cam={L3(f, 0, L, [2.2, 1.8, 3.6], [-2.2, 1.9, 3.2])} look={L3(f, 0, L, [1, 1.6, 0], [-1, 1.6, 0])} fov={50} bg={BG}>
    <Hall aisles={0} />
    <Shelf pos={[0, 0, 0]} w={6} seed={4} />
    {[-2.2, -0.6, 1.0, 2.4].map((x, i) => f > ca + i * 5 && <Sign key={i} pos={[x, 1.85 - (i % 2) * 0.7, 0.3]} s={Math.min(1.3, (f - ca - i * 5) / 5)} col={i % 2 ? '#FFD43B' : '#E0262E'} />)}
    <Toony who="cliente" pos={[0.4, 0, 2.0]} rotY={Math.PI - 0.2} eyes="wide" arms={[15, 90]} look={Math.sin(f / 7) * 0.7} />
  </Stage>
  <Pop text="-5%… ¡PERO EN ROJO!" at={ev(k, 'pequeño4') - 6} y={200} size={86} color="#E0262E" />
</>); };

// 5. Cereales a la altura de los niños
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const ni = ev(k, 'niños5'); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 0.9, 3.4], [-0.4, 0.8, 2.6])} look={[0, 0.85, 0]} fov={52} bg={BG}>
    <Hall aisles={0} />
    <Shelf pos={[0, 0, 0]} w={4.5} seed={6} kidsKind="cereal" kids={f > ni ? 1 : 0.3} />
    <Toony who="nino" s={0.5} pos={[0.2, walkB(f) * 0.5, 0.9]} rotY={Math.PI} arms={[15, lerp(f, ni - 10, ni + 6, 20, 120)]} />
  </Stage>
  <Pop text="CEREALES CON DIBUJOS" at={ev(k, 'cereales5')} y={200} size={84} color="#F0457A" />
  <Pop text="ALTURA NIÑO" at={ni} y={1560} size={110} color="#FFD43B" rot={0} />
</>); };

// 6. Plano cenital: lo básico al fondo
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const fo = ev(k, 'fondo6');
  const path = [[0, 6], [-4, 2], [-4, -9], [0, -9], [0, -1], [4, -1], [4, -12], [0, -13.5]];
  const p = lerp(f, fo - 10, L - 6, 0, 1) * (path.length - 1); const i = Math.min(path.length - 2, Math.floor(p)); const t = p - i; const px = path[i][0] + (path[i + 1][0] - path[i][0]) * t; const pz = path[i][1] + (path[i + 1][1] - path[i][1]) * t;
  return (<>
    <Stage cam={L3(f, 0, L, [0, 26, 8], [0, 30, 2])} look={[0, 0, -4]} fov={50} bg={BG}>
      <Hall />
      {Array.from({length: 40}).map((_, j) => { const q = j / 40 * (path.length - 1); if (q > p) return null; const a = Math.min(path.length - 2, Math.floor(q)); const tt = q - a; return <mesh key={j} position={[path[a][0] + (path[a + 1][0] - path[a][0]) * tt, 0.05, path[a][1] + (path[a + 1][1] - path[a][1]) * tt]}><sphereGeometry args={[0.15, 8, 6]} /><meshBasicMaterial color="#E0262E" /></mesh>; })}
      <Toony who="cliente" s={0.8} pos={[px, 0, pz]} rotY={Math.PI} arms={[15, 15]} />
      <group position={[0, 0, -14.5]}>{Array.from({length: 12}).map((_, j) => <Bottle key={j} pos={[-1.6 + (j % 6) * 0.6, 0.25 + Math.floor(j / 6) * 0.5, 0]} s={1.4} />)}</group>
    </Stage>
    <Pop text="LO BÁSICO, AL FONDO" at={fo} y={200} size={90} color="#5EC8F2" />
  </>); };

// 7. La caja: la última tentación
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const te = ev(k, 'tentación7'); return (<>
  <Stage cam={L3(f, 0, L, [-3.2, 2.0, 3.6], [-2.5, 1.7, 3.0])} look={[-0.9, 1.1, 0.6]} fov={48} bg={BG}>
    <Hall aisles={0} />
    <Checkout pos={[0, 0, 0]} />
    <Cart pos={[1.2, 0, 1.2]} fill={33} />
    <Toony who="cliente" pos={[-0.6, 0, 1.3]} rotY={-0.9} eyes={f > te ? 'happy' : 'open'} arms={[15, lerp(f, te - 12, te, 20, 110)]} look={-0.5} />
  </Stage>
  <Pop text="CHICLES Y CHOCOLATINAS" at={ev(k, 'caja7')} y={200} size={80} color="#F2A23A" />
</>); };

// 8. ¿Cuánto llevo?
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (
  <Stage cam={L3(f, 0, L, [0.8, 2.0, 3.2], [0.5, 4.0, 3.6])} look={[0, 1.2, 0]} fov={50} bg={BG}>
    <Hall aisles={0} /><Checkout pos={[0, 0, -1.6]} />
    <Cart pos={[0.6, 0, 0]} fill={40} />
    <Toony who="cliente" pos={[-0.6, 0, 0.4]} rotY={0.5} mouth={mo(k, f)} eyes="wide" brows={-0.4} arms={[15, 15]} look={0.5} />
  </Stage>); };

// 9. 87,50 €
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const eu = ev(k, 'euros9'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.9, 2.6], [0, 1.4, 2.2])} look={[0, 1.2, 0]} fov={50} bg={BG}>
    <Hall aisles={0} /><Checkout pos={[0, 0, -1.6]} />
    <Receipt pos={[0.3, 2.2, 0.2]} len={lerp(f, 0, L, 0.2, 2.1)} />
    <Toony who="empleado" s={0.55} pos={[-0.8, 0, 0.3]} rotY={0.4} mouth={mo(k, f)} eyes="happy" arms={[15, 140]} />
  </Stage>
  {f > eu && f < eu + 4 && <Flash />}
  <Pop text="87,50 €" at={eu} y={220} size={180} color="#E0262E" />
</>); };

// 10. «¡Pero si yo solo venía a por agua!»
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.4, 3.8], [0, 2.2, 2.8])} look={[0, 2.0, 0]} fov={42} bg={BG}>
    <Hall aisles={0} /><Checkout pos={[0, 0, -2]} />
    <Toony who="cliente" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="wide" brows={1} arms={[160 + Math.sin(f / 2) * 10, 100]} bounce={Math.abs(Math.sin(f / 3)) * 0.08} tilt={Math.sin(f / 2) * 0.05} />
    <Bottle pos={[0.62, 1.55, 0.25]} s={1.3} />
  </Stage>
  <Pop text="¡SOLO AGUA!" at={ev(k, 'agua10')} y={200} size={130} color="#5EC8F2" rot={Math.sin(f) * 3} />
</>); };

// 11. Consejo final y llamada a la acción
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); const li = ev(k, 'lista11'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.6, 1.4, 2.6], c1: [0.4, 1.3, 2.1], l0: [0.4, 1.0, 0], fov: 44}, {t: ev(k, 'síguenos11') - 6, c0: [0.3, 2.8, 6.5], c1: [0.3, 3.4, 8.5], l0: [0.3, 1.4, 0], fov: 48}])} bg={BG}>
    <Hall aisles={0} /><Checkout pos={[0, 0, -2]} />
    <Toony who="cliente" pos={[-0.7, 0, 0]} rotY={0.4} eyes="closed" brows={-0.6} arms={[15, 15]} tilt={0.06} />
    <Toony who="empleado" s={0.55} pos={[0.5, walkB(f), 0.3]} rotY={-0.3} mouth={mo(k, f)} eyes="happy" arms={[15, f > li ? 150 : 40]} />
  </Stage>
  <Pop text="LISTA + SIN HAMBRE" at={li} y={200} size={90} color="#5BE35B" />
  <Pop text="¡SÍGUENOS!" at={ev(k, 'síguenos11')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

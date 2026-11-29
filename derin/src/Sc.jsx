import React from 'react';
import {useCurrentFrame, interpolate, Easing, AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop, NameTag} from './Ui';
import {Flash} from './Kit';
import {Stage, SkyDome, Toony} from './World';
import {Room, OpenRoom, Arch, Torch, Dust, Stairs, StoneDoor, Jar, Shaft, Surface, Section, Rock} from './Cave';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const lerp = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
const L3 = (f, a, b, p, q) => [0, 1, 2].map((i) => lerp(f, a, b, p[i], q[i]));
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const shots = (f, L, list) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1].t) i++; const S = list[i]; const end = i < list.length - 1 ? list[i + 1].t : L; return {cam: L3(f, S.t, end, S.c0, S.c1), look: L3(f, S.t, end, S.l0, S.l1 || S.l0), fov: S.fov || 45}; };
const Under = ({children, fog = 20}) => <><ambientLight intensity={0.28} color="#FFB878" /><fog attach="fog" args={['#120A05', 3, fog]} />{children}</>;
const Black = ({v}) => v > 0 ? <AbsoluteFill style={{background: `rgba(0,0,0,${v})`}} /> : null;
/** Sala grande con antorchas y arcos (salón común). */
const Hall = ({children}) => (<>
  <Room pos={[0, 0, 0]} size={[16, 5, 16]} />
  {[[-7.9, 2.2, -3], [7.9, 2.2, 2], [-3, 2.2, -7.9], [4, 2.2, -7.9]].map((p, i) => <Torch key={i} pos={p} k={i} light={i < 3} />)}
  <Arch pos={[-4, 0, -7.95]} w={1.6} h={2.6} /><Arch pos={[2.5, 0, -7.95]} w={1.6} h={2.6} /><Arch pos={[7.95, 0, -4]} rot={-Math.PI / 2} w={1.6} h={2.6} /><Arch pos={[-7.95, 0, 3]} rot={Math.PI / 2} w={1.6} h={2.6} />
  <Dust center={[0, 2, 0]} size={[14, 4, 14]} />
  <pointLight position={[0, 3.2, 6]} intensity={5} distance={14} color="#FFC890" />
  {children}
</>);

// 0. Un agujero en el suelo de Capadocia… y la cámara se mete dentro
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const dive = L - 22; return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [-3, 5, 11], c1: [-1.5, 3.6, 7], l0: [0.8, 0.8, 0.6], fov: 48}, {t: dive, c0: [0.2, 3, 0.4], c1: [0, -0.5, 0.05], l0: [0, -3, 0], fov: 60}])} bg="#9FD0F2">
    <SkyDome top="#4F9FE0" hor="#F6E2C0" />
    <Surface />
    <Toony who="explorador" pos={[1.6, 0, 1.4]} rotY={-2.2} mouth={mo(k, f)} eyes="wide" arms={[15, 70]} look={-0.3} />
  </Stage>
  <Black v={lerp(f, L - 8, L, 0, 1)} />
</>); };

// 1. Descenso por escaleras con antorchas
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const es = ev(k, 'escaleras1'); const walk = lerp(f, 0, L, 0, 1); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.3, 1.9, 1.6], c1: [0.3, -1.4, -3.2], l0: [0, -0.8, -3], l1: [0, -4.2, -9.5], fov: 58}, {t: es, c0: [0, -2.4, -14.6], c1: [0.8, -3.0, -16.2], l0: [0, -3.6, -24], fov: 60}])}>
    <Under fog={16}>
      <mesh position={[0, -1.2, -6]} rotation={[0.6, 0, 0]}><boxGeometry args={[2.2, 4.2, 16]} /><Rock rep={[1, 5]} side={1} /></mesh>
      <Stairs pos={[0, 0, 0]} n={26} w={2.0} />
      {[0, 1, 2, 3].map((i) => <Torch key={i} pos={[i % 2 ? 0.95 : -0.95, 1.3 - i * 1.35, -1.5 - i * 2.0]} k={i} light={i < 3} />)}
      <Room pos={[0, -5.9, -19]} size={[14, 5, 10]} />
      {[[-6.8, -3.6, -19], [6.8, -3.6, -17]].map((p, i) => <Torch key={i} pos={p} k={i + 5} />)}
      <Arch pos={[-3, -5.9, -23.9]} w={1.6} h={2.6} /><Arch pos={[3, -5.9, -23.9]} w={1.6} h={2.6} />
      <Toony who="explorador" s={0.8} pos={[0, 0.1 - (4.6 + walk * 4.4) * 0.69, -4.6 - walk * 4.4]} rotY={Math.PI} bounce={Math.abs(Math.sin(f / 4)) * 0.06} arms={[20, 20]} />
      <Dust center={[0, -1, -6]} size={[3, 5, 12]} n={120} />
    </Under>
  </Stage>
  <Black v={lerp(f, 0, 8, 1, 0)} />
</>); };

// 2. Aparece la arqueóloga: Derinkuyu
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const ax = lerp(f, 0, 16, 5, 1.3); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.6, 8.5], [0.3, 2.3, 6.8])} look={[0.2, 1.9, 0]} fov={46}>
    <Under><Hall>
      <Toony who="explorador" pos={[-1.2, 0, 0.6]} rotY={0.5} eyes="wide" look={0.4} arms={[15, 15]} />
      <Toony who="arqueologa" pos={[ax, f < 16 ? Math.abs(Math.sin(f / 2.5)) * 0.06 : 0, 0.4]} rotY={-0.5} mouth={mo(k, f)} eyes="happy" arms={[15, 130]} />
      <Torch pos={[ax + 0.75, 1.0, 0.7]} k={9} light />
    </Hall></Under>
  </Stage>
  <NameTag name="ELENA" sub="(arqueóloga)" at={10} y={150} />
  <Pop text="DERINKUYU" at={ev(k, 'derinkuyu2')} y={310} size={130} color="#FFB43A" />
  <Pop text="CAPADOCIA · TURQUÍA" at={ev(k, 'turquía2')} y={1560} size={74} color="#fff" rot={0} />
</>); };

// 3. 85 metros de profundidad, unas 20.000 personas
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const oc = ev(k, 'ochenta3'); const ve = ev(k, 'veinte3'); const depth = Math.round(lerp(f, 0, oc + 20, 0, 85)); return (<>
  <Stage cam={[0.2, lerp(f, 0, L, 22, -2), 2.6]} look={[0, lerp(f, 0, L, 10, -12), 0]} fov={62}>
    <Under fog={26}>
      <mesh position={[0, 0, 0]}><cylinderGeometry args={[3.2, 3.2, 60, 24, 1, true]} /><Rock rep={[4, 14]} side={1} /></mesh>
      {Array.from({length: 10}).map((_, i) => <group key={i}><Torch pos={[Math.cos(i * 1.7) * 3.0, 22 - i * 4.5, Math.sin(i * 1.7) * 3.0]} k={i} light={i % 3 === 0} /><Arch pos={[Math.cos(i * 1.7 + 1) * 3.15, 19 - i * 4.5, Math.sin(i * 1.7 + 1) * 3.15]} rot={-(i * 1.7 + 1) - Math.PI / 2} w={1.2} h={2.0} /></group>)}
      <Dust center={[0, 10 - f * 0.1, 0]} size={[5, 14, 5]} n={140} />
    </Under>
  </Stage>
  <Pop text={`-${depth} M`} at={2} y={170} size={160} color="#FFB43A" rot={0} />
  <Pop text="≈ 20.000 PERSONAS" at={ve} y={1540} size={96} color="#fff" rot={0} />
</>); };

// 4. El explorador, alucinando
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (
  <Stage cam={L3(f, 0, L, [-1.8, 2.5, 5.6], [-1.4, 2.3, 4.4])} look={[-1.2, 2.0, 0.6]} fov={42}>
    <Under><Hall><Toony who="explorador" pos={[-1.2, 0, 0.6]} rotY={0.2} mouth={mo(k, f)} eyes="wide" brows={-0.5} arms={[140, 140]} bounce={Math.abs(Math.sin(f / 4)) * 0.05} /></Hall></Under>
  </Stage>); };

// 5. Recorrido: establos, almacenes, cocinas, lagares, capilla
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const t = ['establos5', 'almacenes5', 'cocinas5', 'vino5', 'capilla5'].map((n) => ev(k, n));
  const S = [[-5, 0, -5], [5, 0, -5], [5, 0, 5], [-5, 0, 5], [0, 0, -1]];
  const shot = t.reduce((a, x, i) => (f >= x - 4 ? i : a), 0); const c = S[shot];
  return (<>
    <Stage cam={L3(f, t[shot] - 4, (t[shot + 1] || L) - 4, [c[0] + 2.6, 2.6, c[2] + 3.4], [c[0] + 2.0, 2.2, c[2] + 2.7])} look={[c[0], 0.9, c[2]]} fov={52}>
      <Under><Hall>
        <group position={S[0]}>{[0, 1, 2].map((i) => <mesh key={i} position={[i * 1.1 - 1.1, 0.35, 0]}><boxGeometry args={[0.9, 0.7, 0.5]} /><Rock rep={[0.4, 0.3]} color="#C9A57A" /></mesh>)}<mesh position={[0, 0.25, 0.9]} scale={[1.6, 0.4, 0.8]}><sphereGeometry args={[0.6, 10, 8]} /><meshStandardMaterial color="#D9B24A" /></mesh></group>
        <group position={S[1]}>{[0, 1, 2, 3, 4, 5].map((i) => <Jar key={i} pos={[(i % 3) * 0.85 - 0.85, 0, Math.floor(i / 3) * 0.8 - 0.4]} s={0.95} />)}</group>
        <group position={S[2]}><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.8, 0.9, 0.6, 16]} /><Rock rep={[1, 0.3]} color="#8A6A4A" /></mesh>{[0, 1, 2].map((i) => <mesh key={i} position={[Math.sin(i * 2) * 0.2, 0.7 + Math.sin(f / 3 + i) * 0.05, Math.cos(i * 2) * 0.2]} scale={[1, 1 + Math.sin(f / 2 + i) * 0.2, 1]}><coneGeometry args={[0.2, 0.6, 8]} /><meshBasicMaterial color={i ? '#FFB43A' : '#FFF2B0'} /></mesh>)}<pointLight position={[0, 1.2, 0]} intensity={6} distance={6} color="#FF8A2A" /></group>
        <group position={S[3]}><mesh position={[0, 0.4, 0]}><boxGeometry args={[2.2, 0.8, 1.6]} /><Rock rep={[1, 0.4]} color="#B08A5E" /></mesh><mesh position={[0, 0.81, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.8, 1.2]} /><meshStandardMaterial color="#5A1A3A" /></mesh><mesh position={[1.3, 0.3, 0.6]}><cylinderGeometry args={[0.3, 0.35, 0.6, 12]} /><Rock rep={[0.5, 0.3]} /></mesh></group>
        <group position={S[4]}><mesh position={[0, 2.2, -1.3]}><boxGeometry args={[0.3, 2.0, 0.2]} /><meshStandardMaterial color="#6A4A2A" /></mesh><mesh position={[0, 2.6, -1.3]}><boxGeometry args={[1.2, 0.3, 0.2]} /><meshStandardMaterial color="#6A4A2A" /></mesh>{[-0.9, 0.9].map((x, i) => <Torch key={i} pos={[x, 1.4, -1.0]} k={i + 7} light={i === 0} />)}</group>
      </Hall></Under>
    </Stage>
    <Pop text={['ESTABLOS', 'ALMACENES', 'COCINAS', 'LAGARES DE VINO', 'CAPILLA'][shot]} at={t[shot] - 4} y={200} size={110} color="#FFB43A" />
  </>); };

// 6. Pozos de ventilación
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const po = ev(k, 'pozos6'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [3.5, 1.6, 4], c1: [2.2, 1.4, 2.6], l0: [0, 1.4, 0], fov: 50}, {t: po + 6, c0: [0.1, 1.0, 0.2], c1: [0.05, 1.2, 0.1], l0: [0, 12, 0], fov: 60}])}>
    <Under fog={24}>
      <OpenRoom w={10} h={4.2} hole={0.45} />
      <Shaft pos={[0, 4.15, 0]} h={14} f={f} />
      <Torch pos={[-4.9, 2, -2]} k={1} /><Torch pos={[4.9, 2, 2]} k={3} />
      <Dust center={[0, 2.5, 0]} size={[1.6, 5, 1.6]} n={120} />
      <Toony who="arqueologa" pos={[-1.6, 0, 0.8]} rotY={0.7} mouth={mo(k, f)} eyes="happy" arms={[15, 160]} look={0.4} />
    </Under>
  </Stage>
  <Pop text="+50 POZOS" at={po} y={200} size={130} color="#FFF0C8" />
  <Pop text="AIRE FRESCO" at={ev(k, 'profundas6') - 8} y={1560} size={90} color="#5EC8F2" rot={0} />
</>); };

// 7. Puertas de piedra redondas
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const pu = ev(k, 'puertas7'); const qu = ev(k, 'quinientos7'); const de = ev(k, 'dentro7'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 1.6, 6], c1: [0, 1.4, 3.6], l0: [0, 1.1, -2], fov: 50}, {t: qu - 4, c0: [2.4, 1.2, 1.2], c1: [1.8, 1.0, 0.8], l0: [0, 0.8, -0.6], fov: 48}])}>
    <Under>
      <mesh position={[0, 1.5, -2]}><boxGeometry args={[2.0, 3.0, 12]} /><Rock rep={[1, 4]} side={1} /></mesh>
      <mesh position={[-1.75, 1.2, -0.6]}><boxGeometry args={[1.5, 2.4, 0.5]} /><Rock rep={[0.6, 1]} side={1} color="#9A7A54" /></mesh>
      <StoneDoor pos={[-1.6, 0, -0.6]} roll={lerp(f, pu, pu + 26, 0, 1.1)} r={0.82} />
      <Torch pos={[0.95, 1.8, 1.5]} k={4} /><Torch pos={[-0.95, 1.8, -4.5]} k={6} />
      <Dust center={[0, 1.4, -1]} size={[2, 2.8, 8]} n={100} />
    </Under>
  </Stage>
  <Pop text="HASTA 500 KG" at={qu} y={200} size={120} color="#FFB43A" />
  <Pop text="SOLO DESDE DENTRO" at={de} y={1560} size={84} color="#fff" rot={0} />
</>); };

// 8. Plano general: toda la ciudad en corte
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [3, -4, 14], [0, -10, 44])} look={L3(f, 0, L, [0, -6, 0], [0, -13, 0])} fov={50} bg="#0A0604">
    <Section reveal={lerp(f, 0, L * 0.85, 0.15, 1)} />
  </Stage>
  <Pop text="EXCAVADA A MANO" at={ev(k, 'mano8') - 6} y={200} size={110} color="#FFB43A" />
</>); };

// 9. «¿Aquí había supermercado?»
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [-0.8, 2.5, 5.4], [-1.0, 2.3, 4.3])} look={[-1.2, 2.0, 0.6]} fov={42}>
    <Under><Hall><Toony who="explorador" pos={[-1.2, 0, 0.6]} rotY={0.25} mouth={mo(k, f)} eyes="open" brows={0.4} arms={[15, 120]} tilt={0.06} /></Hall></Under>
  </Stage>
  <Pop text="¿SUPERMERCADO?" at={ev(k, 'supermercado9')} y={200} size={110} color="#5BE35B" />
</>); };

// 10. Final: el almacén + llamada a la acción
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const al = ev(k, 'almacenes10'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.2, 2.4, 7], c1: [0.2, 2.2, 5.8], l0: [0.2, 1.8, 0], fov: 46}, {t: al - 4, c0: [3.5, 1.6, 2], c1: [3.0, 1.3, 1.2], l0: [4.6, 0.6, -4], fov: 50}, {t: ev(k, 'síguenos10') - 8, c0: [0.2, 3, 8], c1: [0.2, 4, 10], l0: [0.2, 1.6, 0], fov: 50}])}>
    <Under><Hall>
      <Toony who="explorador" pos={[-1.0, 0, 0.6]} rotY={0.4} eyes="wide" arms={[15, 15]} look={0.3} />
      <Toony who="arqueologa" pos={[1.2, 0, 0.4]} rotY={-0.4} mouth={mo(k, f)} eyes="happy" arms={[15, 140]} bounce={Math.abs(Math.sin(f / 4)) * 0.05} />
      <group position={[4.6, 0, -4.5]}>{Array.from({length: 9}).map((_, i) => <Jar key={i} pos={[(i % 3) * 0.85 - 0.85, 0, Math.floor(i / 3) * 0.8 - 0.8]} s={0.95} />)}</group>
    </Hall></Under>
  </Stage>
  <Pop text="ALMACENES LLENOS" at={al} y={200} size={100} color="#FFB43A" />
  <Pop text="¡SÍGUENOS!" at={ev(k, 'síguenos10')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

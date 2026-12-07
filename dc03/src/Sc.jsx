import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, SkyDome, Stars, Toony} from '../../shared/3d/World';
import {Place} from '../../shared/3d/Real';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Bubble, Park, Machine, Film, Forces} from './Bubble';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const Sky = () => null;
const Floaters = ({n = 8, f}) => <>{Array.from({length: n}).map((_, i) => <Bubble key={i} pos={[Math.sin(i * 2.3) * 3 + Math.sin(f / 50 + i) * 0.4, 1 + (i % 4) * 0.8 + ((f / 120 + i * 0.13) % 1) * 1.5, -2 - (i % 3) * 1.5]} r={0.15 + (i % 3) * 0.1} ph={i} />)}</>;

// 0. Gancho: pompa gigante delante de la cámara
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 4.2], [0, 1.8, 5.2])} look={[0, 1.6, 0]} fov={46} bg="#BFE0FF">
    <Sky /><Park /><Floaters f={f} />
    <Bubble pos={[0, 1.7 + Math.sin(f / 20) * 0.1, 2.2]} r={1.0} />
    <Toony who="alex" pos={[0.6, 0, -1.2]} rotY={-0.2} mouth={mo(k, f)} eyes="wide" arms={[15, 110]} />
  </Stage>
  <Pop text="¿POR QUÉ SON" at={3} y={170} size={110} color="#fff" rot={-3} />
  <Pop text="SIEMPRE REDONDAS?" at={12} y={300} size={96} color="#5EC8F2" rot={3} />
</>); };

// 1. La máquina de pompas cuadradas fracasa
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const rd = ev(k, 'redondas1'); const p = lerp(f, 20, rd, 0, 1); return (<>
  <Stage cam={L3(f, 0, L, [2.2, 2.0, 4.0], [1.2, 1.8, 3.2])} look={[0.2, 1.4, 0]} fov={46} bg="#BFE0FF">
    <Sky /><Park /><Machine pos={[0.6, 0, 0]} />
    <Bubble pos={[0.6, 1.6 + p * 1.0, 0.2 + p * 0.6]} r={0.38} scale={[1 + (1 - p) * 0.25, 1 - (1 - p) * 0.25, 1 + (1 - p) * 0.25]} />
    <Toony who="alex" pos={[-1.0, 0, 0.3]} rotY={0.6} mouth={mo(k, f)} eyes={f > rd ? 'wide' : 'open'} brows={f > rd ? 0.8 : 0} arms={f > rd ? [140, 140] : [15, 70]} />
  </Stage>
  <Pop text="¡ARO CUADRADO!" at={ev(k, 'cuadrado1')} y={180} size={100} color="#F0457A" />
  {f > rd && <Pop text="…Y SALE REDONDA" at={rd} y={320} size={90} color="#fff" rot={4} />}
</>); };

// 2. La película: jabón - agua - jabón
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [2.6, 1.2, 4.2], [1.2, 0.6, 3.0])} look={[0, 0, 0]} fov={44} bg="#141428">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <Film />
  </Stage>
  <Pop text="JABÓN · AGUA · JABÓN" at={ev(k, 'jabón2') - 6} y={200} size={90} color="#5EC8F2" />
</>); };

// 3. Colores de arcoíris
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[Math.sin(f / 30) * 3.6, 1.6 + Math.sin(f / 25) * 0.3, Math.cos(f / 30) * 3.6]} look={[0, 1.6, 0]} fov={46} bg="#1A1A2E">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <ambientLight intensity={0.6} /><directionalLight position={[3, 4, 3]} intensity={2} /><pointLight position={[-2, 2, 2]} intensity={10} color="#F0457A" /><pointLight position={[2, 1, -2]} intensity={10} color="#5EC8F2" />
    <Bubble pos={[0, 1.6, 0]} r={1.0} />
  </Stage>
  <Pop text="ARCOÍRIS = LUZ REBOTANDO" at={ev(k, 'arcoíris3') - 6} y={200} size={80} color="#FFD43B" />
</>); };

// 4. Tensión superficial
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const te = ev(k, 'tensión4'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 6.2], [0, 1.6, 5.4])} look={[0, 1.6, 0]} fov={46} bg="#1A1A2E">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <ambientLight intensity={0.6} /><directionalLight position={[3, 4, 3]} intensity={2} />
    <group position={[0, 1.6, 0]}><Bubble pos={[0, 0, 0]} r={1.0 - lerp(f, te, te + 40, 0, 0.12) + Math.sin(f / 5) * 0.01} /><Forces r={1.0} inward={lerp(f, te - 4, te + 10, 0, 1)} /></group>
  </Stage>
  <Pop text="TENSIÓN SUPERFICIAL" at={te} y={200} size={96} color="#FF5A5A" />
  <Pop text="COMO UNA GOMA ELÁSTICA" at={ev(k, 'goma4')} y={1540} size={70} color="#fff" rot={0} />
</>); };

// 5. El aire empuja: equilibrio
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const ai = ev(k, 'aire5'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 5.6], [1.6, 1.8, 5.2])} look={[0, 1.6, 0]} fov={46} bg="#1A1A2E">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <ambientLight intensity={0.6} /><directionalLight position={[3, 4, 3]} intensity={2} />
    <group position={[0, 1.6, 0]}><Bubble r={0.9} /><Forces r={0.9} inward={1} outward={lerp(f, ai - 4, ai + 10, 0, 1)} /></group>
  </Stage>
  <Pop text="EL AIRE EMPUJA" at={ai} y={200} size={110} color="#5EC8F2" />
  <Pop text="= MÍNIMA SUPERFICIE" at={ev(k, 'superficie5') - 6} y={1540} size={80} color="#FFD43B" rot={0} />
</>); };

// 6. Cubo frente a esfera (mismo volumen)
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const es = ev(k, 'esfera6'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.8, 8.2], [0, 2.1, 7.4])} look={[0, 1.4, 0]} fov={44} bg="#1A1A2E">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <ambientLight intensity={0.7} /><directionalLight position={[3, 5, 4]} intensity={1.8} />
    <mesh position={[-0.95, 1.4, 0]} rotation={[f / 60, f / 40, 0]}><boxGeometry args={[1.2, 1.2, 1.2]} /><meshStandardMaterial color="#F0457A" /></mesh>
    <mesh position={[0.95, 1.4, 0]} scale={Math.min(1, Math.max(0.01, (f - es + 10) / 8))}><sphereGeometry args={[0.745, 32, 24]} /><meshStandardMaterial color="#5EC8F2" /></mesh>
  </Stage>
  <Pop text="MISMO VOLUMEN" at={6} y={200} size={100} color="#fff" />
  <Pop text="CUBO: 6 · ESFERA: 4,8" at={es + 10} y={1440} size={80} color="#FFD43B" rot={0} />
  <Pop text="(SUPERFICIE PARA 1 M³)" at={es + 18} y={1560} size={56} color="#C7D2FE" rot={0} />
</>); };

// 7. Gotas esféricas en el espacio
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 5.4], [1.0, 0.3, 4.4])} look={[0, 0, 0]} fov={46} bg="#02030A">
    <Stars n={900} /><ambientLight intensity={0.5} /><directionalLight position={[3, 3, 3]} intensity={2} />
    <mesh scale={[1 + Math.sin(f / 7) * 0.04, 1 - Math.sin(f / 7) * 0.04, 1]}><sphereGeometry args={[0.9, 40, 28]} /><meshPhysicalMaterial color="#5EC8F2" transparent opacity={0.7} roughness={0} clearcoat={1} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[Math.sin(f / 40 + i * 2) * 1.8, Math.cos(f / 50 + i) * 1.2, -0.5]}><sphereGeometry args={[0.15, 20, 14]} /><meshPhysicalMaterial color="#9ADFFF" transparent opacity={0.7} roughness={0} /></mesh>)}
  </Stage>
  <Pop text="AGUA EN EL ESPACIO" at={ev(k, 'espacio7')} y={200} size={96} color="#5EC8F2" />
</>); };

// 8. Pompas unidas: 120°
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const gr = ev(k, 'grados8'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.4, 5.6], [0, 0.2, 4.8])} look={[0, 0, 0]} fov={46} bg="#1A1A2E">
    <Place hdr="rooitou_park_1k.hdr" rot={0.4} blur={0.4} bg={0.45} light={0.7} />
    <ambientLight intensity={0.6} /><directionalLight position={[3, 4, 3]} intensity={2} />
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 + Math.PI / 2; return <Bubble key={i} pos={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0]} r={0.75} wob={0.3} ph={i} />; })}
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2 - Math.PI / 2; return <mesh key={i} position={[Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0]} rotation={[0, 0, a]}><boxGeometry args={[0.72, 0.015, 0.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5} /></mesh>; })}
  </Stage>
  <Pop text="120°" at={gr} y={240} size={200} color="#FFD43B" />
</>); };

// 9. Final + llamada a la acción
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.8, 5.2], [0, 2.4, 7.2])} look={[0, 1.7, 0]} fov={46} bg="#BFE0FF">
    <Sky /><Park /><Floaters n={14} f={f} />
    <Toony who="alex" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <Pop text="LA NATURALEZA AHORRA" at={ev(k, 'material9') - 10} y={200} size={86} color="#5BE35B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme9')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

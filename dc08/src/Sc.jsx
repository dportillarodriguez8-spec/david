import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from '../../shared/3d/World';
import {Place, ShadowFloor} from '../../shared/3d/Real';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {QR, Phone, Factory} from './QR';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const DARK = '#141A28';
const Lights = () => <><hemisphereLight args={['#FFFFFF', '#30344A', 1.0]} /><directionalLight position={[3, 5, 6]} intensity={1.4} /></>;
/** Calle con un cartel y su código QR en la pared. */
const Wall = ({children}) => (<>
  <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.06} bg={0.95} /><ShadowFloor op={0.45} />
  <directionalLight position={[4, 8, 6]} intensity={1.4} color="#FFF0DC" />
  <group position={[0.4, 0, -1.9]}>
    <mesh position={[0, 1.75, 0]}><boxGeometry args={[2.5, 3.5, 0.25]} /><meshStandardMaterial color="#3A3D42" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, 2.2, 0.13]}><planeGeometry args={[2.2, 2.7]} /><meshStandardMaterial color="#F4F6FA" emissive="#FFFFFF" emissiveIntensity={0.35} roughness={0.4} /></mesh>
    {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.0, 0.15, 0]}><boxGeometry args={[0.15, 0.3, 0.3]} /><meshStandardMaterial color="#2A2D32" metalness={0.6} roughness={0.4} /></mesh>)}
  </group>
  <group position={[0.4, 2.2, -1.62]}><mesh><boxGeometry args={[1.9, 2.5, 0.03]} /><meshStandardMaterial color="#3F7FC2" roughness={0.5} /></mesh><group position={[0, -0.15, 0.05]} scale={0.45}><QR size={3} /></group></group>
  {children}
</>);

// 0. Gancho: ¿cómo cabe tanto aquí?
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [2.2, 2.8, 5.6], [1.4, 2.5, 4.4])} look={[0.3, 2.1, -1.8]} fov={46} bg="#9CC0E0">
    <Wall><Toony who="alex" pos={[-0.5, 0, 0.6]} rotY={Math.PI * 0.85} arms={[15, 95]} phone eyes="wide" /></Wall>
  </Stage>
  <Pop text="¿CÓMO CABE" at={2} y={170} size={120} color="#fff" rot={-3} />
  <Pop text="TANTO AQUÍ?" at={10} y={300} size={120} color="#FFD43B" rot={3} />
</>); };

// 1. Cuadrícula de módulos: ceros y unos
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, -1.8, 8.6], [1.4, -1.0, 7.2])} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><QR rise={lerp(f, 0, 50, 0, 1)} />
  </Stage>
  <Pop text="1 CUADRADITO = 1 BIT" at={ev(k, 'bit1')} y={200} size={96} color="#FFD43B" />
  <Pop text="NEGRO = 1 · BLANCO = 0" at={ev(k, 'uno1')} y={1540} size={72} color="#fff" rot={0} />
</>); };

// 2. Patrones de localización
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const lo = ev(k, 'localización2'); return (<>
  <Stage cam={L3(f, 0, L, [-2.8, 2.4, 7.4], [-1.6, 1.8, 6.4])} look={[-0.6, 0.6, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><QR hlFinder={lerp(f, ev(k, 'esquinas2') - 4, ev(k, 'esquinas2') + 8, 0, 1)} />
  </Stage>
  <Pop text="PATRONES DE LOCALIZACIÓN" at={lo} y={200} size={80} color="#FF5A5A" />
</>); };

// 3. Aunque esté torcido
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[0, 0.4, 8.6]} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><group rotation={[Math.sin(f / 20) * 0.5, Math.cos(f / 25) * 0.6, f / 30]}><QR hlFinder={1} /></group>
  </Stage>
  <Pop text="ORIENTACIÓN Y TAMAÑO" at={ev(k, 'cámara3') - 4} y={200} size={90} color="#FF5A5A" />
  <Pop text="¡AUNQUE ESTÉ TORCIDO!" at={ev(k, 'torcido3')} y={1540} size={80} color="#fff" rot={0} />
</>); };

// 4. Líneas de sincronización y datos en zigzag
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const zz = ev(k, 'zigzag4'); return (<>
  <Stage cam={L3(f, 0, L, [1.8, 1.2, 8.2], [0.8, 0.6, 7.2])} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><QR hlTiming={lerp(f, ev(k, 'líneas4') - 4, ev(k, 'líneas4') + 8, 0, 1)} zig={lerp(f, zz - 10, L, 0, 1)} />
  </Stage>
  <Pop text="LÍNEAS DE MEDIDA" at={ev(k, 'líneas4')} y={200} size={96} color="#3FA9F5" />
  <Pop text="DATOS EN ZIGZAG" at={zz} y={1540} size={96} color="#F2A23A" rot={0} />
</>); };

// 5. El móvil lo lee
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const en = ev(k, 'endereza5'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [3.4, 1.2, 8.0], c1: [2.6, 1.0, 7.2], l0: [0, 0, 0], fov: 48}, {t: en - 8, c0: [0.6, 0, 8.4], c1: [0.6, 0, 7.6], l0: [0, 0, 0], fov: 46}])} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights />
    <group rotation={[0, 0, lerp(f, en - 6, en + 8, 0.5, 0)]}><QR hlFinder={1} /></group>
    <Phone pos={[1.6, 0.2, 2.4]} rot={[0, -0.5, 0]} scan={1} ok={f > L - 25} />
  </Stage>
  {f > ev(k, 'foto5') && f < ev(k, 'foto5') + 4 && <Flash />}
  <Pop text="FOTO · ESQUINAS · ENDEREZA · LEE" at={ev(k, 'foto5')} y={200} size={66} color="#FFD43B" />
</>); };

// 6. Corrección de errores: funciona aunque esté dañado
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const da = ev(k, 'información6') + 30; return (<>
  <Stage cam={L3(f, 0, L, [0.8, 0.5, 8.8], [-0.4, 0.2, 8.0])} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><QR hole={lerp(f, da, da + 30, 0, 1)} />
    <Phone pos={[1.7, -0.6, 2.4]} rot={[0, -0.5, 0]} scan={1} ok={f > ev(k, 'treinta6')} />
  </Stage>
  <Pop text="INFORMACIÓN DE SOBRA" at={ev(k, 'información6')} y={200} size={88} color="#5BE35B" />
  <Pop text="HASTA ~30 % DAÑADO" at={ev(k, 'treinta6')} y={1540} size={96} color="#FFD43B" rot={0} />
</>); };

// 7. Con logotipo en el centro
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.4, 0.6, 8.8], [0.4, 0.2, 7.6])} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Place hdr="potsdamer_platz_1k.hdr" rot={2.4} blur={0.45} bg={0.4} light={0.8} />
    <Lights /><QR logo={lerp(f, ev(k, 'logotipo7') - 6, ev(k, 'logotipo7') + 8, 0, 1)} />
    <Phone pos={[1.7, -0.6, 2.4]} rot={[0, -0.5, 0]} scan={1} ok={f > ev(k, 'funcionando7') - 4} />
  </Stage>
  <Pop text="¡Y SIGUE FUNCIONANDO!" at={ev(k, 'funcionando7') - 6} y={200} size={86} color="#5BE35B" />
</>); };

// 8. Inventado en 1994 para piezas de coche
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [-4, 2.6, 5.4], [3, 2.2, 4.6])} look={[0, 1.1, 0]} fov={48} bg="#9AA4B2">
    <Place hdr="empty_warehouse_01_1k.hdr" rot={0} blur={0.03} /><ShadowFloor op={0.5} />
    <Factory />
  </Stage>
  <Pop text="1994 · DENSO WAVE" at={ev(k, '19948')} y={200} size={100} color="#FFD43B" />
  <Pop text="PIEZAS DE COCHE" at={ev(k, 'coche8')} y={1540} size={90} color="#fff" rot={0} />
</>); };

// 9. Final + llamada a la acción
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.2, 2.4, 4.4], [0.4, 2.8, 6.4])} look={[0.2, 2.0, -1.5]} fov={48} bg="#9CC0E0">
    <Wall><Toony who="alex" pos={[-0.9, 0, 0.4]} rotY={0.4} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} /></Wall>
  </Stage>
  <Pop text="+7.000 NÚMEROS" at={ev(k, 'siete9')} y={200} size={110} color="#FFD43B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme9')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

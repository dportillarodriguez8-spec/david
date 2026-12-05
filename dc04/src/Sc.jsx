import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Seabed, Octopus, Skin} from './Sea';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const BG = '#1E6F8A';
const ROCK = '#8A8270', SAND = '#D8C49A', CORAL = '#F0457A';

/** Corte de la piel en capas: cromatóforos, iridóforos y leucóforos. */
const Layers = ({show = [1, 1, 1]}) => {
  const f = useCurrentFrame();
  return (
    <group>
      <hemisphereLight args={['#FFFFFF', '#30304A', 1.2]} /><directionalLight position={[2, 4, 4]} intensity={1.2} />
      <group position={[0, 0.7, 0]} scale={show[0]}><mesh><boxGeometry args={[3.6, 0.35, 2.2]} /><meshStandardMaterial color="#F2E0D0" /></mesh>{Array.from({length: 18}).map((_, i) => <mesh key={i} position={[-1.5 + (i % 6) * 0.6, 0.18, -0.8 + Math.floor(i / 6) * 0.8]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.12 + 0.08 * Math.sin(f / 6 + i), 16]} /><meshBasicMaterial color={['#C8452E', '#F2C94C', '#7A4A2A'][i % 3]} /></mesh>)}</group>
      <group position={[0, 0.1, 0]} scale={show[1]}><mesh><boxGeometry args={[3.6, 0.35, 2.2]} /><meshPhysicalMaterial color="#9ADFFF" iridescence={1} iridescenceIOR={1.5} metalness={0.5} roughness={0.1} /></mesh></group>
      <group position={[0, -0.5, 0]} scale={show[2]}><mesh><boxGeometry args={[3.6, 0.35, 2.2]} /><meshStandardMaterial color="#FFFFFF" /></mesh></group>
    </group>
  );
};

// 0. Gancho: el pulpo desaparece sobre la roca
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 4.4], [0, 1.4, 3.4])} look={[0, 0.6, 0]} fov={46} bg={BG}>
    <Seabed /><Octopus pos={[0, 0, 0]} cam={lerp(f, 20, L - 10, 0, 1)} bg={ROCK} pap={lerp(f, 20, L - 10, 0, 1)} />
  </Stage>
  <Pop text="¿DÓNDE ESTÁ?" at={4} y={180} size={120} color="#fff" />
  <Pop text="CASI INVISIBLE" at={ev(k, 'invisible0')} y={320} size={96} color="#5EC8F2" rot={3} />
</>); };

// 1. Maestro del camuflaje: color, dibujo y textura (seguimiento)
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const x = lerp(f, 0, L, -2.5, 2.5); const ph = f / L; const target = ph < 0.33 ? SAND : ph < 0.66 ? CORAL : ROCK; return (<>
  <Stage cam={[x + 0.5, 1.3, 3.6]} look={[x, 0.5, 0]} fov={48} bg={BG}>
    <Seabed /><Octopus pos={[x, Math.abs(Math.sin(f / 8)) * 0.15, 0]} s={0.8} rotY={Math.PI / 2} cam={0.85} bg={target} spots={ph > 0.33 && ph < 0.66 ? 1 : 0} pap={ph > 0.66 ? 1 : 0} />
  </Stage>
  <Pop text="COLOR · DIBUJO · TEXTURA" at={ev(k, 'textura1') - 8} y={180} size={80} color="#FFD43B" />
</>); };

// 2. Cromatóforos en la piel
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const cr = ev(k, 'cromatóforos2'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 5], [0, 0, 3.6])} look={[0, 0, 0]} fov={46} bg="#141428">
    <Skin open={0.5 + 0.3 * Math.sin(f / 10)} />
  </Stage>
  <Pop text="CROMATÓFOROS" at={cr} y={200} size={110} color="#F2C94C" />
  <Pop text="ROJO · AMARILLO · MARRÓN · NEGRO" at={cr + 24} y={1540} size={62} color="#fff" rot={0} />
</>); };

// 3. Músculos que estiran el saco
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const ap = ev(k, 'aparece3'); const de = ev(k, 'desaparece3'); const o = f < ap - 6 ? 0.1 : f < de - 6 ? lerp(f, ap - 6, ap + 4, 0.1, 1) : lerp(f, de - 6, de + 4, 1, 0.1); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 3.0], [0.3, 0.1, 2.5])} look={[0, 0, 0]} fov={46} bg="#141428">
    <Skin open={o} />
  </Stage>
  <Pop text="MÚSCULOS + NERVIOS" at={ev(k, 'músculos3')} y={200} size={96} color="#FF8A8A" />
  <Pop text={o > 0.5 ? 'COLOR: SÍ' : 'COLOR: NO'} at={ap} y={1540} size={90} color={o > 0.5 ? '#F2C94C' : '#C7D2FE'} rot={0} />
</>); };

// 4. Rapidísimo: ola de color sobre la piel
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 3.0], [0, 0, 4.2])} look={[0, 0, 0]} fov={46} bg="#141428">
    <Skin wave />
  </Stage>
  <Pop text="EN FRACCIONES DE SEGUNDO" at={ev(k, 'rapidísimo4')} y={200} size={80} color="#5EC8F2" />
</>); };

// 5. Capas: iridóforos y leucóforos
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const ir = ev(k, 'iridóforos5'); const le = ev(k, 'leucóforos5'); return (<>
  <Stage cam={[Math.sin(f / 50) * 4.6, 2.2, Math.cos(f / 50) * 4.6]} look={[0, 0, 0]} fov={46} bg="#141428">
    <Layers show={[1, lerp(f, ir - 6, ir + 6, 0, 1), lerp(f, le - 6, le + 6, 0, 1)]} />
  </Stage>
  <Pop text="IRIDÓFOROS: BRILLOS" at={ir} y={200} size={84} color="#9ADFFF" />
  <Pop text="LEUCÓFOROS: BLANCO" at={le} y={1540} size={80} color="#fff" rot={0} />
</>); };

// 6. Papilas: imita la textura de una roca
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const pa = ev(k, 'papilas6'); return (<>
  <Stage cam={L3(f, 0, L, [1.6, 1.4, 2.6], [0.8, 1.2, 2.2])} look={[0, 0.7, 0]} fov={46} bg={BG}>
    <Seabed /><Octopus pos={[0, 0, 0]} cam={0.8} bg={ROCK} pap={lerp(f, pa - 6, pa + 10, 0, 1)} />
  </Stage>
  <Pop text="PAPILAS" at={pa} y={200} size={130} color="#F2C94C" />
</>); };

// 7. Sin visión de color… y aun así
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const co = ev(k, 'colores7'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.3, 3.2], [0, 1.2, 2.6])} look={[0, 0.6, 0.3]} fov={44} bg={BG}>
    <Seabed /><Octopus pos={[0, 0, 0]} col="#C8452E" />
  </Stage>
  {f > co && <div style={{position: 'absolute', inset: 0, backdropFilter: 'grayscale(1)', WebkitBackdropFilter: 'grayscale(1)', opacity: Math.min(1, (f - co) / 10)}} />}
  <Pop text="¿NO VE LOS COLORES?" at={co} y={200} size={96} color="#fff" />
</>); };

// 8. Asustar y comunicarse
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const as = ev(k, 'asustar8'); const flash = f > as && f < as + 30; return (<>
  <Stage cam={L3(f, 0, L, [0, 1.4, 3.6], [0.6, 1.2, 3.0])} look={[0, 0.7, 0]} fov={46} bg={BG}>
    <Seabed /><Octopus pos={[0, flash ? 0.2 : 0, 0]} s={flash ? 1.25 : 1} col={flash ? (f % 6 < 3 ? '#F4F0E6' : '#2A1A14') : '#C8452E'} spots={flash ? 0 : 1} />
  </Stage>
  {f > as && f < as + 4 && <Flash />}
  <Pop text="¡BUU!" at={as} y={200} size={160} color="#fff" rot={-6} />
  <Pop text="TAMBIÉN PARA HABLAR" at={ev(k, 'comunicarse8') - 6} y={1540} size={80} color="#5BE35B" rot={0} />
</>); };

// 9. Final + llamada a la acción
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.2, 3.0], [0, 2.4, 6.0])} look={[0, 0.6, 0]} fov={48} bg={BG}>
    <Seabed /><Octopus pos={[0, 0, 0]} cam={0.5 + 0.5 * Math.sin(f / 15)} bg={CORAL} spots={0.5 + 0.5 * Math.sin(f / 9)} />
  </Stage>
  <Pop text="PINTA SU PIEL EN VIVO" at={ev(k, 'real9') - 8} y={200} size={86} color="#FFD43B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme9')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

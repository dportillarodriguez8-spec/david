import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, SkyDome, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Drops, City, Soil, Impact, Bacteria, Plant, Rocks} from './Rain';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const Sky = ({wet = 0}) => <SkyDome top={wet ? '#5A6A80' : '#7FB2E0'} hor={wet ? '#A8B4C0' : '#F2E6D0'} />;
const walk = (f) => Math.abs(Math.sin(f / 4)) * 0.05;

// 0. Gancho: ciudad seca, empiezan a caer gotas
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const z = lerp(f, 0, L * 0.6, 2, -1); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.5, 2.4, z + 6], c1: [0.4, 2.3, 4.2], l0: [0, 1.9, -1], fov: 46}, {t: Math.round(L * 0.6), c0: [0.3, 1.2, 1.4], c1: [0.2, 1.4, 1.0], l0: [0, 2.6, -1.4], fov: 50}])} bg="#9CC0E0">
    <Sky /><City />
    <Drops n={300} on={lerp(f, 10, L, 0, 0.4)} center={[0, 0, -4]} area={[14, 16]} />
    <Toony who="alex" pos={[0, f < L * 0.6 ? walk(f) : 0, z]} rotY={0} mouth={mo(k, f)} eyes={f > L * 0.6 ? 'wide' : 'open'} look={f > L * 0.6 ? Math.sin(f / 8) * 0.3 : 0} arms={f > L * 0.6 ? [30, 120] : [15, 15]} />
  </Stage>
  <Pop text="¿POR QUÉ HUELE" at={4} y={170} size={100} color="#fff" rot={-3} />
  <Pop text="TAN BIEN LA LLUVIA?" at={14} y={290} size={92} color="#5EC8F2" rot={3} />
</>); };

// 1. Grúa hacia el suelo seco
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.5, 4, 3], [0.4, 0.5, 0.6])} look={L3(f, 0, L, [0, 1.5, -2], [0, 0, -1.2])} fov={50} bg="#9CC0E0">
    <Sky /><City /><Toony who="alex" pos={[-0.8, 0, -3.2]} rotY={0.4} eyes="open" look={-0.4} arms={[15, 15]} />
  </Stage>
  <Pop text="SUELO SECO" at={ev(k, 'seco1')} y={180} size={120} color="#F2A23A" />
  <Pop text="…Y ALGO MÁS" at={ev(k, 'más1')} y={330} size={90} color="#fff" rot={3} />
</>); };

// 2. Macro: la gota cae y atrapa burbujas
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const g = ev(k, 'gota2'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.9, 2.2], [0, 0.45, 1.2])} look={[0, 0.15, 0]} fov={45} bg="#9CC0E0">
    <Soil /><Impact f0={g - 14} pos={[0, 0, 0]} spray={false} />
  </Stage>
  <Pop text="BURBUJAS DE AIRE" at={ev(k, 'burbujas2')} y={180} size={100} color="#5EC8F2" />
</>); };

// 3. Las burbujas revientan: espray microscópico (cámara lenta)
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const mit = ev(k, 'mit3'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.6, 0.35, 1.3], c1: [0.2, 0.5, 1.6], l0: [0, 0.3, 0], fov: 48}, {t: mit - 10, c0: [-1.2, 0.8, 2.4], c1: [1.2, 1.0, 2.6], l0: [0, 0.6, 0], fov: 50}])} bg="#2A3A4A">
    <Soil wet /><Impact f0={-20} pos={[0, 0, 0]} /><Impact f0={60} pos={[0.7, 0, -0.4]} /><Impact f0={120} pos={[-0.6, 0, 0.3]} />
  </Stage>
  <Pop text="¡COMO UN ESPRAY!" at={ev(k, 'espray3')} y={180} size={100} color="#FFD43B" />
  {f > mit && <Pop text="MIT · 2015 · ALTA VELOCIDAD" at={mit} y={1560} size={64} color="#fff" rot={0} />}
</>); };

// 4. Geosmina: bacterias del suelo
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const ge = ev(k, 'geosmina4'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.6, 2.0], [0.8, 1.2, 2.6])} look={L3(f, 0, L, [0, 0.1, 0], [0, 0.9, 0])} fov={50} bg="#1E2A3A">
    <Soil wet /><Bacteria mol={lerp(f, ge - 6, ge + 10, 0, 1)} />
  </Stage>
  <Pop text="GEOSMINA" at={ge} y={180} size={130} color="#FFD43B" />
  <Pop text="LA FABRICAN BACTERIAS" at={ev(k, 'bacterias4')} y={1560} size={72} color="#9BE37A" rot={0} />
</>); };

// 5. La nariz la detecta
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.7, 2.3, 3.4], [0.4, 2.15, 2.4])} look={[0, 2.0, 0]} fov={42} bg="#8EA4BC">
    <Sky wet /><City wet={0.6} /><Drops n={400} on={0.8} area={[10, 10]} center={[0, 0, -2]} />
    <Toony who="alex" pos={[0, 0, 0]} eyes="closed" mouth={0.1} arms={[15, 15]} tilt={-0.05} />
    <Bacteria n={0} mol={1} />
  </Stage>
  <Pop text="¡NARIZ DE DETECTIVE!" at={ev(k, 'nariz5')} y={180} size={92} color="#FFD43B" />
</>); };

// 6. Petricor
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const pe = ev(k, 'petricor6'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.4, 4.5], [0.6, 1.0, 3.2])} look={[0, 0.4, 0]} fov={46} bg="#5A6A80">
    <Sky wet /><Soil wet /><Rocks wet={1} /><Drops n={500} on={1} area={[8, 8]} center={[0, 0, 0]} h={8} speed={0.6} />
  </Stage>
  {f >= pe && f < pe + 4 && <Flash />}
  <Pop text="PETRICOR" at={pe} y={260} size={170} color="#fff" rot={-2} />
  <Pop text="BAUTIZADO EN 1964" at={ev(k, '19646')} y={1560} size={80} color="#5EC8F2" rot={0} />
</>); };

// 7. Petra + ichor
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const ic = ev(k, 'ichor7'); return (<>
  <Stage cam={L3(f, 0, L, [2.2, 1.2, 2.6], [-1.8, 1.0, 2.8])} look={[0, 0.4, 0]} fov={46} bg="#3A2A50">
    <ambientLight intensity={0.4} /><Soil /><Rocks wet={0.5} />
    {f > ic && <pointLight position={[0, 1.5, 0.5]} intensity={lerp(f, ic, ic + 20, 0, 12)} distance={6} color="#FFC84A" />}
  </Stage>
  <Pop text="PETRA = PIEDRA" at={ev(k, 'petra7')} y={180} size={100} color="#D8D0C0" />
  <Pop text="ICHOR = SANGRE DE LOS DIOSES" at={ic} y={1530} size={64} color="#FFC84A" rot={0} />
</>); };

// 8. Aceites de las plantas
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const li = ev(k, 'libera8'); return (<>
  <Stage cam={L3(f, 0, L, [1.6, 1.6, 2.8], [0.4, 0.9, 2.0])} look={[0, 0.5, 0]} fov={48} bg={f > li ? '#5A6A80' : '#9CC0E0'}>
    <Sky wet={f > li ? 1 : 0} /><Soil wet={f > li} /><Rocks wet={f > li ? 1 : 0} /><Plant pos={[-0.3, 0, -0.2]} oil={lerp(f, ev(k, 'aceites8') - 6, ev(k, 'aceites8') + 6, 0, 1)} />
    {f > li && <Drops n={400} on={1} area={[6, 6]} h={6} />}
  </Stage>
  <Pop text="ACEITES DE PLANTAS" at={ev(k, 'aceites8')} y={180} size={96} color="#F2C94C" />
</>); };

// 9. Revelación: no es agua
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.4, 6.5], [0, 3.4, 9])} look={[0, 1.8, 0]} fov={48} bg="#7FA0B8">
    <Sky wet /><City wet={0.9} green={lerp(f, 0, L * 0.7, 0, 1)} /><Drops n={300} on={0.5} area={[12, 12]} center={[0, 0, -3]} />
    <Toony who="alex" pos={[0, 0, 0]} eyes="happy" arms={[150, 150]} mouth={0.2} bounce={Math.sin(f / 10) * 0.03} />
  </Stage>
  <Pop text="NO ES AGUA" at={ev(k, 'agua9')} y={180} size={130} color="#5EC8F2" />
  <Pop text="TIERRA + BACTERIAS + PLANTAS" at={ev(k, 'golpe9') - 18} y={1530} size={66} color="#9BE37A" rot={0} />
</>); };

// 10. Llamada a la acción
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.3, 2.2, 3.6], [0.3, 2.4, 5.4])} look={[0, 2.0, 0]} fov={44} bg="#7FA0B8">
    <Sky wet /><City wet={0.9} green={1} />
    <Toony who="alex" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme10')} y={200} size={140} color="#FFD43B" />
</>); };

import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Room, Wave, Head, Mic, Piano} from './Voice';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const BG = '#2A2440';

// 0. «¡¿Esa es mi voz?!»
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.2, 4.2], [0.2, 2.15, 2.4])} look={[0, 1.9, 0]} fov={44} bg={BG}>
    <Room /><Toony who="alex" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="wide" brows={-0.6} arms={[15, 95]} phone bounce={f > 20 ? Math.abs(Math.sin(f / 3)) * 0.06 : 0} />
    <Wave pos={[0.75, 1.65, 0.5]} s={0.35} bass={0} />
  </Stage>
  <Pop text="¡¿ESA ES MI VOZ?!" at={2} y={180} size={120} color="#FFD43B" rot={-4} />
</>); };

// 1. Le pasa a casi todo el mundo
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.8, 2.0, 4.6], [-0.6, 2.2, 4.0])} look={[0, 1.7, 0]} fov={46} bg={BG}>
    <Room /><Toony who="alex" pos={[0, 0, 0]} rotY={-0.1} mouth={mo(k, f)} eyes="open" brows={-0.3} arms={[60, 60]} tilt={Math.sin(f / 12) * 0.05} />
  </Stage>
  <Pop text="LE PASA A CASI TODOS" at={8} y={180} size={92} color="#fff" />
</>); };

// 2. Dos caminos: aparece la cabeza en corte
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[Math.sin(f / 40) * 5.4, 0.6, Math.cos(f / 40) * 5.4]} look={[0, 0, 0]} fov={42} bg="#141428">
    <Head />
  </Stage>
  <Pop text="2 CAMINOS" at={ev(k, 'dos2')} y={200} size={150} color="#FFD43B" />
</>); };

// 3. Por el aire
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [4.2, 0.9, 4.0], [4.6, 0.5, 2.2])} look={[0.6, 0, 0.6]} fov={44} bg="#141428">
    <Head air={1} />
  </Stage>
  <Pop text="1. POR EL AIRE" at={ev(k, 'aire3')} y={200} size={110} color="#5EC8F2" />
</>); };

// 4. Por los huesos
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [-3.6, 0.7, 4.0], [-2.4, 0.3, 3.4])} look={[0, -0.1, 0]} fov={44} bg="#141428">
    <Head air={0.4} bone={lerp(f, ev(k, 'huesos4') - 8, ev(k, 'huesos4') + 6, 0, 1)} />
  </Stage>
  <Pop text="2. POR LOS HUESOS" at={ev(k, 'huesos4')} y={200} size={104} color="#FF8A2A" />
</>); };

// 5. Más grave desde dentro
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const gr = ev(k, 'graves5'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.6, 5.2], [0, 1.5, 4.2])} look={[0, 1.4, 0]} fov={44} bg={BG}>
    <Room tone="#4C5A8E" />
    <Wave pos={[-1.05, 1.6, 0]} s={0.62} bass={lerp(f, gr - 8, gr + 8, 0, 1)} col="#FF8A2A" />
    <Wave pos={[1.05, 1.6, 0]} s={0.62} bass={0} col="#5EC8F2" />
  </Stage>
  <Pop text="TÚ: MÁS GRAVE" at={gr} y={200} size={100} color="#FF8A2A" />
  <Pop text="IZQ: POR DENTRO · DCHA: POR EL AIRE" at={gr + 20} y={1560} size={52} color="#fff" rot={0} />
</>); };

// 6. Tápate los oídos y habla
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const ta = ev(k, 'tápate6'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0.5, 2.2, 3.8], c1: [0.3, 2.1, 3.0], l0: [0, 2.0, 0], fov: 44}, {t: Math.round(L * 0.55), c0: [4.2, 0.6, 3.4], c1: [3.4, 0.4, 4.2], l0: [0, 0, 0], fov: 44}])} bg={BG}>
    {f < L * 0.55 ? <><Room /><Toony who="alex" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="closed" arms={[160, 160]} /></> : <Head bone={1} plug />}
  </Stage>
  <Pop text="¡PRUÉBALO!" at={ta} y={200} size={130} color="#5BE35B" />
</>); };

// 7. Beethoven y la varilla
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [2.6, 1.8, 3.6], [-1.4, 1.5, 3.0])} look={[0.2, 1.2, 0]} fov={46} bg="#1A1420">
    <ambientLight intensity={0.5} /><directionalLight position={[2, 4, 4]} intensity={1.2} /><pointLight position={[0, 2.5, 1.5]} intensity={8} distance={6} color="#FFC878" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#5A3A28" /></mesh>
    <Piano pos={[0, 0, 0]} />
    {[0, 1, 2].map((i) => { const t = ((f / 25 + i / 3) % 1); return <mesh key={i} position={[0.4, 1.35 + t * 0.6, 0.9 + t * 0.6]} scale={1 + t}><torusGeometry args={[0.08, 0.015, 6, 20]} /><meshBasicMaterial color="#FF8A2A" transparent opacity={1 - t} /></mesh>; })}
  </Stage>
  <Pop text="BEETHOVEN" at={ev(k, 'beethoven7')} y={200} size={130} color="#FFC878" />
  <Pop text="SENTÍA LA MÚSICA POR LOS HUESOS" at={ev(k, 'varilla7')} y={1560} size={64} color="#fff" rot={0} />
</>); };

// 8. El micrófono solo capta el aire
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [2.4, 1.6, 3.2], [1.6, 1.4, 2.6])} look={[0.6, 1.4, 0]} fov={46} bg={BG}>
    <Room /><Toony who="alex" pos={[-0.6, 0, 0]} rotY={0.9} mouth={mo(k, f)} eyes="open" arms={[15, 15]} />
    <Mic pos={[0.9, 1.4, 0.4]} s={0.9} />
    {[0, 1, 2, 3].map((i) => { const t = ((f / 20 + i / 4) % 1); return <mesh key={i} position={[-0.2 + t * 1.0, 1.85, 0.45 + t * 0.05]} rotation={[0, Math.PI / 2, 0]} scale={0.6 + t * 0.6}><torusGeometry args={[0.12, 0.02, 8, 24]} /><meshBasicMaterial color="#5EC8F2" transparent opacity={1 - t * 0.6} /></mesh>; })}
  </Stage>
  <Pop text="SOLO CAPTA EL AIRE" at={ev(k, 'aire8') - 4} y={200} size={100} color="#5EC8F2" />
</>); };

// 9. Así te oyen los demás
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.0, 6], [0.4, 2.0, 5])} look={[0, 1.6, 0]} fov={44} bg={BG}>
    <Room /><Toony who="alex" pos={[-1.0, 0, 0]} rotY={0.5} mouth={Math.abs(Math.sin(f / 3)) * 0.8} eyes="happy" arms={[15, 60]} />
    <Toony who="marta" pos={[1.1, 0, 0.2]} rotY={-0.5} eyes="open" arms={[15, 15]} look={-0.2} />
    <Wave pos={[0.1, 2.9, 0]} s={0.6} bass={0} />
  </Stage>
  <Pop text="ASÍ TE OYEN LOS DEMÁS" at={ev(k, 'demás9') - 6} y={200} size={92} color="#fff" />
</>); };

// 10. «¡Ese no soy yo!»
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.3, 2.2, 3.4], [0, 2.15, 2.6])} look={[0, 2.0, 0]} fov={44} bg={BG}>
    <Room /><Toony who="alex" pos={[0, 0, 0]} mouth={mo(k, f)} eyes="wide" brows={0.8} arms={[130, 130]} look={Math.sin(f / 2.5) * 0.5} />
  </Stage>
  <Pop text="¡ESE NO SOY YO!" at={ev(k, 'yo10') - 10} y={200} size={120} color="#FF5A5A" rot={Math.sin(f / 3) * 4} />
</>); };

// 11. Final + llamada a la acción
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.0, 5.2], [0, 2.4, 6.8])} look={[0, 1.7, 0]} fov={46} bg={BG}>
    <Room /><Toony who="alex" pos={[-0.9, 0, 0]} rotY={0.3} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
    <Toony who="marta" pos={[1.0, 0, 0.2]} rotY={-0.3} eyes="happy" arms={[150, 15]} bounce={Math.abs(Math.sin(f / 5)) * 0.04} />
  </Stage>
  <Pop text="TU VOZ DE VERDAD" at={ev(k, 'amigos11')} y={200} size={100} color="#5BE35B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme11')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

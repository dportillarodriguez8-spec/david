import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Stage, Toony} from '../../shared/3d/World';
import {Place, ShadowFloor, Apartment} from '../../shared/3d/Real';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Room, Reflect, Axes, Ray, Mitten, Ambulance} from './Mirror';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const BG = '#2A2440';
const Me = ({f, k, arms = [15, 15], eyes = 'open', talk = true, x = 0}) => <Reflect><Toony who="alex" pos={[x, 0, 1.6]} rotY={Math.PI} mouth={talk ? mo(k, f) : 0} eyes={eyes} arms={arms} /></Reflect>;

// 0. Gancho: frente al espejo
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.6, 2.6, 5.4], [0.9, 2.3, 4.2])} look={[0, 1.9, -1]} fov={46} bg={BG}>
    <Room /><Me f={f} k={k} eyes="wide" arms={[40, 40]} />
  </Stage>
  <Pop text="¿POR QUÉ ME VEO" at={3} y={170} size={110} color="#fff" rot={-3} />
  <Pop text="AL REVÉS?" at={12} y={300} size={130} color="#FFD43B" rot={3} />
</>); };

// 1. Levanto la mano derecha
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const de = ev(k, 'derecha1'); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [2.6, 2.4, 6.2], c1: [1.8, 2.2, 5.4], l0: [0, 1.8, -0.5], fov: 48}, {t: ev(k, 'arriba1') - 4, c0: [0, 2.6, 4.8], c1: [0, 2.4, 4.2], l0: [0, 2.0, -1.6], fov: 46}])} bg={BG}>
    <Room /><Me f={f} k={k} talk={false} eyes="open" arms={[lerp(f, de - 6, de + 6, 15, 165), 15]} />
  </Stage>
  <Pop text="MANO DERECHA" at={de} y={180} size={110} color="#5EC8F2" />
  <Pop text="¿Y LA CABEZA? ARRIBA" at={ev(k, 'arriba1')} y={1540} size={80} color="#5BE35B" rot={0} />
</>); };

// 2. Invierte delante y detrás
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const dt = ev(k, 'detrás2'); return (<>
  <Stage cam={[Math.sin(f / 50 + 0.8) * 6.5, 2.6, Math.cos(f / 50 + 0.8) * 6.5]} look={[0, 1.8, 0]} fov={48} bg={BG}>
    <Room /><Me f={f} k={k} talk={false} arms={[165, 15]} />
    <Axes hl={f > dt - 4 ? 1 : 0} />
  </Stage>
  <Pop text="IZQ-DCHA: NO" at={ev(k, 'izquierda2')} y={170} size={84} color="#5EC8F2" />
  <Pop text="DELANTE-DETRÁS: SÍ" at={dt} y={290} size={92} color="#FF5A5A" rot={3} />
</>); };

// 3. La luz va recta y rebota
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [3.6, 3.0, 3.2], [3.2, 2.6, 2.2])} look={[0, 1.8, 0]} fov={48} bg={BG}>
    <Room /><Me f={f} k={k} talk={false} arms={[165, 15]} />
    <Ray from={[0.45, 3.05, 1.6]} /><Ray from={[0, 2.1, 2.2]} /><Ray from={[-0.15, 0.1, 1.68]} />
  </Stage>
  <Pop text="CADA PUNTO, JUSTO ENFRENTE" at={ev(k, 'rebota3')} y={200} size={78} color="#FFD43B" />
</>); };

// 4. Cambia la profundidad (vista lateral)
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [4.2, 2.2, 0.3], [3.6, 2.1, 0.6])} look={[0, 2.0, 0]} fov={46} bg={BG}>
    <Room /><Me f={f} k={k} talk={false} arms={[165, 15]} />
  </Stage>
  <Pop text="LA NARIZ CAMBIA DE SENTIDO" at={ev(k, 'nariz4') - 6} y={200} size={78} color="#FF5A5A" />
</>); };

// 5. Como un guante dado la vuelta
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[Math.sin(f / 30) * 0.8, 0.3, 4.4]} look={[0, 0, 0]} fov={46} bg={BG}>
    <Place hdr="lebombo_1k.hdr" rot={1.4} blur={0.45} bg={0.6} light={0.8} />
    <Mitten flip={lerp(f, ev(k, 'guante5') - 10, ev(k, 'guante5') + 12, 0, 1)} />
  </Stage>
  <Pop text="COMO UN GUANTE DEL REVÉS" at={ev(k, 'guante5') - 6} y={200} size={80} color="#E0262E" />
</>); };

// 6. El cerebro imagina a otra persona girada
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const pe = ev(k, 'persona6'); const turn = lerp(f, pe, pe + 30, 0, Math.PI); return (<>
  <Stage cam={L3(f, 0, L, [0, 4.2, 7.2], [0, 3.4, 6.2])} look={[0, 1.4, 0]} fov={48} bg={BG}>
    <Apartment rot={2.4} />
    <Toony who="alex" pos={[0, 0, 1.6]} rotY={Math.PI} arms={[165, 15]} />
    <Toony who="marta" pos={[0, 0, -1.4]} rotY={turn} arms={[15, 15]} />
  </Stage>
  <Pop text="EL CEREBRO IMAGINA ESTO" at={ev(k, 'cerebro6')} y={200} size={84} color="#FFD43B" />
</>); };

// 7. Girarse no es reflejarse
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 3.4, 7.6], [0, 3.0, 6.6])} look={[0, 1.6, 0]} fov={50} bg={BG}>
    <Room />
    <Reflect><Toony who="alex" pos={[-1.0, 0, 1.6]} rotY={Math.PI} arms={[165, 15]} /></Reflect>
    <Toony who="marta" pos={[1.1, 0, -1.6]} rotY={0} arms={[15, 165]} />
  </Stage>
  <Pop text="GIRARSE NO ES REFLEJARSE" at={ev(k, 'girarse7')} y={200} size={92} color="#FF5A5A" />
</>); };

// 8. Ambulancias escritas al revés
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const re = ev(k, 'retrovisor8'); return (<>
  <Stage cam={L3(f, 0, L, [1.8, 2.4, 11.5], [0.6, 2.0, 9])} look={[0, 1.2, 0]} fov={46} bg="#9CC0E0">
    <Place hdr="potsdamer_platz_1k.hdr" rot={0.4} blur={0.04} /><ShadowFloor op={0.5} />
    <Ambulance />
  </Stage>
  {f > re && <div style={{position: 'absolute', left: 140, right: 140, top: 1320, height: 200, borderRadius: 40, border: '10px solid #22222A', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', fontWeight: 800, fontSize: 96, color: '#E0262E', transform: `scale(${Math.min(1, (f - re) / 6)})`}}>AMBULANCIA</div>}
  <Pop text="ESCRITO AL REVÉS" at={ev(k, 'ambulancias8')} y={200} size={100} color="#FFD43B" />
</>); };

// 9. Final + llamada a la acción
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.4, 2.4, 5.4], [0.4, 2.8, 7.4])} look={[0, 1.8, -0.6]} fov={48} bg={BG}>
    <Room /><Me f={f} k={k} eyes="happy" arms={[150 + Math.sin(f / 3) * 15, 15]} />
  </Stage>
  <Pop text="ERES TÚ QUIEN SE GIRA" at={ev(k, 'engaña9')} y={200} size={86} color="#5BE35B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme9')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

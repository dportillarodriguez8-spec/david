import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Cafe, Torso, Womb} from './Body';
import {Place, ShadowFloor} from '../../shared/3d/Real';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const BG = '#2A2440';
/** Salto del hipo: 0..1 durante unos fotogramas tras cada «hip». */
const jolt = (f, at) => { const d = f - at; return d >= 0 && d < 10 ? Math.sin((d / 10) * Math.PI) : 0; };
const HipText = ({at, f, x = 540, y = 600}) => f >= at && f < at + 22 ? <div style={{position: 'absolute', left: x - 200, top: y - (f - at) * 3, width: 400, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 120, color: '#fff', textShadow: '0 0 0 #000, 6px 6px 0 #1E1A22, -6px -6px 0 #1E1A22, 6px -6px 0 #1E1A22, -6px 6px 0 #1E1A22', transform: `rotate(${-8 + (f - at)}deg) scale(${Math.min(1, (f - at) / 4)})`, opacity: 1 - Math.max(0, (f - at - 14) / 8), zIndex: 50}}>¡HIP!</div> : null;

// 0. Gancho: ¡hip!
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const h = ev(k, 'hip0'); const j = jolt(f, h); return (<>
  <Stage cam={L3(f, 0, L, [0.4, 2.2, 4.0], [0.2, 2.1, 2.8])} look={[0, 1.9, 0]} fov={44} bg={BG}>
    <Cafe /><Toony who="alex" pos={[-0.3, j * 0.35, 0]} rotY={0.2} mouth={f > h - 2 && f < h + 8 ? 0.9 : mo(k, f)} eyes={j > 0.1 ? 'wide' : 'open'} brows={j > 0.1 ? -0.8 : 0} arms={j > 0.1 ? [70, 70] : [15, 60]} />
  </Stage>
  <HipText at={h} f={f} y={700} />
  <Pop text="¿QUIÉN CONTROLA ESTO?" at={ev(k, 'saltos0') - 6} y={180} size={88} color="#FFD43B" />
</>); };

// 1. El diafragma (entrada al tórax)
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.0, 6.5], [0.5, 0.2, 4.2])} look={[0, 0.2, 0]} fov={46} bg="#141428">
    <Torso />
  </Stage>
  <Pop text="EL DIAFRAGMA" at={ev(k, 'diafragma1')} y={200} size={120} color="#FF8A6A" />
</>); };

// 2. Cúpula: baja y sube con la respiración
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const ba = ev(k, 'baja2'); const su = ev(k, 'sube2'); const dome = f < ba ? 0.2 : f < su ? lerp(f, ba, ba + 12, 0.2, 1) : lerp(f, su, su + 12, 1, 0); return (<>
  <Stage cam={L3(f, 0, L, [3.2, 0.4, 3.0], [2.4, 0.0, 3.2])} look={[0, 0, 0]} fov={46} bg="#141428">
    <Torso dome={dome} breathe={false} air={f > ba && f < su ? 1 : 0} />
  </Stage>
  <Pop text="CÚPULA" at={ev(k, 'cúpula2')} y={200} size={130} color="#FF8A6A" />
  <Pop text={f < su ? 'BAJA: ENTRA AIRE' : 'SUBE: SALE AIRE'} at={ba} y={1540} size={80} color="#5EC8F2" rot={0} />
</>); };

// 3. Contracción de golpe
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const g = ev(k, 'golpe3'); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.3, 4.4], [0, 0.0, 3.4])} look={[0, -0.2, 0]} fov={46} bg="#141428">
    <Torso dome={f > g ? 1 : 0.1} breathe={false} air={f > g ? 1.4 : 0} />
  </Stage>
  {f > g && f < g + 4 && <Flash color="#FFB0A0" />}
  <Pop text="¡DE GOLPE!" at={g} y={200} size={140} color="#FF5A5A" rot={-5} />
</>); };

// 4. La glotis se cierra: ¡hip!
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const gl = ev(k, 'glotis4'); const h = ev(k, 'hip4'); return (<>
  <Stage cam={L3(f, 0, L, [0, 1.8, 2.6], [0.4, 1.7, 1.4])} look={[0, 1.6, 0]} fov={44} bg="#141428">
    <Torso dome={1} breathe={false} closed={lerp(f, gl - 4, gl + 6, 0, 1)} air={1} />
  </Stage>
  <Pop text="GLOTIS: ¡CERRADA!" at={gl} y={200} size={100} color="#FF5A5A" />
  <HipText at={h} f={f} y={900} />
</>); };

// 5. Comer rápido, gas, estómago lleno
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const hs = [ev(k, 'gas5'), ev(k, 'lleno5') + 6]; const j = Math.max(...hs.map((h) => jolt(f, h))); return (<>
  <Stage cam={L3(f, 0, L, [1.8, 1.9, 3.2], [0.6, 1.8, 3.0])} look={[0.4, 1.4, 0.3]} fov={46} bg={BG}>
    <Cafe /><Toony who="alex" pos={[-0.2, j * 0.3, 0.2]} rotY={0.5} mouth={0.3 + 0.5 * Math.abs(Math.sin(f / 2.5))} eyes="happy" arms={[15, 100 + Math.sin(f / 2) * 20]} />
  </Stage>
  {hs.map((h, i) => <HipText key={i} at={h} f={f} x={380} y={700} />)}
  <Pop text="COMER RÁPIDO" at={ev(k, 'rápido5')} y={170} size={90} color="#F2A23A" rot={-4} />
  <Pop text="+ GAS + MUY LLENO" at={ev(k, 'lleno5') - 6} y={290} size={80} color="#fff" rot={3} />
</>); };

// 6. El reflejo: nervios estómago–cerebro–diafragma
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[Math.sin(f / 45) * 5.2, 0.6, Math.cos(f / 45) * 5.2]} look={[0, 0.5, 0]} fov={48} bg="#141428">
    <Torso nerve={lerp(f, ev(k, 'nervios6') - 6, ev(k, 'nervios6') + 6, 0, 1)} />
  </Stage>
  <Pop text="UN REFLEJO" at={4} y={200} size={120} color="#FFD43B" />
</>); };

// 7. Hipo antes de nacer
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.3, 2.1, 3.2], [0.1, 1.9, 2.4])} look={[0, 1.75, 0]} fov={44} bg="#2A1420">
    <Place hdr="lebombo_1k.hdr" rot={0.6} blur={0.07} bg={0.75} light={0.8} /><ShadowFloor op={0.4} /><directionalLight position={[2, 6, 4]} intensity={1.1} color="#FFE8D6" />
    <Toony who="marta" pos={[0, 0, 0]} rotY={0.1} mouth={0} eyes="happy" anim="idle" />
    <pointLight position={[0, 1.45, 0.5]} intensity={(f % 40 < 6 ? 3 : 1.5)} distance={1.2} color="#FF9AB8" />
  </Stage>
  <Pop text="¡ANTES DE NACER!" at={ev(k, 'bebés7')} y={200} size={110} color="#F48FA0" />
  <Pop text="HIPO EN EL ÚTERO 👶" at={ev(k, 'bebés7') + 30} y={1540} size={76} color="#fff" rot={0} />
</>); };

// 8. El récord: unos 68 años
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const se = ev(k, 'sesenta8'); const n = Math.round(lerp(f, se - 10, L - 6, 0, 68)); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.2, 5.2], [0.4, 2.0, 4.4])} look={[0, 1.6, 0]} fov={46} bg={BG}>
    <Cafe food={false} /><Toony who="profe" pos={[0, Math.abs(Math.sin(f / 6)) > 0.95 ? 0.2 : 0, 0]} eyes="closed" arms={[15, 15]} mouth={0.2} />
  </Stage>
  <Pop text="RÉCORD" at={ev(k, 'récord8')} y={180} size={110} color="#FFD43B" />
  <Pop text={`${n} AÑOS`} at={se - 10} y={1500} size={150} color="#fff" rot={0} />
</>); };

// 9. Normalmente pasajero
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.3, 4.8], [0.3, 2.2, 3.9])} look={[0, 1.8, 0]} fov={44} bg={BG}>
    <Cafe /><Toony who="alex" pos={[-0.3, 0, 0]} rotY={0.2} mouth={mo(k, f)} eyes="happy" arms={[15, 15]} />
  </Stage>
  <Pop text="SE PASA EN MINUTOS" at={ev(k, 'minutos9')} y={180} size={92} color="#5BE35B" />
  <Pop text="+2 DÍAS: AL MÉDICO" at={ev(k, 'días9')} y={1540} size={80} color="#FFD43B" rot={0} />
</>); };

// 10. Llamada a la acción… con hipo
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const h = ev(k, 'hip10'); const j = jolt(f, h); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.2, 4.0], [0, 2.6, 5.6])} look={[0, 1.8, 0]} fov={46} bg={BG}>
    <Cafe /><Toony who="alex" pos={[0, j * 0.4, 0]} mouth={mo(k, f)} eyes={j > 0.1 ? 'wide' : 'happy'} arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <HipText at={h} f={f} y={700} />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme10')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

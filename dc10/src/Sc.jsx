import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {LivingRoom} from '../../dc09/src/Skin';
import {Paris, Brain, Layout, Desk, Crystal} from './Deja';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const NIGHT = '#2A2430';
const BR = '#140F22';
/** Efecto vértigo (dolly zoom): la cámara se acerca mientras el ángulo se abre. */
const dolly = (f, a, b, look) => { const d = lerp(f, a, b, 4.6, 2.4); const fov = 2 * Math.atan(4.6 * Math.tan(22 * Math.PI / 180) / d) * 180 / Math.PI; return {cam: [look[0] + d * 0.12, look[1] + 0.1, look[2] + d], look, fov}; };
/** Viñeta azulada y líneas de «interferencia» durante la sensación. */
const Glitch = ({f, p}) => p <= 0 ? null : <>
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(40,30,120,0.65) 100%)', opacity: p, zIndex: 20}} />
  {[0, 1, 2].map((i) => { const y = ((f * 37 + i * 640) % 1920); return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 6 + i * 4, background: 'rgba(140,200,255,0.25)', opacity: p, zIndex: 21}} />; })}
</>;

// 0. Gancho: ¿ya has vivido este momento?
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const m = ev(k, 'momento0'); return (<>
  <Stage {...dolly(f, m - 30, m + 20, [0, 2.1, 0])} bg={NIGHT}>
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0.1} mouth={mo(k, f)} eyes={f > m - 10 ? 'wide' : 'open'} brows={f > m - 10 ? 0.7 : 0} arms={[12, 12]} />
  </Stage>
  <Glitch f={f} p={lerp(f, m - 20, m, 0, 1)} />
  <Pop text="¿YA LO HAS VIVIDO?" at={6} y={190} size={100} color="#FFD43B" />
</>); };

// 1. Déjà vu = «ya visto»
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.2, 1.6, 6], [0.6, 2.2, 4.2])} look={[0, 5, -30]} fov={50} bg="#F2C6A0">
    <Paris /><Toony who="alex" pos={[1.5, 0, 1.2]} rotY={Math.PI * 0.92} look={0.5} arms={[12, 12]} />
  </Stage>
  <Pop text="DÉJÀ VU" at={ev(k, 'deja1') - 2} y={170} size={150} color="#FFD43B" />
  <Pop text="= «YA VISTO»" at={ev(k, 'visto1') - 4} y={340} size={100} color="#fff" rot={3} />
</>); };

// 2. Familiar… pero nuevo
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const fa = ev(k, 'familiar2'); return (<>
  <Stage cam={L3(f, 0, L, [-1.6, 2.4, 5.6], [-0.8, 2.3, 4.6])} look={[0, 1.9, -0.5]} fov={46} bg={NIGHT}>
    <Layout /><Toony who="alex" pos={[0.2, 0, 0.8]} rotY={Math.sin(f / 18) * 0.6} look={Math.sin(f / 18) * 0.4} mouth={0} brows={0.5} arms={[12, 12]} />
  </Stage>
  <Glitch f={f} p={lerp(f, fa - 4, fa + 6, 0, 0.6)} />
  <Pop text="ME SUENA…" at={fa} y={190} size={110} color="#5BE35B" />
  <Pop text="¡PERO ES NUEVO!" at={ev(k, 'primera2') - 4} y={1540} size={100} color="#FF5A5A" rot={0} />
</>); };

// 3. Dos de cada tres personas
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const d = ev(k, 'dos3'); const g = (i) => lerp(f, d + i * 5, d + i * 5 + 8, 0, 1); return (<>
  <Stage cam={L3(f, 0, L, [0, 2.5, 8.2], [0, 2.3, 7.2])} look={[0, 1.7, 0]} fov={46} bg={NIGHT}>
    <LivingRoom />
    <Toony who="marta" pos={[-1.3, 0, 0.2]} rotY={0.25} eyes={g(0) > 0.5 ? 'wide' : 'open'} arms={[12, 12]} />
    <Toony who="alex" pos={[0, 0, 0.5]} rotY={0} eyes={g(1) > 0.5 ? 'wide' : 'open'} arms={[12, 12]} />
    <Toony who="lucia" pos={[1.3, 0, 0.2]} rotY={-0.25} eyes="open" arms={[12, 12]} />
    {[[-1.3, 0.2], [0, 0.5]].map(([x, z], i) => <group key={i} position={[x, 3.0, z]} scale={g(i)}><mesh><sphereGeometry args={[0.16, 20, 14]} /><meshStandardMaterial color="#5BE35B" emissive="#5BE35B" emissiveIntensity={1.2} /></mesh><pointLight intensity={3} distance={2.5} color="#5BE35B" /></group>)}
  </Stage>
  <Pop text="2 DE CADA 3" at={d - 2} y={190} size={130} color="#5BE35B" />
  <Pop text="SOBRE TODO JÓVENES" at={ev(k, 'jovenes3') - 4} y={1540} size={84} color="#fff" rot={0} />
</>); };

// 4. Cansancio y estrés
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [2.8, 2.4, 4.8], [2.2, 2.2, 4.0])} look={[0.4, 1.5, 0.5]} fov={46} bg={NIGHT}>
    <LivingRoom /><Desk /><Toony who="alex" pos={[0, 0, 0.6]} rotY={1.2} eyes={f % 50 < 30 ? 'closed' : 'open'} tilt={0.15} brows={0.6} arms={[20, 40]} />
  </Stage>
  <Pop text="CANSANCIO" at={ev(k, 'cansado4') - 2} y={190} size={110} color="#5EC8F2" />
  <Pop text="Y ESTRÉS" at={ev(k, 'cansado4') + 10} y={330} size={100} color="#FF5A5A" rot={3} />
</>); };

// 5. Dos sistemas: «me suena» y «busca el recuerdo»
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const su = ev(k, 'suena5'); const co = ev(k, 'concreto5'); return (<>
  <Stage cam={L3(f, 0, L, [1.8, 0.8, 7.6], [2.6, 0.6, 6.6])} look={[0.2, -0.1, 0]} fov={44} bg={BR}>
    <Brain fam={lerp(f, su - 6, su + 4, 0, 1)} search={lerp(f, co - 20, co, 0, 1)} />
  </Stage>
  <Pop text="1: «ME SUENA»" at={su - 6} y={190} size={100} color="#5BE35B" />
  <Pop text="2: BUSCA EL RECUERDO" at={co - 18} y={1540} size={80} color="#5EC8F2" rot={0} />
</>); };

// 6. En un déjà vu: el primero sí, el segundo no encuentra nada
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const na = ev(k, 'nada6'); return (<>
  <Stage cam={L3(f, 0, L, [-2.6, 0.6, 7.4], [-1.4, 0.5, 6.6])} look={[0.2, -0.1, 0]} fov={44} bg={BR}>
    <Brain fam={1} search={1} fail={f > na - 2 ? 1 : 0} />
  </Stage>
  <Pop text="«ME SUENA»: SÍ" at={4} y={190} size={100} color="#5BE35B" />
  <Pop text="RECUERDO: NADA" at={na - 2} y={1540} size={100} color="#FF5A5A" rot={0} />
</>); };

// 7. Anne Cleary: un lugar nuevo que se parece a uno olvidado
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const ol = ev(k, 'olvidado7'); return (<>
  <Stage cam={L3(f, 0, L, [2.8, 4.6, 7.2], [2.0, 4.2, 6.2])} look={[0, 0.4, -1.0]} fov={46} bg={NIGHT}>
    <Layout ghost={lerp(f, ol - 10, ol + 6, 0, 1)} />
  </Stage>
  <Pop text="ANNE CLEARY · PSICÓLOGA" at={ev(k, 'cleary7') - 4} y={190} size={74} color="#fff" />
  <Pop text="UN LUGAR OLVIDADO" at={ol - 6} y={1540} size={96} color="#5EC8F2" rot={0} />
</>); };

// 8. Misma distribución que la casa de la infancia
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const mu = ev(k, 'muebles8'); const old = Math.max(0, Math.sin(Math.max(0, f - mu) / 14)) * lerp(f, mu, mu + 6, 0, 1); return (<>
  <Stage cam={L3(f, 0, L, [-2.6, 4.6, 7.2], [-1.8, 4.2, 6.2])} look={[0, 0.4, -1.0]} fov={46} bg={NIGHT}>
    <Layout old={old} ghost={0.35} />
  </Stage>
  {old > 0.5 && <div style={{position: 'absolute', inset: 0, background: 'rgba(200,150,60,0.18)', zIndex: 20}} />}
  <Pop text="MUEBLES EN EL MISMO SITIO" at={mu - 4} y={190} size={78} color="#FFD43B" />
  <Pop text="CASA DE PEQUEÑO" at={ev(k, 'pequeno8') - 4} y={1540} size={96} color="#fff" rot={0} />
</>); };

// 9. Lóbulo temporal
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const lo = ev(k, 'lobulo9'); return (<>
  <Stage cam={L3(f, 0, L, [4.6, 0.4, 6.0], [4.0, 0.0, 5.0])} look={[0.4, -0.3, 0]} fov={44} bg={BR}>
    <Brain temporal={lerp(f, lo - 4, lo + 8, 0, 1)} />
  </Stage>
  <Pop text="LÓBULO TEMPORAL" at={lo - 2} y={190} size={110} color="#F2C04A" />
  <Pop text="MEMORIA" at={lo + 24} y={1540} size={110} color="#fff" rot={0} />
</>); };

// 10. Epilepsia del lóbulo temporal
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); const ep = ev(k, 'epilepsia10'); return (<>
  <Stage cam={L3(f, 0, L, [4.2, 0.0, 5.6], [3.4, -0.2, 4.8])} look={[0.6, -0.4, 0]} fov={44} bg={BR}>
    <Brain temporal={1} spark={lerp(f, ep, ep + 10, 0, 1)} />
  </Stage>
  <Pop text="EPILEPSIA EN ESA ZONA" at={ep - 2} y={190} size={84} color="#fff" />
  <Pop text="DÉJÀ VU ANTES DE LA CRISIS" at={ev(k, 'crisis10') - 10} y={1540} size={74} color="#F2C04A" rot={0} />
</>); };

// 11. No predice el futuro
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); const fu = ev(k, 'futuro11'); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.2, 5.2], [0.4, 2.0, 4.5])} look={[0.5, 1.6, 0]} fov={48} bg={NIGHT}>
    <LivingRoom /><mesh position={[1.0, 0.5, 0.6]}><boxGeometry args={[0.9, 1.0, 0.7]} /><meshStandardMaterial color="#6A4A30" roughness={0.7} /></mesh>
    <Crystal pos={[1.0, 1.0, 0.6]} no={lerp(f, fu, fu + 6, 0, 1)} />
    <Toony who="alex" pos={[0, 0, 0.2]} rotY={0.4} mouth={mo(k, f)} eyes="happy" arms={[12, 60]} />
  </Stage>
  <Pop text="NO PREDICE EL FUTURO" at={fu - 4} y={190} size={88} color="#FF5A5A" />
  <Pop text="ES UNA COMPROBACIÓN" at={ev(k, 'comprobacion11') - 6} y={1540} size={86} color="#5BE35B" rot={0} />
</>); };

// 12. Pregunta a la audiencia
export const C12 = () => { const k = 12; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.3, 2.3, 3.6], [0.1, 2.25, 2.8])} look={[0, 2.05, 0]} fov={44} bg={NIGHT}>
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0} mouth={mo(k, f)} eyes="happy" arms={[12, 70 + Math.sin(f / 5) * 8]} brows={0.4} />
  </Stage>
  <Pop text="¿TU ÚLTIMO DÉJÀ VU?" at={2} y={190} size={96} color="#FFD43B" />
  <Pop text="COMENTA" at={ev(k, 'comentarios12') - 6} y={1540} size={110} color="#fff" rot={0} />
</>); };

// 13. Llamada a la acción
export const C13 = () => { const k = 13; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.8, 2.2, 4.4], [0.3, 2.1, 3.4])} look={[0, 1.9, 0]} fov={46} bg={NIGHT}>
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0.1} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <Pop text="¡SÍGUEME!" at={ev(k, 'sigueme13')} y={1560} size={130} color="#FFD43B" rot={0} />
  <Pop text="MÁS CURIOSIDADES" at={ev(k, 'sigueme13') + 10} y={200} size={96} color="#fff" />
</>); };

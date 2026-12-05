import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Flash} from './Kit';
import {Stage, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {SkinPatch, Section, ColdPark, Cat, Porcupine, Hen, Farm, LivingRoom, Headphones, Notes} from './Skin';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const FOG = '#C9D3DE';
const SKIN_BG = '#2A1A22';
/** Primer plano de la piel del brazo. */
const Close = ({f, L, bump, up, n, hairLen}) => (
  <Stage cam={L3(f, 0, L, [0.6, 2.4, 3.4], [0.3, 1.8, 2.7])} look={[0, 0, 0]} fov={40} bg={SKIN_BG}>
    <hemisphereLight args={['#FFF2E8', '#4A3038', 0.9]} /><directionalLight position={[-4, 3, 2]} intensity={1.8} color="#FFF4E6" />
    <SkinPatch bump={bump} up={up} n={n} hairLen={hairLen} />
  </Stage>
);

// 0. Gancho: frío… y la piel se eriza
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const a = ev(k, 'asi0'); return (<>
  {f < a - 2 ? <Stage cam={L3(f, 0, a, [0.6, 2.3, 4.4], [0.2, 2.2, 3.2])} look={[0, 1.9, 0]} fov={44} bg={FOG}>
    <ColdPark /><Toony who="alex" pos={[0, Math.abs(Math.sin(f * 1.6)) * 0.015, 0]} rotY={0.15} mouth={mo(k, f)} eyes="open" brows={0.5} arms={[38 + Math.sin(f * 1.9) * 3, 38 + Math.sin(f * 2.1) * 3]} />
  </Stage> : <Close f={f - a} L={L - a} bump={lerp(f, a, a + 20, 0, 1)} up={lerp(f, a, a + 20, 0, 1)} />}
  {f >= a - 2 && f < a + 2 && <Flash />}
  <Pop text="¿POR QUÉ PASA ESTO?" at={a + 6} y={200} size={92} color="#FFD43B" />
</>); };

// 1. Se llama piel de gallina
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.6, 1.6, 3.8], [0.8, 1.4, 2.8])} look={[0.2, 1.2, 0]} fov={44} bg="#CFE0EE">
    <Farm /><Hen pos={[0, 0, 0]} rotY={-0.5} peck={Math.max(0, Math.sin(f / 9)) ** 6} />
  </Stage>
  <Pop text="PIEL DE GALLINA" at={ev(k, 'gallina1') - 4} y={200} size={120} color="#FFD43B" />
</>); };

// 2. Músculo erector del pelo
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const er = ev(k, 'erector2'); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 0.4, 7.8], [0.6, -0.4, 5.6])} look={[0.4, -1.1, 0]} fov={46} bg={SKIN_BG}>
    <Section glow={lerp(f, er - 4, er + 6, 0, 1)} />
  </Stage>
  <Pop text="MÚSCULO ERECTOR" at={er - 2} y={190} size={104} color="#FF5A5A" />
  <Pop text="(JUNTO A CADA PELO)" at={er + 6} y={1540} size={70} color="#fff" rot={0} />
</>); };

// 3. Sistema nervioso y adrenalina
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const ne = ev(k, 'nervioso3'); const ad = ev(k, 'adrenalina3'); return (<>
  <Stage cam={L3(f, 0, L, [-1.8, -0.4, 7.6], [1.2, -0.7, 7.2])} look={[0, -1.2, 0]} fov={46} bg={SKIN_BG}>
    <Section nerve={lerp(f, ne - 10, ne + 4, 0, 1)} adr={lerp(f, ad - 4, ad + 16, 0, 1)} glow={0.3} />
  </Stage>
  <Pop text="SISTEMA NERVIOSO" at={ne - 4} y={190} size={96} color="#FFD43B" />
  <Pop text="+ ADRENALINA" at={ad} y={1540} size={104} color="#FF9A2A" rot={0} />
</>); };

// 4. Se contraen: pelo de punta y bultitos
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const co = ev(k, 'contraen4'); const bu = ev(k, 'bultitos4'); return (<>
  {f < bu - 4 ? <Stage cam={L3(f, 0, bu, [0.4, 0.8, 7.0], [0.4, 0.4, 6.0])} look={[0.2, -0.4, 0]} fov={46} bg={SKIN_BG}>
    <Section contract={lerp(f, co, co + 14, 0, 1)} glow={lerp(f, co - 4, co + 4, 0, 1)} nerve={1} />
  </Stage> : <Close f={f - bu} L={L - bu + 4} bump={lerp(f, bu - 4, bu + 14, 0.1, 1)} up={1} />}
  {f >= bu - 4 && f < bu && <Flash />}
  <Pop text="¡SE CONTRAEN!" at={co - 2} y={190} size={110} color="#FF5A5A" />
  <Pop text="¡PELO DE PUNTA!" at={co + 18} y={1540} size={100} color="#FFD43B" rot={0} />
</>); };

// 5. Animales: el pelo erizado atrapa aire caliente
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const ai = ev(k, 'aire5'); return (<>
  <Stage cam={L3(f, 0, L, [1.2, 2.0, 6.8], [0.8, 1.7, 5.4])} look={[0.3, 1.2, 0.6]} fov={46} bg={FOG}>
    <ColdPark /><Cat pos={[-0.2, 0, 0.6]} rotY={-0.35} fluff={lerp(f, ai - 20, ai + 10, 0, 0.7)} warm={lerp(f, ai, ai + 12, 0, 1)} />
  </Stage>
  <Pop text="PELO ERIZADO" at={ai - 16} y={190} size={110} color="#fff" />
  <Pop text="ATRAPA AIRE CALIENTE" at={ai + 4} y={1540} size={84} color="#FF9A2A" rot={0} />
</>); };

// 6. Miedo: erizarse para parecer más grande
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const gr = ev(k, 'grandes6'); const p = lerp(f, gr - 14, gr + 2, 0, 1); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [2.8, 1.6, 5.6], c1: [2.4, 1.5, 4.8], l0: [0.4, 1.1, 0], fov: 46}, {t: gr - 4, c0: [4.2, 1.6, 2.4], c1: [3.8, 1.6, 2.0], l0: [1.0, 1.4, 0], fov: 44}])} bg="#3A3A4A">
    <LivingRoom /><Cat pos={[0, 0, 0.4]} rotY={0.25} fluff={p} arch={p} scared={p > 0.4} />
  </Stage>
  <Pop text="¡PARECER MÁS GRANDE!" at={gr - 4} y={190} size={92} color="#FFD43B" />
</>); };

// 7. Púas del puercoespín
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const pu = ev(k, 'puas7'); return (<>
  <Stage cam={L3(f, 0, L, [2.6, 1.6, 5.2], [2.0, 1.3, 4.4])} look={[0.1, 0.7, 0]} fov={46} bg="#CFE0EE">
    <Farm /><Porcupine pos={[0, 0, 0.5]} rotY={-0.15} up={lerp(f, pu + 4, pu + 18, 0, 1)} />
  </Stage>
  <Pop text="PÚAS = PELOS" at={pu} y={190} size={110} color="#FFD43B" />
  <Pop text="MISMO MECANISMO" at={ev(k, 'mecanismo7') - 4} y={1540} size={90} color="#fff" rot={0} />
</>); };

// 8. En nosotros: una herencia
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const he = ev(k, 'herencia8'); return (<>
  {f < he - 30 ? <Stage cam={L3(f, 0, he, [1.0, 2.2, 3.8], [0.6, 2.1, 3.0])} look={[0, 1.8, 0]} fov={44} bg={FOG}>
    <ColdPark /><Toony who="alex" pos={[0, 0, 0]} rotY={0.3} mouth={mo(k, f)} eyes="open" look={-0.4} arms={[12, 85]} brows={0.3} />
  </Stage> : <Close f={f - he + 30} L={L - he + 30} bump={0.9} up={1} n={60} hairLen={0.7} />}
  <Pop text="CASI SIN PELO" at={8} y={190} size={110} color="#fff" />
  <Pop text="HERENCIA DE NUESTROS ANTEPASADOS" at={he} y={1500} size={72} color="#FFD43B" rot={0} />
</>); };

// 9. Emociones fuertes: música, cine, recuerdos
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); const ca = ev(k, 'cancion9'); const pe = ev(k, 'pelicula9'); const re = ev(k, 'recuerdo9'); return (<>
  <Stage cam={L3(f, 0, L, [0.6, 2.3, 4.2], [0.2, 2.3, 3.0])} look={[0, 2.0, 0]} fov={44} bg="#2A2430">
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0} eyes={f > ca ? 'closed' : 'open'} mouth={0.05} arms={[12, 12]} tilt={Math.sin(f / 12) * 0.06} />
    <Headphones pos={[0, 0, 0]} /><Notes pos={[0, 2.4, 0]} />
  </Stage>
  <Pop text="EMOCIONES FUERTES" at={4} y={190} size={100} color="#FFD43B" />
  <Pop text="MÚSICA" at={ca} y={1380} size={90} color="#fff" rot={-4} />
  <Pop text="CINE" at={pe} y={1500} size={90} color="#5EC8F2" rot={3} />
  <Pop text="RECUERDOS" at={re} y={1620} size={90} color="#FF9AC0" rot={-2} />
</>); };

// 10. Pregunta a la audiencia
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.3, 2.3, 3.6], [0.1, 2.25, 2.8])} look={[0, 2.05, 0]} fov={44} bg="#2A2430">
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0} mouth={mo(k, f)} eyes="happy" arms={[12, 70 + Math.sin(f / 5) * 8]} brows={0.4} />
  </Stage>
  <Pop text="¿QUÉ CANCIÓN TE LO HACE?" at={2} y={190} size={84} color="#FFD43B" />
  <Pop text="COMENTA" at={ev(k, 'comentarios10') - 6} y={1540} size={110} color="#fff" rot={0} />
</>); };

// 11. Llamada a la acción
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0.8, 2.2, 4.4], [0.3, 2.1, 3.4])} look={[0, 1.9, 0]} fov={46} bg="#2A2430">
    <LivingRoom /><Toony who="alex" pos={[0, 0, 0]} rotY={0.1} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <Pop text="¡SÍGUEME!" at={ev(k, 'sigueme11')} y={1560} size={130} color="#FFD43B" rot={0} />
  <Pop text="MÁS CURIOSIDADES" at={ev(k, 'sigueme11') + 10} y={200} size={96} color="#fff" />
</>); };

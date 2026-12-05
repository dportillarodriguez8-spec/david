import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Pop} from './Ui';
import {Stage, Toony} from '../../shared/3d/World';
import {lerp, L3, shots} from '../../shared/3d/kit';
import {Mountains, Prism, Scatter, Waves, PathDiagram} from './Sky';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const mo = (k, f) => Math.min(1, H.mouth(k, f) * 1.3);
const DARK = '#0E0E1E';

// 0. Gancho: el cielo azul se vuelve rojo
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); const s = lerp(f, ev(k, 'azul0'), ev(k, 'rojo0') + 6, 0, 1); return (<>
  <Stage cam={L3(f, 0, L, [2.6, 2.6, 11], [2.0, 2.4, 9])} look={[0, 7, -60]} fov={50} bg="#3F8EE0">
    <Mountains sunset={s} /><Toony who="alex" pos={[0.7, 1.5, 0]} rotY={Math.PI} arms={[15, 15]} />
  </Stage>
  <Pop text="¿POR QUÉ CAMBIA" at={3} y={170} size={110} color="#fff" rot={-3} />
  <Pop text="DE COLOR?" at={12} y={300} size={120} color="#FF8A2A" rot={3} />
</>); };

// 1. La luz blanca es todos los colores
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0.4, 6], [0.8, 0.2, 4.6])} look={[0.4, 0, 0]} fov={46} bg={DARK}>
    <Prism split={lerp(f, ev(k, 'blanca1'), ev(k, 'arcoíris1') + 4, 0, 1)} />
  </Stage>
  <Pop text="BLANCA = TODOS LOS COLORES" at={ev(k, 'arcoíris1') - 4} y={200} size={78} color="#FFD43B" />
</>); };

// 2. La atmósfera: nitrógeno y oxígeno
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 9], [0.6, 0.3, 5.2])} look={[0, 0, 0]} fov={46} bg="#13223A">
    <Scatter blue={0} red={0} />
  </Stage>
  <Pop text="NITRÓGENO Y OXÍGENO" at={ev(k, 'nitrógeno2') - 4} y={200} size={88} color="#9ADFFF" />
</>); };

// 3. Dispersión de Rayleigh
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={[Math.sin(f / 60) * 6, 0.5, Math.cos(f / 60) * 6]} look={[0, 0, 0]} fov={46} bg="#13223A">
    <Scatter />
  </Stage>
  <Pop text="DISPERSIÓN DE RAYLEIGH" at={ev(k, 'rayleigh3')} y={200} size={84} color="#FFD43B" />
</>); };

// 4. Onda corta (azul) frente a larga (roja)
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 0, 7], [0, 0, 6])} look={[0, 0, 0]} fov={46} bg={DARK}>
    <Waves />
  </Stage>
  <Pop text="ONDA CORTA: SE DISPERSA MÁS" at={ev(k, 'corta4')} y={200} size={72} color="#3FA9F5" />
  <Pop text="ONDA LARGA: SIGUE RECTO" at={ev(k, 'corta4') + 30} y={1540} size={72} color="#FF5A5A" rot={0} />
</>); };

// 5. A mediodía: cielo azul
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage {...shots(f, L, [{t: 0, c0: [0, 0, 14], c1: [0, 2, 12], l0: [0, 3, 0], fov: 46}, {t: ev(k, 'azul5') - 4, c0: [2.4, 2.6, 10], c1: [2.0, 2.4, 8.5], l0: [0, 8, -60], fov: 52}])} bg={f < ev(k, 'azul5') - 4 ? DARK : '#3F8EE0'}>
    {f < ev(k, 'azul5') - 4 ? <PathDiagram sunset={0} /> : <><Mountains sunset={0} /><Toony who="alex" pos={[0.7, 1.5, 0]} rotY={Math.PI - 0.3} arms={[15, 120]} /></>}
  </Stage>
  <Pop text="MEDIODÍA: CAMINO CORTO" at={ev(k, 'mediodía5')} y={200} size={80} color="#FFFBE6" />
</>); };

// 6. Al atardecer: muchísima más atmósfera
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [0, 2, 14], [2, 3, 11])} look={[0, 3, 0]} fov={46} bg={DARK}>
    <PathDiagram sunset={lerp(f, ev(k, 'bajo6') - 4, ev(k, 'atmósfera6') + 6, 0, 1)} />
  </Stage>
  <Pop text="ATARDECER: CAMINO LARGUÍSIMO" at={ev(k, 'atmósfera6')} y={200} size={70} color="#FF8A2A" />
</>); };

// 7. Llegan los naranjas y los rojos
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [-2.6, 2.6, 11], [-2.0, 2.4, 9])} look={[0, 7, -60]} fov={52} bg="#FF6A2A">
    <Mountains sunset={lerp(f, 0, L * 0.6, 0.5, 1)} /><Toony who="alex" pos={[-0.7, 1.5, 0]} rotY={Math.PI} arms={[15, 15]} />
  </Stage>
  <Pop text="EL AZUL SE QUEDÓ POR EL CAMINO" at={8} y={200} size={66} color="#fff" />
  <Pop text="NARANJAS Y ROJOS" at={ev(k, 'naranjas7')} y={1540} size={90} color="#FF8A2A" rot={0} />
</>); };

// 8. Polvo o humo: aún más intenso
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [4, 4, 10], [-2, 3, 9])} look={[0, 3, -40]} fov={52} bg="#FF5A2A">
    <Mountains sunset={1} haze={lerp(f, ev(k, 'polvo8') - 6, ev(k, 'polvo8') + 10, 0, 1)} />
  </Stage>
  <Pop text="POLVO + HUMO = MÁS INTENSO" at={ev(k, 'polvo8')} y={200} size={72} color="#FFD43B" />
</>); };

// 9. Final épico + llamada a la acción
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Stage cam={L3(f, 0, L, [1.4, 2.6, 5.4], [0, 4, 14])} look={L3(f, 0, L, [0, 2.4, 0], [0, 6, -60])} fov={52} bg="#FF5A2A">
    <Mountains sunset={1} /><Toony who="alex" pos={[0, 1.5, 0]} rotY={Math.PI * 0.85} mouth={mo(k, f)} eyes="happy" arms={[15, 150 + Math.sin(f / 3) * 15]} />
  </Stage>
  <Pop text="UN VIAJE LARGUÍSIMO" at={ev(k, 'viaje9') - 6} y={200} size={90} color="#FFD43B" />
  <Pop text="¡SÍGUEME!" at={ev(k, 'sígueme9')} y={1560} size={120} color="#FFD43B" rot={0} />
</>); };

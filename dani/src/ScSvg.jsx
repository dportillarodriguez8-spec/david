import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Kid} from './Kid';
import {School, Hall, Stairs, Drums, Room, Rays} from './Bg';
import {NameTag, Notif, Grade, Stats, Poster, Ticket, Poll, Arrow, Pop} from './Ui';
import {Cam, W, Flash} from './Kit';

const H = makeHelpers(TL);
const G = 1760;
const yG = (s, g = G) => g - 800 * s;
const face = (x, s, g = G) => ({x: x + 200 * s, y: yG(s, g) + 230 * s});
const talk = (k, f, base = 'smile') => (H.mouth(k, f) > 0.22 ? (H.mouth(k, f) > 0.6 ? 'open' : 'o') : base);
const ev = (k, n) => H.ev(k, n);

// 0. «Ho-hola. Soy Leo.»
export const C0 = () => { const k = 0; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 2.1, ...face(260, 1.4)}, {t: L, s: 1.25, x: 540, y: 1000}]} bg="#6EC3F2">
    <W><School f={f} /></W>
    <Kid who="leo" x={260} y={yG(1.4)} s={1.4} f={f} arms="wave" eyes={f < 25 ? 'worried' : 'open'} mouth={talk(k, f, 'worried')} blush />
  </Cam>
  <NameTag name="LEO" at={ev(k, 'leo0')} y={170} />
</>); };

// 1. «Diecisiete años… segunda semana en un instituto nuevo.»
export const C1 = () => { const k = 1; const f = useCurrentFrame(); const L = H.sLen(k); const nv = ev(k, 'nuevo1'); return (<>
  <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1000}, {t: nv, s: 0.95, x: 540, y: 980}, {t: L, s: 0.9, x: 540, y: 960}]} bg="#6EC3F2">
    <W><School f={f + 60} /></W>
    <Kid who="leo" x={320} y={yG(1.1)} s={1.1} f={f} arms={f > nv ? 'shrug' : 'idle'} eyes={f > nv ? 'worried' : 'open'} mouth={talk(k, f, 'worried')} look={f > nv ? -0.6 : 0} />
  </Cam>
  <Pop text="17 AÑOS" at={ev(k, 'diecisiete1')} y={190} size={130} color="#FFD43B" />
  <Pop text="2ª SEMANA AQUÍ" at={nv} y={350} size={78} color="#fff" rot={3} />
</>); };

// 2. «Este chichón es de hoy: me caí por las escaleras…»
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const es = ev(k, 'escaleras2'); const fall = Math.min(1, Math.max(0, (f - es) / 8)); return (<>
  <Cam keys={[{t: 0, s: 2.0, ...face(300, 1.3)}, {t: es - 4, s: 1.7, ...face(300, 1.3)}, {t: es + 4, s: 0.95, x: 540, y: 1100}, {t: L, s: 1.0, x: 520, y: 1100}]} shake={f > es && f < es + 12 ? 14 : 0} bg="#E3D3B6">
    <W><Stairs /></W>
    {f < es ? <Kid who="leo" x={300} y={yG(1.3)} s={1.3} f={f} bump arms="face" eyes="tears" mouth={talk(k, f, 'worried')} />
      : <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `rotate(${80 * fall}deg)`, transformOrigin: '260px 1760px'}}><Kid who="leo" x={60} y={yG(1.0)} s={1.0} f={f} bump arms="cheer" eyes="closed" mouth="o" bob={false} /></div>}
  </Cam>
  {f >= es && f < es + 5 && <Flash />}
  {f >= ev(k, 'chichón2') && f < es && <Pop text="¡CHICHÓN!" at={ev(k, 'chichón2')} y={210} size={110} color="#F08A7A" rot={-6} />}
  {f >= es && <Pop text="¡PLOF!" at={es} y={260} size={170} color="#FFD43B" rot={8} />}
</>); };

// 3. «Ella es Nora. Mi vecina de toda la vida…»
export const C3 = () => { const k = 3; const f = useCurrentFrame(); const L = H.sLen(k); const un = ev(k, 'única3'); return (<>
  <Cam keys={[{t: 0, s: 1.7, ...face(330, 1.25)}, {t: un - 6, s: 1.45, ...face(330, 1.25)}, {t: un + 10, s: 0.9, x: 540, y: 1050}, {t: L, s: 0.95, x: 540, y: 1040}]} bg="#EADBC0">
    <W><Hall /></W>
    <Kid who="nora" x={330} y={yG(1.25)} s={1.25} f={f} arms={f > un ? 'wave' : 'idle'} eyes={f > un ? 'happy' : 'side'} mouth={f > un ? 'grin' : 'smile'} />
    {f > un && <Kid who="leo" x={-60} y={yG(1.05)} s={1.05} f={f} arms="hide" eyes="heart" mouth="grin" blush />}
  </Cam>
  <NameTag name="NORA" sub="(la vecina)" at={ev(k, 'nora3')} y={160} />
</>); };

// 4. «Y él es Bastian. Tiene un grupo de música y medio instituto lo sigue.»
export const C4 = () => { const k = 4; const f = useCurrentFrame(); const L = H.sLen(k); const mu = ev(k, 'música4'); return (<>
  <Cam keys={[{t: 0, s: 1.6, ...face(300, 1.3)}, {t: L, s: 1.1, x: 540, y: 1100, r: -2}]} bg="#FFD86B">
    <W><Rays f={f} c1="#7B4BC4" c2="#9A6AE0" /></W>
    <Kid who="bastian" x={300} y={yG(1.3)} s={1.3} f={f} arms={f > mu ? 'cheer' : 'hips'} eyes={f > mu ? 'happy' : 'side'} mouth={talk(k, f, 'grin')} />
  </Cam>
  <NameTag name="BASTIAN" icon="star" at={ev(k, 'bastian4')} y={160} />
  <Pop text="MEDIO INSTI LO SIGUE" at={mu + 8} y={330} size={74} color="#FFD43B" rot={-3} />
</>); };

// 5. «Hoy han colgado un cartel: concurso de talentos en treinta días.»
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 0.95, x: 540, y: 900}, {t: L, s: 1.08, x: 540, y: 820}]} bg="#EADBC0">
    <W><Hall board /></W>
    <Kid who="leo" x={420} y={yG(1.0) + 200} s={1.0} f={f} arms="idle" eyes="wide" mouth="o" look={0} flip />
  </Cam>
  <Poster at={ev(k, 'cartel5') - 4} />
</>); };

// 6. «¡Y el premio es un viaje a Londres para toda la clase!»
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.15, x: 540, y: 1150}, {t: L, s: 1.0, x: 540, y: 1100}]} shake={f > ev(k, 'londres6') && f < ev(k, 'londres6') + 10 ? 10 : 0} bg="#FFD86B">
    <W><Rays f={f} /></W>
    <Kid who="leo" x={290} y={yG(1.2, 1900)} s={1.2} f={f} arms="cheer" eyes="wide" mouth="open" />
  </Cam>
  <Ticket at={ev(k, 'londres6') - 6} />
</>); };

// 7. «Toco la batería desde los ocho años… pero si alguien me mira, me tiemblan hasta las baquetas.»
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const mi = ev(k, 'mira7'); const scared = f > mi; return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1100}, {t: mi, s: 1.05, x: 540, y: 1100}, {t: mi + 8, s: 1.6, ...face(340, 1.1, 1500)}, {t: L, s: 1.7, ...face(340, 1.1, 1500)}]} shake={scared ? 5 : 0} bg="#2A2440">
    <W><rect x={-400} y={-400} width={1880} height={2720} fill={scared ? '#3A2A50' : '#2A2440'} /><rect x={-400} y={1500} width={1880} height={900} fill="#4A3A5E" />
      {!scared && [0, 1, 2].map((i) => <circle key={i} cx={200 + i * 340} cy={260} r={160} fill="#FFD43B" opacity={0.12 + 0.06 * Math.sin(f / 4 + i)} />)}</W>
    <Kid who="leo" x={340 + (scared ? Math.sin(f * 3) * 6 : 0)} y={yG(1.1, 1500)} s={1.1} f={f} arms="drum" sticks eyes={scared ? 'worried' : 'happy'} mouth={scared ? 'worried' : 'grin'} />
    <W><Drums x={560} y={1520} s={1.05} f={f} hit={!scared} /></W>
  </Cam>
  {!scared && <Pop text="DESDE LOS 8" at={ev(k, 'batería7')} y={240} size={100} color="#FFD43B" />}
  {scared && <Pop text="* TIEMBLA *" at={ev(k, 'tiemblan7')} y={260} size={110} color="#5EC8F2" rot={Math.sin(f) * 4} />}
</>); };

// 8. «Mi madre dice que si vuelvo a suspender mates, la batería se va al trastero.»
export const C8 = () => { const k = 8; const f = useCurrentFrame(); const L = H.sLen(k); const sp_ = ev(k, 'suspender8'); return (<>
  <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1100}, {t: L, s: 1.12, x: 600, y: 1080}]} bg="#4C5A8E">
    <W><Room f={f} bed={false} /></W>
    <Kid who="mama" x={520} y={yG(1.25)} s={1.25} f={f} arms="point" eyes="open" mouth={talk(k, f, 'flat')} flip />
    <Kid who="leo" x={0} y={yG(1.05)} s={1.05} f={f} arms="phone" phone eyes="tears" mouth="worried" />
  </Cam>
  <Notif at={ev(k, 'madre8') - 4} from="Mamá" text="Como suspendas mates otra vez, la batería al trastero." />
  <Grade at={sp_} x={90} y={420} />
</>); };

// 9. «Treinta días para aprobar, perder el miedo… y ganarle a Bastian.»
export const C9 = () => { const k = 9; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.15, x: 400, y: 1200}, {t: L, s: 1.0, x: 400, y: 1160}]} bg="#4C5A8E">
    <W><Room f={f} /></W>
    <Kid who="leo" x={150} y={yG(1.0, 1500)} s={1.0} f={f} arms="pray" eyes={f > ev(k, 'bastian9') ? 'worried' : 'open'} mouth={talk(k, f, 'worried')} look={-0.3} />
  </Cam>
  <Stats at={4} y={200} rows={['MATES', 'VALOR', 'VS BASTIAN']} />
</>); };

// 10. «Vosotros decidís: ¿me apunto solo… o le pido a Nora que toque conmigo?»
export const C10 = () => { const k = 10; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.9, ...face(300, 1.3)}, {t: L, s: 1.6, ...face(300, 1.3)}]} bg="#F2B632">
    <W><Rays f={f} c1="#F2B632" c2="#F7C95A" /></W>
    <Kid who="leo" x={300} y={yG(1.3)} s={1.3} f={f} arms="pray" eyes={f > ev(k, 'nora10') ? 'heart' : 'open'} mouth={talk(k, f, 'smile')} blush={f > ev(k, 'nora10')} />
  </Cam>
  <Poll at={ev(k, 'solo10') - 6} a="ME APUNTO SOLO" b="TOCAR CON NORA" />
</>); };

// 11. «El comentario con más likes decide qué hago mañana.»
export const C11 = () => { const k = 11; const f = useCurrentFrame(); const L = H.sLen(k); return (<>
  <Cam keys={[{t: 0, s: 1.6, ...face(300, 1.3)}, {t: L, s: 1.35, ...face(300, 1.3)}]} bg="#5EC8F2">
    <W><School f={f} /></W>
    <Kid who="leo" x={300} y={yG(1.3)} s={1.3} f={f} arms={[10, 6, -20, -150]} eyes="open" mouth={talk(k, f, 'grin')} />
  </Cam>
  <Pop text="COMENTA A o B" at={ev(k, 'likes11')} y={240} size={104} color="#FFD43B" />
  <Arrow at={ev(k, 'likes11') + 6} y={1370} />
  <Pop text="CAPÍTULO 2 MAÑANA" at={ev(k, 'mañana11')} y={1660} size={70} color="#fff" rot={0} />
</>); };

import React from 'react';
import {useCurrentFrame, Img, staticFile} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {NameTag, Notif, Grade, Stats, Poll, Arrow, Pop, OUT} from './Ui';
import {Cam, Flash} from './Kit';

const H = makeHelpers(TL);
const ev = (k, n) => H.ev(k, n);
const K = 1080 / 768; // de píxeles de la ilustración (768×1376) a lienzo (1080×1935)
const P = (x, y, s = 1, r = 0) => ({x: x * K, y: y * K, s, r});
const Pic = ({n}) => <Img src={staticFile(`img/u${n}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1935}} />;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Fotograma clave de cámara, sin salirse nunca de la ilustración. */
const T = (t, p) => { const s = Math.max(1, p.s); return {t, ...p, s, x: clamp(p.x, 540 / s, 1080 - 540 / s), y: clamp(p.y, 960 / s, 1935 - 960 / s)}; };
const FULL = P(384, 688, 1);

// 0. «Ho-hola. Soy Leo.»
export const C0 = () => { const k = 0; const L = H.sLen(k); return (<>
  <Cam keys={[T(0, P(390, 560, 1.6)), T(L, P(390, 640, 1.2))]}><Pic n={1} /></Cam>
  <NameTag name="LEO" at={ev(k, 'leo0')} y={170} />
</>); };

// 1. «Diecisiete años… segunda semana en un instituto nuevo.»
export const C1 = () => { const k = 1; const L = H.sLen(k); const nv = ev(k, 'nuevo1'); return (<>
  <Cam keys={[T(0, P(384, 700, 1.05)), T(nv, P(384, 560, 1.3, -2)), T(L, P(384, 520, 1.38, -2))]}><Pic n={1} /></Cam>
  <Pop text="17 AÑOS" at={ev(k, 'diecisiete1')} y={170} size={140} color="#FFD43B" />
  <Pop text="2ª SEMANA AQUÍ" at={nv} y={340} size={80} color="#fff" rot={3} />
</>); };

// 2. «Y este chichón es de hoy: me caí por las escaleras delante de todo el mundo.»
export const C2 = () => { const k = 2; const f = useCurrentFrame(); const L = H.sLen(k); const es = ev(k, 'escaleras2'); return (<>
  <Cam keys={[T(0, P(400, 700, 2.0)), T(es - 2, P(400, 690, 1.75)), T(es + 6, FULL), T(L, P(384, 640, 1.08))]} shake={f > es && f < es + 12 ? 14 : 0}><Pic n={10} /></Cam>
  {f >= es && f < es + 5 && <Flash />}
  {f < es && <Pop text="¡CHICHÓN!" at={ev(k, 'chichón2')} y={190} size={120} color="#F08A7A" rot={-6} />}
  {f >= es && <Pop text="¡DELANTE DE TODOS!" at={es + 4} y={150} size={84} color="#FFD43B" rot={4} />}
</>); };

// 3. «Ella es Nora. Mi vecina de toda la vida… y la única que me habla aquí.»
export const C3 = () => { const k = 3; const L = H.sLen(k); const un = ev(k, 'única3'); return (<>
  <Cam keys={[T(0, P(260, 470, 1.9)), T(un - 4, P(270, 500, 1.7)), T(un + 12, P(520, 800, 1.45)), T(L, P(540, 800, 1.55))]}><Pic n={9} /></Cam>
  <NameTag name="NORA" sub="(la vecina)" at={ev(k, 'nora3')} y={160} />
</>); };

// 4. «Y él es Bastian. Tiene un grupo de música y medio instituto lo sigue.»
export const C4 = () => { const k = 4; const L = H.sLen(k); const mu = ev(k, 'música4'); return (<>
  <Cam keys={[T(0, P(350, 300, 1.9)), T(mu, P(360, 420, 1.5)), T(L, P(384, 700, 1.0))]}><Pic n={8} /></Cam>
  <NameTag name="BASTIAN" icon="star" at={ev(k, 'bastian4')} y={160} />
  <Pop text="MEDIO INSTI LO SIGUE" at={mu + 10} y={320} size={76} color="#FFD43B" rot={-3} />
</>); };

// 5. «Hoy han colgado un cartel: concurso de talentos en treinta días.»
export const C5 = () => { const k = 5; const f = useCurrentFrame(); const L = H.sLen(k); const ca = ev(k, 'cartel5'); const tr = ev(k, 'treinta5'); return (<>
  <Cam keys={[T(0, P(384, 700, 1.05)), T(ca + 6, P(345, 500, 1.55)), T(L, P(345, 480, 1.7))]}>
    <Pic n={7} />
    {f >= ca && <div style={{position: 'absolute', left: 330, top: 380, width: 310, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, color: '#fff', transform: `rotate(1deg) scale(${Math.min(1, (f - ca) / 6)})`}}>
      <div style={{fontSize: 40, color: '#FFD43B', letterSpacing: 2}}>CONCURSO DE</div>
      <div style={{fontSize: 66, lineHeight: 1, textShadow: OUT(4, '#4A1F80')}}>TALENTOS</div>
      {f >= tr && <div style={{fontSize: 40, marginTop: 30, background: '#fff', color: '#8E3BC4', borderRadius: 10, padding: '4px 0'}}>EN 30 DÍAS</div>}
    </div>}
  </Cam>
</>); };

// 6. «¡Y el premio es un viaje a Londres para toda la clase!»
export const C6 = () => { const k = 6; const f = useCurrentFrame(); const L = H.sLen(k); const lo = ev(k, 'londres6'); return (<>
  <Cam keys={[T(0, P(384, 760, 1.2)), T(L, P(384, 700, 1.02))]} shake={f > lo && f < lo + 10 ? 10 : 0}><Pic n={6} /></Cam>
  <Pop text="PREMIO:" at={lo - 8} y={120} size={70} color="#fff" rot={-3} />
  <Pop text="¡VIAJE A LONDRES!" at={lo} y={200} size={100} color="#E0262E" rot={-3} />
</>); };

// 7. «Toco la batería desde los ocho años… pero si alguien me mira, me tiemblan hasta las baquetas.»
export const C7 = () => { const k = 7; const f = useCurrentFrame(); const L = H.sLen(k); const mi = ev(k, 'mira7'); const sc = f > mi; return (<>
  <Cam keys={[T(0, P(380, 1020, 2.1)), T(mi - 2, P(400, 1000, 1.9)), T(mi + 10, P(140, 620, 2.0)), T(L, P(140, 600, 2.3))]} shake={sc ? 6 : 0}><Pic n={5} /></Cam>
  {!sc && <Pop text="DESDE LOS 8" at={ev(k, 'batería7')} y={200} size={110} color="#FFD43B" />}
  {sc && <Pop text="* ME TIEMBLA TODO *" at={ev(k, 'tiemblan7')} y={220} size={84} color="#5EC8F2" rot={Math.sin(f) * 4} />}
</>); };

// 8. «Y mi madre dice que si vuelvo a suspender mates, la batería se va al trastero.»
export const C8 = () => { const k = 8; const L = H.sLen(k); const ma = ev(k, 'madre8'); const su = ev(k, 'suspender8'); return (<>
  <Cam keys={[T(0, P(480, 870, 1.8)), T(ma, P(470, 820, 1.5)), T(su + 6, P(300, 500, 1.15)), T(L, P(330, 560, 1.2))]}><Pic n={4} /></Cam>
  <Notif at={ma - 4} from="Mamá" text="Como suspendas mates otra vez, la batería al trastero." />
  <Grade at={su} x={640} y={760} />
</>); };

// 9. «Treinta días para aprobar, perder el miedo… y ganarle a Bastian.»
export const C9 = () => { const k = 9; const L = H.sLen(k); return (<>
  <Cam keys={[T(0, P(384, 760, 1.05)), T(L, P(330, 820, 1.25))]}><Pic n={3} /></Cam>
  <Stats at={4} y={200} rows={['MATES', 'VALOR', 'VS BASTIAN']} />
</>); };

// 10. «Vosotros decidís: ¿me apunto solo… o le pido a Nora que toque conmigo?»
export const C10 = () => { const k = 10; const L = H.sLen(k); return (<>
  <Cam keys={[T(0, P(384, 688, 1.0)), T(L, P(384, 640, 1.08))]}><Pic n={2} /></Cam>
  <Poll at={ev(k, 'solo10') - 6} a="ME APUNTO SOLO" b="TOCAR CON NORA" />
</>); };

// 11. «El comentario con más likes decide qué hago mañana.»
export const C11 = () => { const k = 11; const L = H.sLen(k); return (<>
  <Cam keys={[T(0, P(400, 700, 1.25)), T(L, P(400, 640, 1.45))]}><Pic n={1} /></Cam>
  <Pop text="COMENTA A o B" at={ev(k, 'likes11')} y={200} size={110} color="#FFD43B" />
  <Arrow at={ev(k, 'likes11') + 6} y={1370} />
  <Pop text="CAPÍTULO 2 MAÑANA" at={ev(k, 'mañana11')} y={1660} size={70} color="#fff" rot={0} />
</>); };

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Toon} from './Toon';
import {JungleBG, Sky, Tree, Hut, Bush, River, Ground} from './World';
import {LogJam, Fish, Arrow, Monkey} from './World2';
import {Cam, World, Banner, Sparkles, Qs} from './Kit';
import {H, talkMouth} from './Shots1';

const G = 1700; const yOf = (s) => G - 490 * s;
const Forest = ({f}) => (<><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#4C8F52" /></>);
const Jam = ({f, out = 0, water = 1, divert = 0}) => (
  <World>
    <Forest f={f} />
    {[-160, 1200].map((x, i) => <Tree key={i} x={x} y={1100} s={1.1} f={f} dark />)}
    <River f={f} y={1000} h={500} level={water} flow={0.3 + out} />
    <LogJam x={540} y={1250} s={1.25} out={out} f={f} />
    {divert > 0 && [0, 1, 2].map((i) => <g key={i} opacity={divert}><Arrow x={200 + ((f * 4 + i * 120) % 360)} y={1080 - i * 40} rot={-160} s={0.8} /></g>)}
    <Ground y={1500} />
  </World>
);

// 11. Siguen la orilla entre árboles gigantes (paneo)
export const P11 = () => {
  const f = useCurrentFrame(); const k = 11; const L = H.sLen(k); const s = 0.85;
  const wx = 200 + (f / L) * 500;
  return (
    <Cam keys={[{t: 0, s: 1.05, x: 360, y: 1240}, {t: L, s: 1.05, x: 760, y: 1240}]}>
      <World><Forest f={f} />{[-100, 380, 860, 1340].map((x, i) => <Tree key={i} x={x} y={1500} s={1.35} f={f} dark={i % 2 === 1} />)}<River f={f} y={1060} h={420} level={0.5} /><Ground y={1500} /><Monkey x={420} y={700} s={0.9} f={f} /></World>
      <Toon who="inaya" x={wx} y={yOf(s)} s={s} f={f} walk={1} eyes="dot" mouth="smile" look={1} />
      <Toon who="ayru" x={wx + 220} y={yOf(s)} s={s} f={f + 10} walk={1} eyes="dot" mouth="flat" look={1} />
    </Cam>
  );
};
// 12. "Y entonces lo vieron" (primer plano de los dos, zoom rápido)
export const P12 = () => {
  const f = useCurrentFrame(); const k = 12; const L = H.sLen(k); const s = 1.3;
  return (
    <Cam keys={[{t: 0, s: 1.2, x: 540, y: 1250}, {t: 6, s: 1.75, x: 540, y: yOf(s) + 130}, {t: L, s: 1.8, x: 540, y: yOf(s) + 130}]}>
      <World><Forest f={f} /><Tree x={980} y={1500} s={1.2} f={f} /><Ground y={1500} /></World>
      <Toon who="inaya" x={140} y={yOf(s)} s={s} f={f} eyes="wide" mouth="o" />
      <Toon who="ayru" x={550} y={yOf(s)} s={s} f={f} eyes="wide" mouth="o" />
    </Cam>
  );
};
// 13. La barrera de troncos (zoom out desde el obstáculo)
export const P13 = () => {
  const f = useCurrentFrame(); const k = 13; const L = H.sLen(k);
  return (<>
    <Cam keys={[{t: 0, s: 2.2, x: 540, y: 1180}, {t: 24, s: 1.0, x: 540, y: 1000}, {t: L, s: 1.08, x: 540, y: 1100}]}>
      <Jam f={f} water={1} />
    </Cam>
    <Banner top="UNA BARRERA" sub="DE TRONCOS" at={20} />
  </>);
};
// 14. El agua busca otro camino; los tres lo observan
export const P14 = () => {
  const f = useCurrentFrame(); const k = 14; const L = H.sLen(k); const s = 0.8;
  return (
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1240}, {t: L * 0.5, s: 1.05, x: 540, y: 1240}, {t: L * 0.5 + 6, s: 1.6, x: 540, y: yOf(s) + 140}, {t: L, s: 1.65, x: 540, y: yOf(s) + 140}]}>
      <Jam f={f} water={1} divert={Math.min(1, f / 20)} />
      <Toon who="ayru" x={130} y={yOf(s)} s={s} f={f} eyes="worried" mouth="o" look={1} />
      <Toon who="inaya" x={420} y={yOf(s)} s={s} f={f} eyes="worried" mouth="flat" />
      <Toon who="tamu" x={710} y={yOf(s)} s={s} f={f} eyes="dot" mouth="flat" look={-1} />
    </Cam>
  );
};
// 15. Toda la comunidad se pone manos a la obra
export const P15 = () => {
  const f = useCurrentFrame(); const k = 15; const L = H.sLen(k);
  const ppl = [['v1', -40, 0.75], ['inaya', 160, 0.8], ['ayru', 380, 0.85], ['tamu', 600, 0.8], ['v2', 800, 0.75]];
  return (<>
    <Cam keys={[{t: 0, s: 1.4, x: 540, y: 1300}, {t: 10, s: 1.0, x: 540, y: 1180}, {t: L, s: 1.06, x: 540, y: 1200}]}>
      <World><JungleBG f={f} level={0.45} /></World>
      {ppl.map(([w, x, s], i) => <Toon key={w} who={w} x={x} y={yOf(s)} s={s} f={f + i * 15} eyes="happy" mouth="grin" armL={150 + Math.sin(f / 5 + i) * 10} armR={150 + Math.cos(f / 5 + i) * 10} />)}
    </Cam>
    <Banner top="¡TODOS" sub="JUNTOS!" at={4} />
  </>);
};
// 16. Desde la orilla, con cuerdas, apartan los troncos uno a uno
export const P16 = () => {
  const f = useCurrentFrame(); const k = 16; const L = H.sLen(k); const out = Math.min(0.85, f / L); const s = 0.8;
  return (
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1240}, {t: L * 0.4, s: 1.05, x: 540, y: 1240}, {t: L * 0.4 + 6, s: 1.7, x: 360, y: yOf(s) + 220}, {t: L * 0.75, s: 1.7, x: 360, y: yOf(s) + 220}, {t: L * 0.75 + 6, s: 1.0, x: 540, y: 1240}, {t: L, s: 1.04, x: 540, y: 1240}]}>
      <Jam f={f} out={out} water={1} />
      {[['v1', 60], ['ayru', 300], ['v3', 540]].map(([w, x], i) => <Toon key={w} who={w} x={x} y={yOf(s)} s={s} f={f + i * 11} eyes="closed" mouth="flat" armR={100 + Math.sin(f / 4 + i) * 12} armL={20} prop="rope" flip />)}
    </Cam>
  );
};
// 17. ¡El agua empieza a moverse!
export const P17 = () => {
  const f = useCurrentFrame(); const k = 17; const L = H.sLen(k); const mov = H.ev(k, 'moverse'); const s = 1.25;
  const face = {x: 355 + 150 * s, y: yOf(s) + 130 * s};
  return (
    <Cam keys={[{t: 0, s: 1.05, x: 540, y: 1240}, {t: mov, s: 1.0, x: 540, y: 1240}, {t: mov + 6, s: 1.9, x: face.x, y: face.y}, {t: L, s: 1.95, x: face.x, y: face.y}]}>
      <World><Forest f={f} /><River f={f} y={1000} h={500} level={1} flow={f < mov ? 0.3 : 2.5} /><LogJam x={540} y={1250} s={1.25} out={1} f={f} />
        {f > mov && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={200 + i * 170} cy={1180 - ((f - mov) * 6 + i * 30) % 120} r={14} fill="#fff" stroke="#1B1B1B" strokeWidth={4} />)}<Ground y={1500} /></World>
      <Toon who="ayru" x={355} y={yOf(s)} s={s} f={f} eyes={f < mov ? 'open' : 'happy'} mouth={f < mov ? 'o' : 'grin'} armL={f < mov ? 15 : 150} armR={f < mov ? 15 : 150} />
    </Cam>
  );
};
// 18. El río recupera su cauce (días que pasan, peces que vuelven)
export const P18 = () => {
  const f = useCurrentFrame(); const k = 18; const L = H.sLen(k); const nat = H.ev(k, 'natural');
  const level = 0.45 + Math.min(1, f / (L * 0.7)) * 0.55;
  return (<>
    <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1250}, {t: L, s: 1.0, x: 540, y: 1100}]}>
      <World><JungleBG f={f} level={level} flow={1.5} />
        <g transform={`translate(540 ${300}) rotate(${(f / L) * 540})`}><circle cx={0} cy={-170} r={40} fill="#FFD43B" stroke="#1B1B1B" strokeWidth={5} /><path d="M0 170 m-34 0 a34 34 0 1 0 50 -30 a28 28 0 1 1 -50 30" fill="#FFF3C4" stroke="#1B1B1B" strokeWidth={5} /></g>
        {[0, 1, 2].map((i) => <Fish key={i} x={260 + i * 280} y={1300} s={0.8} jump={((f + i * 25) % 60) / 60} color={['#F2A33A', '#E8553E', '#F2C23A'][i]} />)}
      </World>
    </Cam>
    <Banner top="EL RÍO VUELVE" sub="A SU CAUCE" at={nat - 20} />
  </>);
};
// 19. Plano general del poblado y acercamiento a Ayru
export const P19 = () => {
  const f = useCurrentFrame(); const k = 19; const L = H.sLen(k);
  return (
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 960}, {t: L, s: 1.6, x: 560 + 150 * 0.6, y: yOf(0.6) + 120}]}>
      <World><JungleBG f={f} /><Monkey x={140} y={600} s={0.8} f={f} /></World>
      <Toon who="ayru" x={560} y={yOf(0.6)} s={0.6} f={f} eyes="dot" mouth="smile" look={-1} />
    </Cam>
  );
};
// 20. Final: "la naturaleza siempre avisa"
export const P20 = () => {
  const f = useCurrentFrame(); const k = 20; const L = H.sLen(k); const s = 1.5, x = 315, y = yOf(s);
  return (<>
    <Cam keys={[{t: 0, s: 1.25, x: x + 150 * s, y: y + 200 * s}, {t: L, s: 1.4, x: x + 150 * s, y: y + 160 * s}]}>
      <World><JungleBG f={f} /></World>
      <Toon who="ayru" x={x} y={y} s={s} f={f} eyes="happy" mouth="smile" armR={30} />
    </Cam>
    <Sparkles x={200} y={500} w={700} h={400} n={8} />
    <Banner top="LA NATURALEZA" sub="SIEMPRE AVISA" at={H.ev(k, 'escucharla') - 30} />
  </>);
};

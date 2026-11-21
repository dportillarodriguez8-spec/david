import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Toon} from './Toon';
import {JungleBG, Sky, Tree, Hut, Bush, River, Ground} from './World';
import {Monkey} from './World2';
import {Cam, World, Title, Tag, Banner, Qs} from './Kit';

export const H = makeHelpers(TL);
const G = 1700; // línea de los pies
const yOf = (s) => G - 490 * s;
export const talkMouth = (k, f, base = 'smile') => (H.mouth(k, f) > 0.25 ? 'open' : base);

// 0. Introducción: selva, río y poblado; zoom progresivo hasta Ayru
export const P0 = () => {
  const f = useCurrentFrame(); const k = 0; const L = H.sLen(k); const ex = H.ev(k, 'extrano');
  return (<>
    <Cam keys={[{t: 0, s: 1, x: 540, y: 960}, {t: L, s: 1.45, x: 600, y: 1330}]}>
      <World><JungleBG f={f} /><Monkey x={940} y={560} s={0.8} f={f} /></World>
      <Toon who="ayru" x={500} y={yOf(0.6)} s={0.6} f={f} eyes={f < ex ? 'dot' : 'open'} mouth={f < ex ? 'smile' : 'o'} look={-1} />
      <Qs x={520} y={1260} at={ex} />
    </Cam>
    <Title lines={['LA TRIBU DEL AMAZONAS', 'QUE DESCUBRIÓ ALGO', 'EXTRAÑO EN EL RÍO']} top={130} size={78} />
  </>);
};
// 1. Ayru (presentación, plano medio + zoom rápido a la cara)
export const P1 = () => {
  const f = useCurrentFrame(); const k = 1; const L = H.sLen(k); const s = 1.5, x = 315, y = yOf(s);
  return (<>
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1240}, {t: L * 0.55, s: 1.06, x: 540, y: 1240}, {t: L * 0.55 + 8, s: 1.55, x: x + 150 * s, y: y + 130 * s}, {t: L, s: 1.6, x: x + 150 * s, y: y + 130 * s}]}>
      <World><JungleBG f={f} huts={false} /><Bush x={880} y={1560} s={1.3} /></World>
      <Toon who="ayru" x={x} y={y} s={s} f={f} eyes="happy" mouth={talkMouth(k, f)} armR={30} />
    </Cam>
    <Tag text="AYRU" />
  </>);
};
// 2. Inaya, la exploradora
export const P2 = () => {
  const f = useCurrentFrame(); const k = 2; const L = H.sLen(k); const s = 1.5, x = 315, y = yOf(s);
  return (<>
    <Cam keys={[{t: 0, s: 1.25, x: 540, y: 1300}, {t: 10, s: 1.0, x: 540, y: 1240}, {t: L, s: 1.08, x: 540, y: 1200}]}>
      <World><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#5A9E5E" /><Tree x={150} y={1520} s={1.1} f={f} /><Tree x={950} y={1520} s={1.2} f={f} /><Ground y={1500} /><Bush x={900} y={1560} s={1.1} /></World>
      <Toon who="inaya" x={x} y={y} s={s} f={f} eyes="dot" mouth="smile" armR={150} armL={10} look={1} />
    </Cam>
    <Tag text="INAYA · EXPLORADORA" />
  </>);
};
// 3. El abuelo Tamu junto a su casa
export const P3 = () => {
  const f = useCurrentFrame(); const k = 3; const L = H.sLen(k); const s = 1.45, x = 340, y = yOf(s);
  return (<>
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1100}, {t: L, s: 1.1, x: 560, y: 1200}]}>
      <World><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#5A9E5E" /><Tree x={980} y={1520} s={1.1} f={f} /><Hut x={150} y={1500} s={1.1} /><Ground y={1500} /></World>
      <Toon who="tamu" x={x} y={y} s={s} f={f} eyes="happy" mouth="smile" armR={20} />
    </Cam>
    <Tag text="ABUELO TAMU" />
  </>);
};
// 4. Ayru ve algo raro (primer plano + ???)
export const P4 = () => {
  const f = useCurrentFrame(); const k = 4; const L = H.sLen(k); const raro = H.ev(k, 'raro'); const s = 1.5, x = 315, y = yOf(s);
  const face = {x: x + 150 * s, y: y + 130 * s};
  return (
    <Cam keys={[{t: 0, s: 1.3, x: 540, y: 1250}, {t: raro - 4, s: 1.35, x: 540, y: 1250}, {t: raro + 4, s: 2.0, x: face.x, y: face.y - 20}, {t: L, s: 2.05, x: face.x, y: face.y - 20}]}>
      <World><JungleBG f={f} huts={false} /></World>
      <Toon who="ayru" x={x} y={y} s={s} f={f} eyes={f < raro ? 'dot' : 'wide'} mouth={f < raro ? 'flat' : 'o'} look={-1} />
      <Qs x={x + 70} y={y - 140} at={raro} />
    </Cam>
  );
};
// 5. El río cada día más bajo
export const P5 = () => {
  const f = useCurrentFrame(); const k = 5; const L = H.sLen(k); const bajo = H.ev(k, 'bajo'); const pie = H.ev(k, 'piedras');
  const level = 1 - Math.min(1, Math.max(0, (f - 10) / (pie - 10))) * 0.65;
  return (<>
    <Cam keys={[{t: 0, s: 1.6, x: 540, y: 1280}, {t: 14, s: 1.0, x: 540, y: 1240}, {t: pie, s: 1.05, x: 540, y: 1200}, {t: pie + 8, s: 1.7, x: 420, y: 1350}, {t: L, s: 1.75, x: 420, y: 1350}]}>
      <World><JungleBG f={f} level={level} riverY={1060} /></World>
      <Toon who="v1" x={-10} y={yOf(0.85)} s={0.85} f={f} eyes="worried" mouth="sad" look={1} />
      <Toon who="v2" x={820} y={yOf(0.8)} s={0.8} f={f} eyes="worried" mouth="o" look={-1} />
    </Cam>
    <Banner top="EL RÍO" sub="CADA DÍA MÁS BAJO" at={bajo - 4} />
  </>);
};
// 6. Río arriba, la selva se inunda
export const P6 = () => {
  const f = useCurrentFrame(); const k = 6; const L = H.sLen(k); const inu = H.ev(k, 'inundando');
  const wl = 1560 - Math.min(1, Math.max(0, (f - inu + 10) / 50)) * 260;
  return (<>
    <Cam keys={[{t: 0, s: 1.0, x: 540, y: 1280}, {t: L, s: 1.12, x: 540, y: 1380}]}>
      <World>
        <Sky f={f} />
        <path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#4C8F52" />
        {[0, 300, 620, 920].map((x, i) => <Tree key={i} x={x} y={1560} s={1.0} f={f} dark={i % 2 === 0} />)}
        <Ground y={1560} color="#6FA54F" />
        <path d={`M-400 ${wl} ${Array.from({length: 40}).map((_, i) => `L${-400 + i * 50} ${wl + Math.sin(i + f / 8) * 8}`).join(' ')} L1480 2400 L-400 2400 Z`} fill="#4FA9C9" opacity={0.92} stroke="#1B1B1B" strokeWidth={5} />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${100 + i * 170} ${wl + 60 + (i % 2) * 60} l60 0`} stroke="#BDE7F3" strokeWidth={6} strokeLinecap="round" />)}
      </World>
    </Cam>
    <Banner top="¡INUNDACIÓN!" sub="RÍO ARRIBA" at={inu - 2} />
  </>);
};
// 7. Los vecinos, preocupados (cambios bruscos de encuadre entre caras)
export const P7 = () => {
  const f = useCurrentFrame(); const k = 7; const L = H.sLen(k);
  const ppl = [['v1', 40], ['v3', 390], ['v2', 740]]; const s = 0.95, y = yOf(s);
  const face = (x) => ({x: x + 150 * s, y: y + 125 * s});
  const step = Math.floor(f / Math.max(1, L / 4));
  const foc = step === 0 ? {s: 1, x: 540, y: 1250} : {s: 1.9, ...face(ppl[(step - 1) % 3][1])};
  return (
    <Cam keys={[{t: 0, ...foc}, {t: 1, ...foc}]}>
      <World><JungleBG f={f} level={0.4} /></World>
      {ppl.map(([w, x], i) => <Toon key={w} who={w} x={x} y={y} s={s} f={f + i * 30} eyes="worried" mouth={i === 1 ? 'o' : 'sad'} />)}
      <Qs x={430} y={y - 150} at={0} />
    </Cam>
  );
};
// 8. Ayru corre hacia el abuelo
export const P8 = () => {
  const f = useCurrentFrame(); const k = 8; const L = H.sLen(k); const s = 1.0;
  const ax = -200 + Math.min(1, f / (L * 0.8)) * 480;
  return (
    <Cam keys={[{t: 0, s: 1.1, x: 300, y: 1250}, {t: L, s: 1.1, x: 640, y: 1250}]}>
      <World><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#5A9E5E" /><Hut x={980} y={1500} s={1.0} /><Tree x={-100} y={1520} s={1.0} f={f} /><Ground y={1500} /></World>
      <Toon who="ayru" x={ax} y={yOf(s)} s={s} f={f} eyes="open" mouth="open" walk={f < L * 0.8 ? 1 : 0} armL={30} armR={30} look={1} />
      <Toon who="tamu" x={620} y={yOf(s)} s={s} f={f} eyes="dot" mouth="flat" look={-1} />
    </Cam>
  );
};
// 9. El anciano escucha… y señala la selva (zoom out para revelar)
export const P9 = () => {
  const f = useCurrentFrame(); const k = 9; const L = H.sLen(k); const sen = H.ev(k, 'senalo'); const s = 1.05;
  return (
    <Cam keys={[{t: 0, s: 1.7, x: 300 + 150 * s, y: yOf(s) + 130 * s}, {t: sen - 6, s: 1.75, x: 300 + 150 * s, y: yOf(s) + 130 * s}, {t: sen + 10, s: 0.95, x: 560, y: 1240}, {t: L, s: 1.05, x: 700, y: 1100}]}>
      <World><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#4C8F52" />{[760, 1020, 1280].map((x, i) => <Tree key={i} x={x} y={1500} s={1.1} f={f} dark />)}<Ground y={1500} /></World>
      <Toon who="ayru" x={0} y={yOf(0.9)} s={0.9} f={f} eyes="open" mouth="flat" look={1} />
      <Toon who="tamu" x={300} y={yOf(s)} s={s} f={f} eyes={f < sen ? 'closed' : 'dot'} mouth="flat" armL={f < sen ? 10 : 115} look={1} flip />
    </Cam>
  );
};
// 10. "Algo le corta el paso" (primer plano del anciano hablando)
export const P10 = () => {
  const f = useCurrentFrame(); const k = 10; const L = H.sLen(k); const s = 1.5, x = 315, y = yOf(s);
  return (<>
    <Cam keys={[{t: 0, s: 1.5, x: x + 150 * s, y: y + 170 * s}, {t: L, s: 1.7, x: x + 150 * s, y: y + 140 * s}]}>
      <World><Sky f={f} /><path d="M-400 760 Q300 620 1480 740 L1480 1500 L-400 1500 Z" fill="#5A9E5E" /><Hut x={160} y={1500} s={1} /><Ground y={1500} /></World>
      <Toon who="tamu" x={x} y={y} s={s} f={f} eyes="dot" mouth={talkMouth(k, f, 'flat')} armR={40} />
    </Cam>
    <Banner top="ALGO LE CORTA" sub="EL PASO" at={H.ev(k, 'paso') - 10} y={120} />
  </>);
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from '../timeline.json';
import {makeHelpers} from '../../../shared/src/helpers';
import {Egg} from './Egg';
import {PDefs, SkyP, TreeP, HutP, RiverP, GroundP, JungleP, LeafFrame} from './Scenery';
import {Sunburst, PopText, SplashLabel, DripTitle, RedPoster, StatTag} from './Fx';
import {Cam, World, Title, Qs} from '../Kit';

export const H = makeHelpers(TL);
export const yE = (s) => 1640 - 680 * s;
export const face = (x, s) => ({x: x + 200 * s, y: yE(s) + 190 * s});
export const talk = (k, f, base = 'smile') => (H.mouth(k, f) > 0.25 ? 'open' : base);
/** Dos ángulos por frase: corte seco a mitad (o en `cut`). */
export const Two = ({k, A, B, cut}) => { const f = useCurrentFrame(); const c = cut ?? Math.round(H.sLen(k) / 2); return f < c ? <A f={f} /> : <B f={f - c} g={f} />; };
const L2 = (k) => Math.round(H.sLen(k) / 2);
export const Forest = ({f, warm = true}) => (<><PDefs /><SkyP warm={warm} /><path d="M-600 900 Q-200 760 200 840 Q600 720 1000 830 Q1400 760 1700 860 L1700 1600 L-600 1600 Z" fill="url(#pHill)" /></>);

export const Q0 = () => <Two k={0} cut={H.ev(0, 'extrano') - 30}
  A={({f}) => (<><Cam keys={[{t: 0, s: 1, x: 540, y: 1000}, {t: 120, s: 1.25, x: 560, y: 1150}]}><World><JungleP f={f} /></World></Cam><LeafFrame f={f} /><Title lines={['LA TRIBU DEL AMAZONAS', 'QUE DESCUBRIÓ ALGO', 'EXTRAÑO EN EL RÍO']} top={150} size={76} /></>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 2.4, x: 540, y: 1300}, {t: 60, s: 2.7, x: 540, y: 1300}]}><World><JungleP f={f} flow={0.3} /></World></Cam><DripTitle text="ALGO EXTRAÑO" at={10} y={420} /></>)} />;

export const Q1 = () => <Two k={1}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.05, x: 540, y: 1250}, {t: L2(1), s: 1.15, x: 540, y: 1200}]}><World><JungleP f={f} huts={false} /></World><Egg who="ayru" x={340} y={yE(1.2)} s={1.2} f={f} eyes="happy" mouth={talk(1, f)} /></Cam>)}
  B={({f, g}) => (<><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 80, s: 1.08, x: 540, y: 1150}]}><World><JungleP f={g} huts={false} /></World></Cam><Egg who="ayru" back x={-260} y={980} s={2.4} f={g} blur={1.5} /></>)} />;

export const Q2 = () => <Two k={2}
  A={({f}) => (<><Cam keys={[{t: 0, s: 1.15, x: 540, y: 1400}, {t: 60, s: 1.05, x: 540, y: 1300}]}><World><Forest f={f} />{[-80, 1080].map((x, i) => <TreeP key={i} x={x} y={1660} s={1.2} f={f} />)}<GroundP y={1600} /></World><Egg who="inaya" x={330} y={yE(1.25)} s={1.25} f={f} eyes="dot" mouth="grin" pose="arms-up" /></Cam><SplashLabel text="EXPLORADORA" at={8} x={170} y={420} color="#F2A33A" /></>)}
  B={({f, g}) => (<Cam keys={[{t: 0, s: 2.6, ...face(330, 1.25)}, {t: 60, s: 2.75, ...face(330, 1.25)}]}><World><Forest f={g} /><TreeP x={-80} y={1660} s={1.2} f={g} /><GroundP y={1600} /></World><Egg who="inaya" x={330} y={yE(1.25)} s={1.25} f={g} eyes="happy" mouth={talk(2, g + L2(2))} /></Cam>)} />;

export const Q3 = () => <Two k={3}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: L2(3), s: 1.08, x: 520, y: 1250}]}><World><Forest f={f} /><HutP x={220} y={1600} s={1.15} /><GroundP y={1600} /></World><Egg who="tamu" x={440} y={yE(1.2)} s={1.2} f={f} eyes="closed" mouth="smile" /></Cam>)}
  B={({f}) => (<><Sunburst /><Egg who="tamu" x={240} y={yE(1.5) - 120} s={1.5} f={f} eyes="happy" mouth={talk(3, f + L2(3))} /><PopText text="EL SABIO" at={2} y={200} color="#FFD43B" /></>)} />;

export const Q4 = () => <Two k={4} cut={H.ev(4, 'raro') - 2}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.6, ...face(340, 1.2)}, {t: 40, s: 1.7, ...face(340, 1.2)}]}><World><JungleP f={f} huts={false} /></World><Egg who="ayru" x={340} y={yE(1.2)} s={1.2} f={f} eyes="dot" mouth="flat" look={-0.5} /></Cam>)}
  B={({f, g}) => (<Cam keys={[{t: 0, s: 3.6, x: face(340, 1.2).x, y: face(340, 1.2).y - 20}, {t: 50, s: 3.8, x: face(340, 1.2).x, y: face(340, 1.2).y - 20}]}><World><JungleP f={g} huts={false} /></World><Egg who="ayru" x={340} y={yE(1.2)} s={1.2} f={g} eyes="wide" mouth="o" /><Qs x={480} y={yE(1.2) + 10} at={2} /></Cam>)} />;

export const Q5 = () => <Two k={5} cut={H.ev(5, 'piedras') - 8}
  A={({f}) => { const lv = 1 - Math.min(1, f / 70) * 0.6; return (<Cam keys={[{t: 0, s: 1.4, x: 540, y: 1350}, {t: 20, s: 1.0, x: 540, y: 1200}, {t: 90, s: 1.05, x: 540, y: 1200}]}><World><JungleP f={f} level={lv} flow={0.6} /></World><Egg who="v1" x={-40} y={yE(0.9)} s={0.9} f={f} eyes="sad" mouth="sad" look={1} /></Cam>); }}
  B={({f, g}) => (<><Cam keys={[{t: 0, s: 1.9, x: 520, y: 1380}, {t: 60, s: 2.0, x: 520, y: 1380}]}><World><JungleP f={g} level={0.4} flow={0.4} /></World></Cam><Egg who="ayru" back x={560} y={1050} s={2.2} f={g} blur={1.5} /><StatTag label="NIVEL" value="BAJO" at={4} y={380} /></>)} />;

export const Q6 = () => <Two k={6} cut={H.ev(6, 'inundando') - 14}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.0, x: 540, y: 1150}, {t: 60, s: 1.1, x: 600, y: 1100}]}><World><Forest f={f} />{[0, 330, 660, 990].map((x, i) => <TreeP key={i} x={x} y={1660} s={1.0} f={f} dark={i % 2 === 0} />)}<GroundP y={1620} /></World></Cam>)}
  B={({f}) => { const wl = 1640 - Math.min(1, f / 40) * 300; return (<><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: 80, s: 1.12, x: 540, y: 1300}]}><World><Forest f={f} />{[0, 330, 660, 990].map((x, i) => <TreeP key={i} x={x} y={1660} s={1.0} f={f} dark={i % 2 === 0} />)}<GroundP y={1620} /><path d={`M-600 ${wl} ${Array.from({length: 50}).map((_, i) => `L${-600 + i * 50} ${wl + Math.sin(i + f / 8) * 9}`).join(' ')} L1700 2600 L-600 2600 Z`} fill="url(#pWater)" opacity={0.92} stroke="#20232A" strokeWidth={6} /></World></Cam><DripTitle text="¡INUNDACIÓN!" at={6} y={220} /></>); }} />;

export const Q7 = () => <Two k={7}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.0, x: 540, y: 1280}, {t: 30, s: 1.05, x: 540, y: 1280}]}><World><JungleP f={f} level={0.4} /></World>{[['v1', 0], ['v3', 340], ['v2', 680]].map(([w, x], i) => <Egg key={w} who={w} x={x} y={yE(1.0)} s={1.0} f={f + i * 20} eyes="sad" mouth={i === 1 ? 'o' : 'sad'} pose="worried" />)}</Cam>)}
  B={({f}) => (<RedPoster><svg width={1080} height={1920} style={{position: 'absolute'}} /><div style={{position: 'absolute', left: 140, top: 640, filter: 'grayscale(1) contrast(1.6)'}}><Egg who="v3" x={0} y={0} s={1.6} f={f} eyes="sad" mouth="o" pose="worried" /></div><StatTag label="MISTERIO" value="10/10" at={2} y={300} /></RedPoster>)} />;

export const Q8 = () => <Two k={8}
  A={({f}) => { const ax = -300 + f * 10; return (<Cam keys={[{t: 0, s: 1.0, x: 400, y: 1250}, {t: 40, s: 1.0, x: 640, y: 1250}]}><World><Forest f={f} /><HutP x={920} y={1600} s={1.0} /><TreeP x={-200} y={1660} s={1.1} f={f} /><GroundP y={1600} /></World><Egg who="ayru" x={ax} y={yE(1.0)} s={1.0} f={f} eyes="wide" mouth="open" pose="walk" look={1} /></Cam>); }}
  B={({f}) => (<><Cam keys={[{t: 0, s: 2.2, ...face(340, 1.1)}, {t: 40, s: 2.3, ...face(340, 1.1)}]}><World><Forest f={f} /><GroundP y={1600} /></World><Egg who="ayru" x={340} y={yE(1.1)} s={1.1} f={f} eyes="wide" mouth="open" pose="walk" look={1} /></Cam><LeafFrame f={f} side="right" /></>)} />;

export const Q9 = () => <Two k={9} cut={H.ev(9, 'senalo') - 6}
  A={({f}) => (<><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1250}, {t: 70, s: 1.06, x: 560, y: 1250}]}><World><Forest f={f} /><HutP x={760} y={1600} s={1.0} /><GroundP y={1600} /></World><Egg who="tamu" x={420} y={yE(1.15)} s={1.15} f={f} eyes="closed" mouth="flat" /></Cam><Egg who="ayru" back x={-300} y={1000} s={2.3} f={f} blur={1.5} /></>)}
  B={({f}) => (<Cam keys={[{t: 0, s: 1.6, ...face(220, 1.1)}, {t: 14, s: 0.95, x: 640, y: 1150}, {t: 60, s: 1.0, x: 700, y: 1120}]}><World><Forest f={f} />{[820, 1100, 1380].map((x, i) => <TreeP key={i} x={x} y={1660} s={1.1} f={f} dark />)}<GroundP y={1600} /></World><Egg who="tamu" x={220} y={yE(1.1)} s={1.1} f={f} eyes="dot" mouth="flat" pose="point" look={1} /></Cam>)} />;

export const Q10 = () => <Two k={10}
  A={({f}) => (<Cam keys={[{t: 0, s: 2.2, ...face(320, 1.2)}, {t: L2(10), s: 2.35, ...face(320, 1.2)}]}><World><Forest f={f} /><HutP x={150} y={1600} s={1.0} /><GroundP y={1600} /></World><Egg who="tamu" x={320} y={yE(1.2)} s={1.2} f={f} eyes="dot" mouth={talk(10, f, 'flat')} /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.1, x: 540, y: 1250}, {t: 60, s: 1.15, x: 540, y: 1250}]}><World><Forest f={f} /><HutP x={150} y={1600} s={1.0} /><GroundP y={1600} /></World><Egg who="tamu" x={320} y={yE(1.2)} s={1.2} f={f} eyes="angry" mouth={talk(10, f + L2(10), 'flat')} pose="point" /></Cam><SplashLabel text="¡ALGO LO BLOQUEA!" at={4} x={60} y={340} color="#E0262E" /></>)} />;

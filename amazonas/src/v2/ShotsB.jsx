import React from 'react';
import {Egg} from './Egg';
import {PDefs, SkyP, TreeP, HutP, RiverP, GroundP, JungleP, LeafFrame} from './Scenery';
import {Sunburst, PopText, SplashLabel, DripTitle, StatTag} from './Fx';
import {LogJam, Fish, Arrow} from '../World2';
import {Cam, World} from '../Kit';
import {H, yE, face, talk, Two, Forest} from './ShotsA';

const L2 = (k) => Math.round(H.sLen(k) / 2);
const JamScene = ({f, out = 0, divert = 0, flow = 0.3}) => (
  <World><Forest f={f} />{[-200, 1280].map((x, i) => <TreeP key={i} x={x} y={1240} s={1.1} f={f} dark />)}<RiverP f={f} y={1100} h={520} level={1} flow={flow + out * 2} /><LogJam x={540} y={1330} s={1.3} out={out} f={f} />
    {divert > 0 && [0, 1, 2].map((i) => <g key={i} opacity={divert}><Arrow x={240 + ((f * 4 + i * 120) % 360)} y={1180 - i * 40} rot={-160} s={0.8} /></g>)}<GroundP y={1620} /></World>
);

export const Q11 = () => <Two k={11}
  A={({f}) => { const wx = 140 + f * 3; return (<><Cam keys={[{t: 0, s: 1.0, x: 480, y: 1250}, {t: 80, s: 1.0, x: 680, y: 1250}]}><World><Forest f={f} />{[-140, 420, 980, 1500].map((x, i) => <TreeP key={i} x={x} y={1660} s={1.4} f={f} dark={i % 2 === 1} />)}<GroundP y={1600} /></World><Egg who="inaya" x={wx} y={yE(0.85)} s={0.85} f={f} pose="walk" look={1} /><Egg who="ayru" x={wx + 260} y={yE(0.85)} s={0.85} f={f + 10} pose="walk" look={1} /></Cam><LeafFrame f={f} side="left" /></>); }}
  B={({f}) => (<Cam keys={[{t: 0, s: 0.8, x: 540, y: 800}, {t: 70, s: 0.85, x: 540, y: 1000}]}><World><Forest f={f} /><TreeP x={540} y={1700} s={2.6} f={f} /><GroundP y={1620} /></World><Egg who="inaya" x={180} y={yE(0.5)} s={0.5} f={f} pose="walk" /><Egg who="ayru" x={720} y={yE(0.5)} s={0.5} f={f} pose="walk" /></Cam>)} />;

export const Q12 = () => <Two k={12} cut={10}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.1, x: 540, y: 1250}, {t: 10, s: 1.12, x: 540, y: 1250}]}><World><Forest f={f} /><GroundP y={1600} /></World><Egg who="inaya" x={120} y={yE(1.2)} s={1.2} f={f} eyes="dot" mouth="flat" /><Egg who="ayru" x={500} y={yE(1.2)} s={1.2} f={f} eyes="dot" mouth="flat" /></Cam>)}
  B={({f}) => (<Cam keys={[{t: 0, s: 1.7, x: 540, y: yE(1.2) + 220}, {t: 4, s: 2.0, x: 540, y: yE(1.2) + 220}, {t: 60, s: 2.05, x: 540, y: yE(1.2) + 220}]}><World><Forest f={f} /><GroundP y={1600} /></World><Egg who="inaya" x={120} y={yE(1.2)} s={1.2} f={f} eyes="wide" mouth="o" /><Egg who="ayru" x={500} y={yE(1.2)} s={1.2} f={f} eyes="wide" mouth="o" /></Cam>)} />;

export const Q13 = () => <Two k={13}
  A={({f}) => (<Cam keys={[{t: 0, s: 2.4, x: 540, y: 1280}, {t: 24, s: 1.0, x: 540, y: 1120}, {t: 90, s: 1.05, x: 540, y: 1150}]}><JamScene f={f} /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.6, x: 540, y: 1300}, {t: 80, s: 1.7, x: 540, y: 1300}]}><JamScene f={f} /></Cam><DripTitle text="UNA BARRERA" at={4} y={260} /></>)} />;

export const Q14 = () => <Two k={14}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.05, x: 540, y: 1200}, {t: 80, s: 1.12, x: 400, y: 1200}]}><JamScene f={f} divert={Math.min(1, f / 15)} /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.15, x: 540, y: 1150}, {t: 80, s: 1.2, x: 540, y: 1150}]}><JamScene f={f} divert={1} /></Cam>
    <Egg who="tamu" back x={-120} y={1130} s={1.6} f={f} blur={1} /><Egg who="inaya" back x={330} y={1180} s={1.5} f={f} blur={1} /><Egg who="ayru" back x={740} y={1130} s={1.6} f={f} blur={1} /></>)} />;

export const Q15 = () => <Two k={15}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.3, x: 540, y: 1350}, {t: 12, s: 1.0, x: 540, y: 1250}, {t: 60, s: 1.04, x: 540, y: 1250}]}><World><JungleP f={f} level={0.45} /></World>{[['v1', -60, 0.8], ['inaya', 150, 0.85], ['ayru', 380, 0.9], ['tamu', 620, 0.85], ['v2', 820, 0.8]].map(([w, x, s], i) => <Egg key={w} who={w} x={x} y={yE(s)} s={s} f={f + i * 12} eyes="happy" mouth="grin" pose="arms-up" />)}</Cam>)}
  B={({f}) => (<><Sunburst c1="#D8F5C8" c2="#8FD67A" />{[['inaya', 60], ['ayru', 330], ['tamu', 600]].map(([w, x], i) => <Egg key={w} who={w} x={x} y={760} s={1.05} f={f + i * 10} eyes="happy" mouth="grin" pose="arms-up" />)}<PopText text="¡TODOS JUNTOS!" at={2} y={300} /></>)} />;

export const Q16 = () => <Two k={16}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.0, x: 540, y: 1200}, {t: 90, s: 1.05, x: 540, y: 1200}]}><JamScene f={f} out={Math.min(0.5, f / 180)} />{[['v1', 40], ['ayru', 300], ['v3', 560]].map(([w, x], i) => <Egg key={w} who={w} x={x} y={yE(0.8)} s={0.8} f={f + i * 11} eyes="closed" mouth="flat" pose="pull" />)}</Cam>)}
  B={({f, g}) => (<><Cam keys={[{t: 0, s: 2.2, ...face(330, 1.1)}, {t: 70, s: 2.3, ...face(330, 1.1)}]}><JamScene f={g} out={Math.min(0.85, 0.5 + f / 120)} /><Egg who="ayru" x={330} y={yE(1.1)} s={1.1} f={g} eyes="angry" mouth="flat" pose="pull" /></Cam><SplashLabel text="¡CON CUIDADO!" at={4} x={120} y={360} color="#5EC8F2" /></>)} />;

export const Q17 = () => <Two k={17} cut={H.ev(17, 'moverse') - 4}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.6, x: 540, y: 1320}, {t: 60, s: 1.7, x: 540, y: 1320}]}><JamScene f={f} out={0.95} flow={0.2} /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.0, x: 540, y: 1200}, {t: 16, s: 1.0, x: 540, y: 1200}, {t: 24, s: 2.0, ...face(360, 1.1)}, {t: 80, s: 2.05, ...face(360, 1.1)}]}><JamScene f={f + 200} out={1} flow={2} /><Egg who="ayru" x={360} y={yE(1.1)} s={1.1} f={f} eyes="happy" mouth="grin" pose="arms-up" /></Cam><PopText text="¡SE MUEVE!" at={0} y={260} color="#5EC8F2" /></>)} />;

export const Q18 = () => <Two k={18}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.3, x: 540, y: 1300}, {t: 80, s: 1.0, x: 540, y: 1150}]}><World><JungleP f={f} level={0.45 + Math.min(1, f / 80) * 0.5} flow={1.5} />{[0, 1, 2].map((i) => <Fish key={i} x={260 + i * 280} y={1400} s={0.8} jump={((f + i * 25) % 60) / 60} color={['#F2A33A', '#E8553E', '#F2C23A'][i]} />)}</World></Cam>)}
  B={({f}) => (<><Sunburst c1="#CFEFFA" c2="#8DC9E8" />{[0, 1, 2, 3].map((i) => <svg key={i} width={1080} height={1920} style={{position: 'absolute'}}><Fish x={200 + i * 230} y={1150} s={1.1} jump={((f + i * 15) % 50) / 50} color={['#F2A33A', '#E8553E', '#F2C23A', '#5BE35B'][i]} /></svg>)}<PopText text="EL RÍO VUELVE" at={2} y={360} color="#FFFFFF" /></>)} />;

export const Q19 = () => <Two k={19}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.0, x: 540, y: 1000}, {t: 80, s: 1.2, x: 560, y: 1150}]}><World><JungleP f={f} /></World><Egg who="ayru" x={470} y={yE(0.55)} s={0.55} f={f} eyes="dot" mouth="smile" /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.05, x: 540, y: 1150}, {t: 80, s: 1.1, x: 540, y: 1150}]}><World><JungleP f={f} /></World></Cam><Egg who="ayru" back x={380} y={1050} s={2.0} f={f} blur={1.2} /><LeafFrame f={f} side="right" /></>)} />;

export const Q20 = () => <Two k={20}
  A={({f}) => (<Cam keys={[{t: 0, s: 1.6, ...face(340, 1.2)}, {t: 80, s: 1.75, ...face(340, 1.2)}]}><World><JungleP f={f} /></World><Egg who="ayru" x={340} y={yE(1.2)} s={1.2} f={f} eyes="happy" mouth="smile" /></Cam>)}
  B={({f}) => (<><Cam keys={[{t: 0, s: 1.1, x: 540, y: 1200}, {t: 90, s: 1.2, x: 540, y: 1250}]}><World><JungleP f={f} /></World><Egg who="ayru" x={340} y={yE(1.2)} s={1.2} f={f} eyes="happy" mouth="smile" /></Cam><LeafFrame f={f} /><PopText text="LA NATURALEZA" at={4} y={250} size={110} color="#FFFFFF" /><PopText text="SIEMPRE AVISA" at={10} y={390} size={110} color="#FFD43B" /></>)} />;

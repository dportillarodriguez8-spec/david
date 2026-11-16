import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt} from '../lib';
import {Scene} from '../Scene';
import {GasStation, nozzleCenterOnStation} from '../GasStation';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {FloatingCard, HandArrow} from '../FloatingCards';
import {Gauge} from '../Icons';

const K = 0;
export const S1Hook = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const carP = ease(f, 0, 34);
  const carX = -620 + 1040 * carP;
  const stop = sp(f, 34, {damping: 6, stiffness: 200, mass: 0.5});
  const bounce = f > 34 ? (1 - stop) * 10 : 0;
  const plug = ease(f, 40, 58);
  const flowing = f > 58;
  const counter = flowing ? (f - 58) * 0.09 : 0;
  const nz = nozzleCenterOnStation(420, plug);
  const STY = 330; // top de la gasolinera
  // cámara: golpe de zoom inicial + empuje final hacia la boquilla
  const punch = 1 + 0.18 * (1 - ease(f, 0, 12));
  const push = ease(f, len - 26, len, 0, 1);
  const cam = {scale: punch * (1 + push * 1.6), ox: nz[0], oy: nz[1] + STY};
  const lookChar = sp(f, -6);
  const expr = f < 50 ? 'surprised' : f < at(K, TL.ev.lleno) ? 'happy' : 'excited';
  return (
    <Scene frame={f} transition="none" seed={1} camera={cam} overlay={
      <div style={{position: 'absolute', inset: 0, opacity: 1 - push, transform: `scale(${1 + (punch - 1) * 0.5})`, transformOrigin: '540px 200px'}}>
        <AnimatedText frame={f} start={-9} stagger={2} size={116} top={90} shake={16} parts={[{t: '¿CÓMO SABE'}, {t: 'CUÁNDO PARAR?', hl: true}]} />
      </div>
    }>
      <div style={{position: 'absolute', top: STY, left: 0}}>
        <GasStation frame={f} carX={carX} carSpin={carP * 900} plug={plug} flowing={flowing} counter={counter} highlightNozzle={ease(f, 60, 70)} glow={ease(f, 70, 80)} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <HandArrow frame={f} start={78} dur={12} from={[300, 1370]} to={[nz[0] - 40, nz[1] + STY + 60]} bend={-0.3} color={C.orange} width={11} />
      </svg>
      <FloatingCard frame={f} start={62} from="left" x={36} y={1380} w={330} rot={-5}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <Gauge frame={f} size={170} value={ease(f, 62, at(K, TL.ev.lleno) + 10, 0.1, 0.97)} />
          <div style={{fontSize: 44, fontWeight: 700}}>¿LLENO?</div>
        </div>
      </FloatingCard>
      <Character frame={f} x={640} y={1390 + (1 - lookChar) * 600} expression={expr} talk={mouthAt(f + sceneStart(K)) * 0.6} armL={ease(f, 8, 20, 10, 138)} pointL armR={-14} lookX={-10} lookY={-8} tilt={-4} />
    </Scene>
  );
};

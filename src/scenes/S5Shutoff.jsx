import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt, lin} from '../lib';
import {Scene} from '../Scene';
import {FuelMechanism, HOLE, VALVE, CHAMBER} from '../FuelMechanism';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {Burst, HandCircle} from '../FloatingCards';

const K = 4;
const Step = ({f, start, n, text, y, done}) => {
  const s = sp(f, start, {damping: 12, stiffness: 150, mass: 0.6});
  return (
    <div style={{position: 'absolute', left: 40, top: y, transform: `translateX(${(1 - s) * -700}px)`, display: 'flex', alignItems: 'center', gap: 16, opacity: f < start ? 0 : 1}}>
      <div style={{width: 66, height: 66, borderRadius: 33, background: done ? C.teal : C.orange, border: `5px solid ${C.navy}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.white}}>{n}</div>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.navy, background: C.white, border: `5px solid ${C.navy}`, borderRadius: 18, padding: '4px 18px', boxShadow: `6px 6px 0 ${C.navy}`}}>{text}</div>
    </div>
  );
};

export const S5Shutoff = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const cub = at(K, TL.ev.cubre);
  const pre = at(K, TL.ev.presion);
  const act = at(K, TL.ev.activa);
  const det = at(K, TL.ev.detiene);
  const level = ease(f, cub - 22, cub + 4, 0.74, 0.86) + ease(f, cub + 4, det, 0, 0.03);
  const covered = ease(f, cub - 2, cub + 2);
  const pressure = ease(f, pre - 4, pre + 18);
  const trip = ease(f, act + 6, det - 4);
  const closed = ease(f, det - 1, det + 2);
  const shake = f >= det && f < det + 10 ? Math.sin(f * 3) * (10 - (f - det)) * 2 : 0;
  // la cámara sigue la acción: abertura -> cámara de aire -> válvula
  const W = 1040;
  const sx = W / 1120;
  const t1 = ease(f, pre - 14, pre + 2), t2 = ease(f, det - 18, det - 4);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const focus = mix(mix(HOLE, CHAMBER, t1), VALVE, t2);
  const zoom = 1 + 0.12 * Math.sin(Math.min(1, f / 40) * Math.PI / 2);
  const cam = {scale: zoom, ox: 20 + (focus[0] + 80) * sx, oy: 330 + (focus[1] - 20) * sx, x: shake};
  return (
    <Scene frame={f} transition="up" seed={5} camera={cam} overlay={<>
      <Step f={f} start={cub - 6} n="1" y={1000} text="Se tapa la abertura" done={f > pre} />
      <Step f={f} start={pre - 4} n="2" y={1072} text="Cambia la presión del aire" done={f > act} />
      <Step f={f} start={act - 2} n="3" y={1144} text="Mecanismo automático → ¡STOP!" done={f > det} />
    </>}>
      <AnimatedText frame={f} start={6} stagger={3} size={90} top={90} exitAt={det - 8} parts={[{t: 'EL COMBUSTIBLE'}, {t: 'TAPA', hl: true}, {t: 'LA ABERTURA'}]} />
      <AnimatedText frame={f} start={det} stagger={2} size={92} top={80} shake={18} parts={[{t: '¡SE DETIENE'}, {t: 'AUTOMÁTICAMENTE!', hl: true}]} />
      <div style={{position: 'absolute', left: 20, top: 330}}>
        <FuelMechanism frame={f} flow={1} level={level} air={1} covered={covered} pressure={pressure} trip={trip} closed={closed} width={W}
          labels={{tube: ease(f, 8, 16) * (1 - ease(f, pre - 4, pre)), chamber: ease(f, pre - 6, pre + 2), pressure: ease(f, pre + 4, pre + 12), valve: ease(f, act, act + 8), tank: ease(f, 10, 18)}}>
          <HandCircle frame={f} start={cub - 4} cx={HOLE[0]} cy={HOLE[1]} r={44} />
          <Burst frame={f} start={det} x={VALVE[0] - 10} y={VALVE[1] - 150} text="¡CLIC!" size={230} />
        </FuelMechanism>
      </div>
      <Character frame={f} x={720} y={1440} scale={0.78} expression={f < det ? 'thinking' : 'excited'} talk={mouthAt(f + sceneStart(K)) * 0.6} armL={f < det ? 14 : 150} armR={f < det ? -14 : -150} lookX={-8} />
      {f >= det && f < det + 4 && <div style={{position: 'absolute', inset: 0, background: C.white, opacity: 0.5 - (f - det) * 0.12}} />}
    </Scene>
  );
};

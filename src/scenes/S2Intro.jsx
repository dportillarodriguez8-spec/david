import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt} from '../lib';
import {Scene} from '../Scene';
import {FuelNozzle} from '../FuelNozzle';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {HandArrow} from '../FloatingCards';
import {Gear, Spring} from '../Icons';

const K = 1;
const Part = ({f, start, x, y, children, label}) => {
  const s = sp(f, start, {damping: 9, stiffness: 180, mass: 0.6});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) translateY(${Math.sin((f + x) / 10) * 8}px)`, opacity: f < start ? 0 : 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: 190, height: 190, borderRadius: 95, background: C.white, border: `6px solid ${C.navy}`, boxShadow: `8px 8px 0 ${C.navy}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{children}</div>
      {label && <div style={{marginTop: 10, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 34, color: C.navy, background: C.yellow, border: `4px solid ${C.navy}`, borderRadius: 12, padding: '0 12px'}}>{label}</div>}
    </div>
  );
};

export const S2Intro = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const draw = ease(f, 2, 26);
  const fill = ease(f, 18, 34);
  const scan = ease(f, 30, 60);
  const intel = at(K, TL.ev.inteligente);
  const cheer = ease(f, intel - 6, intel + 4);
  const cam = {scale: 1 + ease(f, 0, len) * 0.08};
  return (
    <Scene frame={f} transition="zoom" seed={2} camera={cam}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={110} parts={[{t: '¡MUCHO MÁS'}, {t: 'INTELIGENTE', hl: true}, {t: 'DE LO QUE PARECE!'}]} />
      <div style={{position: 'absolute', left: 70, top: 560, transform: `rotate(${-6 + Math.sin(f / 18) * 2}deg)`}}>
        <FuelNozzle draw={draw} fill={fill} width={940} />
        {/* efecto rayos X que recorre la boquilla */}
        <div style={{position: 'absolute', top: -40, bottom: -40, left: `${scan * 100}%`, width: 30, background: `linear-gradient(90deg, transparent, ${C.air}, transparent)`, opacity: scan > 0 && scan < 1 ? 0.9 : 0}} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <HandArrow frame={f} start={30} from={[205, 935]} to={[300, 790]} bend={0.2} />
        <HandArrow frame={f} start={42} from={[540, 940]} to={[520, 790]} bend={-0.2} />
        <HandArrow frame={f} start={54} from={[875, 935]} to={[760, 820]} bend={0.25} />
      </svg>
      <Part f={f} start={26} x={110} y={940} label="PIEZAS"><Gear size={130} rot={f * 4} color={C.teal} /></Part>
      <Part f={f} start={38} x={445} y={950} label="MUELLE"><Spring size={130} k={Math.sin(f / 4)} /></Part>
      <Part f={f} start={50} x={780} y={940} label="TUBITO">
        <svg width={130} height={130} viewBox="0 0 130 130"><path d="M10 100 Q40 20 120 30" stroke={C.navy} strokeWidth={18} fill="none" strokeLinecap="round" /><path d="M10 100 Q40 20 120 30" stroke={C.air} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="12 12" strokeDashoffset={-f * 2} /></svg>
      </Part>
      <Character frame={f} x={-40} y={1390} scale={0.85} expression={f < intel - 6 ? 'surprised' : 'wow'} talk={mouthAt(f + sceneStart(K)) * 0.6} armL={20 + cheer * 140} armR={-20 - cheer * 140} lookX={10} />
    </Scene>
  );
};

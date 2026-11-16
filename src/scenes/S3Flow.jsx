import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt} from '../lib';
import {Scene} from '../Scene';
import {Car} from '../GasStation';
import {NozzleShape} from '../FuelNozzle';
import {FuelMechanism} from '../FuelMechanism';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {FloatingCard, HandArrow} from '../FloatingCards';

const K = 2;
const Chip = ({f, start, x, y, text, color = C.white}) => {
  const s = sp(f, start);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={f < start ? 0 : 1}>
      <rect x={-text.length * 13 - 20} y={-30} width={text.length * 26 + 40} height={56} rx={16} fill={color} stroke={C.navy} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={C.navy}>{text}</text>
    </g>
  );
};

export const S3Flow = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const fl = at(K, TL.ev.fluya);
  const flowOn = ease(f, 14, 26);
  const level = ease(f, 20, len, 0.15, 0.6);
  // coche grande con depósito en corte
  const CX = 230, CY = 250, CS = 1.55;
  const toAbs = (lx, ly) => [CX + lx * CS, CY + ly * CS];
  const filler = toAbs(77, 133);
  const tankX0 = toAbs(110, 150), tankX1 = toAbs(300, 186);
  const tw = tankX1[0] - tankX0[0], th = tankX1[1] - tankX0[1];
  const tip = [filler[0] + 6, filler[1] + 10];
  const rot = 34, s = 0.42;
  const a = (rot * Math.PI) / 180;
  const gp = [tip[0] + (-670 * Math.cos(a) - -64 * Math.sin(a)) * s, tip[1] + (-670 * Math.sin(a) + -64 * Math.cos(a)) * s];
  const hose = `M-60 160 C 60 120, ${gp[0] - 120} ${gp[1] - 140}, ${gp[0]} ${gp[1]}`;
  const lvlY = tankX0[1] + th * (1 - level);
  const cam = {scale: 1.02 + Math.sin(f / 40) * 0.01, x: -ease(f, 0, len) * 20};
  return (
    <Scene frame={f} transition="slide" seed={3} camera={cam}>
      <AnimatedText frame={f} start={6} stagger={3} size={100} top={100} parts={[{t: 'EL COMBUSTIBLE'}, {t: 'FLUYE', hl: true}]} />
      <svg width={1080} height={1000} style={{position: 'absolute', top: 260, left: 0, overflow: 'visible'}}>
        <rect x={-100} y={CY + 236 * CS - 6} width={1300} height={300} fill="#EAB49A" />
        <Car frame={f} x={CX} y={CY} scale={CS} color={C.teal} fuelDoor={1} />
        {/* depósito en corte */}
        <g>
          <rect x={tankX0[0]} y={tankX0[1]} width={tw} height={th} rx={14} fill={C.white} stroke={C.navy} strokeWidth={6} strokeDasharray="14 8" />
          <clipPath id="t3"><rect x={tankX0[0]} y={tankX0[1]} width={tw} height={th} rx={14} /></clipPath>
          <g clipPath="url(#t3)">
            <path d={`M${tankX0[0]} ${lvlY} ${Array.from({length: 16}).map((_, i) => `L${tankX0[0] + i * (tw / 15)} ${lvlY + Math.sin(i + f / 3) * 4}`).join(' ')} L${tankX1[0]} ${tankX1[1] + 10} L${tankX0[0]} ${tankX1[1] + 10} Z`} fill={C.fuel} />
          </g>
          <path d={`M${filler[0] + 10} ${filler[1] + 10} Q${filler[0] + 30} ${tankX0[1] - 10} ${tankX0[0] + 30} ${tankX0[1] + 6}`} stroke={C.navy} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M${filler[0] + 10} ${filler[1] + 10} Q${filler[0] + 30} ${tankX0[1] - 10} ${tankX0[0] + 30} ${tankX0[1] + 6}`} stroke={C.fuel} strokeWidth={12 * flowOn} fill="none" strokeLinecap="round" strokeDasharray="16 10" strokeDashoffset={-f * 4} />
        </g>
        {/* manguera + combustible circulando */}
        <path d={hose} stroke={C.navy} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path d={hose} stroke="#3a3f55" strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={hose} stroke={C.fuel} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="22 18" strokeDashoffset={-f * 6} opacity={flowOn} />
        <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${rot}) scale(${s}) translate(-630 -176)`}>
          <NozzleShape lever={1} />
        </g>
        <Chip f={f} start={at(K, TL.ev.fluya) - 50} x={170} y={70} text="MANGUERA" />
        <Chip f={f} start={at(K, TL.ev.deposito2) - 4} x={tankX0[0] + tw / 2 + 60} y={tankX1[1] + 110} text="DEPÓSITO" color={C.yellow} />
        <HandArrow frame={f} start={at(K, TL.ev.deposito2)} from={[tankX0[0] + tw / 2 + 60, tankX1[1] + 76]} to={[tankX0[0] + tw / 2, tankX1[1] - 10]} bend={0.3} />
      </svg>
      <FloatingCard frame={f} start={at(K, TL.ev.sistema2) - 6} from="right" x={520} y={868} w={520} rot={2} pad={12}>
        <div style={{fontSize: 34, fontWeight: 700, textAlign: 'center', marginBottom: 2}}>VISTA INTERIOR</div>
        <FuelMechanism frame={f} flow={flowOn} level={level * 0.7} width={480} labels={{valve: ease(f, fl, fl + 8)}} />
      </FloatingCard>
      <Character frame={f} x={-30} y={1360} scale={0.9} expression="happy" talk={mouthAt(f + sceneStart(K)) * 0.6} armR={ease(f, 60, 72, -10, -120)} pointR armL={14} lookX={8} lookY={-6} />
    </Scene>
  );
};

import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt, lin} from '../lib';
import {Scene} from '../Scene';
import {FuelMechanism, VALVE} from '../FuelMechanism';
import {FuelNozzle} from '../FuelNozzle';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {FloatingCard, HandArrow, Burst} from '../FloatingCards';
import {Brain, Stopwatch, EyeOff} from '../Icons';

const K = 5;
export const S6Instant = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const ins = at(K, TL.ev.instante);
  const B = at(K, TL.sentences[6].start) - 8; // inicio de la parte B
  const sor = at(K, TL.ev.sorprendente);
  const per = at(K, TL.ev.persona);
  const par = at(K, TL.ev.parar);

  // ---------- Parte A: repetición a cámara lenta ----------
  const slow = ease(f, 6, 50);
  const whip = ease(f, B - 10, B);
  const partA = f < B;
  // ---------- Parte B ----------
  const bIn = sp(f, B, {damping: 14, stiffness: 140, mass: 0.7});
  const brain = sp(f, sor - 2, {damping: 8, stiffness: 160, mass: 0.6});
  const surprisedJump = sp(f, B + 2, {damping: 7, stiffness: 200, mass: 0.6});

  return (
    <Scene frame={f} transition="flash" seed={6}>
      {partA && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-whip * 1400}px) skewX(${whip * 20}deg)`, filter: `blur(${whip * 14}px)`}}>
          <AnimatedText frame={f} start={ins - 10} stagger={3} size={110} top={110} parts={[{t: '¡EN UN'}, {t: 'INSTANTE!', hl: true}]} />
          <div style={{position: 'absolute', left: 40, top: 400, width: 1000, height: 640, borderRadius: 40, overflow: 'hidden', border: `7px solid ${C.navy}`, boxShadow: `12px 12px 0 ${C.navy}`, background: '#FFF8F2', filter: `saturate(${0.55})`}}>
            {/* estela de movimiento (fantasma) */}
            <div style={{position: 'absolute', inset: 0, opacity: 0.35}}>
              <FuelMechanism frame={f * 0.25 - 3} flow={1} level={0.86} covered={1} pressure={1} trip={Math.max(0, slow - 0.12)} closed={Math.max(0, ease(f, 22, 46) - 0.15)} width={1000} viewBox="120 30 420 270" />
            </div>
            <div style={{position: 'absolute', inset: 0}}>
              <FuelMechanism frame={f * 0.25} flow={1} level={0.86} covered={1} pressure={1} trip={slow} closed={ease(f, 22, 46)} width={1000} viewBox="120 30 420 270" />
            </div>
            {/* barras de cine */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 50, background: C.navy}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 50, background: C.navy}} />
            <div style={{position: 'absolute', left: 30, top: 70, display: 'flex', alignItems: 'center', gap: 12, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.white, background: C.red, borderRadius: 14, padding: '2px 16px', border: `4px solid ${C.navy}`}}>
              <div style={{width: 22, height: 22, borderRadius: 11, background: C.white, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2}} /> CÁMARA LENTA ×0,25
            </div>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <Burst frame={f} start={26} x={560} y={900} text="clic..." size={200} color={C.yellow} />
          </svg>
          <div style={{position: 'absolute', left: 700, top: 1000, transform: `scale(${sp(f, ins - 6)}) rotate(${Math.sin(f / 3) * 6}deg)`}}>
            <Stopwatch frame={f} size={230} speed={f > ins - 6 ? 60 : 4} />
          </div>
          <Character frame={f} x={-20} y={1400} scale={0.85} expression="surprised" talk={mouthAt(f + sceneStart(K)) * 0.6} armL={25} armR={-25} lookX={10} lookY={-10} />
        </div>
      )}
      {!partA && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - bIn) * 1200}px)`}}>
          <AnimatedText frame={f} start={B + 2} stagger={3} size={100} top={100} exitAt={per - 10} parts={[{t: 'LO MÁS'}, {t: 'SORPRENDENTE', hl: true}]} />
          <AnimatedText frame={f} start={per - 4} stagger={3} size={100} top={100} exitAt={par - 4} parts={[{t: '¡SIN NADIE'}, {t: 'VIGILANDO!', hl: true}]} />
          <AnimatedText frame={f} start={par} stagger={3} size={100} top={100} parts={[{t: 'SABE CUÁNDO'}, {t: 'PARAR', hl: true}]} />
          <div style={{position: 'absolute', left: 300, top: 560, transform: `rotate(${-8 + Math.sin(f / 15) * 3}deg)`}}>
            <FuelNozzle width={760} />
          </div>
          <div style={{position: 'absolute', left: 60, top: 380, transform: `scale(${brain}) rotate(${Math.sin(f / 9) * 6}deg)`, opacity: f < sor - 2 ? 0 : 1}}>
            <Brain frame={f} size={280} />
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <HandArrow frame={f} start={sor + 8} from={[330, 560]} to={[520, 660]} bend={-0.3} color={C.orange} width={11} />
            {f > sor && [0, 1, 2].map((i) => (
              <path key={i} d={`M${350 + i * 22} ${470 - i * 18} q 16 -14 0 -28`} stroke={C.navy} strokeWidth={6} fill="none" strokeLinecap="round" opacity={(Math.sin(f / 4 - i) + 1) / 2} />
            ))}
          </svg>
          <FloatingCard frame={f} start={per - 2} from="right" x={560} y={940} w={470} rot={4} pad={18}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <EyeOff size={110} />
              <div style={{fontSize: 36, fontWeight: 700, lineHeight: 1.1}}>Nadie vigilando el depósito</div>
            </div>
          </FloatingCard>
          <Character frame={f} x={20} y={1390 - surprisedJump * 0 + (f < B + 14 ? -Math.sin(((f - B) / 14) * Math.PI) * 60 : 0)} scale={0.92}
            expression={f < par ? 'surprised' : 'wow'} talk={mouthAt(f + sceneStart(K)) * 0.6} armL={f < par ? 160 : 135} armR={f < par ? -160 : -20} pointL={f >= par} lookX={8} lookY={-8} />
        </div>
      )}
    </Scene>
  );
};

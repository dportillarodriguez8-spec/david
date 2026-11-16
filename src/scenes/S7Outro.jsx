import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt, lin} from '../lib';
import {Scene} from '../Scene';
import {GasStation, nozzleCenterOnStation} from '../GasStation';
import {FuelMechanism} from '../FuelMechanism';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {HandArrow} from '../FloatingCards';
import {Gear} from '../Icons';

const K = 6;
const rnd = (i) => { const x = Math.sin(i * 91.7) * 1e4; return x - Math.floor(x); };

export const S7Outro = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const rec = at(K, TL.ev.recuerda);
  const ing = at(K, TL.ev.ingenieria);
  const end = at(K, TL.sentences[7].end);
  const STY = 360;
  const leave = ease(f, end + 14, end + 60);
  const carX = 420 + leave * 1100;
  const plug = 1 - ease(f, end + 2, end + 12);
  const nz = nozzleCenterOnStation(420, 1);
  const lens = sp(f, ing - 30, {damping: 12, stiffness: 120, mass: 0.7}) * (1 - ease(f, end, end + 8));
  const stamp = sp(f, ing, {damping: 7, stiffness: 220, mass: 0.7});
  const finalZoom = ease(f, end + 20, len, 0, 1);
  const cam = {scale: 1.08 - ease(f, 0, 40) * 0.08 + finalZoom * 0.05};
  return (
    <Scene frame={f} transition="spin" seed={7} camera={cam} tint="#F7CDB8">
      <div style={{position: 'absolute', top: STY, left: 0}}>
        <GasStation frame={f} carX={carX} carSpin={leave * 1400} plug={plug} flowing={false} counter={42.5} highlightNozzle={ease(f, 10, 20) * (1 - leave)} />
      </div>
      {/* lupa con el interior de la boquilla: el truco de ingeniería */}
      <div style={{position: 'absolute', left: nz[0] - 20, top: nz[1] + STY - 520, width: 380, height: 380, borderRadius: 190, overflow: 'hidden', border: `9px solid ${C.navy}`, background: '#FFF8F2', transform: `scale(${lens})`, boxShadow: `10px 10px 0 ${C.navy}`}}>
        <FuelMechanism frame={f} flow={1} level={0.3} air={1} width={560} viewBox="200 60 420 420" style={{marginLeft: -90, marginTop: -90}} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {lens > 0.5 && <path d={`M${nz[0] + 60} ${nz[1] + STY - 150} L${nz[0] + 20} ${nz[1] + STY - 20}`} stroke={C.navy} strokeWidth={10} strokeLinecap="round" opacity={lens} />}
        <HandArrow frame={f} start={rec} from={[760, 1360]} to={[nz[0] + 60, nz[1] + STY + 70]} bend={0.35} color={C.orange} width={11} />
      </svg>
      <AnimatedText frame={f} start={4} stagger={3} size={88} top={90} exitAt={ing - 10} parts={[{t: 'UN PEQUEÑO'}, {t: 'TRUCO', hl: true}, {t: 'EN SU INTERIOR'}]} />
      {/* rótulo final */}
      {f >= ing - 2 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'absolute', top: -60, left: 540 - 300, width: 600, height: 600, transform: `rotate(${f * 1.2}deg) scale(${stamp})`, opacity: 0.5}}>
            <svg viewBox="-300 -300 600 600" width={600} height={600}>
              {Array.from({length: 16}).map((_, i) => (
                <path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L-28 -300 L28 -300 Z" fill={i % 2 ? C.yellow : C.white} />
              ))}
            </svg>
          </div>
          <div style={{position: 'absolute', left: 40, top: 40, transform: `rotate(${f * 3}deg) scale(${stamp})`}}><Gear size={150} color={C.teal} rot={0} /></div>
          <div style={{position: 'absolute', right: 40, top: 150, transform: `rotate(${-f * 3}deg) scale(${stamp})`}}><Gear size={120} color={C.yellow} rot={0} /></div>
          <div style={{transform: `scale(${2.2 - 1.2 * stamp}) rotate(${-4 + (1 - stamp) * 10}deg)`, opacity: Math.min(1, stamp * 2), textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, color: C.navy}}>
            <div style={{fontSize: 128, lineHeight: 1, background: C.orange, color: C.white, WebkitTextStroke: `3px ${C.navy}`, border: `8px solid ${C.navy}`, borderRadius: 30, padding: '10px 36px', boxShadow: `12px 12px 0 ${C.navy}`}}>INGENIERÍA</div>
            <div style={{fontSize: 104, marginTop: 18, textShadow: `0 6px 0 ${C.white}`}}>EN ACCIÓN</div>
          </div>
        </div>
      )}
      {/* confeti */}
      {f >= ing && Array.from({length: 60}).map((_, i) => {
        const t = (f - ing) / 30;
        const x = 540 + (rnd(i) - 0.5) * 1400 * Math.min(1, t * 1.5);
        const y = 400 - 500 * rnd(i + 3) * Math.min(1, t * 2) + 900 * t * t * (0.4 + rnd(i + 5) * 0.4);
        const col = [C.orange, C.teal, C.yellow, C.red, C.white][i % 5];
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18 + rnd(i + 2) * 14, height: 10 + rnd(i + 4) * 10, background: col, border: `3px solid ${C.navy}`, borderRadius: 4, transform: `rotate(${f * (5 + rnd(i) * 15) + i * 40}deg)`, opacity: 1 - ease(f, ing + 70, ing + 100)}} />;
      })}
      <Character frame={f} x={640} y={1410} scale={0.92} expression={f >= rec && f < rec + 30 ? 'wink' : f >= ing ? 'excited' : 'happy'} talk={mouthAt(f + sceneStart(K)) * 0.6}
        armL={f < ing ? ease(f, 6, 18, 10, 128) : 160} pointL={f < ing} armR={f < ing ? -14 : -160} lookX={-10} lookY={-6} tilt={-3} />
      {/* cierre: destello final */}
      <div style={{position: 'absolute', inset: 0, background: C.navy, opacity: ease(f, len - 10, len, 0, 0.0)}} />
    </Scene>
  );
};

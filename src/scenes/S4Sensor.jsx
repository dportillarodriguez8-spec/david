import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, ease, sp, at, sceneStart, sceneLen, mouthAt, lin} from '../lib';
import {Scene} from '../Scene';
import {FuelMechanism, HOLE} from '../FuelMechanism';
import {Character} from '../Character';
import {AnimatedText} from '../AnimatedText';
import {FloatingCard, HandCircle, HandArrow} from '../FloatingCards';

const K = 3;
const lerpVB = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t).join(' ');

export const S4Sensor = () => {
  const f = useCurrentFrame();
  const len = sceneLen(K);
  const cur = at(K, TL.ev.curioso);
  const mec = at(K, TL.ev.mecanismo3);
  const niv = at(K, TL.ev.nivel);
  const ab = at(K, TL.ev.abertura);
  // primer plano: la cámara entra hasta la punta del caño
  const z = ease(f, 6, 40);
  const vb = lerpVB([-80, 20, 1120, 720], [610, 352, 440, 283], z);
  const level = ease(f, niv - 10, ab + 10, 0.3, 0.74);
  const air = ease(f, mec, mec + 12);
  const nivTag = ease(f, niv - 4, niv + 6);
  const levelY = 708 - level * 240;
  return (
    <Scene frame={f} transition="iris" seed={4}>
      <AnimatedText frame={f} start={cur - 6} stagger={3} size={104} top={100} exitAt={ab - 14} parts={[{t: 'EL DETECTOR'}, {t: 'SECRETO', hl: true}]} />
      <AnimatedText frame={f} start={ab - 8} stagger={3} size={92} top={100} parts={[{t: 'ABERTURA DE', hl: true}, {t: 'DETECCIÓN', hl: true}]} />
      <div style={{position: 'absolute', left: 30, top: 380, borderRadius: 40, overflow: 'hidden', border: `7px solid ${C.navy}`, boxShadow: `12px 12px 0 ${C.navy}`, background: '#FFF8F2'}}>
        <FuelMechanism frame={f} flow={1} level={level} air={air} width={1006} viewBox={vb}>
          <HandCircle frame={f} start={ab - 2} cx={HOLE[0]} cy={HOLE[1]} r={30} width={6} />
          {/* indicador de nivel */}
          <g opacity={nivTag}>
            <path d={`M990 700 L990 ${levelY + 6}`} stroke={C.navy} strokeWidth={5} strokeLinecap="round" />
            <path d={`M978 ${levelY + 20} L990 ${levelY + 4} L1002 ${levelY + 20}`} stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round" />
            <rect x={926} y={levelY + 26} width={58} height={30} rx={8} fill={C.yellow} stroke={C.navy} strokeWidth={3} />
            <text x={955} y={levelY + 48} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill={C.navy}>NIVEL</text>
          </g>
          <g opacity={air * (1 - ease(f, ab + 30, ab + 40))}>
            <rect x={800} y={548} width={70} height={28} rx={8} fill={C.air} stroke={C.navy} strokeWidth={3} />
            <text x={835} y={569} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill={C.navy}>AIRE</text>
          </g>
        </FuelMechanism>
        <div style={{position: 'absolute', left: 24, top: 18, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: C.white, background: C.navy, borderRadius: 12, padding: '2px 14px', opacity: z}}>PRIMER PLANO · PUNTA DE LA BOQUILLA</div>
      </div>
      <FloatingCard frame={f} start={mec - 2} from="left" x={40} y={1060} w={520} rot={-3} pad={20}>
        <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.15}}>Un pequeño mecanismo <span style={{color: C.orange}}>detecta</span> el nivel</div>
      </FloatingCard>
      <Character frame={f} x={660} y={1400} scale={0.88} expression={f < ab ? 'thinking' : 'surprised'} talk={mouthAt(f + sceneStart(K)) * 0.6} armL={ease(f, ab - 6, ab + 4, 10, 150)} pointL armR={-12} lookX={-8} lookY={-10} />
    </Scene>
  );
};

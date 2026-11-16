import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, TL, fr, word, mouthAt, ease, sp} from './lib';
import {Scene} from '../../src/Scene';
import {Character} from '../../src/Character';
import {AnimatedText} from '../../src/AnimatedText';
import {FloatingCard, HandArrow, HandCircle, Burst} from '../../src/FloatingCards';
import * as P from './Props';

const shot = (name) => TL.shots.find((s) => s.img === name);
const L = (name, sec) => fr(sec) - fr(shot(name).start);
const EV = TL.ev;
const TRANS = ['punch', 'slide', 'zoom', 'up', 'iris', 'flash', 'spin'];

const Svg = ({children, top = 0}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top, overflow: 'visible'}}>{children}</svg>
);
const Chip = ({f, at, x, y, text, bg = C.white, color = C.navy, rot = -3, size = 40, from = 'left', w}) => (
  <FloatingCard frame={f} start={at} from={from} x={x} y={y} w={w} rot={rot} pad={16} bg={bg}>
    <div style={{fontSize: size, fontWeight: 700, color, lineHeight: 1.1, textAlign: 'center'}}>{text}</div>
  </FloatingCard>
);
const Stamp = ({f, at, x, y, text, color = C.red, size = 120, rot = -12}) => {
  if (f < at) return null;
  const s = sp(f, at, {damping: 7, stiffness: 260, mass: 0.6});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${2.4 - 1.4 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, border: `12px solid ${color}`, borderRadius: 24, padding: '0 30px', background: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};
const Hero = (props) => <Character {...props} />; // personaje principal (mismo diseño que el vídeo anterior)

export const ShotView = ({name, idx}) => {
  const f = useCurrentFrame();
  const sh = shot(name);
  const from = fr(sh.start);
  const len = fr(sh.end) - from;
  const talk = mouthAt(f + from) * 0.6;
  const trans = idx === 0 ? 'none' : TRANS[idx % TRANS.length];
  const common = {frame: f, transition: trans, seed: idx + 11};
  switch (name) {
    case 'zombies': {
      const shake = f < 12 ? Math.sin(f * 3) * (12 - f) : 0;
      return (
        <Scene {...common} tint="#E9B9A8" camera={{scale: 1.12 - ease(f, 0, 14) * 0.12 + ease(f, 14, len) * 0.06, x: shake}}>
          <AnimatedText frame={f} start={-9} stagger={2} size={124} top={90} shake={18} parts={[{t: '¿APOCALIPSIS'}, {t: 'ZOMBI?', hl: true, nl: true}]} />
          {[0, 1, 2].map((i) => (
            <Character key={i} id={`z${i}`} frame={f + i * 9} x={-120 + i * 330 + ease(f, 0, len) * 60} y={520 + (i % 2) * 80} scale={0.95 - (i % 2) * 0.12} expression="zombie" talk={(Math.sin(f / 4 + i) + 1) * 0.3}
              skin={C.zgreen} hair="#4B5D3A" shirt="#8E9AAF" shirt2="#7A8599" pants="#5B6478" logo={false} armL={95} armR={-95} hairStyle={i === 1 ? 'bald' : 'spiky'} tilt={Math.sin(f / 6 + i) * 6} />
          ))}
          <Chip f={f} at={-30} x={60} y={1080} w={560} text="Contenido educativo y de entretenimiento" size={30} bg={C.navy} color={C.white} rot={0} />
          <Hero frame={f} x={690} y={1400} scale={0.9} expression="surprised" talk={talk} armL={30} armR={-160} lookX={-10} />
        </Scene>
      );
    }
    case 'calm':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={3} stagger={3} size={110} top={90} parts={[{t: 'UN BÚNKER'}, {t: 'EN TU JARDÍN', hl: true, nl: true}]} />
          <div style={{position: 'absolute', top: 380, left: 0}}><P.Backyard frame={f} /></div>
          <Svg><g transform={`translate(560 1030) scale(${sp(f, 20)})`}><circle r={70} fill={C.orange} stroke={C.navy} strokeWidth={6} /><text y={22} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill={C.white}>?</text></g></Svg>
          <Hero frame={f} x={-10} y={1390} scale={0.92} expression="happy" talk={talk} armL={60} armR={-60} lookX={8} />
        </Scene>
      );
    case 'neighbor': {
      const curtain = ease(f, L('neighbor', EV.vecino) - 14, L('neighbor', EV.vecino) - 2);
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'TU VECINO'}, {t: 'NO TE SALVARÁ', hl: true, nl: true}]} />
          <div style={{position: 'absolute', left: 140, top: 430, width: 800, height: 640, borderRadius: 40, background: C.cream, border: `8px solid ${C.navy}`, overflow: 'hidden', boxShadow: `14px 14px 0 ${C.navy}`}}>
            <div style={{position: 'absolute', inset: 40, background: '#FFE7A8', borderRadius: 20, border: `6px solid ${C.navy}`, overflow: 'hidden'}}>
              <Character id="nb" frame={f} x={150} y={60} scale={0.95} expression="skeptic" hair="#9AA3B5" shirt={C.teal} shirt2={C.teal2} mustache hairStyle="bald" logo={false} armL={10} armR={-10} lookX={8} />
              <div style={{position: 'absolute', top: 0, bottom: 0, left: 0, width: `${50 * curtain}%`, background: C.red, borderRight: `6px solid ${C.navy}`}} />
              <div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: `${50 * curtain}%`, background: C.red, borderLeft: `6px solid ${C.navy}`}} />
            </div>
          </div>
          <Chip f={f} at={L('neighbor', EV.vecino) - 2} x={180} y={1060} w={720} text="SPOILER: CIERRA LAS CORTINAS" bg={C.yellow} rot={4} size={46} />
          <Hero frame={f} x={700} y={1400} scale={0.85} expression="wink" talk={talk} armL={140} pointL armR={-14} lookX={-10} />
        </Scene>
      );
    }
    case 'survey': {
      const pin = sp(f, 40, {damping: 8, stiffness: 200, mass: 0.6});
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={108} top={90} parts={[{t: 'PASO 1:'}, {t: 'EL LUGAR', hl: true, nl: true}]} />
          <div style={{position: 'absolute', top: 380, left: 0}}><P.Backyard frame={f}>
            {[0, 1, 2, 3].map((i) => f > 20 + i * 5 && <g key={i} transform={`translate(${380 + i * 110} ${690 + (i % 2) * 40}) scale(${sp(f, 20 + i * 5)})`}><P.Flag x={0} y={0} frame={f} /></g>)}
            <g transform={`translate(540 ${660 - (1 - pin) * 300})`} opacity={f > 40 ? 1 : 0}>
              <path d="M0 0 C-60 -70 -50 -140 0 -140 C50 -140 60 -70 0 0 Z" fill={C.red} stroke={C.navy} strokeWidth={6} />
              <circle cx={0} cy={-92} r={20} fill={C.white} stroke={C.navy} strokeWidth={5} />
            </g>
          </P.Backyard></div>
          <Chip f={f} at={48} x={540} y={1100} w={480} text="✓ LUGAR ADECUADO" bg={C.white} rot={3} from="right" size={44} />
          <Hero frame={f} x={-20} y={1390} scale={0.9} expression="thinking" talk={talk} armR={-130} pointR armL={14} />
        </Scene>
      );
    }
    case 'caution':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: '¡NADA DE CAVAR'}, {t: 'A LO LOCO!', hl: true, nl: true}]} />
          <div style={{position: 'absolute', top: 380, left: 0}}><P.Backyard frame={f}><P.CautionTape y={690} frame={f} rot={-5} /></P.Backyard></div>
          <Svg><g transform={`translate(540 860) scale(${sp(f, 16, {damping: 7, stiffness: 220, mass: 0.6}) * 1.1}) rotate(${Math.sin(f / 5) * 4})`}><P.NoShovel x={0} y={0} /></g></Svg>
          <Hero frame={f} x={680} y={1400} scale={0.88} expression="skeptic" talk={talk} armL={150} pointL armR={-14} />
        </Scene>
      );
    case 'collapse': {
      const k = L('collapse', EV.divertidos);
      const shake = f > k && f < k + 16 ? Math.sin(f * 3) * (16 - (f - k)) : 0;
      return (
        <Scene {...common} camera={{x: shake, y: shake * 0.6}}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'DERRUMBES:'}, {t: 'CERO DIVERTIDOS', hl: true, nl: true}]} />
          <Svg>
            <g transform="translate(540 820)">
              {Array.from({length: 9}).map((_, i) => {
                const t = ((f + i * 7) % 40) / 40;
                return <circle key={i} cx={-260 + i * 65} cy={-200 + t * 360} r={14 + (i % 3) * 8} fill={i % 2 ? C.soil : C.soil2} stroke={C.navy} strokeWidth={4} />;
              })}
              {[0, 1, 2, 3].map((i) => <circle key={'d' + i} cx={-200 + i * 130} cy={140 + Math.sin(f / 6 + i) * 10} r={90 + Math.sin(f / 4 + i) * 10} fill="#E8D3C2" stroke={C.navy} strokeWidth={5} />)}
            </g>
            <Burst frame={f} start={6} x={540} y={760} text="¡CRASH!" size={300} />
          </Svg>
          <Stamp f={f} at={k + 2} x={540} y={1110} text="0/10" size={110} rot={8} />
          <Hero frame={f} x={-20} y={1400} scale={0.88} expression="surprised" talk={talk} armL={160} armR={-160} />
        </Scene>
      );
    }
    case 'architect':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'PASO 2:'}, {t: 'UN PROFESIONAL', hl: true, nl: true}]} />
          <Character id="pro" frame={f} x={360} y={430 + (1 - sp(f, 6)) * 900} scale={1.15} expression="happy" talk={0} hat="helmet" hair="#6B4A2E" shirt={C.teal} shirt2={C.teal2} logo={false} armL={20} armR={-70} lookX={-6} />
          <Svg><g transform={`translate(${720 - (1 - sp(f, 16)) * 400} 860) rotate(-8)`}><P.Plans x={0} y={0} s={1.2} /></g></Svg>
          <Chip f={f} at={24} x={60} y={1060} w={560} text="Diseño de un refugio SEGURO" bg={C.white} rot={-3} size={42} />
          <Hero frame={f} x={-30} y={1400} scale={0.85} expression="excited" talk={talk} armL={20} armR={-140} />
        </Scene>
      );
    case 'cutaway': {
      const a = L('cutaway', word(2, 'estructura')), b = L('cutaway', word(2, 'protección')), c = L('cutaway', word(2, 'ventilación'));
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={96} top={90} parts={[{t: 'REFUGIO'}, {t: 'SEGURO', hl: true, nl: true}]} />
          <div style={{position: 'absolute', left: 40, top: 360, transform: 'scale(1)'}}><P.Blueprint frame={f} draw={ease(f, 0, 30)} labels={ease(f, 20, 30)} vent={ease(f, c, c + 6)} /></div>
          <Svg>
            <HandArrow frame={f} start={a + 4} from={[280, 1050]} to={[400, 920]} bend={0.25} color={C.orange} width={10} />
            <HandArrow frame={f} start={b + 4} from={[820, 1060]} to={[760, 960]} bend={-0.25} color={C.orange} width={10} />
            <HandArrow frame={f} start={c + 4} from={[860, 560]} to={[540, 540]} bend={0.2} color={C.orange} width={10} />
          </Svg>
          <Chip f={f} at={a} x={40} y={1060} w={420} text="ESTRUCTURA RESISTENTE" bg={C.yellow} size={38} />
          <Chip f={f} at={b} x={560} y={1060} w={480} text="PROTECCIÓN FRENTE AL AGUA" bg={C.white} size={36} from="right" rot={3} />
          <Chip f={f} at={c} x={640} y={440} w={380} text="VENTILACIÓN" bg={C.teal} color={C.white} size={42} from="right" rot={4} />
        </Scene>
      );
    }
    case 'pool': {
      const p = L('pool', EV.piscina);
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: '¿PISCINA'}, {t: 'SUBTERRÁNEA?', hl: true, nl: true}]} />
          <div style={{position: 'absolute', left: 40, top: 380}}><P.Blueprint frame={f} draw={1} water={ease(f, 0, p + 6)} duck={sp(f, p - 6)} labels={0} /></div>
          <Stamp f={f} at={p + 10} x={540} y={760} text="¡NO, GRACIAS!" size={110} />
          <Hero frame={f} x={680} y={1400} scale={0.85} expression="surprised" talk={talk} armL={150} armR={-150} />
        </Scene>
      );
    }
    case 'interior': {
      const t = (w) => L('interior', word(3, w));
      const it = (w) => sp(f, t(w), {damping: 8, stiffness: 220, mass: 0.6});
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'PASO 3:'}, {t: 'EL INTERIOR', hl: true, nl: true}]} />
          <Svg>
            <rect x={60} y={400} width={960} height={720} rx={40} fill="#FFF1E2" stroke={C.navy} strokeWidth={8} />
            <rect x={60} y={980} width={960} height={140} rx={0} fill="#E8CDB4" stroke={C.navy} strokeWidth={6} />
            <g transform={`translate(110 ${850}) scale(${it('cama')})`}><P.Bed x={0} y={0} s={1.1} /></g>
            <g transform={`translate(330 470) scale(${it('iluminación')})`}><P.Lamp x={0} y={0} s={1.3} frame={f} /></g>
            <g transform={`translate(600 900) scale(${it('comunicación')})`}><P.Radio x={0} y={0} s={1} frame={f} waves={1} /></g>
            <g transform={`translate(640 520) scale(${it('provisiones')})`}><P.Shelf x={0} y={0} s={1}>
              <P.Can x={60} y={120} /><P.Can x={140} y={120} color={C.teal} /><P.Bottle x={240} y={120} /><P.Can x={60} y={250} color={C.yellow} /><P.Bottle x={160} y={250} /><P.Bottle x={250} y={250} />
            </P.Shelf></g>
          </Svg>
          {[['cama', 'CAMA', 120, 1000], ['iluminación', 'LUZ', 250, 630], ['comunicación', 'COMUNICACIÓN', 520, 1050], ['provisiones', 'PROVISIONES', 660, 790]].map(([w, txt, x, y]) => (
            <Chip key={w} f={f} at={t(w) + 2} x={x} y={y} text={txt} bg={C.yellow} size={34} rot={-4} />
          ))}
        </Scene>
      );
    }
    case 'floor': {
      const s = L('floor', EV.suelo);
      const day = Math.min(3, 1 + Math.floor(Math.max(0, f - 10) / 18));
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: '¿DORMIR'}, {t: 'EN EL SUELO?', hl: true, nl: true}]} />
          <Svg>
            <rect x={-20} y={1000} width={1120} height={160} fill="#C9C3BC" stroke={C.navy} strokeWidth={6} />
            <P.Zzz x={640} y={760} frame={f} />
          </Svg>
          <div style={{position: 'absolute', left: 300, top: 470, transform: 'rotate(-90deg)', transformOrigin: '200px 300px'}}>
            <Character frame={f} x={0} y={0} scale={1} expression={f < s ? 'sleep' : 'skeptic'} talk={0} armL={170} armR={-10} />
          </div>
          <div style={{position: 'absolute', left: 720, top: 420, width: 260, height: 260, background: C.white, border: `7px solid ${C.navy}`, borderRadius: 24, boxShadow: `10px 10px 0 ${C.navy}`, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, color: C.navy, transform: `rotate(5deg) scale(${sp(f, 6)})`}}>
            <div style={{background: C.red, color: C.white, fontSize: 40, borderRadius: '16px 16px 0 0', padding: 6}}>DÍA</div>
            <div style={{fontSize: 140, lineHeight: 1.1}}>{day}</div>
          </div>
          <Stamp f={f} at={s + 2} x={540} y={1120} text="TU ESPALDA: NO" size={84} rot={-6} />
        </Scene>
      );
    }
    case 'supplies': {
      const t = (w) => L('supplies', word(4, w));
      const g = (w) => sp(f, t(w) - 1, {damping: 8, stiffness: 240, mass: 0.6});
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'PASO 4:'}, {t: 'PROVISIONES', hl: true, nl: true}]} />
          <Svg>
            <rect x={60} y={1010} width={960} height={40} rx={14} fill={C.soil2} stroke={C.navy} strokeWidth={6} />
            <g transform={`translate(170 1010) scale(${g('agua') * 1.6})`}><P.Bottle x={-30} y={0} /><P.Bottle x={30} y={0} /></g>
            <g transform={`translate(360 1010) scale(${g('alimentos') * 1.5})`}><P.Can x={-36} y={0} /><P.Can x={36} y={0} color={C.teal} /><P.Can x={0} y={-70} color={C.yellow} /></g>
            <g transform={`translate(560 990) scale(${g('linterna') * 1.3})`}><P.Flashlight x={0} y={0} on={1} rot={-90} /></g>
            <g transform={`translate(680 1010) scale(${g('radio') * 1.15})`}><P.Radio x={0} y={-80} frame={f} /></g>
            <g transform={`translate(930 1010) scale(${g('botiquín') * 1.3})`}><P.FirstAid x={0} y={0} /></g>
          </Svg>
          <FloatingCard frame={f} start={t('agua') - 2} from="left" x={60} y={400} w={620} rot={-2} pad={22}>
            {[['agua', 'Agua potable'], ['alimentos', 'Alimentos no perecederos'], ['linterna', 'Linterna'], ['radio', 'Radio'], ['botiquín', 'Botiquín']].map(([w, txt]) => (
              <div key={w} style={{fontSize: 40, fontWeight: 700, opacity: f >= t(w) ? 1 : 0.3, display: 'flex', gap: 14, alignItems: 'center'}}>
                <span style={{display: 'inline-block', width: 44, height: 44, borderRadius: 10, border: `5px solid ${C.navy}`, background: f >= t(w) ? C.orange : C.white, color: C.white, textAlign: 'center', lineHeight: '38px', fontSize: 34}}>{f >= t(w) ? '✓' : ''}</span>{txt}
              </div>
            ))}
          </FloatingCard>
        </Scene>
      );
    }
    case 'opener': {
      const a = L('opener', EV.abrelatas);
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={a - 4} stagger={3} size={110} top={90} parts={[{t: '¡EL'}, {t: 'ABRELATAS!', hl: true, nl: true}]} />
          <Svg>
            <path d="M540 380 L260 1150 L820 1150 Z" fill={C.yellow} opacity={0.35} />
            {Array.from({length: 8}).map((_, i) => {
              const t = (f / 20 + i / 8) % 1; const ang = i * 0.8;
              return <path key={i} transform={`translate(${540 + Math.cos(ang) * 280 * t} ${800 + Math.sin(ang) * 200 * t}) scale(${1 - t})`} d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z" fill={C.white} stroke={C.navy} strokeWidth={3} />;
            })}
            <g transform={`translate(560 820) scale(${sp(f, 3) * 1.6 * (1 + 0.2 * sp(f, a - 2))}) rotate(${-15 + Math.sin(f / 8) * 8})`}><P.CanOpener x={0} y={0} /></g>
          </Svg>
          <Chip f={f} at={a + 10} x={200} y={1080} w={680} text="EL HÉROE OLVIDADO" bg={C.yellow} size={56} rot={-4} />
        </Scene>
      );
    }
    case 'exit':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} parts={[{t: 'PASO 5:'}, {t: 'SALIDA SEGURA', hl: true, nl: true}]} />
          <Svg><P.Door x={400} y={520} s={1.15} open={ease(f, 16, 34)} frame={f} /></Svg>
          <Hero frame={f} x={-20} y={1400} scale={0.88} expression="happy" talk={talk} armR={-110} pointR armL={14} />
        </Scene>
      );
    case 'radio': {
      const c = L('radio', word(5, 'comunicarte'));
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={92} top={90} parts={[{t: 'COMUNICACIÓN', hl: true}, {t: 'CON EL EXTERIOR', nl: true}]} />
          <Svg>
            <rect x={60} y={760} width={420} height={380} rx={30} fill="#FFF1E2" stroke={C.navy} strokeWidth={7} />
            <text x={270} y={820} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={C.navy}>REFUGIO</text>
            <P.House x={700} y={520} s={0.9} light={1} />
            {[0, 1, 2, 3].map((i) => { const t = (f / 24 + i / 4) % 1; return <circle key={i} cx={420 + t * 340} cy={860 - Math.sin(t * Math.PI) * 220} r={14} fill={C.orange} stroke={C.navy} strokeWidth={4} opacity={ease(f, c - 4, c + 4) * (1 - t * 0.5)} />; })}
            <g transform="translate(270 1000)"><P.Walkie x={0} y={0} s={1.1} frame={f} waves={ease(f, c - 4, c + 4)} /></g>
          </Svg>
          <Chip f={f} at={c + 4} x={640} y={940} w={380} text="✓ CONECTADO" bg={C.teal} color={C.white} size={44} from="right" rot={4} />
          <Hero frame={f} x={660} y={1400} scale={0.85} expression="excited" talk={talk} armL={140} pointL armR={-14} />
        </Scene>
      );
    }
    case 'trap': {
      const k = L('trap', EV.trampa);
      const shake = f > k && f < k + 16 ? Math.sin(f * 3) * (16 - (f - k)) * 1.2 : 0;
      return (
        <Scene {...common} tint="#F2A49A" camera={{x: shake}}>
          <div style={{position: 'absolute', inset: 0, background: C.red, opacity: 0.12 + 0.12 * Math.abs(Math.sin(f / 4))}} />
          <AnimatedText frame={f} start={k - 2} stagger={3} size={130} top={90} shake={20} parts={[{t: '¡ES UNA'}, {t: 'TRAMPA!', hl: true, nl: true}]} />
          <Svg>
            <P.Door x={400} y={560} s={1.15} open={0} red={1} frame={f} />
            <g transform={`translate(540 470) rotate(${f * 12})`}><path d="M0 0 L180 -40 L180 40 Z" fill={C.red} opacity={0.4} /><path d="M0 0 L-180 -40 L-180 40 Z" fill={C.red} opacity={0.4} /></g>
            <circle cx={540} cy={470} r={30} fill={C.red} stroke={C.navy} strokeWidth={6} />
          </Svg>
          <Hero frame={f} x={-30} y={1400} scale={0.88} expression="surprised" talk={talk} armL={160} armR={-160} />
        </Scene>
      );
    }
    case 'family':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={100} top={90} exitAt={len - 70} parts={[{t: '¡PROYECTO'}, {t: 'LISTO!', hl: true, nl: true}]} />
          <AnimatedText frame={f} start={len - 62} stagger={3} size={88} top={90} parts={[{t: 'AHORA CONVENCE A'}, {t: 'TU FAMILIA', hl: true, nl: true}]} />
          <Character id="mom" frame={f} x={40} y={520} scale={0.8} expression="skeptic" hair="#8B4A2B" hairStyle="long" shirt="#B07CE0" shirt2="#9A66CC" logo={false} armL={10} armR={-10} lookX={8} />
          <Character id="kid" frame={f + 20} x={340} y={660} scale={0.62} expression={f > 50 ? 'wow' : 'skeptic'} hair={C.yellow} shirt={C.red} shirt2="#C93D47" logo={false} armL={10} armR={-10} lookX={8} />
          <Svg>
            <P.Table x={40} y={1000} s={1.1} />
            <g transform={`translate(640 ${720 + Math.sin(f / 6) * 10}) rotate(${-8 + Math.sin(f / 9) * 4})`}><P.Plans x={0} y={0} s={1.3} /></g>
          </Svg>
          <Hero frame={f} x={660} y={1400} scale={0.88} expression="excited" talk={talk} armL={140} armR={-150} lookX={-10} />
        </Scene>
      );
    case 'secret':
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={96} top={90} parts={[{t: '¿HABITACIÓN'}, {t: 'SECRETA?', hl: true, nl: true}]} />
          <Svg><P.Bookshelf x={360} y={420} s={1.05} open={ease(f, 4, 20)} frame={f} /></Svg>
          <Chip f={f} at={14} x={60} y={1060} w={640} text="100% NO ES UNA EXCUSA" bg={C.yellow} size={46} rot={-4} />
          <Hero frame={f} x={690} y={1400} scale={0.85} expression="wink" talk={talk} armL={140} pointL armR={-14} />
        </Scene>
      );
    case 'outro': {
      const confetti = f > 6;
      return (
        <Scene {...common}>
          <AnimatedText frame={f} start={2} stagger={3} size={112} top={110} parts={[{t: '¿TÚ CONSTRUIRÍAS'}, {t: 'UNO?', hl: true, nl: true}]} />
          <Chip f={f} at={26} x={160} y={560} w={760} text="¡Te leo en comentarios!" bg={C.white} size={56} rot={-3} />
          <Chip f={f} at={44} x={90} y={1090} w={900} text="Proyecto conceptual: consulta siempre a profesionales" bg={C.navy} color={C.white} size={32} rot={0} from="bottom" />
          <Character frame={f} x={290} y={680} scale={1.25} expression={f < 40 ? 'excited' : 'wink'} talk={talk} armL={20} armR={-135} pointR lookY={4} />
          {confetti && Array.from({length: 40}).map((_, i) => {
            const t = (f - 6) / 30; const r = (k) => { const x = Math.sin(i * 91.7 + k) * 1e4; return x - Math.floor(x); };
            return <div key={i} style={{position: 'absolute', left: 540 + (r(1) - 0.5) * 1300 * Math.min(1, t), top: 300 - 400 * r(2) * Math.min(1, t * 2) + 700 * t * t * (0.4 + r(3) * 0.4), width: 22, height: 12, background: [C.orange, C.teal, C.yellow, C.red][i % 4], border: `3px solid ${C.navy}`, borderRadius: 4, transform: `rotate(${f * 9 + i * 40}deg)`}} />;
          })}
        </Scene>
      );
    }
    default: return null;
  }
};

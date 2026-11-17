import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {C, ease, sp} from '../../src/lib';
import {makeHelpers} from '../../shared/src/helpers';
import {Scene} from '../../src/Scene';
import {Character} from '../../src/Character';
import {AnimatedText} from '../../src/AnimatedText';
import {FloatingCard, HandArrow, Burst} from '../../src/FloatingCards';
import {Brain} from '../../src/Icons';

const H = makeHelpers(TL);
const S = {stroke: C.navy, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};
const Svg = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
const Chip = ({f, at, x, y, w, text, bg = C.white, color = C.navy, size = 42, rot = -3, from = 'left'}) => (
  <FloatingCard frame={f} start={at} from={from} x={x} y={y} w={w} rot={rot} pad={16} bg={bg}>
    <div style={{fontSize: size, fontWeight: 700, color, textAlign: 'center', lineHeight: 1.1}}>{text}</div>
  </FloatingCard>
);
const Stamp = ({f, at, x, y, text, color = C.red, size = 84, rot = -10}) => {
  if (f < at) return null;
  const s = sp(f, at, {damping: 7, stiffness: 260, mass: 0.6});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${2.2 - 1.2 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, border: `10px solid ${color}`, borderRadius: 22, padding: '0 26px', background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap'}}>{text}</div>;
};
const Hero = ({k, f, ...p}) => <Character frame={f + 40} talk={H.mouth(k, f) * 0.6} {...p} />;
// bostezo: apertura que crece y se cierra
const yawnAmt = (f, a, len = 50) => Math.sin(Math.min(1, Math.max(0, (f - a) / len)) * Math.PI);
const Zs = ({f, x, y}) => <g>{[0, 1, 2].map((i) => { const t = (f / 30 + i / 3) % 1; return <text key={i} x={x + t * 60} y={y - t * 120} fontFamily="Fredoka" fontWeight={700} fontSize={40 + t * 40} fill={C.navy} opacity={1 - t}>Z</text>; })}</g>;

// iconos
const Lungs = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(f / 10) * 0.04)})`}>
    <path d="M0 -150 L0 -40 M0 -40 Q-30 -20 -50 0 M0 -40 Q30 -20 50 0" {...S} strokeWidth={14} fill="none" />
    <path d="M-30 -60 C-120 -80 -170 40 -150 130 C-140 170 -60 170 -40 120 C-30 60 -30 0 -30 -60 Z" fill={C.pink} {...S} />
    <path d="M30 -60 C120 -80 170 40 150 130 C140 170 60 170 40 120 C30 60 30 0 30 -60 Z" fill={C.pink} {...S} />
  </g>
);
const O2 = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={42} fill="#BFE6FF" {...S} strokeWidth={5} />
    <text y={14} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={38} fill={C.navy}>O₂</text>
  </g>
);
const Thermo = ({x, y, s = 1, level = 0.7}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-170} width={44} height={200} rx={22} fill={C.white} {...S} />
    <rect x={-10} y={-150 + (1 - level) * 160} width={20} height={20 + level * 160} rx={10} fill={C.red} />
    <circle cy={50} r={40} fill={C.red} {...S} />
  </g>
);
const Fan = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${f * 18})`}>{[0, 120, 240].map((a) => <ellipse key={a} transform={`rotate(${a}) translate(0 -45)`} rx={22} ry={45} fill={C.teal} {...S} strokeWidth={4} />)}</g>
    <circle r={14} fill={C.navy} />
    {[0, 1, 2].map((i) => { const t = (f / 15 + i / 3) % 1; return <path key={i} d={`M${-100 - t * 120} ${-30 + i * 30} q-30 -14 -60 0`} stroke={C.air} strokeWidth={7} fill="none" strokeLinecap="round" opacity={1 - t} />; })}
  </g>
);
const Sun = ({f}) => <g>{Array.from({length: 8}).map((_, i) => <path key={i} transform={`rotate(${i * 45 + f})`} d="M0 -70 L0 -100" stroke={C.orange} strokeWidth={10} strokeLinecap="round" />)}<circle r={56} fill={C.yellow} {...S} /></g>;
const Moon = () => <g><path d="M20 -70 A70 70 0 1 0 60 40 A56 56 0 1 1 20 -70 Z" fill="#FFF3C4" {...S} /><circle cx={50} cy={-50} r={6} fill={C.navy} /><circle cx={-60} cy={-60} r={5} fill={C.navy} /></g>;
const Clock = ({f}) => <g><circle r={70} fill={C.white} {...S} /><path d={`M0 0 L0 -50`} transform={`rotate(${f * 2})`} {...S} strokeWidth={8} /><path d="M0 0 L32 0" transform={`rotate(${f * 0.2})`} {...S} strokeWidth={8} /><circle r={8} fill={C.navy} /></g>;
const Eye = () => <g><path d="M-80 0 Q0 -70 80 0 Q0 70 -80 0 Z" fill={C.white} {...S} /><circle r={28} fill={C.blue || '#2F6FD6'} {...S} strokeWidth={4} /><circle r={12} fill={C.navy} /></g>;
const Ear = () => <g><path d="M-20 -80 C50 -100 80 -20 40 30 C20 50 30 80 0 90 C-30 95 -40 60 -20 50" fill={C.skin} {...S} /><path d="M-5 -45 C30 -50 40 -10 15 10" fill="none" {...S} strokeWidth={5} /></g>;
const Book = () => <g><path d="M-90 -60 Q-45 -80 0 -60 L0 70 Q-45 50 -90 70 Z" fill={C.white} {...S} /><path d="M90 -60 Q45 -80 0 -60 L0 70 Q45 50 90 70 Z" fill={C.white} {...S} /><text x={-45} y={0} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={18} fill={C.navy}>BOSTEZO</text><path d="M20 -30 L70 -36 M20 -10 L70 -16 M20 10 L60 6" stroke={C.navy} strokeWidth={4} /></g>;
const Heart = ({s = 1}) => <path transform={`scale(${s})`} d="M0 30 C-60 -10 -50 -60 -20 -60 C-5 -60 0 -45 0 -40 C0 -45 5 -60 20 -60 C50 -60 60 -10 0 30 Z" fill={C.red} {...S} strokeWidth={4} />;
const Animal = ({kind, open = 0, f}) => {
  const face = kind === 'lion' ? '#F2B544' : kind === 'cat' ? '#C9C9D6' : '#C98E64';
  return (
    <g>
      {kind === 'lion' && <circle r={110} fill="#B8671E" {...S} />}
      {kind === 'cat' && <path d="M-70 -40 L-60 -110 L-20 -70 Z M70 -40 L60 -110 L20 -70 Z" fill={face} {...S} />}
      {kind === 'dog' && <path d="M-70 -50 Q-120 -10 -90 60 L-60 0 Z M70 -50 Q120 -10 90 60 L60 0 Z" fill="#8B5A2B" {...S} />}
      <circle r={78} fill={face} {...S} />
      <path d="M-40 -18 Q-28 -8 -16 -18 M16 -18 Q28 -8 40 -18" {...S} strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={30} rx={20 + open * 8} ry={8 + open * 28} fill="#7A1F2B" {...S} strokeWidth={4} />
      {kind === 'cat' && <path d="M-30 20 L-80 10 M-30 28 L-80 34 M30 20 L80 10 M30 28 L80 34" stroke={C.navy} strokeWidth={3} />}
      <ellipse cx={0} cy={2} rx={10} ry={7} fill={C.navy} />
    </g>
  );
};

// ---------- 1. Gancho ----------
const S1 = () => {
  const f = useCurrentFrame(); const k = 0;
  const bos = H.ev(k, 'bosteces'), casi = H.ev(k, 'casi');
  const y = yawnAmt(f, bos - 6, 46);
  return (
    <Scene frame={f} transition="none" seed={31} camera={{scale: 1.1 - ease(f, 0, 12) * 0.1 + y * 0.04}}>
      <AnimatedText frame={f} start={-12} stagger={2} size={104} top={100} shake={12} parts={[{t: '¿POR QUÉ'}, {t: 'BOSTEZAMOS?', hl: true, nl: true}]} />
      <Hero k={k} f={f} x={280} y={440} scale={1.33} expression={y > 0.15 ? 'yawn' : f > casi ? 'thinking' : 'happy'} talk={y > 0.15 ? y : H.mouth(k, f) * 0.6} armL={y > 0.15 ? 20 + y * 150 : f > casi ? 70 : 12} armR={y > 0.15 ? -20 - y * 150 : f > casi ? -70 : -12} />
      <Svg>{y > 0.3 && <Zs f={f} x={760} y={640} />}
        {f > casi && [0, 1, 2].map((i) => <text key={i} x={250 + i * 270} y={560 + Math.sin(f / 6 + i) * 14} fontFamily="Fredoka" fontWeight={700} fontSize={110} fill={C.orange} stroke={C.navy} strokeWidth={5} paintOrder="stroke" opacity={sp(f, casi + i * 4)}>?</text>)}
      </Svg>
      <Chip f={f} at={casi} x={560} y={1120} w={440} text="…O CASI" bg={C.yellow} size={56} rot={4} from="right" />
    </Scene>
  );
};
// ---------- 2. Oxígeno: no confirmado ----------
const S2 = () => {
  const f = useCurrentFrame(); const k = 1;
  const ox = H.ev(k, 'oxigeno'), con = H.ev(k, 'confirmaron');
  return (
    <Scene frame={f} transition="slide" seed={32}>
      <AnimatedText frame={f} start={4} stagger={3} size={96} top={90} parts={[{t: 'TEORÍA ANTIGUA:'}, {t: 'MÁS OXÍGENO', hl: true, nl: true}]} />
      <Svg>
        <Lungs x={540} y={800} s={1.6} f={f} />
        {f > ox - 6 && Array.from({length: 6}).map((_, i) => { const t = ((f - ox) / 40 + i / 6) % 1; return <O2 key={i} x={180 + i * 140 + Math.sin(t * 6) * 20} y={420 + t * 300} s={0.8 * (1 - t * 0.5)} />; })}
      </Svg>
      <Stamp f={f} at={con} x={540} y={850} text="NO CONFIRMADO" size={90} />
      <Chip f={f} at={con + 10} x={60} y={1090} w={520} text="Más oxígeno ≠ menos bostezos" bg={C.white} size={36} />
      <Hero k={k} f={f} x={680} y={1410} scale={0.85} expression={f < con ? 'thinking' : 'surprised'} armL={f < con ? 14 : 150} armR={f < con ? -14 : -150} />
    </Scene>
  );
};
// ---------- 3. Refrescar el cerebro ----------
const S3 = () => {
  const f = useCurrentFrame(); const k = 2;
  const ref = H.ev(k, 'refrescar');
  return (
    <Scene frame={f} transition="zoom" seed={33}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: 'REFRESCAR'}, {t: 'EL CEREBRO', hl: true, nl: true}]} />
      <div style={{position: 'absolute', left: 300, top: 470, transform: `scale(${sp(f, 2)}) rotate(${Math.sin(f / 12) * 4}deg)`}}><Brain frame={f} size={480} glow={ease(f, ref, ref + 10)} /></div>
      <Svg>
        <g opacity={sp(f, ref - 4)}><Fan x={900} y={650} s={1.3} f={f} /></g>
        <Thermo x={170} y={800} s={1.3} level={0.85 - ease(f, ref, ref + 40) * 0.4} />
      </Svg>
      <Chip f={f} at={8} x={300} y={1080} w={600} text="Una de las teorías más estudiadas" bg={C.yellow} size={36} rot={2} from="right" />
    </Scene>
  );
};
// ---------- 4. Aire y sangre ----------
const S4 = () => {
  const f = useCurrentFrame(); const k = 3;
  const air = H.ev(k, 'aire'), san = H.ev(k, 'sangre'), tem = H.ev(k, 'temperatura');
  const y = 0.6 + 0.4 * Math.sin(f / 20);
  return (
    <Scene frame={f} transition="up" seed={34}>
      <AnimatedText frame={f} start={4} stagger={3} size={96} top={90} exitAt={tem - 10} parts={[{t: 'BOCA ABIERTA:'}, {t: 'AIRE + SANGRE', hl: true, nl: true}]} />
      {f >= tem - 4 && <AnimatedText frame={f} start={tem - 4} stagger={3} size={96} top={90} parts={[{t: 'PODRÍA REGULAR'}, {t: 'LA TEMPERATURA', hl: true, nl: true}]} />}
      <Hero k={k} f={f} x={220} y={420} scale={1.38} expression="yawn" talk={y} armL={10} armR={-10} />
      <Svg>
        {f >= air && [0, 1, 2, 3].map((i) => { const t = ((f - air) / 25 + i / 4) % 1; return <path key={i} d={`M${1000 - t * 360} ${880 + i * 22 - 40} q-30 -16 -60 0`} stroke={C.air} strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - t * 0.6} />; })}
        {f >= san && <g>
          <path d="M260 800 C200 600 360 470 480 470 C640 470 760 560 780 760" fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="18 16" strokeDashoffset={-f * 4} opacity={ease(f, san, san + 10)} strokeLinecap="round" />
          <path d="M300 840 C260 660 380 520 480 520 C620 520 720 600 740 760" fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="18 16" strokeDashoffset={f * 4} opacity={ease(f, san, san + 10) * 0.7} strokeLinecap="round" />
        </g>}
        {f >= tem - 8 && <Thermo x={940} y={540} s={1} level={0.85 - ease(f, tem, tem + 30) * 0.35} />}
      </Svg>
      <Chip f={f} at={air} x={720} y={1000} w={300} text="AIRE" bg={C.air} size={44} from="right" rot={4} />
      <Chip f={f} at={san} x={60} y={1100} w={360} text="SANGRE" bg={C.red} color={C.white} size={44} />
    </Scene>
  );
};
// ---------- 5. Momentos de cambio ----------
const S5 = () => {
  const f = useCurrentFrame(); const k = 4;
  const items = [['despertarnos', 'AL DESPERTAR', Sun], ['dormir', 'ANTES DE DORMIR', Moon], ['aburridos', 'ABURRIDOS', Clock]];
  return (
    <Scene frame={f} transition="iris" seed={35}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: 'MOMENTOS DE'}, {t: 'CAMBIO', hl: true, nl: true}]} />
      {items.map(([w, label, Icon], i) => {
        const a = H.ev(k, w);
        return (
          <FloatingCard key={w} frame={f} start={a - 2} from={i % 2 ? 'right' : 'left'} x={i % 2 ? 470 : 90} y={400 + i * 270} w={520} rot={i % 2 ? 3 : -3} pad={18}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <svg width={170} height={170} viewBox="-100 -100 200 200" style={{overflow: 'visible'}}><Icon f={f} /></svg>
              <div style={{fontSize: 44, fontWeight: 700, lineHeight: 1.05}}>{label}</div>
            </div>
          </FloatingCard>
        );
      })}
    </Scene>
  );
};
// ---------- 6. Contagioso ----------
const S6 = () => {
  const f = useCurrentFrame(); const k = 5;
  const con = H.ev(k, 'contagioso');
  const people = [
    {x: -40, hair: C.navy2, shirt: C.orange, shirt2: C.orange2, hairStyle: 'spiky', logo: true},
    {x: 330, hair: '#8B4A2B', shirt: '#B07CE0', shirt2: '#9A66CC', hairStyle: 'long', logo: false},
    {x: 700, hair: C.yellow, shirt: C.teal, shirt2: C.teal2, hairStyle: 'short', logo: false},
  ];
  return (
    <Scene frame={f} transition="slide" seed={36}>
      <AnimatedText frame={f} start={con - 6} stagger={3} size={104} top={90} parts={[{t: '¡ES'}, {t: 'CONTAGIOSO!', hl: true}]} />
      {people.map((p, i) => {
        const y = yawnAmt(f, con - 4 + i * 16, 40);
        return <Character key={i} id={`p${i}`} frame={f + i * 13} x={p.x} y={480} scale={0.95} expression={y > 0.15 ? 'yawn' : 'happy'} talk={y} hair={p.hair} shirt={p.shirt} shirt2={p.shirt2} hairStyle={p.hairStyle} logo={p.logo} armL={y > 0.15 ? 30 + y * 120 : 12} armR={y > 0.15 ? -30 - y * 120 : -12} />;
      })}
      <Svg>{[0, 1].map((i) => <HandArrow key={i} frame={f} start={con + 6 + i * 16} from={[300 + i * 370, 640]} to={[420 + i * 370, 640]} bend={-0.4} color={C.orange} width={9} />)}</Svg>
      {[['ver', Eye, 'VER'], ['oir', Ear, 'OÍR'], ['leer', Book, 'LEER']].map(([w, Icon, label], i) => {
        const a = H.ev(k, w); const s = sp(f, a - 2);
        return f >= a - 2 && (
          <div key={w} style={{position: 'absolute', left: 90 + i * 320, top: 1060, width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s})`}}>
            <div style={{width: 180, height: 140, background: C.white, border: `6px solid ${C.navy}`, borderRadius: 26, boxShadow: `8px 8px 0 ${C.navy}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={140} height={120} viewBox="-100 -100 200 200" style={{overflow: 'visible'}}><Icon /></svg>
            </div>
            <div style={{marginTop: 6, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.navy}}>{label}</div>
          </div>
        );
      })}
    </Scene>
  );
};
// ---------- 7. Empatía ----------
const S7 = () => {
  const f = useCurrentFrame(); const k = 6;
  const emp = H.ev(k, 'empatia');
  return (
    <Scene frame={f} transition="flash" seed={37}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: 'EMPATÍA Y'}, {t: 'VÍNCULOS', hl: true, nl: true}]} />
      <Character id="a" frame={f + 40} x={20} y={560} scale={1.05} expression="happy" talk={H.mouth(k, f) * 0.6} armL={12} armR={-60} lookX={10} />
      <Character id="b" frame={f + 10} x={560} y={560} scale={1.05} expression="happy" hair="#8B4A2B" hairStyle="long" shirt="#B07CE0" shirt2="#9A66CC" logo={false} armL={60} armR={-12} lookX={-10} />
      <Svg>
        <g transform={`translate(540 ${640 + Math.sin(f / 8) * 12}) scale(${sp(f, emp - 2) * 1.8})`}><Heart /></g>
        {f > emp && Array.from({length: 8}).map((_, i) => { const t = ((f - emp) / 40 + i / 8) % 1; return <g key={i} transform={`translate(${200 + i * 95} ${1150 - t * 600}) scale(${0.5 * (1 - t) + 0.2})`} opacity={1 - t}><Heart /></g>; })}
      </Svg>
      <Chip f={f} at={8} x={240} y={1110} w={600} text="Según algunos estudios" bg={C.white} size={38} rot={-2} />
    </Scene>
  );
};
// ---------- 8. Bebés y animales ----------
const S8 = () => {
  const f = useCurrentFrame(); const k = 7;
  const beb = H.ev(k, 'bebes'), ani = H.ev(k, 'animales');
  return (
    <Scene frame={f} transition="spin" seed={38}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: '¡BEBÉS Y'}, {t: 'ANIMALES!', hl: true, nl: true}]} />
      <Svg>
        <g transform={`translate(540 640) scale(${sp(f, beb - 4)})`}>
          <circle r={210} fill="#FFD9D6" {...S} strokeWidth={8} />
          <circle r={190} fill="none" stroke="#FFB3AD" strokeWidth={6} strokeDasharray="10 12" />
          <path d="M-20 -60 C60 -70 110 10 80 80 C60 120 -10 130 -50 100 C-90 70 -100 10 -70 -20" fill={C.skin} {...S} />
          <circle cx={-30} cy={-50} r={70} fill={C.skin} {...S} />
          <path d="M-58 -62 Q-48 -54 -38 -62" {...S} strokeWidth={4} fill="none" />
          <ellipse cx={-34} cy={-22} rx={10} ry={8 + yawnAmt(f, beb, 40) * 14} fill="#7A1F2B" {...S} strokeWidth={3} />
          <text x={0} y={250} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill={C.navy}>ANTES DE NACER</text>
        </g>
        {['cat', 'dog', 'lion'].map((kind, i) => (
          <g key={kind} transform={`translate(${200 + i * 340} 1090) scale(${sp(f, ani - 2 + i * 5) * 0.9})`}><Animal kind={kind} f={f} open={yawnAmt(f, ani + i * 10, 36)} /></g>
        ))}
      </Svg>
    </Scene>
  );
};
// ---------- 9. Cierre ----------
const S9 = () => {
  const f = useCurrentFrame(); const k = 8;
  const cie = H.ev(k, 'ciencia');
  return (
    <Scene frame={f} transition="punch" seed={39}>
      <AnimatedText frame={f} start={4} stagger={3} size={92} top={100} exitAt={cie - 10} parts={[{t: '¿HAS BOSTEZADO?'}]} />
      {f >= cie - 4 && <AnimatedText frame={f} start={cie - 4} stagger={3} size={100} top={90} shake={12} parts={[{t: 'NO ES ABURRIMIENTO,'}, {t: '¡ES CIENCIA!', hl: true, nl: true}]} />}
      <Hero k={k} f={f} x={280} y={430} scale={1.33} expression={f < cie ? 'wink' : 'excited'} armL={20} armR={-125} pointR />
      {f > cie && Array.from({length: 40}).map((_, i) => {
        const t = (f - cie) / 30; const r = (q) => { const x = Math.sin(i * 91.7 + q) * 1e4; return x - Math.floor(x); };
        return <div key={i} style={{position: 'absolute', left: 540 + (r(1) - 0.5) * 1300 * Math.min(1, t), top: 300 - 400 * r(2) * Math.min(1, t * 2) + 700 * t * t * (0.4 + r(3) * 0.4), width: 22, height: 12, background: [C.orange, C.teal, C.yellow, C.red][i % 4], border: `3px solid ${C.navy}`, borderRadius: 4, transform: `rotate(${f * 9 + i * 40}deg)`}} />;
      })}
    </Scene>
  );
};
export const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9];

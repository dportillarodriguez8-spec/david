import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {C, ease, sp} from '../../src/lib';
import {makeHelpers} from '../../shared/src/helpers';
import {Scene} from '../../src/Scene';
import {Character} from '../../src/Character';
import {AnimatedText} from '../../src/AnimatedText';
import {FloatingCard, HandArrow, HandCircle, Burst} from '../../src/FloatingCards';

const H = makeHelpers(TL);
const ICE = '#CFF3FF', ICE2 = '#9BDDF2', WATER = '#5BB8F0', WATER2 = '#3A8FD0', SODA = '#C9853A';
const S = {stroke: C.navy, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};
const Svg = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
const Chip = ({f, at, x, y, w, text, bg = C.white, color = C.navy, size = 42, rot = -3, from = 'left'}) => (
  <FloatingCard frame={f} start={at} from={from} x={x} y={y} w={w} rot={rot} pad={16} bg={bg}>
    <div style={{fontSize: size, fontWeight: 700, color, textAlign: 'center', lineHeight: 1.1}}>{text}</div>
  </FloatingCard>
);
const Hero = ({k, f, ...p}) => <Character frame={f + 40} talk={H.mouth(k, f) * 0.6} {...p} />;

const IceCube = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-50} y={-50} width={100} height={100} rx={22} fill={ICE} {...S} strokeWidth={5} opacity={0.95} />
    <path d="M-30 -32 L4 -32" stroke={C.white} strokeWidth={9} strokeLinecap="round" />
    <path d="M-32 -16 L-32 6" stroke={C.white} strokeWidth={7} strokeLinecap="round" />
  </g>
);
/** Vaso con líquido y cubitos que flotan. */
const Glass = ({f, x, y, s = 1, liquid = WATER, cubes = 3, straw = false}) => {
  const lvl = 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <clipPath id={`gl${x}`}><path d="M-170 -260 L170 -260 L140 260 L-140 260 Z" /></clipPath>
      <g clipPath={`url(#gl${x})`}>
        <path d={`M-200 ${-lvl} ${Array.from({length: 12}).map((_, i) => `L${-200 + i * 40} ${-lvl + Math.sin(i + f / 6) * 6}`).join(' ')} L240 300 L-200 300 Z`} fill={liquid} opacity={0.85} />
        {Array.from({length: 8}).map((_, i) => <circle key={i} cx={-110 + i * 30} cy={240 - ((f * 3 + i * 47) % 340)} r={6 + (i % 3) * 3} fill={C.white} opacity={0.5} />)}
      </g>
      {straw && <path d="M60 -330 L20 200" stroke={C.red} strokeWidth={22} strokeLinecap="round" />}
      {Array.from({length: cubes}).map((_, i) => <IceCube key={i} x={-80 + i * 85} y={-lvl - 20 + Math.sin(f / 9 + i * 2) * 8} rot={Math.sin(f / 14 + i) * 10 + i * 12} s={0.9} />)}
      <path d="M-170 -260 L170 -260 L140 260 L-140 260 Z" fill="rgba(255,255,255,0.18)" {...S} strokeWidth={8} />
      <path d="M-130 -220 L-110 200" stroke={C.white} strokeWidth={12} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};
/** Molécula de agua (oxígeno rojo, dos hidrógenos blancos, ángulo ~104,5°). */
const Molecule = ({x, y, s = 1, rot = 0, o = 1, h = 1, labels = false}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[-52, 52].map((a, i) => {
      const r = (a * Math.PI) / 180; const hx = Math.sin(r) * 62, hy = Math.cos(r) * 62;
      return h > 0 && <g key={i} transform={`scale(${h})`}><line x1={0} y1={0} x2={hx} y2={hy} stroke={C.navy} strokeWidth={10} /><circle cx={hx} cy={hy} r={24} fill={C.white} {...S} strokeWidth={5} />{labels && <text x={hx} y={hy + 10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill={C.navy}>H</text>}</g>;
    })}
    <g transform={`scale(${o})`}><circle r={40} fill={C.red} {...S} strokeWidth={5} />{labels && <text y={12} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={36} fill={C.white}>O</text>}</g>
  </g>
);
const Stamp = ({f, at, x, y, text, color = C.red, size = 90, rot = -10}) => {
  if (f < at) return null;
  const s = sp(f, at, {damping: 7, stiffness: 260, mass: 0.6});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${2.2 - 1.2 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2), fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color, border: `10px solid ${color}`, borderRadius: 22, padding: '0 26px', background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap'}}>{text}</div>;
};

// ---------- 1. Gancho ----------
const S1 = () => {
  const f = useCurrentFrame(); const k = 0;
  const deb = H.ev(k, 'deberia');
  return (
    <Scene frame={f} transition="none" seed={21} camera={{scale: 1.12 - ease(f, 0, 12) * 0.12 + ease(f, 12, H.sLen(k)) * 0.05}}>
      <AnimatedText frame={f} start={-12} stagger={2} size={84} top={110} shake={14} parts={[{t: '¿POR QUÉ EL HIELO'}, {t: 'FLOTA?', hl: true, nl: true}]} />
      <Svg><Glass f={f} x={540} y={820} s={1.15} cubes={3} /></Svg>
      <Stamp f={f} at={deb} x={540} y={1130} text="¡NO DEBERÍA!" />
      <Hero k={k} f={f} x={680} y={1400} scale={0.88} expression={f < deb ? 'surprised' : 'wow'} armL={140} pointL armR={-14} lookX={-10} />
    </Scene>
  );
};
// ---------- 2. Casi todo se hunde ----------
const S2 = () => {
  const f = useCurrentFrame(); const k = 1;
  const sol = H.ev(k, 'solidas'), hun = H.ev(k, 'hunden');
  const drop = ease(f, hun - 6, hun + 14);
  return (
    <Scene frame={f} transition="slide" seed={22}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: 'SÓLIDO ='}, {t: 'MÁS DENSO', hl: true, nl: true}]} />
      <Svg>
        {/* vaso de otra sustancia: el sólido se hunde */}
        <g transform="translate(540 820)">
          <path d="M-250 -260 L250 -260 L220 280 L-220 280 Z" fill="rgba(255,255,255,0.25)" {...S} strokeWidth={8} />
          <path d="M-246 -150 L246 -150 L220 278 L-220 278 Z" fill="#F2C14E" opacity={0.75} />
          <g transform={`translate(0 ${-230 + drop * 400})`}>
            <rect x={-80} y={-60} width={160} height={120} rx={16} fill="#E0A21F" {...S} />
            {Array.from({length: 12}).map((_, i) => <circle key={i} cx={-55 + (i % 4) * 36} cy={-35 + Math.floor(i / 4) * 35} r={14} fill="#FFF4C9" stroke={C.navy} strokeWidth={3} />)}
          </g>
          {drop > 0.9 && <path d="M-120 250 Q0 220 120 250" stroke={C.navy} strokeWidth={5} fill="none" opacity={0.5} />}
        </g>
      </Svg>
      <Chip f={f} at={sol - 4} x={60} y={420} w={520} text="Moléculas muy juntas" bg={C.yellow} size={40} />
      <Chip f={f} at={hun} x={600} y={1100} w={420} text="¡SE HUNDE!" bg={C.white} size={52} rot={4} from="right" />
      <Hero k={k} f={f} x={-30} y={1400} scale={0.85} expression="thinking" armR={-120} pointR armL={14} />
    </Scene>
  );
};
// ---------- 3. El agua es rebelde: molécula y puentes de hidrógeno ----------
const S3 = () => {
  const f = useCurrentFrame(); const k = 2;
  const reb = H.ev(k, 'rebelde'), ox = H.ev(k, 'oxigeno'), hi = H.ev(k, 'hidrogeno'), pu = H.ev(k, 'puentes');
  const phase2 = f > ox - 10;
  const mols = [[540, 760 - ease(f, pu - 10, pu) * 60, 0], [300, 900, 60], [780, 900, -60], [540, 1080, 180]];
  return (
    <Scene frame={f} transition="zoom" seed={23}>
      {!phase2 && <AnimatedText frame={f} start={reb - 8} stagger={3} size={110} top={100} parts={[{t: 'EL AGUA ES'}, {t: 'REBELDE', hl: true, nl: true}]} />}
      {phase2 && <AnimatedText frame={f} start={ox - 8} stagger={3} size={96} top={100} exitAt={pu - 10} parts={[{t: 'H₂O:', hl: true}, {t: '1 OXÍGENO + 2 HIDRÓGENOS', nl: true}]} />}
      {phase2 && f >= pu - 4 && <AnimatedText frame={f} start={pu - 4} stagger={3} size={96} top={100} parts={[{t: 'PUENTES DE'}, {t: 'HIDRÓGENO', hl: true, nl: true}]} />}
      <Svg>
        {!phase2 && (
          <g transform={`translate(540 ${820 + Math.sin(f / 6) * 14}) scale(${sp(f, 2)})`}>
            <path d="M0 -230 C90 -110 170 -20 170 70 A170 170 0 0 1 -170 70 C-170 -20 -90 -110 0 -230 Z" fill={WATER} {...S} strokeWidth={8} />
            <rect x={-120} y={-10} width={100} height={52} rx={18} fill={C.navy} /><rect x={20} y={-10} width={100} height={52} rx={18} fill={C.navy} /><path d="M-20 10 L20 10" stroke={C.navy} strokeWidth={10} />
            <path d="M-50 110 Q0 140 50 110" stroke={C.navy} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M-90 -60 Q-70 -110 -40 -140" stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
        )}
        {phase2 && mols.map(([x, y, r], i) => {
          const show = i === 0 || f >= pu - 6;
          const s = i === 0 ? 2.6 - ease(f, pu - 10, pu) * 1.6 : sp(f, pu - 6 + i * 3);
          return show && <Molecule key={i} x={x} y={y} rot={r} s={s} o={i === 0 ? sp(f, ox - 4) : 1} h={i === 0 ? sp(f, hi - 4) : 1} labels />;
        })}
        {phase2 && f >= pu && [[540, 700, 300, 900], [540, 700, 780, 900], [300, 900, 540, 1080], [780, 900, 540, 1080]].map(([a, b, c, d], i) => (
          <line key={i} x1={a + (c - a) * 0.3} y1={b + (d - b) * 0.3} x2={a + (c - a) * 0.3 + (c - a) * 0.4 * ease(f, pu + i * 3, pu + i * 3 + 10)} y2={b + (d - b) * 0.3 + (d - b) * 0.4 * ease(f, pu + i * 3, pu + i * 3 + 10)} stroke={C.orange} strokeWidth={9} strokeDasharray="14 12" strokeLinecap="round" />
        ))}
      </Svg>
      {phase2 && <Chip f={f} at={ox} x={640} y={500} w={360} text="OXÍGENO" bg={C.red} color={C.white} size={40} from="right" rot={4} />}
      {phase2 && <Chip f={f} at={hi} x={60} y={560} w={380} text="HIDRÓGENO" bg={C.white} size={40} />}
      <Hero k={k} f={f} x={-40} y={1420} scale={0.78} expression={phase2 ? 'happy' : 'wink'} armR={-130} pointR armL={14} />
    </Scene>
  );
};
// ---------- 4. Al congelarse: panal de hexágonos ----------
const R = 92; // radio del hexágono
const HEX = [];
for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
  const cx = 230 + col * R * 1.73 + (row % 2) * R * 0.865, cy = 470 + row * R * 1.5;
  HEX.push([cx, cy]);
}
const VERTS = (() => {
  const set = new Map();
  HEX.forEach(([cx, cy]) => { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; const x = Math.round(cx + R * Math.cos(a)), y = Math.round(cy + R * Math.sin(a)); set.set(`${Math.round(x / 8)},${Math.round(y / 8)}`, [x, y]); } });
  return [...set.values()].filter(([x, y]) => x > 90 && x < 990 && y > 400 && y < 1180);
})();
const S4 = () => {
  const f = useCurrentFrame(); const k = 3;
  const con = H.ev(k, 'congela'), pan = H.ev(k, 'panal'), vac = H.ev(k, 'vacio');
  const fz = ease(f, con, con + 40);
  const rnd = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
  return (
    <Scene frame={f} transition="up" seed={24} tint={fz > 0.5 ? '#E3F3FA' : undefined}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} exitAt={pan - 10} parts={[{t: 'AL'}, {t: 'CONGELARSE…', hl: true}]} />
      <AnimatedText frame={f} start={pan - 6} stagger={3} size={96} top={90} parts={[{t: 'UN PANAL DE'}, {t: 'HEXÁGONOS', hl: true, nl: true}]} />
      <Svg>
        <rect x={60} y={380} width={960} height={820} rx={40} fill={fz > 0.3 ? '#F1FBFF' : '#DDF1FD'} stroke={C.navy} strokeWidth={7} />
        {fz > 0.3 && HEX.map(([cx, cy], i) => (
          <path key={'h' + i} d={Array.from({length: 6}).map((_, j) => { const a = Math.PI / 6 + (j * Math.PI) / 3; return `${j ? 'L' : 'M'}${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)}`; }).join(' ') + ' Z'} fill="none" stroke={C.orange} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, pan - 4, pan + 10)} />
        ))}
        {VERTS.map(([vx, vy], i) => {
          const lx = 130 + rnd(i, 1) * 820 + Math.sin(f / 7 + i) * 30, ly = 430 + rnd(i, 2) * 720 + Math.cos(f / 9 + i) * 30;
          return <Molecule key={i} x={lx + (vx - lx) * fz} y={ly + (vy - ly) * fz} s={0.42} rot={(1 - fz) * (f * 3 + i * 40) + fz * (i % 2 ? 180 : 0)} />;
        })}
        {f >= vac && HEX.slice(5, 8).map(([cx, cy], i) => <HandCircle key={i} frame={f} start={vac + i * 4} cx={cx} cy={cy} r={48} width={8} />)}
        {fz > 0 && fz < 1 && Array.from({length: 10}).map((_, i) => <path key={'s' + i} transform={`translate(${100 + i * 95} ${400 + ((f * 6 + i * 70) % 780)}) scale(${0.6})`} d="M0 -30 L0 30 M-26 -15 L26 15 M-26 15 L26 -15" stroke={C.white} strokeWidth={8} strokeLinecap="round" />)}
      </Svg>
      <Chip f={f} at={vac} x={540} y={1090} w={460} text="ESPACIO VACÍO" bg={C.yellow} size={46} rot={3} from="right" />
    </Scene>
  );
};
// ---------- 5. +9 % de volumen, menos denso ----------
const S5 = () => {
  const f = useCurrentFrame(); const k = 4;
  const nue = H.ev(k, 'nueve'), den = H.ev(k, 'denso'), flo = H.ev(k, 'flota5');
  const grow = ease(f, nue - 4, nue + 14);
  const part2 = f >= den - 8;
  return (
    <Scene frame={f} transition="iris" seed={25}>
      {!part2 && <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} parts={[{t: 'EL HIELO OCUPA'}, {t: '≈ 9% MÁS', hl: true, nl: true}]} />}
      {part2 && <AnimatedText frame={f} start={den - 8} stagger={3} size={104} top={90} parts={[{t: 'MENOS DENSO ='}, {t: '¡FLOTA!', hl: true, nl: true}]} />}
      <Svg>
        {!part2 && (
          <g>
            <g transform="translate(300 1000)">
              <rect x={-150} y={-300} width={300} height={300} rx={20} fill={WATER} {...S} strokeWidth={7} opacity={0.9} />
              <text x={0} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={C.navy}>AGUA</text>
            </g>
            <g transform="translate(780 1000)">
              <rect x={-150} y={-300 - 27 * grow} width={300} height={300 + 27 * grow} rx={20} fill={ICE} {...S} strokeWidth={7} />
              <path d={`M-110 ${-260 - 27 * grow} L-40 ${-260 - 27 * grow}`} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
              <text x={0} y={60} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={C.navy}>HIELO</text>
            </g>
            <line x1={150} y1={700} x2={960} y2={700} stroke={C.navy} strokeWidth={4} strokeDasharray="14 10" />
            {grow > 0.3 && <g><path d={`M980 700 L980 ${700 - 27 * grow}`} stroke={C.orange} strokeWidth={8} /><text x={960} y={640 - 27 * grow} textAnchor="end" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill={C.orange} stroke={C.navy} strokeWidth={3} paintOrder="stroke">≈ +9%</text></g>}
          </g>
        )}
        {part2 && (
          <g transform="translate(540 860)">
            <rect x={-380} y={-250} width={760} height={560} rx={40} fill="rgba(255,255,255,0.3)" {...S} strokeWidth={8} />
            <path d={`M-376 -60 ${Array.from({length: 20}).map((_, i) => `L${-376 + i * 40} ${-60 + Math.sin(i + f / 5) * 8}`).join(' ')} L376 306 L-376 306 Z`} fill={WATER} opacity={0.8} />
            {/* bloque de hielo flotando: ~9/10 bajo el agua */}
            <g transform={`translate(0 ${-60 - (1 - ease(f, flo - 20, flo + 6)) * 260 + Math.sin(f / 8) * 6})`}>
              <rect x={-150} y={-20} width={300} height={200} rx={24} fill={ICE} {...S} strokeWidth={6} opacity={0.95} />
              <path d="M-120 0 L-50 0" stroke={C.white} strokeWidth={12} strokeLinecap="round" />
            </g>
          </g>
        )}
      </Svg>
      {part2 && <Chip f={f} at={den - 4} x={60} y={1170} w={460} text="Agua ≈ 1,00 g/cm³" bg={C.white} size={36} />}
      {part2 && <Chip f={f} at={den + 4} x={560} y={1170} w={460} text="Hielo ≈ 0,92 g/cm³" bg={ICE} size={36} from="right" rot={3} />}
    </Scene>
  );
};
// ---------- 6. El lago: manta de hielo y peces ----------
const Fish = ({x, y, s = 1, flip = false, scarf = 0, color = C.orange, f}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d={`M60 0 L110 ${-40 + Math.sin(f / 4) * 10} L110 ${40 + Math.sin(f / 4) * 10} Z`} fill={color} {...S} strokeWidth={5} />
    <ellipse cx={0} cy={0} rx={80} ry={52} fill={color} {...S} strokeWidth={5} />
    <circle cx={-40} cy={-12} r={12} fill={C.white} stroke={C.navy} strokeWidth={4} /><circle cx={-43} cy={-12} r={5} fill={C.navy} />
    <path d="M-66 16 Q-56 26 -46 16" stroke={C.navy} strokeWidth={4} fill="none" strokeLinecap="round" />
    {scarf > 0 && <g transform={`scale(${scarf})`}><path d="M-10 -50 Q6 0 -10 50 L10 50 Q26 0 10 -50 Z" fill={C.red} {...S} strokeWidth={4} /><path d="M10 30 L30 80 L50 70 L22 24 Z" fill={C.red} {...S} strokeWidth={4} /></g>}
  </g>
);
const S6 = () => {
  const f = useCurrentFrame(); const k = 5;
  const lag = H.ev(k, 'lago'), man = H.ev(k, 'manta'), pec = H.ev(k, 'peces');
  const ice = ease(f, lag, lag + 20);
  return (
    <Scene frame={f} transition="slide" seed={26}>
      <AnimatedText frame={f} start={4} stagger={3} size={100} top={90} exitAt={man - 10} parts={[{t: 'CLAVE PARA'}, {t: 'LA VIDA', hl: true, nl: true}]} />
      <AnimatedText frame={f} start={man - 6} stagger={3} size={100} top={90} parts={[{t: 'UNA MANTA'}, {t: 'DE HIELO', hl: true, nl: true}]} />
      <Svg>
        <rect x={40} y={420} width={1000} height={790} rx={40} fill={WATER2} stroke={C.navy} strokeWidth={7} />
        <rect x={40} y={420} width={1000} height={120} rx={40} fill="#EAF6FB" stroke={C.navy} strokeWidth={7} />
        <rect x={44} y={540} width={992} height={60 * ice} fill={ICE} />
        <rect x={44} y={540 + 60 * ice} width={992} height={8} fill={C.navy} opacity={ice} />
        {ice > 0.5 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${160 + i * 240} 548 l30 20 l-20 18`} stroke={ICE2} strokeWidth={5} fill="none" />)}
        {f >= man && <g opacity={ease(f, man, man + 10)}>{Array.from({length: 12}).map((_, i) => <rect key={i} x={60 + i * 80} y={546} width={40} height={50} fill={C.red} opacity={0.25} />)}</g>}
        {Array.from({length: 8}).map((_, i) => <circle key={i} cx={100 + i * 120} cy={1180 - ((f * 2 + i * 60) % 520)} r={8} fill={C.white} opacity={0.35} />)}
        <Fish f={f} x={250 + ((f * 3) % 600)} y={840} s={0.9} color={C.orange} scarf={sp(f, pec)} />
        <Fish f={f + 20} x={900 - ((f * 2) % 600)} y={1010} s={0.75} flip color={C.yellow} scarf={sp(f, pec + 6)} />
        <Fish f={f + 40} x={420 + Math.sin(f / 20) * 120} y={1120} s={0.6} color={C.pink} scarf={sp(f, pec + 12)} />
      </Svg>
      <Chip f={f} at={man + 6} x={600} y={630} w={420} text="PROTEGE EL AGUA" bg={C.white} size={36} from="right" rot={3} />
      {f >= pec && <Chip f={f} at={pec} x={60} y={1130} w={500} text="¡A SALVO EN INVIERNO!" bg={C.yellow} size={38} />}
    </Scene>
  );
};
// ---------- 7. Cierre ----------
const S7 = () => {
  const f = useCurrentFrame(); const k = 6;
  const ref = H.ev(k, 'refresco'), rar = H.ev(k, 'rarezas');
  return (
    <Scene frame={f} transition="spin" seed={27}>
      <AnimatedText frame={f} start={4} stagger={3} size={96} top={90} exitAt={rar - 10} parts={[{t: 'LA PRÓXIMA VEZ'}, {t: 'QUE BRINDES…', hl: true, nl: true}]} />
      {f >= rar - 4 && <AnimatedText frame={f} start={rar - 4} stagger={3} size={104} top={90} parts={[{t: 'UNA RAREZA'}, {t: 'DEL PLANETA', hl: true, nl: true}]} />}
      <Svg>
        <g transform={`translate(560 ${830}) rotate(${Math.sin(f / 10) * 4}) scale(${0.95 + 0.05 * sp(f, ref)})`}><Glass f={f} x={0} y={0} s={0.95} liquid={SODA} cubes={3} straw /></g>
        {f >= rar && <g transform={`translate(860 520) rotate(${f * 2}) scale(${sp(f, rar)})`}>
          <circle r={90} fill={C.teal} {...S} /><path d="M-60 -30 Q-20 -60 10 -30 Q30 0 -10 20 Q-50 30 -60 -30 Z M20 30 Q60 20 70 50 Q40 80 20 30 Z" fill={C.grass || '#8CCB6B'} {...S} strokeWidth={4} />
        </g>}
        <Burst frame={f} start={ref} x={300} y={600} text="¡CLINK!" size={200} />
      </Svg>
      <Hero k={k} f={f} x={-20} y={1400} scale={0.9} expression={f < rar ? 'happy' : 'excited'} armR={-140} armL={f < rar ? 14 : 150} />
      {f > rar && Array.from({length: 40}).map((_, i) => {
        const t = (f - rar) / 30; const r = (q) => { const x = Math.sin(i * 91.7 + q) * 1e4; return x - Math.floor(x); };
        return <div key={i} style={{position: 'absolute', left: 540 + (r(1) - 0.5) * 1300 * Math.min(1, t), top: 300 - 400 * r(2) * Math.min(1, t * 2) + 700 * t * t * (0.4 + r(3) * 0.4), width: 22, height: 12, background: [C.orange, C.teal, C.yellow, ICE2][i % 4], border: `3px solid ${C.navy}`, borderRadius: 4, transform: `rotate(${f * 9 + i * 40}deg)`}} />;
      })}
    </Scene>
  );
};
export const SCENES = [S1, S2, S3, S4, S5, S6, S7];

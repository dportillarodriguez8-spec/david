import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {C, ease, sp} from '../../src/lib';
import {makeHelpers} from '../../shared/src/helpers';
import {Svg, Chip, Stamp, BigNum, Confetti, makeHero, MapCard, S} from '../../shared/src/kit';
import {Scene} from '../../src/Scene';
import {AnimatedText} from '../../src/AnimatedText';
import {HandArrow, HandCircle} from '../../src/FloatingCards';

const H = makeHelpers(TL);
const Hero = makeHero(H);
const LAKE = '#D9534F', LAKE2 = '#B83A3A', SALT = '#F4EFE6', PINK = '#FF8FB1', PINK2 = '#F06292';
const AFRICA = 'M150 30 Q220 20 250 60 L300 70 Q330 110 300 150 L280 210 Q250 270 210 285 Q190 240 180 200 Q140 170 110 160 Q70 150 70 110 Q80 60 150 30 Z';

/** Pájaro "de piedra": silueta blanca con textura (ilustración). */
const StoneBird = ({x, y, s = 1, f = 0, mummy = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 40 Q-60 10 0 20 Q60 -10 110 -40 Q130 -60 120 -80 Q100 -100 80 -90 Q60 -70 50 -40 Q20 -20 -40 -10 Q-100 0 -140 -30 Q-130 10 -120 40 Z" fill={SALT} {...S} />
    <path d="M110 -78 L150 -70 L112 -62 Z" fill="#D8D2C4" {...S} strokeWidth={4} />
    <circle cx={95} cy={-75} r={6} fill="#8C857A" />
    {mummy > 0 && [[-60, 10], [-20, 0], [20, 5], [-90, 18], [50, -20]].map(([a, b], i) => <path key={i} d={`M${a} ${b} l14 6 l-6 10`} stroke="#B9B0A0" strokeWidth={3} fill="none" opacity={mummy} />)}
    <path d="M-10 25 L-14 70 M10 22 L14 70" {...S} strokeWidth={5} />
  </g>
);
const Branch = ({x, y, w = 600}) => <path d={`M${x} ${y} Q${x + w * 0.5} ${y - 20} ${x + w} ${y + 10}`} stroke="#8B5A2B" strokeWidth={26} strokeLinecap="round" fill="none" />;
const Flamingo = ({x, y, s = 1, f = 0, flip = false}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-6 40 L-10 160 M10 40 L30 110 L6 160" {...S} strokeWidth={5} fill="none" />
    <ellipse cx={0} cy={20} rx={60} ry={36} fill={PINK} {...S} strokeWidth={5} />
    <path d={`M40 10 Q70 -40 40 -80 Q20 -110 50 -130`} stroke={C.navy} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M40 10 Q70 -40 40 -80 Q20 -110 50 -130`} stroke={PINK} strokeWidth={12} fill="none" strokeLinecap="round" />
    <circle cx={55} cy={-130} r={20} fill={PINK} {...S} strokeWidth={4} />
    <path d="M70 -132 Q92 -126 88 -104 L76 -112 Z" fill={C.navy} />
    <circle cx={58} cy={-136} r={4} fill={C.navy} />
    <path d={`M-30 ${10 + Math.sin(f / 6) * 4} Q-10 0 20 8`} stroke={PINK2} strokeWidth={6} fill="none" />
  </g>
);
const Lake = ({f, top = 520, h = 520, mirror = 0}) => (
  <g>
    <rect x={40} y={top} width={1000} height={h} rx={40} fill={mirror ? '#E9A1A0' : LAKE} stroke={C.navy} strokeWidth={7} />
    {mirror > 0 && <g opacity={mirror}><circle cx={760} cy={top + 120} r={60} fill="#FFE9A8" /><ellipse cx={300} cy={top + 160} rx={120} ry={30} fill={C.white} opacity={0.7} /><ellipse cx={600} cy={top + 260} rx={160} ry={34} fill={C.white} opacity={0.6} /></g>}
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${90 + i * 140} ${top + 60 + (i % 3) * 120} q30 -12 60 0`} stroke={LAKE2} strokeWidth={6} fill="none" opacity={0.6} transform={`translate(${Math.sin(f / 15 + i) * 10} 0)`} />)}
    <path d={`M40 ${top + h - 60} Q540 ${top + h - 100} 1040 ${top + h - 60} L1040 ${top + h} L40 ${top + h} Z`} fill={SALT} stroke={C.navy} strokeWidth={6} />
  </g>
);

const S1 = () => {
  const f = useCurrentFrame(); const k = 0; const viv = H.ev(k, 'vivos');
  return (
    <Scene frame={f} transition="none" seed={41} camera={{scale: 1.15 - ease(f, 0, 14) * 0.15 + ease(f, 14, H.sLen(k)) * 0.08}}>
      <AnimatedText frame={f} start={-12} stagger={2} size={116} top={190} shake={16} parts={[{t: '¿DE'}, {t: 'PIEDRA?', hl: true}]} />
      <Svg><Branch x={80} y={880} w={920} /><StoneBird x={540} y={790} s={2.1} f={f} /></Svg>
      <Stamp f={f} at={viv} x={540} y={1110} text="¡ESTABAN VIVOS!" size={78} />
      <Hero k={k} f={f} x={680} y={1410} scale={0.85} expression="surprised" armL={140} pointL armR={-14} lookX={-10} />
    </Scene>
  );
};
const S2 = () => {
  const f = useCurrentFrame(); const k = 1; const nat = H.ev(k, 'natron'), foto = H.ev(k, 'foto'), pet = H.ev(k, 'petrif');
  const part2 = f >= foto - 8;
  return (
    <Scene frame={f} transition="slide" seed={42}>
      {!part2 && <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} parts={[{t: 'LAGO NATRON,'}, {t: 'TANZANIA', hl: true, nl: true}]} />}
      {part2 && <AnimatedText frame={f} start={foto - 8} stagger={3} size={96} top={100} parts={[{t: 'RÍGIDOS'}, {t: 'Y BLANCOS', hl: true, nl: true}]} />}
      {!part2 && <MapCard f={f} at={nat - 6} x={300} y={420} w={500} label="TANZANIA" land={AFRICA} pinX={0.66} pinY={0.5} />}
      {!part2 && <Svg><g transform={`translate(0 ${(1 - sp(f, nat)) * 400})`}><rect x={150} y={880} width={780} height={300} rx={150} fill={LAKE} stroke={C.navy} strokeWidth={7} /><path d="M150 1030 Q540 990 930 1030" stroke={SALT} strokeWidth={30} fill="none" /></g></Svg>}
      {part2 && <Svg>
        <rect x={40} y={980} width={1000} height={200} fill={SALT} stroke={C.navy} strokeWidth={6} />
        <StoneBird x={560} y={940} s={1.4} f={f} />
        {/* cámara de fotos */}
        <g transform={`translate(800 ${640 + Math.sin(f / 10) * 8}) rotate(-8)`}>
          <rect x={-120} y={-80} width={240} height={160} rx={24} fill={C.navy2} {...S} />
          <circle r={56} fill="#5A6E8C" {...S} /><circle r={30} fill="#9FC3E8" />
          <rect x={60} y={-108} width={50} height={30} rx={8} fill={C.navy2} {...S} strokeWidth={4} />
          {f >= foto && f < foto + 6 && <circle r={220} fill={C.white} opacity={0.8} />}
        </g>
      </Svg>}
      {part2 && <Chip f={f} at={pet} x={60} y={520} w={520} text="¿PETRIFICADOS?" bg={C.yellow} size={48} />}
    </Scene>
  );
};
const S3 = () => {
  const f = useCurrentFrame(); const k = 2;
  const roja = H.ev(k, 'roja'), cua = H.ev(k, 'cuarenta'), ph = H.ev(k, 'ph'), amo = H.ev(k, 'amoniaco'), que = H.ev(k, 'quema');
  return (
    <Scene frame={f} transition="zoom" seed={43}>
      <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} parts={[{t: 'UN LAGO QUE'}, {t: 'DA MIEDO', hl: true, nl: true}]} />
      <Svg>
        <Lake f={f} top={430} h={700} />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${160 + i * 150} ${700 - ((f * 2 + i * 40) % 200)} q20 -20 0 -40 q-20 -20 0 -40`} stroke={C.white} strokeWidth={6} fill="none" opacity={ease(f, cua - 6, cua) * 0.6} />)}
      </Svg>
      <BigNum f={f} at={cua - 2} x={300} y={620} text="+40 °C" size={130} />
      <BigNum f={f} at={ph - 2} x={760} y={800} text="pH 10,5" size={120} color={C.yellow} />
      <Chip f={f} at={amo - 2} x={160} y={950} w={760} text="Casi tan cáustico como el amoníaco" bg={C.white} size={40} rot={2} />
      <Stamp f={f} at={que} x={540} y={1180} text="⚠ QUEMA PIEL Y OJOS" size={60} rot={-4} />
    </Scene>
  );
};
const S4 = () => {
  const f = useCurrentFrame(); const k = 3; const nada = H.ev(k, 'nada'), esp = H.ev(k, 'espejo');
  const fly = ease(f, esp - 30, esp + 20);
  return (
    <Scene frame={f} transition="up" seed={44}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} exitAt={esp - 30} parts={[{t: 'NO LOS CONVIERTE'}, {t: 'EN PIEDRA', hl: true, nl: true}]} />
      {f >= esp - 26 && <AnimatedText frame={f} start={esp - 26} stagger={3} size={100} top={100} parts={[{t: 'UN LAGO'}, {t: 'ESPEJO', hl: true, nl: true}]} />}
      <Svg>
        <Lake f={f} top={520} h={640} mirror={ease(f, esp - 30, esp - 10)} />
        {f > esp - 34 && <g transform={`translate(${120 + fly * 520} ${560 + fly * 260}) rotate(${fly * 25})`}>
          <path d={`M0 0 Q-40 ${-30 - Math.sin(f) * 20} -90 -20 Q-40 0 0 0 Q40 ${-30 - Math.sin(f) * 20} 90 -20 Q40 0 0 0 Z`} fill="#3A4A6A" {...S} strokeWidth={4} />
        </g>}
        {f > esp + 18 && <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={Math.max(0, 1 - (f - esp - 18) / 10)} />}
      </Svg>
      {f < esp - 30 && <Stamp f={f} at={nada} x={540} y={900} text="✗ NADA DE PIEDRA" size={78} />}
    </Scene>
  );
};
const S5 = () => {
  const f = useCurrentFrame(); const k = 4; const sal = H.ev(k, 'sales'), mom = H.ev(k, 'momias'), col = H.ev(k, 'coloco');
  const hand = ease(f, col - 6, col + 10);
  return (
    <Scene frame={f} transition="iris" seed={45}>
      <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} exitAt={col - 10} parts={[{t: 'LAS SALES LOS'}, {t: 'MOMIFICAN', hl: true, nl: true}]} />
      {f >= col - 6 && <AnimatedText frame={f} start={col - 6} stagger={3} size={100} top={100} parts={[{t: '¿LAS POSES?'}, {t: 'LAS PUSO ÉL', hl: true, nl: true}]} />}
      <Svg>
        {f >= sal && Array.from({length: 14}).map((_, i) => { const t = ((f - sal) / 30 + i / 14) % 1; return <rect key={i} x={200 + (i * 53) % 700} y={420 + t * 500} width={18} height={18} transform={`rotate(45 ${209 + (i * 53) % 700} ${429 + t * 500})`} fill={C.white} stroke={C.navy} strokeWidth={3} opacity={1 - t} />; })}
        <Branch x={120} y={1000} w={840} />
        <g transform={`translate(0 ${(1 - hand) * -160})`}><StoneBird x={540} y={900} s={1.5} f={f} mummy={ease(f, mom - 4, mom + 10)} /></g>
        {hand > 0 && [-1, 1].map((d) => (
          <g key={d} transform={`translate(${540 + d * 240} ${780 + (1 - hand) * -200})`}>
            <rect x={-40} y={-200} width={80} height={200} rx={30} fill="#5D6576" {...S} />
            <ellipse cx={0} cy={0} rx={56} ry={46} fill="#7A8396" {...S} />
          </g>
        ))}
      </Svg>
      <Chip f={f} at={col + 6} x={160} y={1110} w={760} text="Fotos de Nick Brandt (escenas colocadas)" bg={C.white} size={34} rot={-2} />
    </Scene>
  );
};
const S6 = () => {
  const f = useCurrentFrame(); const k = 5; const con = H.ev(k, 'contrario'), fla = H.ev(k, 'flamencos'), set = H.ev(k, 'setenta'), dep = H.ev(k, 'depredador');
  return (
    <Scene frame={f} transition="flash" seed={46}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} exitAt={fla - 10} parts={[{t: 'LO MÁS'}, {t: 'INCREÍBLE…', hl: true, nl: true}]} />
      {f >= fla - 6 && <AnimatedText frame={f} start={fla - 6} stagger={3} size={96} top={100} parts={[{t: 'LA GUARDERÍA DE'}, {t: 'FLAMENCOS', hl: true, nl: true}]} />}
      <Svg>
        <Lake f={f} top={600} h={560} />
        {Array.from({length: 9}).map((_, i) => f >= fla + i * 3 && <g key={i} transform={`scale(${sp(f, fla + i * 3)})`} style={{transformOrigin: `${130 + i * 105}px 800px`}}><Flamingo x={130 + i * 105} y={780 + (i % 2) * 90} s={0.62} f={f + i * 7} flip={i % 2 === 1} /></g>)}
        {f >= dep && <g transform={`translate(880 470) scale(${sp(f, dep)})`}>
          <circle r={80} fill="#E0A04A" {...S} /><circle cx={-28} cy={-12} r={8} fill={C.navy} /><circle cx={28} cy={-12} r={8} fill={C.navy} /><path d="M-20 30 Q0 44 20 30" {...S} fill="none" />
          <path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke={C.red} strokeWidth={18} strokeLinecap="round" />
        </g>}
      </Svg>
      <BigNum f={f} at={set - 2} x={360} y={520} text="≈ 75 %" size={150} color={C.pink} />
      {f >= set && <Chip f={f} at={set + 4} x={60} y={1120} w={720} text="de todos los flamencos enanos del planeta" bg={C.white} size={34} />}
    </Scene>
  );
};
const S7 = () => {
  const f = useCurrentFrame(); const k = 6; const esp = H.ev(k, 'especie'), imp = H.ev(k, 'imposible');
  return (
    <Scene frame={f} transition="spin" seed={47}>
      <AnimatedText frame={f} start={2} stagger={3} size={92} top={100} exitAt={imp - 10} parts={[{t: 'PROTEGE A UNA'}, {t: 'ESPECIE ENTERA', hl: true, nl: true}]} />
      {f >= imp - 6 && <AnimatedText frame={f} start={imp - 6} stagger={3} size={92} top={100} parts={[{t: '¿QUÉ LUGAR'}, {t: 'IMPOSIBLE', hl: true, nl: true}, {t: 'INVESTIGAMOS MAÑANA?', nl: true}]} />}
      <Svg><Flamingo x={760} y={820} s={1.6} f={f} flip /></Svg>
      <Chip f={f} at={imp + 6} x={80} y={1060} w={620} text="¡Déjalo en comentarios!" bg={C.yellow} size={46} />
      <Hero k={k} f={f} x={-20} y={1400} scale={0.9} expression="excited" armR={-130} pointR armL={14} />
      <Confetti f={f} at={esp} />
    </Scene>
  );
};
export const SCENES = [S1, S2, S3, S4, S5, S6, S7];

import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {C, ease, sp} from '../../src/lib';
import {makeHelpers} from '../../shared/src/helpers';
import {Svg, Chip, Stamp, BigNum, Confetti, makeHero, MapCard, S} from '../../shared/src/kit';
import {Scene} from '../../src/Scene';
import {AnimatedText} from '../../src/AnimatedText';
import {HandArrow} from '../../src/FloatingCards';

const H = makeHelpers(TL);
const Hero = makeHero(H);
const RIVER = '#6FB7C9', RIVER2 = '#4E98AD', JUNGLE = '#3E8E4E', JUNGLE2 = '#2F6E3C', EARTH = '#B9835A', EARTH2 = '#8F5F3D', HOT = '#E8553E';
const PERU = 'M120 40 Q200 30 240 70 Q290 90 300 150 Q320 220 260 260 Q200 280 170 230 Q120 190 100 140 Q80 80 120 40 Z';

const Steam = ({f, x, y, w = 800, n = 9, op = 0.7}) => <g>{Array.from({length: n}).map((_, i) => {
  const t = ((f / 40) + i / n) % 1; const cx = x + (i / (n - 1)) * w;
  return <path key={i} d={`M${cx} ${y - t * 260} q26 -30 0 -60 q-26 -30 0 -60`} stroke={C.white} strokeWidth={14 - t * 8} fill="none" strokeLinecap="round" opacity={op * (1 - t)} />;
})}</g>;
const Bubbles = ({f, x, y, w = 800, n = 12}) => <g>{Array.from({length: n}).map((_, i) => { const t = ((f / 18) + i / n) % 1; return <circle key={i} cx={x + ((i * 137) % w)} cy={y + 60 - t * 60} r={6 + t * 10} fill="none" stroke={C.white} strokeWidth={4} opacity={1 - t} />; })}</g>;
const Jungle = ({f, top = 420, h = 780}) => (
  <g>
    <rect x={40} y={top} width={1000} height={h} rx={40} fill="#BFE6C8" stroke={C.navy} strokeWidth={7} />
    {Array.from({length: 7}).map((_, i) => <g key={i} transform={`translate(${90 + i * 150} ${top + 260}) rotate(${Math.sin(f / 25 + i) * 2})`}><rect x={-12} y={0} width={24} height={150} fill="#7A5230" /><circle r={90} fill={i % 2 ? JUNGLE : JUNGLE2} {...S} strokeWidth={5} /></g>)}
    <path d={`M40 ${top + h - 300} Q300 ${top + h - 360} 540 ${top + h - 300} Q800 ${top + h - 240} 1040 ${top + h - 320} L1040 ${top + h - 130} Q800 ${top + h - 60} 540 ${top + h - 110} Q300 ${top + h - 160} 40 ${top + h - 100} Z`} fill={RIVER} stroke={C.navy} strokeWidth={6} />
    {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${120 + i * 160 + (f * 2) % 160} ${top + h - 220 + (i % 2) * 40} q30 -10 60 0`} stroke={C.white} strokeWidth={5} fill="none" opacity={0.6} />)}
  </g>
);
const Thermo = ({x, y, s = 1, level = 0.5, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-300} width={68} height={330} rx={34} fill={C.white} {...S} strokeWidth={7} />
    <rect x={-16} y={-280 + (1 - level) * 270} width={32} height={20 + level * 270} rx={16} fill={HOT} />
    <circle cy={60} r={60} fill={HOT} {...S} strokeWidth={7} />
    {label && <text x={70} y={-280 + (1 - level) * 270 + 20} fontFamily="Fredoka" fontWeight={700} fontSize={60} fill={C.navy}>{label}</text>}
  </g>
);
const Frog = ({x, y, s = 1, jump = 0}) => (
  <g transform={`translate(${x + jump * 300} ${y - Math.sin(jump * Math.PI) * 220}) scale(${s}) rotate(${jump * 20})`}>
    <ellipse cx={0} cy={20} rx={80} ry={56} fill="#7BC74D" {...S} />
    <circle cx={-36} cy={-30} r={26} fill="#7BC74D" {...S} strokeWidth={5} /><circle cx={36} cy={-30} r={26} fill="#7BC74D" {...S} strokeWidth={5} />
    <circle cx={-36} cy={-32} r={10} fill={C.navy} /><circle cx={36} cy={-32} r={10} fill={C.navy} />
    <path d="M-30 30 Q0 50 30 30" {...S} strokeWidth={5} fill="none" />
    <path d="M-70 60 L-110 90 M70 60 L110 90" {...S} strokeWidth={10} />
  </g>
);
const Volcano = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-200 120 L-60 -120 L60 -120 L200 120 Z" fill="#8D6E63" {...S} />
    <path d="M-60 -120 Q0 -90 60 -120 L40 -80 Q0 -60 -40 -80 Z" fill={HOT} {...S} strokeWidth={5} />
    <path d="M-30 -140 q-20 -40 10 -70 q30 -30 0 -70" stroke="#999" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);

const S1 = () => {
  const f = useCurrentFrame(); const k = 0; const cue = H.ev(k, 'cueces');
  return (
    <Scene frame={f} transition="none" seed={61} camera={{scale: 1.12 - ease(f, 0, 14) * 0.12}}>
      <AnimatedText frame={f} start={-12} stagger={2} size={104} top={170} shake={14} parts={[{t: 'NO TE AHOGAS:'}, {t: 'TE CUECES', hl: true, nl: true}]} />
      <Svg><Jungle f={f} top={480} h={760} /><Steam f={f} x={120} y={1000} w={840} op={0.8} /><Bubbles f={f} x={110} y={1000} w={860} /></Svg>
      <Stamp f={f} at={cue} x={540} y={760} text="≈ 86 °C" size={110} color={HOT} rot={-6} />
    </Scene>
  );
};
const S2 = () => {
  const f = useCurrentFrame(); const k = 1; const per = H.ev(k, 'peru'), ley = H.ev(k, 'leyenda');
  return (
    <Scene frame={f} transition="slide" seed={62}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} parts={[{t: 'AMAZONÍA'}, {t: 'PERUANA', hl: true, nl: true}]} />
      <MapCard f={f} at={per - 4} x={290} y={400} w={500} label="PERÚ" land={PERU} pinX={0.55} pinY={0.45} />
      <Svg><g transform={`translate(0 ${(1 - sp(f, per + 4)) * 600})`}><rect x={120} y={880} width={840} height={240} rx={120} fill={JUNGLE} stroke={C.navy} strokeWidth={7} /><path d="M140 1000 Q540 960 940 1010" stroke={RIVER} strokeWidth={34} fill="none" /><Steam f={f} x={220} y={990} w={640} n={6} op={0.6} /></g></Svg>
      <Stamp f={f} at={ley} x={540} y={1170} text="¿UNA LEYENDA?" size={80} color={C.navy2} rot={-5} />
    </Scene>
  );
};
const S3 = () => {
  const f = useCurrentFrame(); const k = 2; const abu = H.ev(k, 'abuelo'), ter = H.ev(k, 'termo'), och = H.ev(k, 'ochenta'), cie = H.ev(k, 'cien');
  const part2 = f >= ter - 14;
  const lvl = f < och ? 0.2 + ease(f, ter, och) * 0.4 : f < cie ? 0.86 : 0.97;
  return (
    <Scene frame={f} transition="zoom" seed={63}>
      {!part2 && <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} parts={[{t: 'LA HISTORIA'}, {t: 'DEL ABUELO', hl: true, nl: true}]} />}
      {part2 && <AnimatedText frame={f} start={ter - 14} stagger={3} size={100} top={100} parts={[{t: '2011:'}, {t: 'A MEDIRLO', hl: true}]} />}
      {!part2 && <Svg>
        {/* abuelo y niño de espaldas, junto a una hoguera (sin rostros reales) */}
        <g transform="translate(540 1000)">
          <circle cx={0} cy={60} r={50 + Math.sin(f / 3) * 6} fill={C.orange} opacity={0.6} />
          <path d={`M-30 90 Q0 ${10 + Math.sin(f / 2) * 10} 30 90 Z`} fill={C.yellow} {...S} strokeWidth={4} />
          <g transform="translate(-260 -40)"><ellipse cx={0} cy={-80} rx={70} ry={74} fill="#C9C9C9" {...S} /><path d="M-80 0 Q-90 140 -70 200 L70 200 Q90 140 80 0 Q0 -30 -80 0 Z" fill="#8D6E63" {...S} /></g>
          <g transform="translate(250 10) scale(0.7)"><ellipse cx={0} cy={-80} rx={70} ry={74} fill={C.navy2} {...S} /><path d="M-80 0 Q-90 140 -70 200 L70 200 Q90 140 80 0 Q0 -30 -80 0 Z" fill={C.orange} {...S} /></g>
        </g>
        <g transform={`translate(330 640) scale(${sp(f, abu - 20)})`}><rect x={-200} y={-120} width={440} height={200} rx={40} fill={C.white} {...S} /><path d="M-60 80 L-120 150 L0 80 Z" fill={C.white} {...S} />
          <path d="M-100 -20 Q-60 -60 -20 -20 Q20 20 60 -20 Q100 -60 140 -20" stroke={RIVER2} strokeWidth={12} fill="none" /><Steam f={f} x={-80} y={-30} w={200} n={4} op={0.9} /></g>
      </Svg>}
      {part2 && <Svg><Thermo x={420} y={980} s={1.25} level={lvl} />
        {f >= och && <g transform="translate(560 640)"><Steam f={f} x={0} y={0} w={260} n={4} /></g>}
      </Svg>}
      {part2 && <BigNum f={f} at={och} x={760} y={680} text="86 °C" size={140} color={HOT} />}
      {part2 && <Chip f={f} at={cie} x={560} y={900} w={460} text="¡Casi 100 °C en algunos puntos!" bg={C.yellow} size={38} from="right" rot={3} />}
      {part2 && <Chip f={f} at={ter} x={60} y={420} w={520} text="Geocientífico Andrés Ruzo" bg={C.white} size={36} />}
    </Scene>
  );
};
const S4 = () => {
  const f = useCurrentFrame(); const k = 3; const seg = H.ev(k, 'segundos');
  return (
    <Scene frame={f} transition="up" seed={64}>
      <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} parts={[{t: '¡PELIGRO'}, {t: 'MORTAL!', hl: true}]} />
      <Svg>
        <rect x={40} y={760} width={1000} height={440} rx={40} fill={RIVER} stroke={C.navy} strokeWidth={7} />
        <Bubbles f={f} x={80} y={850} w={900} n={16} /><Steam f={f} x={100} y={820} w={880} />
        <rect x={40} y={620} width={300} height={160} rx={30} fill={JUNGLE} stroke={C.navy} strokeWidth={6} />
        <Frog x={200} y={600} s={1} jump={ease(f, seg - 20, seg + 10)} />
      </Svg>
      <Chip f={f} at={seg - 4} x={480} y={460} w={540} text="¡La rana se salva por los pelos!" bg={C.yellow} size={38} from="right" rot={3} />
    </Scene>
  );
};
const S5 = () => {
  const f = useCurrentFrame(); const k = 4; const vol = H.ev(k, 'volcan'), nin = H.ev(k, 'ninguno'), sete = H.ev(k, 'setecientos');
  const part2 = f >= nin - 6;
  return (
    <Scene frame={f} transition="iris" seed={65}>
      {!part2 && <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} parts={[{t: '¿UN'}, {t: 'VOLCÁN?', hl: true}]} />}
      {part2 && <AnimatedText frame={f} start={nin - 6} stagger={3} size={96} top={100} parts={[{t: 'EL MÁS CERCANO A'}, {t: '+700 KM', hl: true, nl: true}]} />}
      <Svg>
        {!part2 && <g transform={`translate(540 860) scale(${sp(f, vol - 6) * 1.6})`}><Volcano x={0} y={0} /></g>}
        {part2 && <g>
          <rect x={60} y={420} width={960} height={720} rx={40} fill="#E9DCC5" stroke={C.navy} strokeWidth={7} />
          <g transform="translate(220 900)"><path d="M-80 0 Q0 -40 80 0" stroke={RIVER} strokeWidth={26} fill="none" /><Steam f={f} x={-60} y={-10} w={120} n={3} /></g>
          <Volcano x={860} y={760} s={0.6} />
          <path d={`M220 860 L${220 + ease(f, sete - 6, sete + 12) * 560} ${860 - ease(f, sete - 6, sete + 12) * 70}`} stroke={C.red} strokeWidth={10} strokeDasharray="22 16" />
        </g>}
      </Svg>
      {!part2 && <Stamp f={f} at={nin - 14} x={540} y={900} text="✗" size={200} />}
    </Scene>
  );
};
const S6 = () => {
  const f = useCurrentFrame(); const k = 5; const gri = H.ev(k, 'grietas'), cal = H.ev(k, 'calienta'), sub = H.ev(k, 'subir'), geo = H.ev(k, 'geotermal');
  const down = ease(f, gri - 6, cal), heat = ease(f, cal - 4, cal + 14), up = ease(f, sub - 6, sub + 30);
  return (
    <Scene frame={f} transition="flash" seed={66}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} exitAt={geo - 10} parts={[{t: 'EL CALOR DE'}, {t: 'LA TIERRA', hl: true, nl: true}]} />
      {f >= geo - 6 && <AnimatedText frame={f} start={geo - 6} stagger={3} size={88} top={100} parts={[{t: 'EL MAYOR RÍO'}, {t: 'GEOTERMAL', hl: true, nl: true}, {t: 'SIN VOLCÁN', nl: true}]} />}
      <Svg>
        <rect x={40} y={420} width={1000} height={800} rx={40} fill={EARTH} stroke={C.navy} strokeWidth={7} />
        <rect x={40} y={420} width={1000} height={130} rx={40} fill={JUNGLE} stroke={C.navy} strokeWidth={7} />
        <path d="M600 470 Q700 450 800 480" stroke={RIVER} strokeWidth={30} fill="none" /><Steam f={f} x={620} y={460} w={160} n={3} op={up} />
        <rect x={44} y={1000} width={992} height={216} rx={36} fill={HOT} opacity={0.35 + 0.25 * Math.sin(f / 8)} />
        <text x={540} y={1150} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill={C.white} stroke={C.navy} strokeWidth={3} paintOrder="stroke">CALOR INTERNO DEL PLANETA</text>
        {/* grieta de bajada (agua fría) y falla de subida (agua caliente) */}
        <path d="M280 550 L320 700 L280 850 L330 1000" stroke={EARTH2} strokeWidth={30} fill="none" strokeLinejoin="round" />
        <path d="M280 550 L320 700 L280 850 L330 1000" stroke={C.air || '#5BC0F8'} strokeWidth={12} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - down} />
        <path d="M330 1000 Q540 1060 760 1000" stroke={HOT} strokeWidth={14} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - heat} />
        <path d="M760 1000 L720 850 L770 700 L720 560" stroke={EARTH2} strokeWidth={30} fill="none" strokeLinejoin="round" />
        <path d="M760 1000 L720 850 L770 700 L720 560" stroke={HOT} strokeWidth={12} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up} />
      </Svg>
      <Chip f={f} at={gri} x={60} y={600} w={300} text="Se filtra" bg={C.white} size={38} />
      <Chip f={f} at={sub} x={760} y={640} w={280} text="Sube" bg={C.yellow} size={40} from="right" rot={3} />
    </Scene>
  );
};
const S7 = () => {
  const f = useCurrentFrame(); const k = 6; const s1 = H.ev(k, 'sol1'), s2 = H.ev(k, 'sol2'), man = H.ev(k, 'mano');
  return (
    <Scene frame={f} transition="spin" seed={67}>
      <AnimatedText frame={f} start={2} stagger={3} size={84} top={100} exitAt={man - 12} parts={[{t: 'SHANAY-TIMPISHKA:'}, {t: '«HERVIDO CON EL', hl: true, nl: true}, {t: 'CALOR DEL SOL»', hl: true, nl: true}]} />
      {f >= man - 8 && <AnimatedText frame={f} start={man - 8} stagger={3} size={100} top={100} parts={[{t: '¿TÚ METERÍAS'}, {t: 'LA MANO?', hl: true, nl: true}]} />}
      <Svg>
        <g transform={`translate(780 660) rotate(${f})`}>{Array.from({length: 10}).map((_, i) => <path key={i} transform={`rotate(${i * 36})`} d="M0 -110 L0 -150" stroke={C.orange} strokeWidth={14} strokeLinecap="round" />)}<circle r={90} fill={C.yellow} {...S} /></g>
        {f >= s2 && <path d="M660 540 L900 780" stroke={C.red} strokeWidth={22} strokeLinecap="round" opacity={sp(f, s2)} />}
        <rect x={60} y={900} width={960} height={260} rx={40} fill={RIVER} stroke={C.navy} strokeWidth={7} /><Steam f={f} x={100} y={930} w={880} />
      </Svg>
      {f >= s2 && <Chip f={f} at={s2 + 2} x={80} y={560} w={520} text="Acertaron… menos en el sol" bg={C.white} size={38} />}
      <Hero k={k} f={f} x={680} y={1400} scale={0.85} expression={f < man ? 'happy' : 'surprised'} armL={140} pointL armR={-14} />
    </Scene>
  );
};
export const SCENES = [S1, S2, S3, S4, S5, S6, S7];

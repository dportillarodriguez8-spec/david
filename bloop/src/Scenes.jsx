import React from 'react';
import {useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {C, ease, sp} from '../../src/lib';
import {makeHelpers} from '../../shared/src/helpers';
import {Svg, Chip, Stamp, BigNum, Confetti, makeHero, MapCard, S} from '../../shared/src/kit';
import {Scene} from '../../src/Scene';
import {AnimatedText} from '../../src/AnimatedText';
import {HandArrow, Burst} from '../../src/FloatingCards';

const H = makeHelpers(TL);
const Hero = makeHero(H);
const SEA = '#1F4E79', SEA2 = '#163A5C', ICE = '#E6F7FF', ICE2 = '#A8DDF2';

const Ocean = ({f, top = 420, h = 760, dark = 0}) => (
  <g>
    <clipPath id="oc"><rect x={40} y={top} width={1000} height={h} rx={40} /></clipPath>
    <rect x={40} y={top} width={1000} height={h} rx={40} fill={dark ? SEA2 : SEA} stroke={C.navy} strokeWidth={7} />
    <g clipPath="url(#oc)">
      <path d={`M40 ${top + 60} ${Array.from({length: 26}).map((_, i) => `L${40 + i * 40} ${top + 60 + Math.sin(i / 1.5 + f / 8) * 12}`).join(' ')} L1040 ${top} L40 ${top} Z`} fill="#2C6A9E" />
      {Array.from({length: 10}).map((_, i) => <circle key={i} cx={80 + i * 100} cy={top + h - ((f * 1.5 + i * 70) % (h - 80))} r={5 + (i % 3) * 3} fill={C.white} opacity={0.25} />)}
      <path d={`M40 ${top + h - 70} Q300 ${top + h - 120} 540 ${top + h - 80} Q800 ${top + h - 40} 1040 ${top + h - 90} L1040 ${top + h} L40 ${top + h} Z`} fill="#3B3F55" />
    </g>
  </g>
);
const Rings = ({f, x, y, color = C.cyan || '#2EE6FF', n = 4, max = 380, speed = 40, op = 1}) => (
  <g>{Array.from({length: n}).map((_, i) => { const t = ((f / speed) + i / n) % 1; return <circle key={i} cx={x} cy={y} r={20 + t * max} fill="none" stroke={color} strokeWidth={8} opacity={op * (1 - t)} />; })}</g>
);
const Hydrophone = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 0 L0 -60" {...S} strokeWidth={5} /><ellipse cx={0} cy={-80} rx={22} ry={30} fill={C.yellow} {...S} strokeWidth={5} /><rect x={-30} y={-6} width={60} height={20} rx={6} fill="#5A6478" {...S} strokeWidth={4} /></g>
);
const Submarine = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx={170} ry={46} fill="#6B7A8F" {...S} />
    <rect x={-30} y={-90} width={80} height={50} rx={14} fill="#6B7A8F" {...S} />
    <path d="M160 0 L210 -40 L210 40 Z" fill="#6B7A8F" {...S} />
    {[-90, -30, 30].map((cx) => <circle key={cx} cx={cx} cy={0} r={12} fill="#BFE6FF" {...S} strokeWidth={4} />)}
  </g>
);
const Whale = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f / 20) * 4})`}>
    <path d="M-180 0 Q-150 -90 0 -90 Q140 -90 180 0 Q140 70 0 70 Q-120 70 -180 0 Z" fill="#5C7FA8" {...S} />
    <path d="M170 -10 L250 -70 L240 0 L250 60 Z" fill="#5C7FA8" {...S} />
    <path d="M-160 20 Q-40 60 120 30" stroke={C.white} strokeWidth={6} fill="none" opacity={0.7} />
    <circle cx={-110} cy={-20} r={10} fill={C.navy} />
  </g>
);
const Squid = ({f, x, y, s = 1, op = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${-90 + i * 26} 120 Q${-110 + i * 30 + Math.sin(f / 8 + i) * 40} 300 ${-80 + i * 24 + Math.sin(f / 6 + i) * 60} 460`} stroke="#5B2C6F" strokeWidth={26 - i % 3 * 4} fill="none" strokeLinecap="round" />)}
    <path d="M0 -300 Q140 -120 120 140 L-120 140 Q-140 -120 0 -300 Z" fill="#6C3483" {...S} strokeWidth={8} />
    <circle cx={-50} cy={60} r={34} fill={C.yellow} {...S} /><circle cx={50} cy={60} r={34} fill={C.yellow} {...S} />
    <circle cx={-50} cy={64} r={14} fill={C.navy} /><circle cx={50} cy={64} r={14} fill={C.navy} />
  </g>
);
const Iceberg = ({f, x, y, split = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(${-split * 70} ${split * 30}) rotate(${-split * 8})`}>
      <path d="M-260 0 L-220 -180 L-140 -240 L-60 -200 L0 -260 L0 0 Z" fill={ICE} {...S} strokeWidth={7} />
      <path d="M-260 0 L0 0 L0 160 L-200 120 Z" fill={ICE2} {...S} strokeWidth={7} opacity={0.9} />
    </g>
    <g transform={`translate(${split * 70} ${split * 40}) rotate(${split * 10})`}>
      <path d="M0 -260 L80 -220 L150 -260 L230 -150 L260 0 L0 0 Z" fill={ICE} {...S} strokeWidth={7} />
      <path d="M0 0 L260 0 L220 140 L0 160 Z" fill={ICE2} {...S} strokeWidth={7} opacity={0.9} />
    </g>
    {split > 0 && split < 0.6 && <path d="M0 -260 L-20 -180 L15 -120 L-15 -40 L0 20" stroke={C.navy} strokeWidth={8} fill="none" />}
  </g>
);

const S1 = () => {
  const f = useCurrentFrame(); const k = 0; const r = H.ev(k, 'ruido');
  return (
    <Scene frame={f} transition="none" seed={51} camera={{scale: 1.12 - ease(f, 0, 14) * 0.12}}>
      <AnimatedText frame={f} start={-12} stagger={2} size={104} top={170} shake={14} parts={[{t: '1997:'}, {t: 'UN RUIDO', hl: true}, {t: 'INEXPLICABLE', nl: true}]} />
      <Svg><Ocean f={f} top={520} h={700} dark={1} /><Rings f={f} x={540} y={1060} color="#7FE3FF" op={ease(f, r - 4, r + 4) + 0.3} />
        <text x={540} y={960} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={220} fill={C.orange} stroke={C.navy} strokeWidth={8} paintOrder="stroke" transform={`rotate(${Math.sin(f / 5) * 6} 540 900)`}>?</text>
      </Svg>
    </Scene>
  );
};
const S2 = () => {
  const f = useCurrentFrame(); const k = 1; const mic = H.ev(k, 'micros'), mar = H.ev(k, 'marina');
  return (
    <Scene frame={f} transition="slide" seed={52}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} parts={[{t: 'MICRÓFONOS'}, {t: 'SUBMARINOS', hl: true, nl: true}]} />
      <Svg>
        <Ocean f={f} top={400} h={780} />
        {[180, 540, 900].map((x, i) => f >= mic + i * 5 && <g key={x} transform={`translate(0 ${(1 - sp(f, mic + i * 5)) * 200})`}><Hydrophone x={x} y={1110} /><Rings f={f + i * 13} x={x} y={1030} color="#7FE3FF" n={3} max={160} speed={30} /></g>)}
        {f >= mar - 6 && <g transform={`translate(${-300 + ease(f, mar - 6, mar + 40) * 820} 680)`}><Submarine x={0} y={0} s={0.9} /></g>}
      </Svg>
      <Chip f={f} at={mic + 2} x={600} y={420} w={420} text="NOAA · Pacífico Sur" bg={C.yellow} size={40} from="right" rot={3} />
      <Chip f={f} at={mar + 4} x={60} y={1160} w={700} text="Red heredada de la Marina de EE. UU." bg={C.white} size={36} />
    </Scene>
  );
};
const S3 = () => {
  const f = useCurrentFrame(); const k = 2; const min = H.ev(k, 'minuto'), km = H.ev(k, 'km'), ani = H.ev(k, 'animales'), rui = H.ev(k, 'ruidoso');
  const ph = f < km - 8 ? 0 : f < ani - 8 ? 1 : 2;
  return (
    <Scene frame={f} transition="zoom" seed={53}>
      {ph === 0 && <AnimatedText frame={f} start={2} stagger={3} size={110} top={100} parts={[{t: 'DURÓ'}, {t: '1 MINUTO', hl: true}]} />}
      {ph === 1 && <AnimatedText frame={f} start={km - 8} stagger={3} size={100} top={100} parts={[{t: 'SE OYÓ A MÁS DE'}, {t: '5.000 KM', hl: true, nl: true}]} />}
      {ph === 2 && <AnimatedText frame={f} start={ani - 8} stagger={3} size={92} top={100} parts={[{t: 'NINGÚN ANIMAL'}, {t: 'TAN RUIDOSO', hl: true, nl: true}]} />}
      <Svg>
        {ph === 0 && <g transform={`translate(540 800) scale(${sp(f, min - 6)})`}>
          <circle r={230} fill={C.white} {...S} strokeWidth={10} />
          <path d={`M0 0 L0 ${-180}`} transform={`rotate(${ease(f, min - 6, min + 40) * 360})`} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
          {Array.from({length: 12}).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0 -205 L0 -180" {...S} />)}
          <circle r={14} fill={C.navy} />
        </g>}
        {ph === 1 && <g>
          <Ocean f={f} top={420} h={720} />
          <Hydrophone x={180} y={1070} /><Hydrophone x={900} y={1070} />
          <Rings f={f} x={540} y={760} color="#7FE3FF" n={5} max={520} speed={45} />
          <path d="M180 1110 L900 1110" stroke={C.yellow} strokeWidth={8} strokeDasharray="20 14" />
        </g>}
        {ph === 2 && <g><Whale x={540} y={780} s={1.4} f={f} /><text x={820} y={620} fontFamily="Fredoka" fontWeight={700} fontSize={150} fill={C.orange} stroke={C.navy} strokeWidth={6} paintOrder="stroke">?</text></g>}
      </Svg>
      {ph === 1 && <BigNum f={f} at={km} x={540} y={1180} text="+5.000 km" size={110} color={C.yellow} />}
      {ph === 2 && <Stamp f={f} at={rui} x={540} y={1100} text="✗ DEMASIADO POTENTE" size={66} />}
    </Scene>
  );
};
const S4 = () => {
  const f = useCurrentFrame(); const k = 3; const son = H.ev(k, 'sonido'), bau = H.ev(k, 'bautizo');
  const playing = f >= son && f < son + 72;
  return (
    <Scene frame={f} transition="up" seed={54}>
      <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} exitAt={bau - 8} parts={[{t: 'ACELERADO'}, {t: '×16', hl: true}]} />
      <Svg>
        <rect x={60} y={480} width={960} height={520} rx={40} fill={C.navy} stroke={C.navy} strokeWidth={7} />
        {Array.from({length: 60}).map((_, i) => {
          const t = f - son; const env = playing ? Math.sin(Math.min(1, t / 72) * Math.PI) : 0.05;
          const hgt = (20 + Math.abs(Math.sin(i * 0.7 + f * 0.4) * 160 + Math.sin(i * 0.23 + f * 0.15) * 80)) * env + 6;
          return <rect key={i} x={100 + i * 15} y={740 - hgt} width={9} height={hgt * 2} rx={4} fill={i / 60 < (f - son) / 72 ? '#7FE3FF' : '#3E6FA0'} />;
        })}
        <circle cx={140} cy={540} r={16} fill={playing ? C.red : '#666'} />
      </Svg>
      <Chip f={f} at={son - 4} x={240} y={1030} w={600} text="Recreación del sonido" bg={C.white} size={38} rot={0} />
      <BigNum f={f} at={bau - 2} x={540} y={300} text="BLOOP" size={190} />
    </Scene>
  );
};
const S5 = () => {
  const f = useCurrentFrame(); const k = 4; const cal = H.ev(k, 'calamar'), mon = H.ev(k, 'monstruo'), ant = H.ev(k, 'antartida');
  const part2 = f >= ant - 20;
  const ANT = 'M80 140 Q120 80 200 90 Q260 60 320 110 Q360 150 330 200 Q260 240 180 230 Q100 220 80 140 Z';
  return (
    <Scene frame={f} transition="iris" seed={55}>
      {!part2 && <AnimatedText frame={f} start={cal - 6} stagger={3} size={104} top={100} parts={[{t: '¿UN'}, {t: 'MONSTRUO?', hl: true}]} />}
      {part2 && <AnimatedText frame={f} start={ant - 20} stagger={3} size={96} top={100} parts={[{t: 'MICRÓFONOS EN LA'}, {t: 'ANTÁRTIDA', hl: true, nl: true}]} />}
      {!part2 && <Svg><Ocean f={f} top={400} h={800} dark={1} /><Squid f={f} x={540} y={720} s={0.9} op={ease(f, cal - 6, cal + 10)} /></Svg>}
      {!part2 && <Chip f={f} at={mon} x={560} y={1120} w={460} text="Nadie lo había visto" bg={C.white} size={38} from="right" rot={3} />}
      {part2 && <MapCard f={f} at={ant - 20} x={190} y={420} w={700} label="ANTÁRTIDA" land={ANT} pinX={0.5} pinY={0.5} />}
      {part2 && <Svg><Rings f={f} x={540} y={720} color="#7FE3FF" n={3} max={260} speed={30} /></Svg>}
    </Scene>
  );
};
const S6 = () => {
  const f = useCurrentFrame(); const k = 5; const par = H.ev(k, 'parecidos'), hie = H.ev(k, 'hielo'), ter = H.ev(k, 'terremoto');
  const split = ease(f, hie, hie + 20);
  const shake = f > hie && f < hie + 14 ? Math.sin(f * 3) * (14 - (f - hie)) : 0;
  return (
    <Scene frame={f} transition="flash" seed={56} camera={{x: shake}}>
      <AnimatedText frame={f} start={2} stagger={3} size={100} top={100} exitAt={ter - 10} parts={[{t: 'EL MONSTRUO'}, {t: 'ERA HIELO', hl: true, nl: true}]} />
      {f >= ter - 6 && <AnimatedText frame={f} start={ter - 6} stagger={3} size={100} top={100} parts={[{t: 'TERREMOTO'}, {t: 'DE HIELO', hl: true, nl: true}]} />}
      <Svg>
        <rect x={40} y={420} width={1000} height={790} rx={40} fill="#BFE3F2" stroke={C.navy} strokeWidth={7} />
        <rect x={44} y={840} width={992} height={366} rx={36} fill={SEA} />
        <Iceberg f={f} x={540} y={850} split={split} s={1.3} />
        {f >= ter && Array.from({length: 6}).map((_, i) => <rect key={i} x={300 + (i * 97) % 480} y={600 + ((f - ter) * 6 + i * 40) % 300} width={30} height={30} fill={ICE} stroke={C.navy} strokeWidth={4} transform={`rotate(${f * 6 + i * 40} ${315 + (i * 97) % 480} ${615 + ((f - ter) * 6 + i * 40) % 300})`} />)}
        <Burst frame={f} start={hie + 2} x={780} y={560} text="¡CRAC!" size={220} />
      </Svg>
      <Chip f={f} at={par} x={60} y={1120} w={560} text="Sonidos muy parecidos" bg={C.yellow} size={40} />
    </Scene>
  );
};
const S7 = () => {
  const f = useCurrentFrame(); const k = 6; const mas = H.ev(k, 'masmas'), pri = H.ev(k, 'principio');
  return (
    <Scene frame={f} transition="spin" seed={57}>
      <AnimatedText frame={f} start={2} stagger={3} size={96} top={100} exitAt={pri - 10} parts={[{t: 'Y OCURREN'}, {t: 'CADA VEZ MÁS', hl: true, nl: true}]} />
      {f >= pri - 6 && <AnimatedText frame={f} start={pri - 6} stagger={3} size={96} top={100} parts={[{t: 'VUELVE AL'}, {t: 'PRINCIPIO', hl: true, nl: true}]} />}
      <Svg>
        {f < pri - 6 ? <g transform="translate(140 1050)">
          <path d="M0 0 L800 0 M0 0 L0 -520" {...S} strokeWidth={8} />
          {[0, 1, 2, 3, 4].map((i) => { const h = (80 + i * 90) * sp(f, mas - 4 + i * 4); return <rect key={i} x={60 + i * 150} y={-h} width={100} height={h} rx={12} fill={ICE2} {...S} strokeWidth={5} />; })}
        </g> : <g transform={`translate(540 760) rotate(${-(f - pri) * 6})`}>
          <path d="M0 -240 A240 240 0 1 1 -230 -70" fill="none" stroke={C.orange} strokeWidth={30} strokeLinecap="round" />
          <path d="M-280 -120 L-230 -40 L-170 -110 Z" fill={C.orange} stroke={C.navy} strokeWidth={5} />
        </g>}
      </Svg>
      {f >= pri && <Chip f={f} at={pri + 6} x={140} y={1090} w={800} text="…y escúchalo sabiendo lo que es" bg={C.white} size={40} />}
      <Hero k={k} f={f} x={680} y={1410} scale={0.85} expression={f < pri ? 'thinking' : 'wink'} armL={140} pointL armR={-14} />
    </Scene>
  );
};
export const SCENES = [S1, S2, S3, S4, S5, S6, S7];

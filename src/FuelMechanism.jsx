import React from 'react';
import {C} from './lib';

// Geometría del caño (línea central de P0 a P1)
const P0 = [530, 320];
const D = [370, 185];
const L = Math.hypot(D[0], D[1]);
const U = [D[0] / L, D[1] / L];
const N = [-U[1], U[0]]; // normal hacia abajo
export const spoutPt = (s, o) => [P0[0] + s * D[0] + o * N[0], P0[1] + s * D[1] + o * N[1]];
export const HOLE = spoutPt(0.93, 26);
export const TIP = spoutPt(1, 0);
export const VALVE = [250, 300];
export const CHAMBER = [445, 160];

const AIR_PATH = [HOLE, spoutPt(0.93, 2), spoutPt(0.9, -14), spoutPt(0.02, -14), [485, 300], [485, 196]];
const polyLen = (pts) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const polyAt = (pts, t) => {
  const total = polyLen(pts); let d = t * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= seg) { const k = d / seg; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; }
    d -= seg;
  }
  return pts[pts.length - 1];
};
const toD = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L');

const Label = ({x, y, text, op = 1, color = C.navy, bg = C.white, size = 30, anchor = 'middle'}) => {
  const w = text.length * size * 0.56 + 30;
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return (
    <g opacity={op} transform={`translate(0 ${(1 - op) * 20})`}>
      <rect x={x0} y={y - size * 0.95} width={w} height={size * 1.45} rx={14} fill={bg} stroke={C.navy} strokeWidth={4} />
      <text x={x0 + w / 2} y={y + 4} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};

/**
 * Corte interior simplificado de la boquilla automática.
 * flow: 0..1 la gasolina circula; level: 0..1 nivel en el depósito;
 * air: 0..1 aire entrando por la abertura; covered: 0..1 la gasolina tapa la abertura;
 * pressure: 0..1 cambio de presión en la cámara; trip: 0..1 se dispara el mecanismo; closed: 0..1 válvula cerrada.
 */
export const FuelMechanism = ({frame, flow = 1, level = 0.2, air = 0, covered = 0, pressure = 0, trip = 0, closed = 0, labels = {}, width = 1000, style = {}, viewBox = '-80 20 1120 720', children}) => {
  const vb = viewBox.split(' ').map(Number);
  const levelY = 708 - level * 240;
  const wave = (ph) => {
    let d = `M630 ${levelY}`;
    for (let x = 630; x <= 1010; x += 20) d += ` L${x} ${levelY + Math.sin(x / 30 + frame / 4 + ph) * (4 + flow * 4)}`;
    return d + ' L1010 730 L630 730 Z';
  };
  const plungerY = closed * 62;
  const Y = 182 - trip * 26;
  const latchRot = -trip * 24;
  const rEnd = [360 + 85 * Math.cos((latchRot * Math.PI) / 180), 214 + 85 * Math.sin((latchRot * Math.PI) / 180)];
  const lowP = Math.max(pressure, 0);
  const chamberFill = lowP > 0 ? `rgba(142,124,240,${0.25 + 0.55 * lowP})` : '#D6EEFF';
  const flowOn = flow * (1 - closed);
  const dash = -frame * 9 * flowOn;
  // chorro de salida
  const streamEnd = [TIP[0] + 30, Math.max(levelY, TIP[1] + 30)];
  const airVis = air * (1 - covered);

  return (
    <svg viewBox={viewBox} width={width} height={(width * vb[3]) / vb[2]} style={{overflow: 'visible', ...style}}>
      <defs>
        <clipPath id="tankClip"><path d="M640 430 L1000 430 L1000 690 Q1000 712 978 712 L662 712 Q640 712 640 690 Z" /></clipPath>
        <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill="#E9EEF7" /><rect width="5" height="16" fill="#DCE3EF" />
        </pattern>
      </defs>
      {/* depósito */}
      <g>
        <path d="M640 430 L1000 430 L1000 690 Q1000 712 978 712 L662 712 Q640 712 640 690 Z" fill="#FFF8F2" />
        <g clipPath="url(#tankClip)">
          <path d={wave(0)} fill={C.fuel} opacity={0.95} />
          <path d={wave(2)} fill={C.fuel2} opacity={0.35} transform="translate(0 10)" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const by = 712 - ((frame * 2 + i * 40) % Math.max(10, 712 - levelY));
            return <circle key={i} cx={670 + i * 55} cy={by} r={5} fill={C.white} opacity={0.5 * flowOn} />;
          })}
        </g>
        <path d="M700 430 L640 430 L640 690 Q640 712 662 712 L978 712 Q1000 712 1000 690 L1000 430 L800 430" fill="none" stroke={C.navy} strokeWidth={8} strokeLinejoin="round" />
        <path d="M700 430 L690 372 M800 430 L812 372" stroke={C.navy} strokeWidth={8} strokeLinecap="round" />
        {labels.tank && <Label x={930} y={680} text="DEPÓSITO" op={labels.tank} size={28} />}
      </g>

      {/* carcasa (corte) */}
      <path d="M60 110 L520 110 Q560 110 560 150 L560 360 Q560 390 520 390 L60 390 Q30 390 30 360 L30 140 Q30 110 60 110 Z" fill="url(#hatch)" stroke={C.navy} strokeWidth={8} />
      <path d="M100 390 Q210 470 330 395" fill="none" stroke={C.steel2} strokeWidth={22} strokeLinecap="round" />
      <path d="M100 390 Q210 470 330 395" fill="none" stroke={C.navy} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
      {/* manguera de entrada */}
      <rect x={-80} y={290} width={120} height={60} fill={C.navy} />
      <rect x={-80} y={300} width={120} height={40} fill={C.fuel} />
      {/* canal principal */}
      <rect x={30} y={295} width={210} height={50} fill={C.fuel} />
      <rect x={266} y={295} width={270} height={50} fill={C.white} />
      <rect x={266} y={295} width={270} height={50} fill={C.fuel} opacity={flowOn} />
      <path d="M30 295 L540 295 M30 345 L540 345" stroke={C.navy} strokeWidth={5} />
      <path d="M-60 320 L232 320" stroke={C.fuel2} strokeWidth={8} strokeDasharray="26 22" strokeDashoffset={-frame * 9 * flowOn} strokeLinecap="round" />
      {/* caño */}
      <path d={toD([spoutPt(0, -26), spoutPt(1, -26), spoutPt(1, 26), spoutPt(0, 26)]) + ' Z'} fill={C.steel} stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
      <path d={toD([spoutPt(0, -18), spoutPt(1, -18), spoutPt(1, 18), spoutPt(0, 18)]) + ' Z'} fill={C.white} />
      <path d={toD([spoutPt(0, -18), spoutPt(1, -18), spoutPt(1, 18), spoutPt(0, 18)]) + ' Z'} fill={C.fuel} opacity={flowOn} />
      <path d={`M266 320 L${P0[0]} ${P0[1]} L${TIP[0]} ${TIP[1]}`} stroke={C.fuel2} strokeWidth={8} strokeDasharray="26 22" strokeDashoffset={dash} fill="none" strokeLinecap="round" opacity={flowOn} />
      {/* chorro hacia el depósito */}
      <path d={`M${TIP[0]} ${TIP[1]} Q${TIP[0] + 40} ${TIP[1] + 10} ${streamEnd[0]} ${streamEnd[1]}`} stroke={C.fuel} strokeWidth={24 * flowOn} fill="none" strokeLinecap="round" />
      <path d={`M${TIP[0]} ${TIP[1]} Q${TIP[0] + 40} ${TIP[1] + 10} ${streamEnd[0]} ${streamEnd[1]}`} stroke={C.white} strokeWidth={5 * flowOn} strokeDasharray="10 18" strokeDashoffset={-frame * 6} fill="none" opacity={0.7} />
      {/* tubo de aire */}
      <path d={toD(AIR_PATH)} stroke={C.navy} strokeWidth={14} fill="none" strokeLinejoin="round" />
      <path d={toD(AIR_PATH)} stroke={covered > 0.5 ? '#B9A9FF' : '#DFF3FF'} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {Array.from({length: 9}).map((_, i) => {
        const t = ((frame * 0.012 + i / 9) % 1);
        const p = polyAt(AIR_PATH, t);
        return <circle key={i} cx={p[0]} cy={p[1]} r={6} fill={C.air} stroke={C.navy} strokeWidth={2} opacity={airVis} />;
      })}
      {/* aire entrando por la abertura desde el depósito */}
      {Array.from({length: 5}).map((_, i) => {
        const t = ((frame * 0.03 + i / 5) % 1);
        const a = -0.6 + i * 0.3;
        const r0 = 90 * (1 - t);
        return <circle key={'a' + i} cx={HOLE[0] + Math.sin(a) * r0} cy={HOLE[1] + Math.cos(a) * r0 * 0.6 + 4} r={5 + 3 * (1 - t)} fill={C.air} opacity={airVis * (0.3 + 0.7 * t)} />;
      })}
      <circle cx={HOLE[0]} cy={HOLE[1]} r={8} fill={covered > 0.5 ? C.fuel2 : C.navy} stroke={C.navy} strokeWidth={3} />
      {/* cámara de aire + diafragma */}
      <rect x={385} y={118} width={120} height={84} rx={14} fill={C.white} stroke={C.navy} strokeWidth={6} />
      <path d={`M391 ${Y} Q445 ${Y - trip * 28} 499 ${Y} L499 196 L391 196 Z`} fill={chamberFill} />
      <path d={`M391 ${Y} Q445 ${Y - trip * 28} 499 ${Y}`} stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* varilla y pestillo */}
      <path d={`M445 ${Y - trip * 14} L${rEnd[0]} ${rEnd[1]}`} stroke={C.navy} strokeWidth={8} strokeLinecap="round" />
      <g transform={`rotate(${latchRot} 360 214)`}>
        <rect x={268} y={207} width={180} height={14} rx={7} fill={C.yellow} stroke={C.navy} strokeWidth={4} />
      </g>
      <circle cx={360} cy={214} r={8} fill={C.navy} />
      {/* válvula principal */}
      <path d={`M250 120 ${Array.from({length: 7}).map((_, i) => `L${i % 2 ? 236 : 264} ${130 + i * ((60 + plungerY) / 7)}`).join(' ')} L250 ${190 + plungerY}`} stroke={C.navy2} strokeWidth={6} fill="none" strokeLinejoin="round" />
      <g transform={`translate(0 ${plungerY})`}>
        <rect x={226} y={190} width={48} height={16} rx={6} fill={C.teal} stroke={C.navy} strokeWidth={4} />
        <rect x={236} y={200} width={28} height={88} rx={8} fill={C.teal} stroke={C.navy} strokeWidth={5} />
      </g>
      {/* manómetro */}
      <g transform="translate(445 70)">
        <circle r={34} fill={C.white} stroke={C.navy} strokeWidth={5} />
        <path d="M-24 8 A26 26 0 0 1 24 8" stroke={C.teal} strokeWidth={6} fill="none" />
        <g transform={`rotate(${30 - lowP * 85 + Math.sin(frame / 2) * 2 * airVis})`}>
          <path d="M0 0 L0 -26" stroke={C.red} strokeWidth={5} strokeLinecap="round" />
        </g>
        <circle r={5} fill={C.navy} />
      </g>
      <path d="M445 104 L445 118" stroke={C.navy} strokeWidth={6} />
      {labels.valve && <Label x={150} y={180} text="VÁLVULA" op={labels.valve} size={28} />}
      {labels.chamber && <Label x={640} y={120} text="CÁMARA DE AIRE" op={labels.chamber} size={28} />}
      {labels.tube && <Label x={720} y={330} text="TUBO DE AIRE" op={labels.tube} size={26} />}
      {labels.pressure && <Label x={640} y={60} text="¡CAMBIA LA PRESIÓN!" op={labels.pressure} size={30} bg={C.orange} color={C.white} />}
      {children}
    </svg>
  );
};

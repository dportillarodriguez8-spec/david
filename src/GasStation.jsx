import React from 'react';
import {C} from './lib';
import {NozzleShape} from './FuelNozzle';

const lerp = (a, b, t) => a + (b - a) * t;

// transforma un punto local de la boquilla (escala s, rotación r) anclado por la punta
const nozzlePoint = (tip, r, s, lx, ly) => {
  const dx = (lx - 630) * s, dy = (ly - 176) * s; const a = (r * Math.PI) / 180;
  return [tip[0] + dx * Math.cos(a) - dy * Math.sin(a), tip[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

export const Car = ({frame, x = 0, y = 0, spin = 0, color = C.yellow, fuelDoor = 0, scale = 1, bounce = 0}) => {
  const wheel = (cx) => (
    <g transform={`translate(${cx} 190)`}>
      <circle r={44} fill={C.navy} />
      <circle r={22} fill={C.steel} stroke={C.navy} strokeWidth={5} />
      <g transform={`rotate(${spin})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x={-3} y={-20} width={6} height={18} rx={3} fill={C.navy} transform={`rotate(${a})`} />
        ))}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={240} cy={236} rx={230} ry={12} fill={C.navy} opacity={0.15} />
      <g transform={`translate(0 ${bounce})`}>
        <path d="M20 170 Q10 120 60 110 L120 100 Q160 38 240 34 L320 34 Q372 40 402 100 L452 114 Q482 126 476 170 Q476 192 454 192 L32 192 Q14 192 20 170 Z" fill={color} stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
        <path d="M142 100 Q170 54 240 50 L252 100 Z" fill="#BFE6FF" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
        <path d="M268 50 L320 50 Q356 54 380 100 L268 100 Z" fill="#BFE6FF" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
        <path d="M156 92 L176 62" stroke={C.white} strokeWidth={6} strokeLinecap="round" />
        <path d="M260 104 L260 182" stroke={C.navy} strokeWidth={4} />
        <rect x={290} y={120} width={30} height={8} rx={4} fill={C.navy} />
        <ellipse cx={462} cy={136} rx={12} ry={14} fill={C.white} stroke={C.navy} strokeWidth={4} />
        <rect x={20} y={128} width={16} height={22} rx={6} fill={C.red} stroke={C.navy} strokeWidth={4} />
        {/* tapa del depósito */}
        <rect x={60} y={118} width={34} height={30} rx={7} fill={C.navy2} stroke={C.navy} strokeWidth={4} />
        <g transform={`rotate(${-fuelDoor * 100} 60 118)`}>
          <rect x={60} y={118} width={34} height={30} rx={7} fill={color} stroke={C.navy} strokeWidth={4} />
        </g>
      </g>
      {wheel(116)}
      {wheel(380)}
    </g>
  );
};

/**
 * Gasolinera (coordenadas 0..1080 x 0..1000).
 * carX: posición del coche; plug: 0..1 la boquilla pasa del surtidor al coche;
 * flowing: el contador del surtidor avanza.
 */
export const GasStation = ({frame, carX = 420, carSpin = 0, plug = 0, flowing = false, counter = 0, highlightNozzle = 0, glow = 0}) => {
  const filler = [carX + 77, 600 + 133];
  const holster = [448, 600];
  const tip = [lerp(holster[0], filler[0] - 4, plug), lerp(holster[1], filler[1] + 4, plug)];
  const rot = lerp(70, 28, plug);
  const s = 0.3;
  const grip = nozzlePoint(tip, rot, s, -40, 112);
  const center = nozzlePoint(tip, rot, s, 200, 110);
  const cloud = (cx, cy, k) => (
    <g transform={`translate(${((cx + frame * k) % 1300) - 110} ${cy})`} opacity={0.9}>
      <ellipse cx={0} cy={0} rx={70} ry={34} fill={C.white} />
      <ellipse cx={45} cy={-18} rx={46} ry={36} fill={C.white} />
      <ellipse cx={-40} cy={-8} rx={40} ry={28} fill={C.white} />
    </g>
  );
  const digits = (counter).toFixed(2).padStart(6, '0');
  return (
    <svg viewBox="0 0 1080 1000" width={1080} height={1000} style={{overflow: 'visible'}}>
      <circle cx={880} cy={50} r={70} fill={C.yellow} opacity={0.8} />
      {cloud(100, 40, 0.6)}
      {cloud(700, 10, 0.4)}
      {/* suelo */}
      <rect x={-200} y={820} width={1480} height={260} fill="#EAB49A" />
      <rect x={-200} y={820} width={1480} height={14} fill="#D99A7E" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={((i * 260 - frame * 2) % 1560) - 200} y={930} width={150} height={16} rx={8} fill={C.white} opacity={0.7} />
      ))}
      {/* marquesina */}
      <rect x={110} y={200} width={40} height={630} fill={C.cream} stroke={C.navy} strokeWidth={6} />
      <rect x={930} y={200} width={40} height={630} fill={C.cream} stroke={C.navy} strokeWidth={6} />
      <rect x={40} y={90} width={1000} height={120} rx={24} fill={C.navy2} stroke={C.navy} strokeWidth={7} />
      <rect x={40} y={170} width={1000} height={36} fill={C.orange} stroke={C.navy} strokeWidth={6} />
      <text x={540} y={154} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={56} fill={C.white} letterSpacing={6}>GASOLINERA</text>
      {[200, 380, 560, 740, 880].map((lx, i) => (
        <rect key={lx} x={lx} y={210} width={70} height={12} rx={6} fill={C.yellow} opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 9 + i))} />
      ))}
      {/* isla y surtidor */}
      <rect x={170} y={800} width={320} height={34} rx={10} fill={C.steel2} stroke={C.navy} strokeWidth={6} />
      <rect x={210} y={440} width={220} height={370} rx={28} fill={C.teal} stroke={C.navy} strokeWidth={7} />
      <rect x={196} y={410} width={248} height={70} rx={22} fill={C.orange} stroke={C.navy} strokeWidth={7} />
      <circle cx={320} cy={445} r={20} fill={C.white} stroke={C.navy} strokeWidth={4} />
      <path d="M320 430 Q330 444 330 450 A10 10 0 0 1 310 450 Q310 444 320 430 Z" fill={C.fuel} />
      <rect x={240} y={505} width={160} height={96} rx={14} fill={C.navy} stroke={C.navy} strokeWidth={4} />
      <text x={388} y={548} textAnchor="end" fontFamily="DejaVu Sans Mono" fontWeight={700} fontSize={34} fill={flowing ? C.yellow : '#C9A93A'}>{digits}</text>
      <text x={388} y={588} textAnchor="end" fontFamily="Fredoka" fontWeight={600} fontSize={24} fill={C.teal}>LITROS</text>
      <rect x={250} y={630} width={140} height={120} rx={14} fill={C.teal2} stroke={C.navy} strokeWidth={5} />
      <rect x={428} y={560} width={34} height={90} rx={10} fill={C.navy2} stroke={C.navy} strokeWidth={5} />
      {/* coche */}
      <Car frame={frame} x={carX} y={600} spin={carSpin} fuelDoor={Math.min(1, plug * 3)} />
      {/* manguera */}
      <path d={`M440 760 C 560 ${900 - plug * 40}, ${grip[0] - 160} ${grip[1] + 260}, ${grip[0]} ${grip[1]}`} stroke={C.navy} strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M440 760 C 560 ${900 - plug * 40}, ${grip[0] - 160} ${grip[1] + 260}, ${grip[0]} ${grip[1]}`} stroke="#3a3f55" strokeWidth={14} fill="none" strokeLinecap="round" />
      {highlightNozzle > 0 && (
        <circle cx={center[0]} cy={center[1]} r={90 + Math.sin(frame / 4) * 6} fill={C.yellow} opacity={0.35 * highlightNozzle} />
      )}
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${rot}) scale(${s}) translate(-630 -176)`}>
        <NozzleShape />
      </g>
      {glow > 0 && <circle cx={center[0]} cy={center[1]} r={140} fill="none" stroke={C.orange} strokeWidth={8} strokeDasharray="20 18" opacity={glow} transform={`rotate(${frame * 2} ${center[0]} ${center[1]})`} />}
    </svg>
  );
};
export const nozzleCenterOnStation = (carX, plug) => {
  const filler = [carX + 77, 600 + 133];
  const holster = [448, 600];
  const tip = [lerp(holster[0], filler[0] - 4, plug), lerp(holster[1], filler[1] + 4, plug)];
  return nozzlePoint(tip, lerp(70, 28, plug), 0.3, 200, 110);
};

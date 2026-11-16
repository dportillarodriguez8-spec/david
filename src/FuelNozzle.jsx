import React from 'react';
import {C} from './lib';

/**
 * Boquilla de surtidor (vista lateral). Coordenadas propias 0..640 x 0..300.
 * draw: 0..1 trazo progresivo del contorno; fill: 0..1 aparición del color.
 * Punta del caño ~ (630,176). Entrada de manguera ~ (0,110).
 */
export const NozzleShape = ({draw = 1, fill = 1, lever = 0, showHole = false}) => {
  const st = (extra = {}) => ({
    stroke: C.navy, strokeWidth: 7, strokeLinejoin: 'round', strokeLinecap: 'round',
    pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw, ...extra,
  });
  return (
    <g>
      <path d="M-40 112 L52 112" {...st()} strokeWidth={34} stroke={C.navy} />
      <path d="M-40 112 L52 112" stroke="#3a3f55" strokeWidth={22} strokeDashoffset={0} opacity={fill} />
      {/* guarda */}
      <path d="M78 150 Q66 262 196 262 Q322 262 334 150" fill="none" {...st()} strokeWidth={16} />
      {/* palanca */}
      <g transform={`rotate(${-lever * 10} 110 160)`}>
        <path d="M104 160 Q200 216 304 162 L306 178 Q200 236 100 174 Z" {...st()} fill="#4A5272" fillOpacity={fill} />
      </g>
      {/* cuerpo */}
      <path d="M60 68 L322 68 Q352 70 362 100 L374 152 L60 152 Q38 152 38 130 L38 90 Q38 68 60 68 Z" {...st()} fill="#2E3550" fillOpacity={fill} />
      <rect x={72} y={56} width={206} height={42} rx={20} {...st()} fill={C.orange} fillOpacity={fill} />
      <rect x={92} y={66} width={120} height={10} rx={5} fill={C.orange2} opacity={fill} />
      {/* caño */}
      <path d="M352 100 L620 160 Q640 168 630 184 L346 142 Z" {...st()} fill={C.steel} fillOpacity={fill} />
      <path d="M362 110 L612 166" stroke={C.white} strokeWidth={5} opacity={0.7 * fill} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${384 + i * 14} ${106 + i * 3} L${378 + i * 14} ${150 + i * 3}`} stroke={C.steel2} strokeWidth={6} opacity={fill} strokeLinecap="round" />
      ))}
      {showHole && <circle cx={598} cy={177} r={6} fill={C.navy} />}
    </g>
  );
};

/** Ilustración ampliada de la boquilla (se construye progresivamente). */
export const FuelNozzle = ({draw = 1, fill = 1, lever = 0, showHole, width = 900, style = {}}) => (
  <svg viewBox="-60 20 720 270" width={width} height={(width * 270) / 720} style={{overflow: 'visible', ...style}}>
    <NozzleShape draw={draw} fill={fill} lever={lever} showHole={showHole} />
  </svg>
);

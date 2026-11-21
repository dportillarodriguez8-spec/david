import React from 'react';

export const INK = '#1B1B1B';
const st = (w = 5) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Personajes fijos (mismo diseño en todo el vídeo). */
export const CAST = {
  ayru: {skin: '#C98B5E', hair: '#1E1A17', style: 'short', tunic: '#4E9A5B', sash: '#F2C23A'},
  inaya: {skin: '#B97C52', hair: '#1E1A17', style: 'long', tunic: '#E58A3A', sash: '#2FA39A'},
  tamu: {skin: '#A86F48', hair: '#E6E2DA', style: 'elder', tunic: '#D9C49A', sash: '#8A5A34', stick: true},
  v1: {skin: '#B47A50', hair: '#2A211B', style: 'short', tunic: '#B5523B', sash: '#E8D9B0'},
  v2: {skin: '#C2885C', hair: '#2A211B', style: 'long', tunic: '#5A7BB5', sash: '#F2C23A'},
  v3: {skin: '#A9714A', hair: '#2A211B', style: 'short', tunic: '#8D6BB0', sash: '#E8D9B0'},
};

/**
 * Personaje ilustrado al estilo de la referencia (viewBox 0 0 300 520, pies en y≈490).
 * eyes: dot | open | happy | closed | worried | wide ; mouth: smile | open | o | flat | sad | grin
 * armL/armR: ángulo (0 = colgando; positivo levanta hacia fuera).
 */
export const Toon = ({who = 'ayru', x = 0, y = 0, s = 1, eyes = 'dot', mouth = 'smile', armL = 12, armR = 12, look = 0, f = 0, flip = false, walk = 0, prop}) => {
  const c = CAST[who];
  const blink = (f + x) % 120 < 3 && (eyes === 'dot' || eyes === 'open');
  const bob = walk ? Math.abs(Math.sin(f / 4)) * -10 : 0;
  const legA = walk ? Math.sin(f / 4) * 16 : 0;
  const ex = look * 6;
  const Eye = ({cx}) => {
    if (blink || eyes === 'closed') return <path d={`M${cx - 12} 128 Q${cx} 136 ${cx + 12} 128`} {...st(5)} fill="none" />;
    if (eyes === 'happy') return <path d={`M${cx - 13} 132 Q${cx} 116 ${cx + 13} 132`} {...st(5)} fill="none" />;
    if (eyes === 'open' || eyes === 'wide') { const r = eyes === 'wide' ? 20 : 16; return <g><circle cx={cx} cy={126} r={r} fill="#fff" {...st(4)} /><circle cx={cx + ex} cy={127} r={eyes === 'wide' ? 7 : 8} fill={INK} /></g>; }
    return <circle cx={cx + ex} cy={127} r={7.5} fill={INK} />;
  };
  let M;
  switch (mouth) {
    case 'open': M = <g><path d="M128 158 Q150 156 172 158 Q168 190 150 192 Q132 190 128 158 Z" fill="#B23A48" {...st(4)} /><ellipse cx={150} cy={182} rx={11} ry={6} fill="#F27C8A" /></g>; break;
    case 'grin': M = <g><path d="M120 154 Q150 156 180 154 Q174 188 150 190 Q126 188 120 154 Z" fill="#B23A48" {...st(4)} /><path d="M124 158 L176 158 L172 168 L128 168 Z" fill="#fff" /></g>; break;
    case 'o': M = <ellipse cx={150} cy={170} rx={11} ry={14} fill="#B23A48" {...st(4)} />; break;
    case 'flat': M = <path d="M134 168 L166 168" {...st(5)} />; break;
    case 'sad': M = <path d="M132 174 Q150 160 168 174" {...st(5)} fill="none" />; break;
    default: M = <path d="M132 162 Q150 178 168 162" {...st(5)} fill="none" />;
  }
  const Arm = ({side, a}) => {
    const sx = side === 'L' ? 96 : 204; const sign = side === 'L' ? 1 : -1;
    return (
      <g transform={`rotate(${a * sign} ${sx} 232)`}>
        <rect x={sx - 9} y={228} width={18} height={112} rx={9} fill={c.skin} {...st(4)} />
        <circle cx={sx} cy={344} r={14} fill={c.skin} {...st(4)} />
        {side === 'R' && prop === 'rope' && <path d={`M${sx} 344 L${sx - 120} 400`} stroke="#B8894F" strokeWidth={9} strokeLinecap="round" />}
      </g>
    );
  };
  return (
    <svg viewBox="0 0 300 520" width={300 * s} height={520 * s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined}}>
      <ellipse cx={150} cy={494} rx={70} ry={10} fill="#000" opacity={0.18} />
      <g transform={`translate(0 ${bob})`}>
        {/* piernas y pies */}
        <g transform={`rotate(${legA} 128 400)`}><path d="M128 398 L126 482" {...st(7)} /><ellipse cx={120} cy={488} rx={21} ry={11} fill={INK} /></g>
        <g transform={`rotate(${-legA} 172 400)`}><path d="M172 398 L174 482" {...st(7)} /><ellipse cx={180} cy={488} rx={21} ry={11} fill={INK} /></g>
        {c.stick && <g><path d="M232 260 L250 490" stroke="#7A5232" strokeWidth={10} strokeLinecap="round" /><path d="M232 260 L250 490" stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={0.15} /></g>}
        {c.style === 'long' && <path d="M62 120 Q50 260 92 300 L110 240 Z M238 120 Q250 260 208 300 L190 240 Z" fill={c.hair} {...st(4)} />}
        {/* cuerpo (túnica) */}
        <path d="M92 210 Q150 196 208 210 L232 392 Q232 404 220 404 L80 404 Q68 404 68 392 Z" fill={c.tunic} {...st(5)} />
        <path d="M100 214 L196 400 L176 404 L86 236 Z" fill={c.sash} {...st(3)} />
        <path d="M74 376 L226 376" stroke="#000" strokeWidth={3} opacity={0.15} />
        <Arm side="L" a={armL} />
        <Arm side="R" a={armR} />
        {/* cabeza */}
        <circle cx={150} cy={122} r={96} fill={c.skin} {...st(5)} />
        {c.style === 'short' && <path d="M56 118 Q52 28 150 24 Q248 28 244 118 Q236 74 196 66 Q150 58 104 66 Q64 74 56 118 Z" fill={c.hair} {...st(4)} />}
        {c.style === 'long' && <path d="M54 124 Q46 26 150 22 Q254 26 246 124 Q238 72 150 70 Q62 72 54 124 Z" fill={c.hair} {...st(4)} />}
        {c.style === 'elder' && <g><path d="M56 132 Q50 70 84 52 Q72 92 76 140 Z M244 132 Q250 70 216 52 Q228 92 224 140 Z" fill={c.hair} {...st(4)} /><path d="M112 100 L136 104 M164 104 L188 100" stroke={c.hair} strokeWidth={8} strokeLinecap="round" /><path d="M118 152 Q150 140 182 152 Q170 162 150 158 Q130 162 118 152 Z" fill={c.hair} {...st(3)} /></g>}
        {eyes === 'worried' && <path d="M104 98 L132 106 M196 98 L168 106" {...st(5)} />}
        <Eye cx={115} /><Eye cx={185} />
        <ellipse cx={92} cy={154} rx={16} ry={9} fill="#F08A8A" opacity={0.55} />
        <ellipse cx={208} cy={154} rx={16} ry={9} fill="#F08A8A" opacity={0.55} />
        {M}
      </g>
    </svg>
  );
};

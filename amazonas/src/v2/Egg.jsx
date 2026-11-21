import React from 'react';

export const INK = '#20232A';
const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Reparto (mismo diseño en todo el vídeo): cabeza blanca de huevo, ropa con volumen. */
export const CAST = {
  ayru: {top: '#3E8E4E', top2: '#2C6B39', band: '#E2473B', pants: '#6B4A2E'},
  inaya: {top: '#E07A2E', top2: '#B85E1E', hair: '#1E1A17', pants: '#5A3B22'},
  tamu: {top: '#8C6A45', top2: '#6E5133', beard: true, stick: true, pants: '#4E3A26'},
  v1: {top: '#B5523B', top2: '#8E3D2B', pants: '#4E3A26'},
  v2: {top: '#4F75B5', top2: '#3A5A8E', pants: '#4E3A26'},
  v3: {top: '#8D6BB0', top2: '#6C4F8C', pants: '#4E3A26'},
};
const Defs = ({id}) => (
  <defs>
    <radialGradient id={`head${id}`} cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.65" stopColor="#F1F1F1" /><stop offset="1" stopColor="#C9CED6" /></radialGradient>
    <radialGradient id={`limb${id}`} cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#CDD2DA" /></radialGradient>
  </defs>
);

/**
 * Personaje (viewBox 0 0 400 700, pies en y≈680).
 * eyes: dot | wide | happy | closed | angry | sad ; mouth: smile | flat | o | open | grin | sad
 * pose: idle | point | arms-up | pull | worried | walk ; back: vista de espaldas (para planos por encima del hombro)
 */
export const Egg = ({who = 'ayru', x = 0, y = 0, s = 1, f = 0, eyes = 'dot', mouth = 'smile', pose = 'idle', look = 0, back = false, flip = false, blur = 0, id}) => {
  const c = CAST[who]; const gid = id || who;
  const blink = !back && (f + Math.round(x)) % 110 < 3 && (eyes === 'dot');
  const walk = pose === 'walk' ? Math.sin(f / 4) : 0;
  const bob = pose === 'walk' ? -Math.abs(walk) * 12 : Math.sin(f / 18) * 2;
  const lx = look * 10;
  const arms = {
    idle: [[18, 10], [-18, 10]], point: [[18, 10], [-110, -10]], 'arms-up': [[150, 20], [-150, -20]],
    pull: [[-70, 40], [-60, 30]], worried: [[60, 70], [-60, -70]], walk: [[18 + walk * 25, 10], [-18 + walk * 25, 10]],
  }[pose] || [[18, 10], [-18, 10]];
  const Arm = ({sx, a, e}) => (
    <g transform={`rotate(${a} ${sx} 330)`}>
      <rect x={sx - 22} y={316} width={44} height={110} rx={22} fill={c.top} {...st(6)} />
      <g transform={`rotate(${e} ${sx} 418)`}>
        <rect x={sx - 17} y={410} width={34} height={86} rx={17} fill={`url(#limb${gid})`} {...st(6)} />
        <circle cx={sx} cy={504} r={22} fill={`url(#limb${gid})`} {...st(6)} />
      </g>
    </g>
  );
  let M = null;
  if (!back) switch (mouth) {
    case 'o': M = <ellipse cx={200 + lx} cy={228} rx={12} ry={15} fill="#3A2A2A" {...st(5)} />; break;
    case 'open': M = <path d={`M${178 + lx} 220 Q${200 + lx} 216 ${222 + lx} 220 Q${218 + lx} 250 ${200 + lx} 252 Q${182 + lx} 250 ${178 + lx} 220 Z`} fill="#3A2A2A" {...st(5)} />; break;
    case 'grin': M = <path d={`M${170 + lx} 214 Q${200 + lx} 250 ${230 + lx} 214 Z`} fill="#3A2A2A" {...st(5)} />; break;
    case 'flat': M = <path d={`M${186 + lx} 228 L${214 + lx} 228`} {...st(6)} />; break;
    case 'sad': M = <path d={`M${184 + lx} 236 Q${200 + lx} 222 ${216 + lx} 236`} {...st(6)} fill="none" />; break;
    default: M = <path d={`M${184 + lx} 222 Q${200 + lx} 238 ${216 + lx} 222`} {...st(6)} fill="none" />;
  }
  const E = (cx) => {
    if (back) return null;
    if (blink || eyes === 'closed') return <path d={`M${cx - 12} 186 Q${cx} 192 ${cx + 12} 186`} {...st(5)} fill="none" />;
    if (eyes === 'happy') return <path d={`M${cx - 13} 190 Q${cx} 176 ${cx + 13} 190`} {...st(6)} fill="none" />;
    if (eyes === 'wide') return <g><circle cx={cx} cy={184} r={17} fill="#fff" {...st(5)} /><circle cx={cx + lx * 0.5} cy={185} r={6} fill={INK} /></g>;
    return <ellipse cx={cx} cy={186} rx={6.5} ry={8} fill={INK} />;
  };
  const brows = !back && (eyes === 'angry' ? <path d={`M${150 + lx} 160 L${182 + lx} 172 M${250 + lx} 160 L${218 + lx} 172`} {...st(6)} />
    : (eyes === 'sad' || pose === 'worried') ? <path d={`M${150 + lx} 170 L${180 + lx} 160 M${250 + lx} 170 L${220 + lx} 160`} {...st(6)} /> : null);
  return (
    <svg viewBox="0 0 400 700" width={400 * s} height={700 * s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, filter: blur ? `blur(${blur}px)` : undefined}}>
      <Defs id={gid} />
      <ellipse cx={200} cy={684} rx={110} ry={16} fill="#000" opacity={0.22} />
      <g transform={`translate(0 ${bob})`}>
        {/* piernas */}
        <g transform={`rotate(${walk * 14} 170 520)`}><rect x={146} y={500} width={48} height={150} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={164} cy={664} rx={36} ry={20} fill="#3A2A22" {...st(6)} /></g>
        <g transform={`rotate(${-walk * 14} 230 520)`}><rect x={206} y={500} width={48} height={150} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={236} cy={664} rx={36} ry={20} fill="#3A2A22" {...st(6)} /></g>
        {c.stick && <path d="M330 360 L350 680" stroke="#6B4A2E" strokeWidth={14} strokeLinecap="round" />}
        {c.hair && <path d="M110 150 Q90 330 140 380 L170 250 Z" fill={c.hair} {...st(5)} />}
        {!back && <Arm sx={118} a={arms[0][0]} e={arms[0][1]} />}
        {/* torso con sombreado */}
        <path d="M118 300 Q200 270 282 300 L300 520 Q200 548 100 520 Z" fill={c.top} {...st(7)} />
        <path d="M250 300 Q282 304 290 320 L300 520 Q270 530 250 532 Z" fill={c.top2} opacity={0.8} />
        <path d="M150 300 L200 360 L250 300" fill="none" {...st(5)} />
        <path d="M110 470 Q200 494 290 470" stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />
        {back && <><Arm sx={118} a={arms[0][0]} e={arms[0][1]} /></>}
        <Arm sx={282} a={arms[1][0]} e={arms[1][1]} />
        {/* cabeza de huevo */}
        <ellipse cx={200} cy={180} rx={118} ry={130} fill={`url(#head${gid})`} {...st(7)} />
        {c.band && <path d="M84 150 Q200 112 316 150 L314 178 Q200 140 86 178 Z" fill={c.band} {...st(5)} />}
        {c.hair && !back && <path d="M86 160 Q90 52 200 48 Q312 52 314 160 Q290 92 200 90 Q110 92 86 160 Z" fill={c.hair} {...st(5)} />}
        {c.hair && back && <ellipse cx={200} cy={170} rx={118} ry={126} fill={c.hair} {...st(6)} />}
        {E(158 + lx)}{E(242 + lx)}{brows}
        {c.beard && !back && <path d={`M${150 + lx} 214 Q${200 + lx} 196 ${250 + lx} 214 Q${244 + lx} 280 ${200 + lx} 296 Q${156 + lx} 280 ${150 + lx} 214 Z`} fill="#E9E6E0" {...st(5)} />}
        {M}
      </g>
    </svg>
  );
};

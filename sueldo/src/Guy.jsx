import React from 'react';

export const INK = '#20232A';
const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Reparto (forma de la referencia: cabeza blanca de huevo; ropa propia de cada uno). */
export const CAST = {
  guarda: {top: '#C62F2F', top2: '#9E2222', pants: '#1E1E24', hat: 'tall', earpiece: true, tie: '#151518', shirt: '#FFFFFF'},
  rico: {top: '#262B3A', top2: '#1A1E2A', pants: '#262B3A', tie: '#C9A23A', shirt: '#FFFFFF', mustache: true, watch: true, ring: true},
  socio: {top: '#3B5E99', top2: '#2C4777', pants: '#2A2F3A', hat: 'cap', badge: true},
};
const Defs = ({id}) => (
  <defs>
    <radialGradient id={`h${id}`} cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.65" stopColor="#F1F1F1" /><stop offset="1" stopColor="#C6CBD4" /></radialGradient>
    <radialGradient id={`l${id}`} cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#CDD2DA" /></radialGradient>
  </defs>
);

/**
 * Personaje (viewBox 0 0 400 760, pies en y≈740).
 * eyes: dot | wide | happy | closed | angry | sad | money ; mouth: smile | flat | o | open | grin | sad
 * arms: [hombroIzq, codoIzq, hombroDer, codoDer] (grados) ; walk: fase ; prop: watch-look | bills | coin | point
 */
export const Guy = ({who = 'guarda', x = 0, y = 0, s = 1, f = 0, eyes = 'dot', mouth = 'flat', arms = [12, 8, -12, -8], walk = 0, look = 0, flip = false, prop, shades = false, blur = 0, id, tilt = 0}) => {
  const c = CAST[who]; const g = id || who;
  const blink = (f + Math.round(x)) % 110 < 3 && eyes === 'dot';
  const w = walk ? Math.sin(walk) : 0; const bob = walk ? -Math.abs(Math.cos(walk)) * 12 : Math.sin(f / 18) * 2;
  const lx = look * 10;
  const Arm = ({sx, a, e, side}) => (
    <g transform={`rotate(${a} ${sx} 340)`}>
      <rect x={sx - 22} y={326} width={44} height={110} rx={22} fill={c.top} {...st(6)} />
      <g transform={`rotate(${e} ${sx} 428)`}>
        <rect x={sx - 19} y={420} width={38} height={86} rx={19} fill={c.top} {...st(6)} />
        {c.watch && side === 'L' && <rect x={sx - 22} y={482} width={44} height={20} rx={6} fill="#E5B93A" {...st(4)} />}
        <circle cx={sx} cy={516} r={22} fill={`url(#l${g})`} {...st(6)} />
        {c.ring && side === 'R' && <circle cx={sx + 12} cy={520} r={7} fill="#E5B93A" stroke={INK} strokeWidth={3} />}
        {prop === 'bills' && side === 'R' && <g transform={`translate(${sx} 520) rotate(${Math.sin(f / 3) * 12})`}>{[0, 1, 2].map((i) => <rect key={i} x={-40 + i * 6} y={-24 - i * 6} width={80} height={44} rx={6} fill="#7FC96B" stroke={INK} strokeWidth={4} />)}<text x={6} y={-6} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#2E6B2A">€</text></g>}
        {prop === 'coin' && side === 'R' && <g transform={`translate(${sx} 486)`}><circle r={20} fill="#C98A3A" stroke={INK} strokeWidth={4} /><text y={8} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#fff">3</text></g>}
      </g>
    </g>
  );
  const E = (cx) => {
    if (shades) return null;
    if (blink || eyes === 'closed') return <path d={`M${cx - 12} 186 Q${cx} 192 ${cx + 12} 186`} {...st(5)} fill="none" />;
    if (eyes === 'happy') return <path d={`M${cx - 13} 190 Q${cx} 176 ${cx + 13} 190`} {...st(6)} fill="none" />;
    if (eyes === 'wide') return <g><circle cx={cx} cy={184} r={18} fill="#fff" {...st(5)} /><circle cx={cx + lx * 0.5} cy={185} r={6} fill={INK} /></g>;
    if (eyes === 'money') return <text x={cx} y={200} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#2E9E44" stroke={INK} strokeWidth={3} paintOrder="stroke">€</text>;
    return <ellipse cx={cx + lx} cy={186} rx={6.5} ry={8} fill={INK} />;
  };
  const brows = eyes === 'angry' ? <path d={`M${150 + lx} 160 L${182 + lx} 172 M${250 + lx} 160 L${218 + lx} 172`} {...st(6)} />
    : eyes === 'sad' ? <path d={`M${150 + lx} 170 L${180 + lx} 160 M${250 + lx} 170 L${220 + lx} 160`} {...st(6)} />
    : eyes === 'wide' ? <path d={`M${142 + lx} 150 Q${158 + lx} 140 ${174 + lx} 150 M${226 + lx} 150 Q${242 + lx} 140 ${258 + lx} 150`} {...st(5)} fill="none" /> : null;
  let M;
  switch (mouth) {
    case 'o': M = <ellipse cx={200 + lx} cy={232} rx={12} ry={15} fill="#3A2A2A" {...st(5)} />; break;
    case 'open': M = <path d={`M${178 + lx} 222 Q${200 + lx} 218 ${222 + lx} 222 Q${218 + lx} 254 ${200 + lx} 256 Q${182 + lx} 254 ${178 + lx} 222 Z`} fill="#3A2A2A" {...st(5)} />; break;
    case 'grin': M = <path d={`M${170 + lx} 216 Q${200 + lx} 254 ${230 + lx} 216 Z`} fill="#fff" {...st(5)} />; break;
    case 'sad': M = <path d={`M${184 + lx} 240 Q${200 + lx} 226 ${216 + lx} 240`} {...st(6)} fill="none" />; break;
    case 'smile': M = <path d={`M${184 + lx} 226 Q${200 + lx} 242 ${216 + lx} 226`} {...st(6)} fill="none" />; break;
    default: M = <path d={`M${186 + lx} 232 L${214 + lx} 232`} {...st(6)} />;
  }
  return (
    <svg viewBox="0 0 400 760" width={400 * s} height={760 * s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, filter: blur ? `blur(${blur}px)` : undefined}}>
      <Defs id={g} />
      <ellipse cx={200} cy={744} rx={110} ry={16} fill="#000" opacity={0.22} />
      <g transform={`translate(0 ${bob}) rotate(${tilt} 200 740)`}>
        <g transform={`rotate(${w * 14} 170 540)`}><rect x={146} y={520} width={48} height={190} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={162} cy={718} rx={38} ry={20} fill="#15151A" {...st(6)} /></g>
        <g transform={`rotate(${-w * 14} 230 540)`}><rect x={206} y={520} width={48} height={190} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={238} cy={718} rx={38} ry={20} fill="#15151A" {...st(6)} /></g>
        <Arm sx={118} a={arms[0]} e={arms[1]} side="L" />
        {/* torso: chaqueta con sombreado */}
        <path d="M116 300 Q200 272 284 300 L302 540 Q200 566 98 540 Z" fill={c.top} {...st(7)} />
        <path d="M252 300 Q284 304 292 320 L302 540 Q272 550 252 552 Z" fill={c.top2} opacity={0.85} />
        {c.shirt && <path d="M170 292 L200 380 L230 292 Q200 284 170 292 Z" fill={c.shirt} {...st(5)} />}
        {c.tie && <path d="M190 300 L210 300 L216 370 L200 392 L184 370 Z" fill={c.tie} {...st(4)} />}
        {c.shirt && <path d="M166 292 L196 360 M234 292 L204 360" {...st(5)} />}
        {who === 'guarda' && [0, 1, 2].map((i) => <circle key={i} cx={150} cy={400 + i * 40} r={7} fill="#E5B93A" stroke={INK} strokeWidth={3} />)}
        {c.badge && <path d="M240 360 l14 -10 l14 10 l-4 22 l-20 0 Z" fill="#E5B93A" {...st(4)} />}
        <Arm sx={282} a={arms[2]} e={arms[3]} side="R" />
        {/* cabeza de huevo */}
        <ellipse cx={200} cy={180} rx={118} ry={130} fill={`url(#h${g})`} {...st(7)} />
        {E(158 + lx)}{E(242 + lx)}{brows}
        {shades && <g><path d="M96 172 L304 172" {...st(6)} /><rect x={118} y={164} width={74} height={44} rx={16} fill="#15151A" {...st(5)} /><rect x={208} y={164} width={74} height={44} rx={16} fill="#15151A" {...st(5)} /><path d="M132 176 L150 176" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>}
        {c.mustache && <path d={`M${160 + lx} 214 Q${180 + lx} 196 ${200 + lx} 210 Q${220 + lx} 196 ${240 + lx} 214 Q${222 + lx} 224 ${200 + lx} 218 Q${178 + lx} 224 ${160 + lx} 214 Z`} fill="#3A2A22" {...st(4)} />}
        {M}
        {c.earpiece && <g><path d="M318 190 q20 20 6 60 q-10 30 -40 46" stroke={INK} strokeWidth={4} fill="none" /><circle cx={316} cy={186} r={10} fill="#15151A" /></g>}
        {c.hat === 'tall' && <g><path d="M112 96 L118 -40 Q200 -60 282 -40 L288 96 Z" fill="#15151A" {...st(6)} /><path d="M96 92 Q200 116 304 92 L306 110 Q200 136 94 110 Z" fill="#15151A" {...st(5)} /><rect x={120} y={62} width={160} height={18} fill="#C62F2F" /></g>}
        {c.hat === 'cap' && <g><path d="M90 120 Q96 34 200 30 Q304 34 310 120 Z" fill="#2C4777" {...st(6)} /><path d="M200 116 L350 128 L330 146 L200 138 Z" fill="#15151A" {...st(5)} /><circle cx={200} cy={74} r={16} fill="#E5B93A" stroke={INK} strokeWidth={4} /></g>}
      </g>
    </svg>
  );
};

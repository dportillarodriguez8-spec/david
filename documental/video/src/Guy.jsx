import React from 'react';

export const INK = '#20232A';
const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Reparto (forma de la referencia: cabeza blanca de huevo; ropa propia de cada uno). */
export const CAST = {
  // Narrador del documental (misma forma, atuendo propio: chaqueta de tweed, corbata granate)
  narrador: {top: '#5A4A3C', top2: '#46392E', pants: '#2A2622', tie: '#7A2230', shirt: '#FFFFFF', mustache: true, pocket2: true},
  guarda: {top: '#C62F2F', top2: '#9E2222', pants: '#1E1E24', hat: 'tall', earpiece: true, tie: '#151518', shirt: '#FFFFFF'},
  rico: {top: '#262B3A', top2: '#1A1E2A', pants: '#262B3A', tie: '#C9A23A', shirt: '#FFFFFF', mustache: true, watch: true, ring: true},
  socio: {top: '#3B5E99', top2: '#2C4777', pants: '#2A2F3A', hat: 'cap', badge: true},
  // Volcán (misma forma, atuendo propio)
  explo: {top: '#C9A86A', top2: '#A88848', pants: '#7A6A4A', arm: '#F4F4F4', boot: '#5A3A22', hair: '#3A2418', hat: 'safari', binos: true, pocket: true},
  vulca: {top: '#C9CED8', top2: '#9AA2B2', pants: '#C9CED8', boot: '#2A2F3A', mustache: true, hat: 'hardhat', reflect: true},
  // Parque acuático (misma forma, atuendo propio)
  visi: {top: '#FF6FA0', top2: '#E04C80', pants: '#F4F4F4', shorts: '#5EC8F2', arm: '#F4F4F4', boot: '#FFD43B', hair: '#6B3E22', hat: 'sun'},
  staff: {top: '#FFD43B', top2: '#E5B023', pants: '#F4F4F4', shorts: '#2A6FB0', arm: '#F4F4F4', boot: '#E0262E', hat: 'redcap', whistle: true, staff: true},
  // Astronautas: misma forma que guarda/rico/socio, atuendo espacial propio
  astro: {top: '#F2F3F6', top2: '#C9CED8', pants: '#F2F3F6', suit: true, helmet: true, accent: '#E0262E', boot: '#9AA2B2', pack: '#D9DDE5', watch: 'space'},
  comandante: {top: '#2D4F8E', top2: '#213C6E', pants: '#2D4F8E', suit: true, mustache: true, accent: '#FFD43B', boot: '#1E1E24', stars: true, collar: true},
  astro2: {top: '#F08A2C', top2: '#C96A18', pants: '#F08A2C', suit: true, helmet: true, accent: '#3B5E99', boot: '#6A5A4A', pack: '#C9CED8'},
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
export const Guy = ({who = 'guarda', x = 0, y = 0, s = 1, f = 0, eyes = 'dot', mouth = 'flat', arms = [12, 8, -12, -8], walk = 0, look = 0, flip = false, prop, shades = false, blur = 0, id, tilt = 0, helmet = true, float = false, spin = 0}) => {
  const c = CAST[who]; const g = id || who;
  const blink = (f + Math.round(x)) % 110 < 3 && eyes === 'dot';
  const w = walk ? Math.sin(walk) : float ? Math.sin(f / 11 + x) * 0.6 : 0; const bob = float ? Math.sin(f / 14 + x) * 6 : walk ? -Math.abs(Math.cos(walk)) * 12 : Math.sin(f / 18) * 2;
  const lx = look * 10;
  const Arm = ({sx, a, e, side}) => (
    <g transform={`rotate(${a} ${sx} 340)`}>
      <rect x={sx - 22} y={326} width={44} height={110} rx={22} fill={c.arm || c.top} {...st(6)} />{c.arm && <rect x={sx - 24} y={322} width={48} height={42} rx={18} fill={c.top} {...st(5)} />}
      <g transform={`rotate(${e} ${sx} 428)`}>
        <rect x={sx - 19} y={420} width={38} height={86} rx={19} fill={c.arm || c.top} {...st(6)} />
        {c.watch === true && side === 'L' && <rect x={sx - 22} y={482} width={44} height={20} rx={6} fill="#E5B93A" {...st(4)} />}
        {c.watch === 'space' && side === 'L' && <g><rect x={sx - 28} y={458} width={56} height={44} rx={8} fill="#2A2F3A" {...st(4)} /><rect x={sx - 20} y={465} width={40} height={28} rx={4} fill={(f % 30) < 15 ? '#5BE35B' : '#3FB84A'} /></g>}
        {c.suit && <rect x={sx - 21} y={484} width={42} height={16} rx={6} fill={c.accent} {...st(4)} />}
        <circle cx={sx} cy={516} r={22} fill={`url(#l${g})`} {...st(6)} />
        {c.ring && side === 'R' && <circle cx={sx + 12} cy={520} r={7} fill="#E5B93A" stroke={INK} strokeWidth={3} />}
        {prop === 'bills' && side === 'R' && <g transform={`translate(${sx} 520) rotate(${Math.sin(f / 3) * 12})`}>{[0, 1, 2].map((i) => <rect key={i} x={-40 + i * 6} y={-24 - i * 6} width={80} height={44} rx={6} fill="#7FC96B" stroke={INK} strokeWidth={4} />)}<text x={6} y={-6} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={26} fill="#2E6B2A">€</text></g>}
        {prop === 'tablet' && side === 'R' && <g transform={`translate(${sx - 10} 470) rotate(-8)`}><rect x={-70} y={-100} width={140} height={190} rx={14} fill="#2A2F3A" {...st(5)} /><rect x={-58} y={-86} width={116} height={160} rx={6} fill="#BFE8FF" /><rect x={-48} y={-76} width={96} height={14} rx={4} fill="#3B5E99" />{[0, 1, 2].map((i) => <rect key={i} x={-48} y={-50 + i * 22} width={70 - i * 12} height={10} rx={4} fill="#7A8AA6" />)}<text y={56} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#2E9E44">€€€</text></g>}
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
      {!float && <ellipse cx={200} cy={744} rx={110} ry={16} fill="#000" opacity={0.22} />}
      <g transform={`translate(0 ${bob}) rotate(${tilt} 200 740) rotate(${spin} 200 420)`}>
        {c.pack && helmet && <rect x={86} y={290} width={228} height={230} rx={36} fill={c.pack} {...st(6)} />}
        <g transform={`rotate(${w * 14} 170 540)`}><rect x={146} y={520} width={48} height={190} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={162} cy={718} rx={38} ry={20} fill={c.boot || '#15151A'} {...st(6)} /></g>
        <g transform={`rotate(${-w * 14} 230 540)`}><rect x={206} y={520} width={48} height={190} rx={20} fill={c.pants} {...st(6)} /><ellipse cx={238} cy={718} rx={38} ry={20} fill={c.boot || '#15151A'} {...st(6)} /></g>
        {c.shorts && <path d="M140 500 L260 500 L262 610 L206 616 L200 560 L194 616 L138 610 Z" fill={c.shorts} {...st(6)} />}
        <Arm sx={118} a={arms[0]} e={arms[1]} side="L" />
        {/* torso: chaqueta con sombreado */}
        <path d="M116 300 Q200 272 284 300 L302 540 Q200 566 98 540 Z" fill={c.top} {...st(7)} />
        <path d="M252 300 Q284 304 292 320 L302 540 Q272 550 252 552 Z" fill={c.top2} opacity={0.85} />
        {c.shirt && <path d="M170 292 L200 380 L230 292 Q200 284 170 292 Z" fill={c.shirt} {...st(5)} />}
        {c.tie && <path d="M190 300 L210 300 L216 370 L200 392 L184 370 Z" fill={c.tie} {...st(4)} />}
        {c.shirt && <path d="M166 292 L196 360 M234 292 L204 360" {...st(5)} />}
        {who === 'guarda' && [0, 1, 2].map((i) => <circle key={i} cx={150} cy={400 + i * 40} r={7} fill="#E5B93A" stroke={INK} strokeWidth={3} />)}
        {c.suit && <g>
          <rect x={160} y={330} width={80} height={60} rx={12} fill="#DDE1E8" {...st(5)} />
          {[0, 1, 2].map((i) => <circle key={i} cx={178 + i * 22} cy={350} r={7} fill={['#E0262E', '#FFD43B', '#5BE35B'][i]} opacity={(f + i * 9) % 24 < 14 ? 1 : 0.35} />)}
          <rect x={172} y={368} width={56} height={10} rx={4} fill="#5EC8F2" />
          <path d="M104 500 Q200 520 296 500 L298 530 Q200 552 102 530 Z" fill={c.accent} {...st(5)} />
          <circle cx={130} cy={360} r={18} fill={c.accent} {...st(4)} />
          {c.stars ? <path d="M262 340 l6 14 l15 1 l-12 9 l4 15 l-13 -8 l-13 8 l4 -15 l-12 -9 l15 -1 Z" fill="#FFD43B" {...st(3)} /> : <g><rect x={250} y={334} width={40} height={28} rx={4} fill="#fff" {...st(3)} /><rect x={250} y={334} width={40} height={9} fill="#E0262E" /><rect x={250} y={353} width={40} height={9} fill="#E0262E" /></g>}
          {c.collar && <path d="M150 292 L200 330 L250 292" fill="none" stroke="#FFD43B" strokeWidth={7} strokeLinecap="round" />}
        </g>}
        {c.badge && <path d="M240 360 l14 -10 l14 10 l-4 22 l-20 0 Z" fill="#E5B93A" {...st(4)} />}
        <Arm sx={282} a={arms[2]} e={arms[3]} side="R" />
        {c.hair && <g><path d={`M300 150 Q${370 + Math.sin(f / 5) * 10} 190 ${350 + Math.sin(f / 5) * 16} 300 Q330 230 290 210 Z`} fill={c.hair} {...st(6)} /><circle cx={300} cy={160} r={16} fill="#FF6FA0" {...st(4)} /></g>}
        {/* cabeza de huevo */}
        <ellipse cx={200} cy={180} rx={118} ry={130} fill={`url(#h${g})`} {...st(7)} />
        {E(158 + lx)}{E(242 + lx)}{brows}
        {shades && <g><path d="M96 172 L304 172" {...st(6)} /><rect x={118} y={164} width={74} height={44} rx={16} fill="#15151A" {...st(5)} /><rect x={208} y={164} width={74} height={44} rx={16} fill="#15151A" {...st(5)} /><path d="M132 176 L150 176" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>}
        {c.mustache && <path d={`M${160 + lx} 214 Q${180 + lx} 196 ${200 + lx} 210 Q${220 + lx} 196 ${240 + lx} 214 Q${222 + lx} 224 ${200 + lx} 218 Q${178 + lx} 224 ${160 + lx} 214 Z`} fill="#3A2A22" {...st(4)} />}
        {M}
        {c.earpiece && <g><path d="M318 190 q20 20 6 60 q-10 30 -40 46" stroke={INK} strokeWidth={4} fill="none" /><circle cx={316} cy={186} r={10} fill="#15151A" /></g>}
        {c.hat === 'tall' && <g><path d="M112 96 L118 -40 Q200 -60 282 -40 L288 96 Z" fill="#15151A" {...st(6)} /><path d="M96 92 Q200 116 304 92 L306 110 Q200 136 94 110 Z" fill="#15151A" {...st(5)} /><rect x={120} y={62} width={160} height={18} fill="#C62F2F" /></g>}
        {c.hair && <path d="M86 150 Q90 50 200 48 Q312 50 316 150 Q290 100 240 110 Q200 84 160 108 Q110 96 86 150 Z" fill={c.hair} {...st(6)} />}
        {c.hat === 'safari' && <g><ellipse cx={200} cy={88} rx={176} ry={34} fill="#D9BE84" {...st(6)} /><path d="M112 88 Q118 10 200 8 Q282 10 288 88 Z" fill="#D9BE84" {...st(6)} /><path d="M114 70 Q200 90 286 70 L288 88 Q200 108 112 88 Z" fill="#6A4A2A" /></g>}
        {c.hat === 'hardhat' && <g><path d="M92 112 Q96 20 200 16 Q304 20 308 112 Z" fill="#FFB020" {...st(6)} /><path d="M70 112 L330 112 L330 132 L70 132 Z" fill="#FFB020" {...st(5)} /><path d="M200 18 L200 100" {...st(5)} /><rect x={120} y={60} width={160} height={40} rx={18} fill="#20232A" {...st(4)} /><path d="M140 70 L170 70" stroke="#5EC8F2" strokeWidth={6} strokeLinecap="round" /></g>}
        {c.binos && <g><path d="M150 292 Q200 400 250 292" fill="none" stroke="#5A3A22" strokeWidth={6} /><rect x={168} y={380} width={30} height={46} rx={10} fill="#2A2F3A" {...st(4)} /><rect x={202} y={380} width={30} height={46} rx={10} fill="#2A2F3A" {...st(4)} /></g>}
        {c.pocket && <g><rect x={120} y={360} width={50} height={46} rx={6} fill="#B8975A" {...st(4)} /><rect x={238} y={360} width={50} height={46} rx={6} fill="#B8975A" {...st(4)} /></g>}
        {c.reflect && <g><rect x={102} y={420} width={196} height={22} fill="#FFD43B" opacity={0.9} /><rect x={102} y={470} width={196} height={22} fill="#FFD43B" opacity={0.9} /></g>}
        {c.hat === 'sun' && <g><ellipse cx={200} cy={92} rx={190} ry={40} fill="#F6E2A8" {...st(6)} /><path d="M110 92 Q116 6 200 4 Q284 6 290 92 Z" fill="#F6E2A8" {...st(6)} /><path d="M112 74 Q200 96 288 74 L290 92 Q200 112 110 92 Z" fill="#FF6FA0" /></g>}
        {c.hat === 'redcap' && <g><path d="M90 120 Q96 34 200 30 Q304 34 310 120 Z" fill="#E0262E" {...st(6)} /><path d="M200 116 L350 128 L330 146 L200 138 Z" fill="#B01E24" {...st(5)} /><text x={200} y={96} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#fff">STAFF</text></g>}
        {c.whistle && <g><path d="M170 292 Q200 360 230 292" fill="none" stroke="#E0262E" strokeWidth={5} /><rect x={186} y={346} width={36} height={22} rx={8} fill="#C9CED8" {...st(4)} /></g>}
        {c.staff && <text x={200} y={460} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#B01E24">STAFF</text>}
        {c.hat === 'cap' && <g><path d="M90 120 Q96 34 200 30 Q304 34 310 120 Z" fill="#2C4777" {...st(6)} /><path d="M200 116 L350 128 L330 146 L200 138 Z" fill="#15151A" {...st(5)} /><circle cx={200} cy={74} r={16} fill="#E5B93A" stroke={INK} strokeWidth={4} /></g>}
        {c.helmet && helmet && <g>
          <path d="M96 268 Q200 312 304 268 L300 300 Q200 340 100 300 Z" fill="#C9CED8" {...st(6)} />
          <circle cx={200} cy={170} r={162} fill="#BFE8FF" fillOpacity={0.22} {...st(7)} />
          <path d="M92 120 Q120 40 210 22" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.75} />
          <circle cx={278} cy={70} r={9} fill="#fff" opacity={0.8} />
          <rect x={186} y={2} width={28} height={16} rx={6} fill={c.accent} {...st(4)} />
        </g>}
      </g>
    </svg>
  );
};

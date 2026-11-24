import React from 'react';

export const INK = '#1E1A22';
const st = (w = 7) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Reparto original de la serie (dibujo plano con contorno, cabeza grande). */
export const KIDS = {
  hugo: {skin: '#E6B48C', skin2: '#C9946A', hair: '#2B2018', hair2: '#160F0A', style: 'curly', iris: '#5A3A22',
    top: 'sweater', c1: '#38B6C9', c2: '#2590A2', pants: '#F2A23A', shoe: '#F4F1EA', shoe2: '#E0262E'},
  marina: {skin: '#C68B5E', skin2: '#A9714A', hair: '#2A1C14', hair2: '#4A2E1E', style: 'bun', iris: '#3A2A1E', lashes: true, glasses: true,
    top: 'denim', c1: '#1F5F8B', c2: '#16486A', tee: '#F4F1EA', pants: '#E8D9B8', shoe: '#3A3238', shoe2: '#3A3238', patches: false},
  alex: {skin: '#EDBE95', skin2: '#D49E74', hair: '#4A3020', hair2: '#2E1D12', style: 'quiff', iris: '#4A6FA8',
    top: 'sweater', c1: '#F2A23A', c2: '#D2801E', pants: '#7C8C5A', shoe: '#F4F1EA', shoe2: '#3F7FC2'},
  leo: {skin: '#F6CDA8', skin2: '#E7AE86', hair: '#D9622B', hair2: '#B44A1C', style: 'curly', beanie: '#F2B632', freckles: true, braces: true, iris: '#3F8E4E',
    top: 'flannel', c1: '#C8372D', c2: '#8E2420', tee: '#F4F1EA', pants: '#3E5C8A', shoe: '#F4F1EA', shoe2: '#D23B32'},
  nora: {skin: '#C68B5E', skin2: '#A9714A', hair: '#1F1B24', hair2: '#7B4BC4', style: 'bob', iris: '#5A3A22', lashes: true, phones: true, earring: true,
    top: 'sweater', c1: '#2FA39A', c2: '#1F7F78', pants: '#2A2A33', shoe: '#6B3E2A', shoe2: '#4A2A1C'},
  bastian: {skin: '#EBC09A', skin2: '#D19F76', hair: '#3A2A20', hair2: '#24180F', style: 'quiff', iris: '#4A6FA8',
    top: 'denim', c1: '#5B83B8', c2: '#3F6494', tee: '#26232B', pants: '#26232B', shoe: '#1A1A1E', shoe2: '#F4F1EA', patches: true},
  mama: {skin: '#F0C49E', skin2: '#D7A57C', hair: '#4A2C1E', hair2: '#33201A', style: 'bun', iris: '#5A3A22', lashes: true, glasses: true,
    top: 'cardigan', c1: '#C94F6D', c2: '#A23A55', tee: '#F4F1EA', pants: '#5A5560', shoe: '#3A3238', shoe2: '#3A3238'},
};

/** Brazos predefinidos: [hombroI, codoI, hombroD, codoD] en grados (0 = colgando). */
export const POSE = {
  idle: [10, 6, -10, -6], wave: [10, 6, -150, -30], point: [10, 6, -95, 0], shrug: [55, 80, -55, -80],
  face: [150, 140, -150, -140], pray: [35, 115, -35, -115], hips: [35, -70, -35, 70], cheer: [160, 10, -160, -10],
  drum: [40, 70, -40, -70], hide: [20, 100, -20, -100], phone: [10, 6, -40, -125],
};

/**
 * Personaje (viewBox 0 0 400 820, pies en y≈800).
 * eyes: open | wide | happy | closed | worried | side | heart | tears ; mouth: smile | open | o | worried | grin | flat
 */
export const Kid = ({who = 'leo', x = 0, y = 0, s = 1, f = 0, eyes = 'open', mouth = 'smile', arms = 'idle', look = 0, flip = false, bump = false, blush = false, sticks = false, phone = false, bob = true, crop, bottle, pale = 0, sweat = false, dry = false}) => {
  const c = KIDS[who]; const id = who;
  const A = typeof arms === 'string' ? POSE[arms] : arms;
  const wv = arms === 'wave' ? Math.sin(f / 3.2) * 18 : 0;
  const by = bob ? Math.sin(f / 15) * 3 : 0;
  const blink = (f + x) % 97 < 3 && (eyes === 'open' || eyes === 'side');
  const lx = look * 9;
  const sleeve = c.top === 'denim' ? c.c1 : c.c1;
  const Arm = ({sx, a, e, side}) => (
    <g transform={`rotate(${a + (side === 'R' ? wv : 0)} ${sx} 410)`}>
      <rect x={sx - 24} y={396} width={48} height={120} rx={24} fill={sleeve} {...st(5)} />
      {c.top === 'flannel' && <path d={`M${sx - 22} 440 L${sx + 22} 440 M${sx - 22} 480 L${sx + 22} 480 M${sx} 400 L${sx} 512`} stroke={c.c2} strokeWidth={6} opacity={0.7} />}
      <rect x={sx + 6} y={402} width={14} height={108} rx={7} fill="#000" opacity={0.16} />
      <g transform={`rotate(${e} ${sx} 508)`}>
        <rect x={sx + 4} y={506} width={13} height={88} rx={6} fill="#000" opacity={0.16} />
        <rect x={sx - 21} y={500} width={42} height={100} rx={21} fill={sleeve} {...st(5)} />
        {c.top === 'cardigan' && <rect x={sx - 22} y={580} width={44} height={16} rx={6} fill={c.c2} {...st(4)} />}
        <circle cx={sx} cy={612} r={22} fill={c.skin} {...st(5)} />
        {sticks && <g transform={`rotate(${side === 'R' ? -30 + Math.sin(f / 2) * 25 : 30 - Math.sin(f / 2 + 1) * 25} ${sx} 612)`}><rect x={sx - 6} y={540} width={12} height={110} rx={5} fill="#E8C68A" {...st(3)} /></g>}
        {bottle && side === 'R' && <g transform={`translate(${sx - 26} 540) rotate(-8)`}><rect x={14} y={-14} width={24} height={20} rx={4} fill="#3F7FC2" {...st(4)} /><rect x={0} y={4} width={52} height={130} rx={18} fill="#DDF3FF" fillOpacity={0.85} {...st(4)} />{bottle === 'full' && <rect x={5} y={30} width={42} height={100} rx={14} fill="#5EC8F2" />}<rect x={8} y={20} width={8} height={90} rx={4} fill="#fff" opacity={0.7} /></g>}
        {phone && side === 'R' && <g transform={`translate(${sx - 30} 560) rotate(-12)`}><rect width={62} height={110} rx={12} fill="#2A2830" {...st(4)} /><rect x={7} y={10} width={48} height={88} rx={6} fill="#9AD7FF" /></g>}
      </g>
    </g>
  );
  const Eye = ({cx}) => {
    const ex = cx + lx;
    if (blink || eyes === 'closed') return <path d={`M${cx - 20} 222 Q${cx} 232 ${cx + 20} 222`} {...st(5)} fill="none" />;
    if (eyes === 'happy') return <path d={`M${cx - 20} 228 Q${cx} 206 ${cx + 20} 228`} {...st(6)} fill="none" />;
    if (eyes === 'heart') return <path d={`M${cx} 238 C${cx - 30} 218 ${cx - 18} 196 ${cx} 210 C${cx + 18} 196 ${cx + 30} 218 ${cx} 238 Z`} fill="#F0457A" {...st(4)} />;
    const ry = eyes === 'wide' ? 30 : 26; const ir = eyes === 'wide' ? 11 : 14;
    return (
      <g>
        <ellipse cx={cx} cy={220} rx={21} ry={ry} fill="#fff" {...st(5)} />
        <circle cx={ex + (eyes === 'side' ? 7 : 0)} cy={224} r={ir} fill={c.iris} />
        <circle cx={ex + (eyes === 'side' ? 7 : 0)} cy={224} r={ir * 0.5} fill={INK} />
        <circle cx={ex + (eyes === 'side' ? 7 : 0) - 4} cy={218} r={4} fill="#fff" />
        <path d={`M${cx - 23} ${220 - ry + 8} Q${cx} ${220 - ry - 6} ${cx + 23} ${220 - ry + 8}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        {eyes === 'worried' && <path d={`M${cx - 22} 196 L${cx + 22} 206`} {...st(5)} />}
        {eyes === 'tears' && <path d={`M${cx - 6} 250 Q${cx - 14} ${270 + (f % 20)} ${cx - 6} ${280 + (f % 20)} Q${cx + 2} ${270 + (f % 20)} ${cx - 6} 250 Z`} fill="#7FD0FF" {...st(3)} />}
      </g>
    );
  };
  let M;
  switch (mouth) {
    case 'open': M = <path d={`M${178 + lx} 282 Q${200 + lx} 278 ${222 + lx} 282 Q${218 + lx} 314 ${200 + lx} 316 Q${182 + lx} 314 ${178 + lx} 282 Z`} fill="#6A2A2E" {...st(5)} />; break;
    case 'o': M = <ellipse cx={200 + lx} cy={294} rx={12} ry={15} fill="#6A2A2E" {...st(5)} />; break;
    case 'grin': M = <g><path d={`M${170 + lx} 278 Q${200 + lx} 318 ${230 + lx} 278 Z`} fill="#fff" {...st(5)} />{c.braces && <path d={`M${176 + lx} 286 L${224 + lx} 286`} stroke="#8A95A5" strokeWidth={5} />}</g>; break;
    case 'worried': M = <path d={`M${180 + lx} 296 Q${190 + lx} 284 ${200 + lx} 294 Q${210 + lx} 304 ${220 + lx} 292`} {...st(5)} fill="none" />; break;
    case 'flat': M = <path d={`M${186 + lx} 292 L${214 + lx} 292`} {...st(5)} />; break;
    default: M = <path d={`M${182 + lx} 286 Q${200 + lx} 302 ${218 + lx} 286`} {...st(5)} fill="none" />;
  }
  const H = c.hair, H2 = c.hair2;
  return (
    <svg viewBox="0 0 400 820" width={400 * s} height={820 * s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, filter: pale ? `saturate(${1 - 0.45 * pale}) brightness(${1 - 0.06 * pale})` : undefined}}>
      <defs>
        <clipPath id={`fc${id}`}><path d="M86 190 Q88 70 200 66 Q312 70 314 190 Q316 300 260 334 Q200 362 140 334 Q84 300 86 190 Z" /></clipPath>
        <clipPath id={`tc${id}`}><path d="M120 384 Q200 360 280 384 L296 620 Q200 640 104 620 Z" /></clipPath>
        <radialGradient id={`gl${id}`} cx="0.35" cy="0.3" r="0.7"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx={200} cy={806} rx={120} ry={16} fill="#000" opacity={0.2} />
      <g transform={`translate(0 ${by})`}>
        {/* pelo de atrás */}
        {c.style === 'long' && <path d="M84 200 Q80 380 110 420 L290 420 Q320 380 316 200 Z" fill={H} {...st(6)} />}
        {c.style === 'bob' && <path d="M78 190 Q70 330 110 350 L290 350 Q330 330 322 190 Z" fill={H} {...st(6)} />}
        {c.style === 'bun' && <circle cx={200} cy={62} r={50} fill={H} {...st(6)} />}
        {/* piernas */}
        <rect x={144} y={600} width={52} height={186} rx={20} fill={c.pants} {...st(5)} />
        <rect x={204} y={600} width={52} height={186} rx={20} fill={c.pants} {...st(5)} />
        <path d="M200 610 L200 700" stroke={INK} strokeWidth={4} opacity={0.4} />
        <path d="M132 780 Q134 760 170 762 L196 764 L198 800 L134 800 Z" fill={c.shoe} {...st(5)} /><path d="M134 790 L198 790" stroke={c.shoe2} strokeWidth={8} />
        <path d="M268 780 Q266 760 230 762 L204 764 L202 800 L266 800 Z" fill={c.shoe} {...st(5)} /><path d="M202 790 L266 790" stroke={c.shoe2} strokeWidth={8} />
        <Arm sx={120} a={A[0]} e={A[1]} side="L" />
        {/* torso */}
        <path d="M120 384 Q200 360 280 384 L296 620 Q200 640 104 620 Z" fill={c.top === 'denim' || c.top === 'cardigan' || c.top === 'flannel' ? c.tee : c.c1} {...st(6)} />
        {c.top === 'flannel' && <g>
          <path d="M120 384 Q160 372 182 376 L176 626 Q140 626 104 620 Z" fill={c.c1} {...st(5)} />
          <path d="M280 384 Q240 372 218 376 L224 626 Q260 626 296 620 Z" fill={c.c1} {...st(5)} />
          {[420, 470, 520, 570].map((yy) => <path key={yy} d={`M112 ${yy} L178 ${yy} M222 ${yy} L290 ${yy}`} stroke={c.c2} strokeWidth={9} opacity={0.75} />)}
          {[138, 160, 240, 262].map((xx) => <path key={xx} d={`M${xx} 386 L${xx} 622`} stroke={c.c2} strokeWidth={7} opacity={0.6} />)}
        </g>}
        {c.top === 'denim' && <g>
          <path d="M120 384 Q160 372 180 376 L174 626 Q140 626 104 620 Z" fill={c.c1} {...st(5)} />
          <path d="M280 384 Q240 372 220 376 L226 626 Q260 626 296 620 Z" fill={c.c1} {...st(5)} />
          <path d="M126 440 L170 440 M230 440 L274 440" stroke={c.c2} strokeWidth={5} />
          {c.patches && <g><circle cx={252} cy={500} r={18} fill="#F2B632" {...st(4)} /><path d="M244 500 L260 500 M252 492 L252 508" stroke={INK} strokeWidth={4} /><rect x={132} y={530} width={30} height={26} rx={4} fill="#D23B32" {...st(4)} /></g>}
          <path d="M178 380 L174 626 M222 380 L226 626" stroke={INK} strokeWidth={3} opacity={0.5} />
          <path d="M196 456 L204 456" stroke="#E8C68A" strokeWidth={0} />
          <path d="M170 378 Q200 520 236 382" fill="none" stroke="#C9A23A" strokeWidth={9} />
        </g>}
        {c.top === 'sweater' && <g><path d="M160 376 Q200 400 240 376" fill="none" stroke={c.c2} strokeWidth={10} /><path d="M108 600 Q200 622 292 600" stroke={c.c2} strokeWidth={12} fill="none" />
          {[440, 500, 560].map((yy) => <path key={yy} d={`M130 ${yy} Q200 ${yy + 10} 270 ${yy}`} stroke={c.c2} strokeWidth={5} fill="none" opacity={0.6} />)}</g>}
        {c.top === 'cardigan' && <g>
          <path d="M120 384 Q160 372 182 376 L180 626 Q140 626 104 620 Z" fill={c.c1} {...st(5)} />
          <path d="M280 384 Q240 372 218 376 L220 626 Q260 626 296 620 Z" fill={c.c1} {...st(5)} />
          {[450, 500, 550].map((yy) => <circle key={yy} cx={176} cy={yy} r={6} fill="#F4F1EA" stroke={INK} strokeWidth={3} />)}
        </g>}
        {c.phones && <g><path d="M140 372 Q200 410 260 372" fill="none" stroke="#2A2830" strokeWidth={9} /><rect x={118} y={354} width={34} height={46} rx={12} fill="#F0457A" {...st(4)} /><rect x={248} y={354} width={34} height={46} rx={12} fill="#F0457A" {...st(4)} /></g>}
        <g clipPath={`url(#tc${id})`}><path d="M228 360 Q300 420 300 640 L320 640 L320 360 Z" fill="#000" opacity={0.18} /><path d="M100 600 Q200 560 300 600 L300 660 L100 660 Z" fill="#000" opacity={0.15} /><path d="M150 430 Q170 500 160 580 M250 440 Q236 520 246 590" stroke="#000" strokeWidth={4} opacity={0.18} fill="none" /></g>
        <Arm sx={280} a={A[2]} e={A[3]} side="R" />
        {/* cuello y cabeza */}
        <rect x={176} y={322} width={48} height={52} rx={14} fill={c.skin2} {...st(5)} />
        <ellipse cx={86} cy={236} rx={20} ry={28} fill={c.skin} {...st(5)} />
        <ellipse cx={314} cy={236} rx={20} ry={28} fill={c.skin} {...st(5)} />
        {c.earring && <circle cx={314} cy={272} r={8} fill="#F2B632" {...st(3)} />}
        <path d="M86 190 Q88 70 200 66 Q312 70 314 190 Q316 300 260 334 Q200 362 140 334 Q84 300 86 190 Z" fill={c.skin} {...st(6)} />
        <g clipPath={`url(#fc${id})`}>
          <path d="M248 60 Q340 160 310 300 Q280 360 200 370 L360 370 L360 60 Z" fill={c.skin2} opacity={0.75} />
          <path d="M80 60 L330 60 L330 150 Q200 120 80 150 Z" fill={c.skin2} opacity={0.55} />
          <ellipse cx={150} cy={150} rx={90} ry={70} fill={`url(#gl${id})`} />
          <path d="M200 330 Q170 344 150 334" stroke={c.skin2} strokeWidth={6} fill="none" />
        </g>
        <path d="M176 360 Q200 378 224 360 L224 374 L176 374 Z" fill="#000" opacity={0.25} />
        {c.freckles && [[140, 262], [152, 272], [128, 274], [248, 262], [260, 272], [272, 262]].map(([a, b], i) => <circle key={i} cx={a + lx} cy={b} r={3.5} fill="#C2703F" />)}
        {(blush || c.lashes) && <g opacity={blush ? 0.8 : 0.35}><ellipse cx={136 + lx} cy={270} rx={20} ry={11} fill="#F07A8A" /><ellipse cx={264 + lx} cy={270} rx={20} ry={11} fill="#F07A8A" /></g>}
        <Eye cx={152} /><Eye cx={248} />
        {c.lashes && eyes !== 'closed' && !blink && eyes !== 'happy' && eyes !== 'heart' && <path d={`M128 202 L120 194 M272 202 L280 194`} {...st(4)} />}
        <path d={`M${126 + lx} ${eyes === 'worried' ? 176 : 182} Q${152 + lx} ${eyes === 'worried' ? 168 : 172} ${176 + lx} ${eyes === 'worried' ? 188 : 182} M${224 + lx} ${eyes === 'worried' ? 188 : 182} Q${248 + lx} ${eyes === 'worried' ? 168 : 172} ${274 + lx} ${eyes === 'worried' ? 176 : 182}`} stroke={H2 === '#7B4BC4' ? H : H2} strokeWidth={8} strokeLinecap="round" fill="none" />
        <path d={`M${198 + lx} 244 Q${190 + lx} 262 ${202 + lx} 264`} {...st(4)} fill="none" />
        {M}
        {c.glasses && <g fill="none" {...st(5)}><circle cx={152} cy={222} r={32} /><circle cx={248} cy={222} r={32} /><path d="M184 220 L216 220" /></g>}
        {/* pelo de delante */}
        {c.style === 'curly' && <g>
          <path d="M84 200 Q70 150 96 120 Q90 80 130 74 Q150 40 196 52 Q236 30 268 62 Q312 64 312 108 Q336 140 316 196 Q300 150 276 140 Q260 160 232 146 Q214 168 188 150 Q166 170 146 146 Q120 160 108 140 Q96 170 84 200 Z" fill={H} {...st(6)} />
          {[[120, 110], [170, 86], [230, 84], [280, 112]].map(([a, b], i) => <path key={i} d={`M${a - 14} ${b} q14 -18 28 0`} stroke={H2} strokeWidth={5} fill="none" />)}
        </g>}
        {c.beanie && <g><path d="M82 150 Q90 34 200 30 Q310 34 318 150 Z" fill={c.beanie} {...st(6)} /><rect x={74} y={126} width={252} height={40} rx={18} fill={c.beanie} {...st(6)} />
          {[100, 130, 160, 190, 220, 250, 280, 300].map((xx) => <path key={xx} d={`M${xx} 132 L${xx} 160`} stroke="#C98F1E" strokeWidth={5} />)}
          <circle cx={200} cy={26} r={22} fill="#F4F1EA" {...st(5)} /></g>}
        {c.style === 'bob' && <path d="M80 200 Q74 70 200 62 Q326 70 320 200 Q300 140 250 130 Q200 160 150 120 Q110 140 80 200 Z" fill={H} {...st(6)} />}
        {c.style === 'bob' && <path d="M236 70 Q290 90 312 170 Q290 130 262 124 Z" fill={H2} />}
        {c.style === 'long' && <path d="M84 210 Q70 70 200 60 Q330 70 316 210 Q300 130 240 112 Q260 140 250 160 Q200 110 140 130 Q110 150 84 210 Z" fill={H} {...st(6)} />}
        {c.style === 'quiff' && <g><path d="M84 190 Q70 90 140 70 Q150 10 230 6 Q300 0 320 60 Q290 40 270 50 Q330 90 316 190 Q300 120 250 110 Q220 130 180 112 Q120 120 84 190 Z" fill={H} {...st(6)} /><path d="M160 50 Q220 20 280 40" stroke={H2} strokeWidth={6} fill="none" /></g>}
        {c.style === 'bun' && <path d="M86 190 Q80 74 200 68 Q320 74 314 190 Q290 120 200 112 Q110 120 86 190 Z" fill={H} {...st(6)} />}
        {!c.beanie && <path d="M120 120 Q160 90 210 92" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.28} />}
        {c.beanie && <path d="M110 110 Q150 60 220 54" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.3} />}
        {dry && <g {...st(3)} fill="none"><path d={`M${186 + lx} 300 l4 6 l-3 5`} /><path d={`M${208 + lx} 300 l-3 6 l4 5`} /></g>}
        {sweat && [0, 1, 2].map((i) => { const t = ((f + i * 17) % 40) / 40; return <path key={i} transform={`translate(${[100, 300, 320][i]} ${[150, 170, 240][i] + t * 60})`} d="M0 -14 Q10 2 0 10 Q-10 2 0 -14 Z" fill="#9ADFFF" opacity={1 - t} {...st(3)} />; })}
        {bump && <g><ellipse cx={252} cy={128} rx={28} ry={20} fill="#F08A7A" {...st(5)} /><ellipse cx={248} cy={122} rx={10} ry={6} fill="#FFC2B6" />
          {[0, 1, 2].map((i) => { const a = f / 8 + i * 2.1; return <path key={i} transform={`translate(${252 + Math.cos(a) * 60} ${100 + Math.sin(a) * 18}) scale(0.7)`} d="M0 -16 L5 -5 L16 -4 L7 3 L10 15 L0 8 L-10 15 L-7 3 L-16 -4 L-5 -5 Z" fill="#FFD43B" {...st(3)} />; })}</g>}
      </g>
    </svg>
  );
};

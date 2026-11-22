import React from 'react';
export const K = '#151515';
const st = (w = 7) => ({stroke: K, strokeWidth: w, strokeLinejoin: 'round', strokeLinecap: 'round'});

/** Reparto fijo. */
export const CAST = {
  preso: {skin: '#F5D2B3', legs: 140, body: 'stripes', bald: true, tufts: '#C9C9C9', glasses: true, stubble: true},
  director: {skin: '#F2CBA8', legs: 220, body: '#24345E', buttons: true, cap: 'peak', mustache: '#8E8E8E'},
  guardia: {skin: '#F7D7BC', legs: 190, body: '#6F9FD8', cap: 'guard', keys: true, stubble: true, droopy: true},
  otro: {skin: '#E9C29E', legs: 170, body: 'stripes', hair: '#3A2A20', stubble: true},
  proserpina: {skin: '#F7D6BE', legs: 180, body: '#F2A7B8', longHair: '#6B3E26', cap: 'flowers', trim: '#FFFFFF', blush: true},
};
/** Vestuario: cambia solo la ropa; la cara y las proporciones siguen siendo las del personaje. */
export const OUTFITS = {
  pluton: {body: '#2B1F3A', cape: '#B3262E', cap: 'crown', trim: '#E5B93A', buttons: false, keys: false},
  ceres: {body: '#F4EFE2', cap: 'wheat', trim: '#E5B93A', buttons: false, keys: false},
  mercurio: {body: '#E9E2CF', cap: 'winged', trim: '#3B7DD8', wingFeet: true, buttons: false, keys: false},
  cientifico: {body: '#FFFFFF', cap: null, trim: null, labcoat: true, buttons: false, keys: false},
  visitante: {body: '#2FA39A', cap: null, buttons: false, keys: false},
};

/**
 * Personaje de cabeza redonda y extremidades de palo (viewBox 0 0 400 800; pies en y=780).
 * eyes: line | dot | wide | closed | angry | happy | sly ; mouth: smile | flat | o | open | grin | frown | smirk | chew
 * arms: [angIzq, codoIzq, angDer, codoDer] ; walk: fase de paseo ; look: -1..1
 */
export const Stick = ({who = 'preso', x = 0, y = 0, s = 1, f = 0, eyes = 'line', mouth = 'flat', arms = [15, 10, -15, -10], walk = 0, look = 0, flip = false, prop, blur = 0, tilt = 0, sit = false, outfit}) => {
  const c = {...CAST[who], ...(outfit ? OUTFITS[outfit] : {})};
  const legL = c.legs; const hipY = 780 - legL; const bodyH = who === 'preso' ? 150 : 190; const neckY = hipY - bodyH; const headCy = neckY - 92;
  const sw = walk ? Math.sin(walk) : 0; const bob = walk ? -Math.abs(Math.cos(walk)) * 10 : Math.sin(f / 16) * 2;
  const lx = look * 16;
  const blink = (f + Math.round(x)) % 100 < 3 && (eyes === 'line' || eyes === 'dot');
  const E = (cx) => {
    const ey = headCy - 4;
    if (blink || eyes === 'closed') return <path d={`M${cx - 14} ${ey} Q${cx} ${ey + 8} ${cx + 14} ${ey}`} {...st(6)} fill="none" />;
    if (eyes === 'wide') return <g><circle cx={cx} cy={ey} r={22} fill="#fff" {...st(6)} /><circle cx={cx + lx * 0.5} cy={ey} r={7} fill={K} /></g>;
    if (eyes === 'dot') return <circle cx={cx + lx} cy={ey} r={7} fill={K} />;
    if (eyes === 'happy') return <path d={`M${cx - 14} ${ey + 6} Q${cx} ${ey - 12} ${cx + 14} ${ey + 6}`} {...st(6)} fill="none" />;
    if (eyes === 'sly') return <path d={`M${cx - 16 + lx} ${ey} L${cx + 16 + lx} ${ey - 4}`} {...st(7)} />;
    return <path d={`M${cx - 15 + lx} ${ey} L${cx + 15 + lx} ${ey}`} {...st(7)} />;
  };
  const my = headCy + 44;
  let M;
  switch (mouth) {
    case 'o': M = <ellipse cx={200 + lx} cy={my + 4} rx={13} ry={17} fill="#5A1E1E" {...st(5)} />; break;
    case 'open': M = <path d={`M${176 + lx} ${my - 4} L${224 + lx} ${my - 4} Q${222 + lx} ${my + 30} ${200 + lx} ${my + 32} Q${178 + lx} ${my + 30} ${176 + lx} ${my - 4} Z`} fill="#5A1E1E" {...st(5)} />; break;
    case 'grin': M = <path d={`M${168 + lx} ${my - 8} Q${200 + lx} ${my + 34} ${232 + lx} ${my - 8} Z`} fill="#fff" {...st(5)} />; break;
    case 'smile': M = <path d={`M${180 + lx} ${my} Q${200 + lx} ${my + 16} ${220 + lx} ${my}`} {...st(6)} fill="none" />; break;
    case 'frown': M = <path d={`M${180 + lx} ${my + 12} Q${200 + lx} ${my - 4} ${220 + lx} ${my + 12}`} {...st(6)} fill="none" />; break;
    case 'smirk': M = <path d={`M${182 + lx} ${my + 6} Q${206 + lx} ${my + 10} ${226 + lx} ${my - 6}`} {...st(6)} fill="none" />; break;
    case 'chew': M = <ellipse cx={200 + lx} cy={my + 4} rx={16} ry={6 + Math.abs(Math.sin(f / 3)) * 10} fill="#5A1E1E" {...st(5)} />; break;
    default: M = <path d={`M${184 + lx} ${my + 4} L${216 + lx} ${my + 4}`} {...st(6)} />;
  }
  const arm = (sx, a, e, side) => {
    const ux = Math.sin((a * Math.PI) / 180) * (side === 'L' ? -1 : 1), uy = Math.cos((a * Math.PI) / 180);
    const ex = sx + ux * 85, ey = neckY + 30 + uy * 85;
    const a2 = a + e; const vx = Math.sin((a2 * Math.PI) / 180) * (side === 'L' ? -1 : 1), vy = Math.cos((a2 * Math.PI) / 180);
    const hx = ex + vx * 80, hy = ey + vy * 80;
    return <g key={side}><path d={`M${sx} ${neckY + 30} L${ex} ${ey} L${hx} ${hy}`} {...st(8)} fill="none" />
      {prop === 'keys' && side === 'R' && <g transform={`translate(${hx} ${hy + 8})`}><circle r={16} fill="none" stroke="#C9A23A" strokeWidth={6} /><rect x={-4} y={10} width={8} height={34} fill="#C9A23A" stroke={K} strokeWidth={3} /></g>}
      {prop === 'sandwich' && side === 'R' && <g transform={`translate(${hx - 10} ${hy - 20}) rotate(-20)`}><rect x={-46} y={-14} width={92} height={30} rx={14} fill="#E3B26A" {...st(4)} /><rect x={-42} y={-2} width={84} height={8} fill="#6FB24F" /><rect x={-42} y={4} width={84} height={6} fill="#D9534F" /></g>}
      {prop === 'flash' && side === 'R' && <g transform={`translate(${hx} ${hy}) rotate(${-a2})`}><rect x={-12} y={-6} width={24} height={50} rx={6} fill="#555" {...st(4)} /></g>}
    </g>;
  };
  const legs = sit ? [170, 230].map((lx0, i) => <g key={i}><path d={`M${lx0} ${hipY} L${lx0 + 100} ${hipY + 10} L${lx0 + 100} ${hipY + 110}`} {...st(8)} fill="none" /><path d={`M${lx0 + 100} ${hipY + 110} L${lx0 + 126} ${hipY + 110}`} {...st(10)} /></g>) : [[170, -sw * 22], [230, sw * 22]].map(([lx0, ang], i) => {
    const r = (ang * Math.PI) / 180; const fx = lx0 + Math.sin(r) * legL, fy = hipY + Math.cos(r) * legL;
    return <g key={i}><path d={`M${lx0} ${hipY} L${fx} ${fy}`} {...st(8)} /><path d={`M${fx} ${fy} L${fx + (flip ? -1 : 1) * 26} ${fy}`} {...st(10)} />{c.wingFeet && <path d={`M${fx - 6} ${fy - 10} q-40 -10 -50 -40 q20 10 34 4 q-14 -10 -14 -24 q24 18 30 50 Z`} fill="#fff" stroke={K} strokeWidth={4} />}</g>;
  });
  const Body = () => {
    if (c.body === 'stripes') return (
      <g><clipPath id={`cl${who}`}><path d={`M140 ${neckY + 10} Q200 ${neckY - 8} 260 ${neckY + 10} L270 ${hipY + 10} L130 ${hipY + 10} Z`} /></clipPath>
        <path d={`M140 ${neckY + 10} Q200 ${neckY - 8} 260 ${neckY + 10} L270 ${hipY + 10} L130 ${hipY + 10} Z`} fill="#fff" />
        <g clipPath={`url(#cl${who})`}>{Array.from({length: 8}).map((_, i) => <rect key={i} x={120} y={neckY + i * 30} width={160} height={15} fill={K} />)}</g>
        <path d={`M140 ${neckY + 10} Q200 ${neckY - 8} 260 ${neckY + 10} L270 ${hipY + 10} L130 ${hipY + 10} Z`} fill="none" {...st(7)} />
        <rect x={226} y={neckY + 40} width={34} height={22} fill="#fff" stroke={K} strokeWidth={3} /><text x={243} y={neckY + 57} textAnchor="middle" fontSize={16} fontFamily="Fredoka" fontWeight={700}>{who === 'preso' ? '713' : '402'}</text>
      </g>);
    return (
      <g>{c.cape && <path d={`M130 ${neckY + 10} Q200 ${neckY - 6} 270 ${neckY + 10} L${300 + Math.sin(f / 8) * 12} ${hipY + 120} Q200 ${hipY + 150} ${100 + Math.sin(f / 8) * 12} ${hipY + 120} Z`} fill={c.cape} {...st(6)} />}
        <path d={`M136 ${neckY + 8} Q200 ${neckY - 10} 264 ${neckY + 8} L${c.trim ? 286 : 276} ${hipY + (c.trim ? 70 : 10)} L${c.trim ? 114 : 124} ${hipY + (c.trim ? 70 : 10)} Z`} fill={c.body} {...st(7)} />
        {c.trim && <><path d={`M118 ${hipY + 50} L282 ${hipY + 50}`} stroke={c.trim} strokeWidth={14} /><path d={`M150 ${neckY + 20} L250 ${hipY - 20}`} stroke={c.trim} strokeWidth={14} /></>}
        <path d={`M176 ${neckY} L200 ${neckY + 40} L224 ${neckY}`} fill="#fff" {...st(5)} />
        {c.labcoat && <><path d={`M200 ${neckY + 40} L200 ${hipY + 10}`} stroke={K} strokeWidth={5} /><path d={`M176 ${neckY} L200 ${neckY + 70} L224 ${neckY}`} fill="#7FB2E5" stroke={K} strokeWidth={4} /><rect x={150} y={neckY + 90} width={36} height={30} fill="none" stroke={K} strokeWidth={4} /><path d={`M160 ${neckY + 84} L160 ${neckY + 104}`} stroke="#3B7DD8" strokeWidth={5} /></>}
        {c.buttons && [0, 1, 2].map((i) => <circle key={i} cx={200} cy={neckY + 70 + i * 40} r={8} fill="#E5B93A" stroke={K} strokeWidth={3} />)}
        {c.buttons && <path d={`M140 ${neckY + 20} L120 ${neckY + 30} M260 ${neckY + 20} L280 ${neckY + 30}`} stroke="#E5B93A" strokeWidth={12} strokeLinecap="round" />}
        {c.keys && <g transform={`translate(250 ${hipY - 10})`}><circle r={18} fill="none" stroke="#C9A23A" strokeWidth={7} /><rect x={6} y={10} width={8} height={30} fill="#C9A23A" stroke={K} strokeWidth={3} /></g>}
        {!c.trim && <rect x={128} y={hipY - 18} width={144} height={20} fill="#2A2A2A" stroke={K} strokeWidth={4} />}
      </g>);
  };
  return (
    <svg viewBox="0 0 400 800" width={400 * s} height={800 * s} style={{position: 'absolute', left: x, top: y, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined, filter: blur ? `blur(${blur}px)` : undefined}}>
      <ellipse cx={200} cy={784} rx={110} ry={16} fill="#000" opacity={0.2} />
      <g transform={`translate(0 ${bob}) rotate(${tilt} 200 780)`}>
        {legs}
        {arm(150, arms[0], arms[1], 'L')}
        <Body />
        {arm(250, arms[2], arms[3], 'R')}
        {c.longHair && <path d={`M86 ${headCy - 10} Q70 ${headCy + 200} 130 ${headCy + 230} L270 ${headCy + 230} Q330 ${headCy + 200} 314 ${headCy - 10} Z`} fill={c.longHair} {...st(6)} />}
        <path d={`M200 ${neckY} L200 ${neckY - 30}`} {...st(8)} />
        <circle cx={200} cy={headCy} r={112} fill={c.skin} {...st(7)} />
        {c.stubble && Array.from({length: 26}).map((_, i) => { const a = Math.PI * (0.15 + (i / 26) * 0.7); const r = 70 + (i % 3) * 14; return <circle key={i} cx={200 + Math.cos(a) * r} cy={headCy + 20 + Math.sin(a) * r * 0.75} r={3} fill={K} />; })}
        {c.longHair && <path d={`M88 ${headCy - 6} Q96 ${headCy - 124} 200 ${headCy - 120} Q304 ${headCy - 124} 312 ${headCy - 6} Q290 ${headCy - 70} 230 ${headCy - 84} Q200 ${headCy - 60} 170 ${headCy - 84} Q110 ${headCy - 70} 88 ${headCy - 6} Z`} fill={c.longHair} {...st(5)} />}
        {c.blush && <><ellipse cx={136} cy={headCy + 30} rx={20} ry={10} fill="#F59AA0" opacity={0.7} /><ellipse cx={264} cy={headCy + 30} rx={20} ry={10} fill="#F59AA0" opacity={0.7} /></>}
        {c.hair && <path d={`M90 ${headCy - 20} Q100 ${headCy - 120} 200 ${headCy - 116} Q300 ${headCy - 120} 310 ${headCy - 20} Q280 ${headCy - 80} 200 ${headCy - 80} Q120 ${headCy - 80} 90 ${headCy - 20} Z`} fill={c.hair} {...st(5)} />}
        {c.tufts && <><path d={`M90 ${headCy - 10} q-26 -20 -6 -46 q-14 30 20 20 Z M310 ${headCy - 10} q26 -20 6 -46 q14 30 -20 20 Z`} fill={c.tufts} {...st(5)} /><path d={`M170 ${headCy - 112} q10 -20 30 -6`} {...st(5)} fill="none" /></>}
        {E(160)}{E(240)}
        {(eyes === 'angry' || c.droopy) && <path d={eyes === 'angry' ? `M138 ${headCy - 40} L182 ${headCy - 26} M262 ${headCy - 40} L218 ${headCy - 26}` : `M140 ${headCy - 30} L180 ${headCy - 36} M260 ${headCy - 30} L220 ${headCy - 36}`} {...st(7)} />}
        {c.glasses && <g fill="none" {...st(5)}><circle cx={160} cy={headCy - 4} r={30} /><circle cx={240} cy={headCy - 4} r={30} /><path d={`M190 ${headCy - 6} L210 ${headCy - 6}`} /></g>}
        {c.mustache && <path d={`M150 ${my - 12} Q175 ${my - 36} 200 ${my - 16} Q225 ${my - 36} 250 ${my - 12} Q230 ${my - 2} 200 ${my - 10} Q170 ${my - 2} 150 ${my - 12} Z`} fill={c.mustache} {...st(5)} />}
        {M}
        {c.cap === 'peak' && <g><path d={`M100 ${headCy - 60} Q110 ${headCy - 150} 200 ${headCy - 150} Q290 ${headCy - 150} 300 ${headCy - 60} Z`} fill="#24345E" {...st(6)} /><path d={`M90 ${headCy - 60} Q200 ${headCy - 30} 310 ${headCy - 60} L320 ${headCy - 46} Q200 ${headCy - 12} 80 ${headCy - 46} Z`} fill="#151515" {...st(4)} /><circle cx={200} cy={headCy - 100} r={18} fill="#E5B93A" stroke={K} strokeWidth={4} /></g>}
        {c.cap === 'crown' && <path d={`M120 ${headCy - 84} L120 ${headCy - 170} L160 ${headCy - 120} L200 ${headCy - 190} L240 ${headCy - 120} L280 ${headCy - 170} L280 ${headCy - 84} Z`} fill="#E5B93A" {...st(6)} />}
        {c.cap === 'wheat' && <g>{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={200 + i * 26} cy={headCy - 104 - (4 - Math.abs(i)) * 6} rx={13} ry={30} transform={`rotate(${i * 12} ${200 + i * 26} ${headCy - 104})`} fill="#E5B93A" {...st(4)} />)}</g>}
        {c.cap === 'flowers' && <g>{[-3, -2, -1, 0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${200 + i * 36} ${headCy - 98 - (3 - Math.abs(i)) * 6})`}><circle r={18} fill={['#FF7BA8', '#FFD43B', '#FFFFFF'][(i + 3) % 3]} {...st(4)} /><circle r={6} fill="#F2A33A" /></g>)}</g>}
        {c.cap === 'winged' && <g><path d={`M98 ${headCy - 40} Q104 ${headCy - 150} 200 ${headCy - 150} Q296 ${headCy - 150} 302 ${headCy - 40} Z`} fill="#C9D0DA" {...st(6)} /><path d={`M96 ${headCy - 70} q-70 -30 -90 -90 q40 20 70 10 q-30 -20 -30 -50 q50 40 70 80 Z M304 ${headCy - 70} q70 -30 90 -90 q-40 20 -70 10 q30 -20 30 -50 q-50 40 -70 80 Z`} fill="#fff" {...st(5)} /></g>}
        {c.cap === 'guard' && <g><path d={`M104 ${headCy - 56} Q114 ${headCy - 136} 200 ${headCy - 136} Q286 ${headCy - 136} 296 ${headCy - 56} Z`} fill="#3B5E99" {...st(6)} /><path d={`M200 ${headCy - 60} L330 ${headCy - 50} L310 ${headCy - 36} L200 ${headCy - 46} Z`} fill="#151515" {...st(4)} /><rect x={180} y={headCy - 112} width={40} height={26} rx={6} fill="#E5B93A" stroke={K} strokeWidth={3} /></g>}
      </g>
    </svg>
  );
};

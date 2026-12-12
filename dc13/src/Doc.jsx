import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, spring} from 'remotion';

/* Piezas de documental criminal: planos con movimiento, CCTV, noticias, expedientes y títulos. */
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const SERIF = '"DejaVu Serif", Caladea, serif';
const RED = '#E5262B';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const sp = (f, at, d = 14, s = 180) => spring({frame: f - at, fps: 30, config: {damping: d, stiffness: s, mass: 0.7}});
const fx = (f, a, b, v0, v1) => interpolate(f, [a, b], [v0, v1], cl);

/** Grano de película animado. */
const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.9 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`;
export const Grain = ({op = 0.12}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{pointerEvents: 'none', zIndex: 58, backgroundImage: NOISE, backgroundPosition: `${(f * 73) % 240}px ${(f * 151) % 240}px`, opacity: op, mixBlendMode: 'overlay'}} />; };

/** Lluvia por encima de la imagen. */
export const Rain = ({op = 0.5}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{pointerEvents: 'none', zIndex: 8, opacity: op}}>
  {Array.from({length: 70}).map((_, i) => { const x = (i * 157) % 1080, sp2 = 60 + (i * 37) % 40, y = ((f * sp2 + i * 291) % 2200) - 200; return <div key={i} style={{position: 'absolute', left: x + (y * 0.12), top: y, width: 2, height: 70 + (i % 5) * 20, background: 'linear-gradient(180deg, rgba(200,220,255,0), rgba(200,220,255,0.6))', transform: 'rotate(7deg)'}} />; })}
</AbsoluteFill>; };

/** Imagen a pantalla completa con movimiento de cámara. move: in | out | left | right | up */
export const Shot = ({img, f, d = 90, move = 'in', grade = 'night', z = 1}) => {
  const p = fx(f, 0, d, 0, 1);
  let sc = 1.14, tx = 0, ty = 0;
  if (move === 'in') sc = 1.14 + 0.16 * p; if (move === 'out') sc = 1.3 - 0.16 * p;
  if (move === 'left') { sc = 1.22; tx = 40 - 80 * p; } if (move === 'right') { sc = 1.22; tx = -40 + 80 * p; } if (move === 'up') { sc = 1.22; ty = 50 - 100 * p; }
  if (move === 'snap') sc = 1.45 - 0.25 * (1 - Math.exp(-f / 4)) + 0.04 * p;
  const filt = grade === 'night' ? 'contrast(1.12) saturate(0.85) brightness(0.92)' : grade === 'warm' ? 'contrast(1.05) saturate(0.9) sepia(0.25)' : grade === 'cold' ? 'contrast(1.1) saturate(0.6) brightness(1.05) hue-rotate(-8deg)' : grade === 'cctv' ? 'grayscale(1) contrast(1.45) brightness(0.95)' : 'none';
  return <AbsoluteFill style={{overflow: 'hidden', background: '#000', zIndex: z}}>
    <Img src={staticFile(`img/${img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transformOrigin: '50% 30%', transform: `translate(${tx}px, ${ty}px) scale(${sc})`, filter: filt}} />
    {grade === 'night' && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,30,45,0.35) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.25) 70%, rgba(0,0,0,0.75) 100%)', mixBlendMode: 'multiply'}} />}
    {grade === 'cctv' && <AbsoluteFill style={{background: 'rgba(40,90,60,0.22)', mixBlendMode: 'screen'}} />}
  </AbsoluteFill>;
};
/** Lista de planos repartidos en la escena: [[img, move, grade?], …] con cortes secos. */
export const Shots = ({f, L, list, cuts}) => {
  const n = list.length; const c = cuts || list.map((_, i) => Math.round((L * i) / n));
  let i = 0; while (i < n - 1 && f >= c[i + 1]) i++;
  const [img, move, grade] = list[i]; const end = i < n - 1 ? c[i + 1] : L;
  return <Shot img={img} f={f - c[i]} d={end - c[i]} move={move} grade={grade || 'night'} />;
};

/** Cámara de seguridad: imagen en grises, marca de tiempo y REC. */
export const Cctv = ({img, f, cam = 'CAM 01', where = '', t0 = [2, 9, 12], date = '14-11-2008', move = 'in', box}) => {
  const s = t0[0] * 3600 + t0[1] * 60 + t0[2] + Math.floor(f / 30); const p2 = (n) => String(n).padStart(2, '0');
  const time = `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
  return <AbsoluteFill>
    <Shot img={img} f={f} d={150} move={move} grade="cctv" />
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)', zIndex: 3}} />
    <div style={{position: 'absolute', left: 50, top: 70, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 0 6px #000', zIndex: 4}}>{cam}{where ? ` · ${where}` : ''}</div>
    <div style={{position: 'absolute', right: 50, top: 70, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: '#FF3030', zIndex: 4, opacity: f % 30 < 18 ? 1 : 0.2}}>● REC</div>
    <div style={{position: 'absolute', left: 50, bottom: 300, fontFamily: MONO, fontWeight: 800, fontSize: 46, color: '#fff', textShadow: '0 0 6px #000', zIndex: 4}}>{date}  {time}</div>
    {box && f > box.at && <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, border: `5px solid ${RED}`, zIndex: 5, backdropFilter: 'blur(26px)', WebkitBackdropFilter: 'blur(26px)'}}>
      <div style={{position: 'absolute', top: -58, left: -5, background: RED, color: '#fff', fontFamily: MONO, fontWeight: 800, fontSize: 32, padding: '6px 12px', whiteSpace: 'nowrap'}}>{box.label}</div></div>}
  </AbsoluteFill>;
};

/** Cuadrícula de 4 cámaras que se apagan. */
export const CamGrid = ({f, imgs, off = 1e9, t0 = [2, 16, 50]}) => {
  const s = t0[0] * 3600 + t0[1] * 60 + t0[2] + Math.floor(f / 30); const p2 = (n) => String(n).padStart(2, '0');
  const time = `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
  return <AbsoluteFill style={{background: '#000', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 8, padding: '230px 0 360px'}}>
    {imgs.map((im, i) => { const dead = f >= off + i * 3; return <div key={i} style={{position: 'relative', overflow: 'hidden', background: '#111'}}>
      {!dead && <Img src={staticFile(`img/${im}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.4)', transform: 'scale(1.2)'}} />}
      {dead && <AbsoluteFill style={{backgroundImage: NOISE, backgroundPosition: `${(f * 97 + i * 50) % 240}px ${(f * 61) % 240}px`, opacity: f - off - i * 3 < 8 ? 0.9 : 0.25}} />}
      {dead && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 40, color: '#fff'}}>SIN SEÑAL</div>}
      <div style={{position: 'absolute', left: 14, top: 10, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: '#fff'}}>CAM 0{i + 1}</div>
    </div>; })}
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 56, color: f >= off ? '#FF3030' : '#fff'}}>02:17 → {time}</div>
  </AbsoluteFill>;
};

/** Texto de documental (titular, rótulo de lugar…). type: typewriter si tw. */
export const Title = ({text, at = 0, y = 260, size = 96, color = '#fff', tw = false, until = 1e9, sub, serif = false, weight = 900, ls = -1}) => {
  const f = useCurrentFrame(); if (f < at || f > until) return null;
  const n = tw ? Math.floor((f - at) * 1.2) : text.length; const o = fx(f, at, at + 6, 0, 1);
  const s = tw ? 1 : 0.92 + 0.08 * sp(f, at);
  return <div style={{position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', zIndex: 40, opacity: o, transform: `scale(${s})`}}>
    <div style={{fontFamily: tw ? MONO : serif ? SERIF : 'Inter', fontWeight: weight, fontSize: size, lineHeight: 1.05, letterSpacing: ls, color, textTransform: 'uppercase', textShadow: '0 4px 30px rgba(0,0,0,0.9), 0 0 2px #000'}}>{text.slice(0, n)}{tw && n < text.length && f % 10 < 5 ? '▌' : ''}</div>
    {sub && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, color: '#D8D8D8', marginTop: 14, letterSpacing: 3, textShadow: '0 2px 12px #000'}}>{sub}</div>}
  </div>;
};

/** Rótulo de capítulo. */
export const Chapter = ({n, text, at = 0, dur = 50}) => {
  const f = useCurrentFrame(); if (f < at || f > at + dur) return null;
  const o = Math.min(fx(f, at, at + 6, 0, 1), fx(f, at + dur - 8, at + dur, 1, 0)); const w = fx(f, at, at + 14, 0, 520);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', zIndex: 41, opacity: o}}>
    <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 34, color: RED, letterSpacing: 8}}>CAPÍTULO {n}</div>
    <div style={{height: 4, width: w, background: RED, margin: '12px auto'}} />
    <div style={{fontFamily: 'Inter', fontWeight: 900, fontSize: 66, color: '#fff', letterSpacing: 2, textShadow: '0 4px 24px #000'}}>{text}</div>
  </div>;
};

/** Barra de noticias (cadena ficticia). */
export const News = ({at = 0, headline, sub, y = 1440}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = fx(f, at, at + 8, -1100, 0);
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, zIndex: 42, transform: `translateX(${s}px)`}}>
    <div style={{display: 'flex'}}><div style={{background: RED, color: '#fff', fontFamily: 'Inter', fontWeight: 900, fontSize: 38, padding: '10px 22px', letterSpacing: 2}}>ÚLTIMA HORA</div><div style={{background: '#111', color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 32, padding: '14px 18px'}}>NOTICIAS ALPINAS 24 · FICCIÓN</div></div>
    <div style={{background: 'rgba(255,255,255,0.96)', color: '#111', fontFamily: 'Inter', fontWeight: 900, fontSize: 54, padding: '16px 24px', lineHeight: 1.05}}>{headline}</div>
    {sub && <div style={{background: '#0D2238', color: '#fff', fontFamily: 'Inter', fontWeight: 600, fontSize: 34, padding: '10px 24px', whiteSpace: 'nowrap', overflow: 'hidden'}}><span style={{display: 'inline-block', transform: `translateX(${-((f - at) * 6) % 1600 + 300}px)`}}>{sub}</span></div>}
  </div>;
};

/** Portada de periódico ficticio. */
export const Paper = ({at = 0, headline, img, y = 300}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, 12, 160); const r = -4 + 3 * s;
  return <div style={{position: 'absolute', left: 90, width: 900, top: y, zIndex: 43, transform: `scale(${2.2 - 1.2 * s}) rotate(${r}deg)`, opacity: Math.min(1, s * 2), background: '#EFE9DC', boxShadow: '0 30px 80px rgba(0,0,0,0.8)', padding: '26px 34px', boxSizing: 'border-box', fontFamily: SERIF, color: '#1A1A1A'}}>
    <div style={{textAlign: 'center', fontWeight: 700, fontSize: 64, borderBottom: '4px double #1A1A1A', paddingBottom: 8}}>El Continental</div>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 20, padding: '6px 0', borderBottom: '2px solid #1A1A1A'}}><span>15 NOV 2008</span><span>EDICIÓN FICTICIA</span></div>
    <div style={{fontWeight: 900, fontSize: 70, lineHeight: 1.0, margin: '16px 0', textTransform: 'uppercase', fontFamily: 'Inter'}}>{headline}</div>
    <div style={{display: 'flex', gap: 20}}>
      <Img src={staticFile(`img/${img}.jpg`)} style={{width: 420, height: 300, objectFit: 'cover', filter: 'grayscale(1) contrast(1.2)'}} />
      <div style={{flex: 1}}>{Array.from({length: 10}).map((_, i) => <div key={i} style={{height: 12, background: '#9A968C', marginBottom: 14, width: `${70 + (i * 13) % 30}%`}} />)}</div>
    </div>
  </div>;
};

/** Ficha policial ficticia. rows: [[campo, valor, rojo?]] · stamp: sello opcional */
export const Dossier = ({at = 0, rows, stamp, stampAt = 1e9, y = 300}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, 14, 160); const ss = f >= stampAt ? sp(f, stampAt, 9, 300) : 0;
  return <div style={{position: 'absolute', left: 80, width: 920, top: y, zIndex: 43, transform: `translateY(${(1 - s) * 900}px) rotate(1.5deg)`, background: '#E8DFC8', boxShadow: '0 30px 80px rgba(0,0,0,0.85)', padding: '34px 40px', boxSizing: 'border-box', fontFamily: MONO, color: '#222'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 30, borderBottom: '3px solid #222', paddingBottom: 10}}><span>EXPEDIENTE ZH-1114</span><span style={{color: RED}}>CONFIDENCIAL</span></div>
    <div style={{fontSize: 22, margin: '8px 0 18px', color: '#555'}}>DOCUMENTO RECREADO · HISTORIA FICTICIA</div>
    {rows.map(([k, v, red], i) => <div key={i} style={{display: 'flex', fontSize: 36, padding: '12px 0', borderBottom: '1px dashed #888', opacity: f > at + 8 + i * 6 ? 1 : 0}}>
      <span style={{width: 330, fontWeight: 800}}>{k}</span>
      <span style={{flex: 1, color: red ? RED : '#222', fontWeight: 800}}>{v === '█' ? <span style={{background: '#111', color: '#111'}}>████████████</span> : v}</span></div>)}
    {stamp && f >= stampAt && <div style={{position: 'absolute', right: 40, bottom: 60, transform: `rotate(-14deg) scale(${2.4 - 1.4 * ss})`, opacity: ss, border: `8px solid ${RED}`, color: RED, fontFamily: 'Inter', fontWeight: 900, fontSize: 92, padding: '6px 26px', letterSpacing: 4}}>{stamp}</div>}
  </div>;
};

/** Rótulo inferior de testimonio. */
export const Lower = ({at = 0, name, role, y = 1440}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const w = fx(f, at, at + 10, 0, 1);
  return <div style={{position: 'absolute', left: 60, top: y, zIndex: 42, opacity: w}}>
    <div style={{width: 10, height: 120, background: RED, position: 'absolute', left: 0, top: 0, transform: `scaleY(${w})`}} />
    <div style={{marginLeft: 30, fontFamily: 'Inter', fontWeight: 900, fontSize: 50, color: '#fff', textShadow: '0 2px 14px #000'}}>{name}</div>
    <div style={{marginLeft: 30, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: '#DDD', textShadow: '0 2px 10px #000'}}>{role}</div>
  </div>;
};

/** Huella dactilar con barrido de escáner. */
export const Print = ({at = 0, fail = 1e9, y = 330}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const scan = ((f - at) * 14) % 520; const bad = f >= fail;
  return <div style={{position: 'absolute', left: 290, top: y, width: 500, height: 640, zIndex: 40}}>
    <svg viewBox="0 0 100 128" width={500} height={640}>
      {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={50} cy={64 + i * 0.6} rx={6 + i * 3.1} ry={9 + i * 3.9} fill="none" stroke={bad ? RED : '#7FE0FF'} strokeWidth={1.3} strokeDasharray={`${18 + (i * 7) % 11} ${3 + (i % 3)}`} transform={`rotate(${(i % 2 ? 4 : -3)} 50 64)`} opacity={0.9} />)}
    </svg>
    {!bad && <div style={{position: 'absolute', left: -20, right: -20, top: scan, height: 6, background: '#7FE0FF', boxShadow: '0 0 24px #7FE0FF'}} />}
    <div style={{position: 'absolute', left: -200, right: -200, top: 670, textAlign: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 44, color: bad ? RED : '#7FE0FF'}}>{bad ? '✕ 0 COINCIDENCIAS' : 'BUSCANDO COINCIDENCIAS…'}</div>
  </div>;
};

/** Foto antigua tipo polaroid. */
export const Polaroid = ({at = 0, img, y = 280, rot = -5, zoom = 0}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, 13, 150);
  return <div style={{position: 'absolute', left: 150, top: y, width: 780, zIndex: 43, transform: `translateY(${(1 - s) * 700}px) rotate(${rot * s}deg) scale(${1 + zoom})`, transformOrigin: '50% 35%', background: '#F4F0E6', padding: '30px 30px 110px', boxShadow: '0 30px 80px rgba(0,0,0,0.85)'}}>
    <Img src={staticFile(`img/${img}.jpg`)} style={{width: 720, height: 860, objectFit: 'cover', objectPosition: '50% 20%', filter: 'sepia(0.45) contrast(1.05) saturate(0.8)'}} />
    <div style={{position: 'absolute', bottom: 34, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#333'}}>Zúrich, 1984</div>
  </div>;
};

/** Reverso de la foto con texto escrito a mano. */
export const Note = ({at = 0, text, y = 420}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const n = Math.floor((f - at - 8) * 0.9); const s = sp(f, at, 14, 160);
  return <div style={{position: 'absolute', left: 120, width: 840, top: y, height: 760, zIndex: 43, transform: `rotateY(${(1 - s) * 90}deg) rotate(3deg)`, background: '#ECE3CF', boxShadow: '0 30px 80px rgba(0,0,0,0.85)', padding: '80px 60px', boxSizing: 'border-box', backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 12px)'}}>
    <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 66, lineHeight: 1.35, color: '#1E2A5A'}}>{text.slice(0, Math.max(0, n))}</div>
  </div>;
};

export const Fiction = ({at = 0, y = 1790}) => { const f = useCurrentFrame(); if (f < at) return null; return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', zIndex: 46}}><span style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: '#ddd', background: 'rgba(0,0,0,0.55)', padding: '6px 16px', letterSpacing: 2}}>HISTORIA FICTICIA · RECREACIÓN</span></div>; };
export const Flash = ({at = 0, len = 8, color = '#fff'}) => { const f = useCurrentFrame(); if (f < at || f > at + len) return null; return <AbsoluteFill style={{background: color, opacity: 1 - (f - at) / len, zIndex: 50}} />; };
export const Black = ({op = 1}) => <AbsoluteFill style={{background: '#000', opacity: op}} />;

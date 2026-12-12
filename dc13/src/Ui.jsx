import React from 'react';
import {useCurrentFrame, spring, interpolate} from 'remotion';
import TL from './timeline.json';
const INK = '#16121E';

const sp = (f, d = 0, c = {damping: 10, stiffness: 230, mass: 0.6}) => spring({frame: f - d, fps: 30, config: c});
export const OUT = (w, col = INK) => Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${col}`; }).join(',');
const Crown = ({c = '#F2C94C'}) => <svg width={46} height={36} viewBox="0 0 46 36" style={{marginLeft: 10}}><path d="M3 32 L6 8 L16 20 L23 4 L30 20 L40 8 L43 32 Z" fill={c} stroke="#7A5A10" strokeWidth={3} strokeLinejoin="round" /></svg>;
const Star = () => <svg width={38} height={38} viewBox="-20 -20 40 40" style={{marginLeft: 10}}><path d="M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6 Z" fill="#F2C94C" stroke="#7A5A10" strokeWidth={3} /></svg>;

/** Etiqueta de personaje (arriba), con borde dorado y subtítulo opcional. */
export const NameTag = ({name, sub, at = 0, y = 150, color = '#fff', icon}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, zIndex: 50}}>
      <div style={{display: 'flex', alignItems: 'center', background: '#16141A', border: '6px solid #E2B33C', borderRadius: 22, padding: '10px 30px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>
        <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 68, color, letterSpacing: 2}}>{name}</span>
        {icon === 'crown' && <Crown />}{icon === 'star' && <Star />}
        {sub && <span style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: '#F0457A', marginLeft: 14}}>{sub}</span>}
      </div>
    </div>
  );
};

/** Notificación de móvil (arriba). */
export const Notif = ({at = 0, from, text, y = 110}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, {damping: 14, stiffness: 200});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: y + (1 - s) * -300, background: 'rgba(245,245,248,0.97)', borderRadius: 36, padding: '22px 30px', boxShadow: '0 16px 40px rgba(0,0,0,0.35)', zIndex: 55, fontFamily: 'Fredoka'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 46, height: 46, borderRadius: 12, background: '#34C759', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={28} height={24} viewBox="0 0 28 24"><path d="M14 2 C6 2 2 7 2 11 C2 14 4 16 6 18 L5 22 L10 20 C11 20 12 20 14 20 C22 20 26 15 26 11 C26 7 22 2 14 2 Z" fill="#fff" /></svg></div>
        <span style={{fontSize: 30, color: '#777', fontWeight: 500, letterSpacing: 1}}>MENSAJES</span><span style={{marginLeft: 'auto', fontSize: 28, color: '#999'}}>ahora</span>
      </div>
      <div style={{fontSize: 46, fontWeight: 700, color: '#111', marginTop: 10}}>{from}</div>
      <div style={{fontSize: 42, fontWeight: 500, color: '#222', lineHeight: 1.2}}>{text}</div>
    </div>
  );
};

/** Hoja de examen con la nota. */
export const Grade = ({at = 0, x = 90, y = 360, subject = 'MATES', mark = '3'}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(-8deg)`, zIndex: 45, background: '#fff', border: `6px solid ${INK}`, borderRadius: 10, padding: '18px 30px', fontFamily: 'Fredoka', fontWeight: 700, boxShadow: '0 12px 0 rgba(0,0,0,0.3)'}}>
      <div style={{fontSize: 44, color: INK}}>{subject}:</div>
      <div style={{fontSize: 150, color: '#E0262E', lineHeight: 1, textAlign: 'center', border: '8px solid #E0262E', borderRadius: '50%', width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8}}>{mark}</div>
    </div>
  );
};

/** Panel de progreso «DÍA 0/30». */
export const Stats = ({at = 0, y = 260, rows}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: 140, right: 140, top: y, transform: `scale(${s})`, zIndex: 50, background: 'rgba(22,20,26,0.92)', border: '6px solid #E2B33C', borderRadius: 26, padding: '22px 34px', fontFamily: 'Fredoka', fontWeight: 700}}>
      <div style={{fontSize: 64, color: '#F2C94C', textAlign: 'center', letterSpacing: 2}}>DÍA 0/30</div>
      {rows.map((r, i) => {
        const on = f >= at + 10 + i * 6;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', marginTop: 16, opacity: on ? 1 : 0}}>
            <span style={{width: 230, fontSize: 40, color: '#fff'}}>{r}</span>
            <div style={{flex: 1, height: 26, borderRadius: 13, background: '#3A3640', border: '3px solid #555'}}><div style={{width: '2%', height: '100%', borderRadius: 13, background: '#F0457A'}} /></div>
            <span style={{width: 100, textAlign: 'right', fontSize: 40, color: '#F0457A'}}>0%</span>
          </div>
        );
      })}
    </div>
  );
};

/** Cartel del tablón. */
export const Poster = ({at = 0, f0 = 0}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, {damping: 12, stiffness: 160});
  return (
    <div style={{position: 'absolute', left: 150, top: 330, width: 780, transform: `scale(${s}) rotate(-3deg)`, zIndex: 40, background: '#7B4BC4', border: `8px solid ${INK}`, borderRadius: 18, padding: '40px 30px', textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, color: '#fff', boxShadow: '0 16px 0 rgba(0,0,0,0.3)'}}>
      <div style={{position: 'absolute', left: 360, top: -22, width: 40, height: 40, borderRadius: 20, background: '#E0262E', border: `5px solid ${INK}`}} />
      <div style={{fontSize: 60, letterSpacing: 3, color: '#FFD43B'}}>CONCURSO DE</div>
      <div style={{fontSize: 118, lineHeight: 1, textShadow: OUT(6)}}>TALENTOS</div>
      <div style={{fontSize: 56, marginTop: 18, background: '#fff', color: '#7B4BC4', borderRadius: 14, padding: '6px 0'}}>EN 30 DÍAS</div>
    </div>
  );
};

/** Billete del premio. */
export const Ticket = ({at = 0}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 300, transform: `scale(${s}) rotate(4deg)`, zIndex: 40, background: '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '30px 34px', fontFamily: 'Fredoka', fontWeight: 700, boxShadow: '0 16px 0 rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', gap: 26}}>
      <svg width={150} height={150} viewBox="-60 -60 120 120"><g transform={`rotate(-30) translate(${Math.sin(f / 5) * 4} 0)`}><path d="M-50 0 L50 -6 Q60 0 50 6 Z" fill="#3F7FC2" stroke={INK} strokeWidth={5} /><path d="M-8 -2 L-28 -44 L-14 -44 L16 -2 Z M-8 2 L-28 44 L-14 44 L16 2 Z" fill="#3F7FC2" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-46 -2 L-58 -22 L-48 -22 L-36 -2 Z" fill="#3F7FC2" stroke={INK} strokeWidth={4} /></g></svg>
      <div><div style={{fontSize: 44, color: '#888', letterSpacing: 3}}>PREMIO</div><div style={{fontSize: 86, color: '#E0262E', lineHeight: 1}}>VIAJE A</div><div style={{fontSize: 104, color: INK, lineHeight: 1}}>LONDRES</div></div>
    </div>
  );
};

/** Encuesta final: dos opciones. */
export const Poll = ({at = 0, a, b, y = 250}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const card = (lbl, txt, col, d) => {
    const s = sp(f, at + d);
    return <div style={{transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `7px solid ${INK}`, borderRadius: 26, padding: '16px 26px', boxShadow: '0 10px 0 rgba(0,0,0,0.3)', marginTop: 24}}>
      <div style={{width: 84, height: 84, borderRadius: 42, background: col, color: '#fff', fontSize: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `5px solid ${INK}`}}>{lbl}</div>
      <div style={{fontSize: 54, color: INK, lineHeight: 1.05}}>{txt}</div>
    </div>;
  };
  return <div style={{position: 'absolute', left: 90, right: 90, top: y, zIndex: 50, fontFamily: 'Fredoka', fontWeight: 700}}>{card('A', a, '#3F7FC2', 0)}{card('B', b, '#F0457A', 8)}</div>;
};

/** Flecha hacia los comentarios. */
export const Arrow = ({at = 0, x = 540, y = 1500}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const b = Math.abs(Math.sin((f - at) / 6)) * 30;
  return <svg width={160} height={220} viewBox="-80 -110 160 220" style={{position: 'absolute', left: x - 80, top: y + b, zIndex: 50}}><path d="M-34 -100 L34 -100 L34 10 L74 10 L0 100 L-74 10 L-34 10 Z" fill="#FFD43B" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></svg>;
};

/** Texto grande que salta. */
export const Pop = ({text, at = 0, y = 260, size = 110, color = '#FFD43B', rot = -4}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <div style={{position: 'absolute', left: 30, right: 30, top: y, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textShadow: `${OUT(8)}, 0 12px 0 ${INK}`, transform: `scale(${sp(f, at)}) rotate(${rot}deg)`, zIndex: 45}}>{text}</div>;
};

/** Subtítulos estilo serie: 2–3 palabras en mayúsculas, palabra clave en color. */
const CH = [];
TL.sentences.forEach((s) => { let cur = []; s.words.forEach((w, i) => { cur.push(w); if (cur.length >= 3 || /[,.:!?…]$/.test(w.w) || i === s.words.length - 1) { CH.push(cur); cur = []; } }); });
CH.forEach((c, i) => { const n = CH[i + 1]; c.start = c[0].s; c.end = n && n[0].s - c[c.length - 1].e < 0.5 ? n[0].s : c[c.length - 1].e + 0.25; });
const KEY = new Set(TL.keywords || []);
const COLS = ['#FF3B3B', '#FFD43B', '#FF3B3B'];
export const Subs = ({top = 1120}) => {
  const f = useCurrentFrame(); const t = f / 30;
  const i = CH.findIndex((x) => t >= x.start - 0.03 && t < x.end); if (i < 0) return null;
  const c = CH[i];
  const s = sp(f, Math.round(c.start * 30), {damping: 13, stiffness: 340, mass: 0.4});
  return <div style={{position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: 'Inter', fontWeight: 900, fontSize: 84, lineHeight: 1.05, letterSpacing: -1, color: '#fff', textTransform: 'uppercase', textShadow: `${OUT(6, '#000')}, 0 10px 24px rgba(0,0,0,0.8)`, transform: `scale(${0.85 + 0.15 * s})`, zIndex: 60}}>
    {c.map((w, j) => { const k = KEY.has(w.w.toLowerCase().replace(/[¡!¿?,.:…]/g, '')); return <span key={j} style={{color: k ? COLS[i % 3] : '#fff'}}>{w.w}{j < c.length - 1 ? ' ' : ''}</span>; })}
  </div>;
};

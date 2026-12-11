import React from 'react';
import {AbsoluteFill, useCurrentFrame, spring, interpolate} from 'remotion';

/* Capa futurista: HUD, hologramas, glitch, contadores y paneles. */
export const CY = '#39E6FF', MG = '#FF3D8B', RD = '#FF4646', GR = '#3DFF9A', GL = 'rgba(6,16,34,0.78)';
const MONO = '"DejaVu Sans Mono", "Courier New", monospace';
const sp = (f, at, d = 12, s = 200) => spring({frame: f - at, fps: 30, config: {damping: d, stiffness: s, mass: 0.6}});
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

/** Marco HUD: esquinas, líneas de barrido, indicador OFFLINE y reloj del día. */
export const Hud = ({clock, online = false}) => {
  const f = useCurrentFrame();
  const c = online ? GR : RD;
  const corner = (s) => <div style={{position: 'absolute', width: 70, height: 70, borderColor: CY, borderStyle: 'solid', borderWidth: 0, ...s, opacity: 0.85, filter: `drop-shadow(0 0 6px ${CY})`}} />;
  return <AbsoluteFill style={{pointerEvents: 'none', zIndex: 30}}>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(120,220,255,0.05) 0px, rgba(120,220,255,0.05) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 6px)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: ((f * 9) % 2100) - 100, height: 90, background: 'linear-gradient(180deg, rgba(57,230,255,0) 0%, rgba(57,230,255,0.08) 50%, rgba(57,230,255,0) 100%)'}} />
    {corner({left: 34, top: 34, borderLeftWidth: 6, borderTopWidth: 6})}{corner({right: 34, top: 34, borderRightWidth: 6, borderTopWidth: 6})}
    {corner({left: 34, bottom: 34, borderLeftWidth: 6, borderBottomWidth: 6})}{corner({right: 34, bottom: 34, borderRightWidth: 6, borderBottomWidth: 6})}
    <div style={{position: 'absolute', left: 64, top: 58, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: c, letterSpacing: 3, textShadow: `0 0 12px ${c}`}}>
      <span style={{opacity: f % 30 < 18 ? 1 : 0.25}}>●</span> {online ? 'ONLINE' : 'OFFLINE'}
    </div>
    {clock && <div style={{position: 'absolute', right: 64, top: 52, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: CY, letterSpacing: 2, textShadow: `0 0 14px ${CY}`}}>{clock}</div>}
  </AbsoluteFill>;
};

/** Panel holográfico que se despliega con parpadeo. */
export const Holo = ({at = 0, x = 90, y = 420, w = 900, h, color = CY, children, until = 1e9, z = 32}) => {
  const f = useCurrentFrame(); if (f < at || f > until) return null;
  const s = sp(f, at, 14, 260); const flick = f - at < 6 && (f - at) % 2 === 1 ? 0.4 : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scaleY(${s})`, transformOrigin: 'center', opacity: flick, background: GL, border: `4px solid ${color}`, borderRadius: 26, boxShadow: `0 0 28px ${color}88, inset 0 0 40px ${color}33`, padding: '22px 30px', boxSizing: 'border-box', zIndex: z, fontFamily: 'Fredoka', color: '#fff'}}>{children}</div>;
};

/** Icono wifi tachado gigante. */
export const WifiOff = ({at = 0, y = 380, size = 420}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f, at, 9, 240); const jit = f - at < 14 ? Math.sin(f * 7) * 10 : 0;
  return <div style={{position: 'absolute', left: 540 - size / 2 + jit, top: y, width: size, height: size, transform: `scale(${s})`, zIndex: 33, filter: `drop-shadow(0 0 20px ${RD})`}}>
    <svg viewBox="0 0 100 100" width={size} height={size}>
      {[38, 26, 14].map((r, i) => <path key={i} d={`M ${50 - r} ${70 - r * 0.55} A ${r} ${r} 0 0 1 ${50 + r} ${70 - r * 0.55}`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />)}
      <circle cx={50} cy={74} r={6} fill="#fff" />
      <line x1={14} y1={14} x2={86} y2={86} stroke={RD} strokeWidth={9} strokeLinecap="round" />
    </svg>
  </div>;
};

/** Interferencia: franjas de color y desplazamiento. amt 0..1 */
export const Glitch = ({amt = 1}) => {
  const f = useCurrentFrame(); if (amt <= 0) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', zIndex: 44, opacity: amt}}>
    {[0, 1, 2, 3, 4].map((i) => { const r = Math.abs(Math.sin(f * 12.9898 + i * 78.233)) % 1; return <div key={i} style={{position: 'absolute', left: (r - 0.5) * 120, right: (0.5 - r) * 120, top: (r * 1900 + i * 311) % 1920, height: 8 + r * 50, background: i % 2 ? 'rgba(255,61,139,0.35)' : 'rgba(57,230,255,0.35)', mixBlendMode: 'screen'}} />; })}
  </AbsoluteFill>;
};

const fmt = (v) => Math.round(v).toLocaleString('es-ES');
/** Número grande que cuenta hasta `to`. */
export const Counter = ({at = 0, to, dur = 30, y = 300, label, color = CY, size = 130, prefix = '', suffix = ''}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const p = interpolate(f, [at, at + dur], [0, 1], clamp); const e = 1 - Math.pow(1 - p, 3);
  const s = sp(f, at, 10, 220);
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', zIndex: 34, transform: `scale(${0.6 + 0.4 * s})`}}>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: size, color: '#fff', textShadow: `0 0 26px ${color}, 0 6px 0 #000`, whiteSpace: 'nowrap'}}>{prefix}{fmt(to * e)}{suffix}</div>
    {label && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 44, color, letterSpacing: 4, marginTop: 4, textShadow: `0 0 12px ${color}`}}>{label}</div>}
  </div>;
};

/** Fila de chips: [{at, icon, label, ok}] */
export const Chips = ({items, y = 1420}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 40, right: 40, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, zIndex: 34}}>
    {items.map((it, i) => { if (f < it.at) return null; const s = sp(f, it.at, 10, 260); const c = it.ok ? GR : RD;
      return <div key={i} style={{transform: `scale(${s})`, background: GL, border: `4px solid ${c}`, borderRadius: 22, padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: `0 0 22px ${c}77`, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 46, color: '#fff'}}>
        <span style={{fontSize: 54}}>{it.icon}</span>{it.label}<span style={{color: c, fontSize: 56}}>{it.ok ? '✓' : '✗'}</span></div>; })}
  </div>;
};

/** Panel de salidas del aeropuerto. Las filas pasan a CANCELADO desde `cancelAt`. */
export const Board = ({at = 0, cancelAt = 1e9, y = 380}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const rows = [['08:40', 'LONDRES', 'AX 316'], ['09:15', 'PARÍS', 'NV 801'], ['09:50', 'ROMA', 'ZT 634'], ['10:30', 'NUEVA YORK', 'QL 091'], ['11:05', 'BERLÍN', 'BR 112']];
  return <Holo at={at} x={60} y={y} w={960} color={CY}>
    <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 40, color: CY, letterSpacing: 4, marginBottom: 10}}>✈ SALIDAS</div>
    {rows.map(([h, d, n], i) => { const c = f >= cancelAt + i * 4; return <div key={i} style={{display: 'flex', fontFamily: MONO, fontWeight: 700, fontSize: 38, padding: '8px 0', borderTop: '2px solid rgba(57,230,255,0.25)'}}>
      <span style={{width: 150, color: '#FFD43B'}}>{h}</span><span style={{flex: 1, color: '#fff'}}>{d}</span>
      <span style={{width: 300, textAlign: 'right', color: c ? RD : GR, opacity: c && (f - cancelAt - i * 4) < 6 && f % 2 ? 0.3 : 1}}>{c ? 'CANCELADO' : 'EMBARQUE'}</span></div>; })}
  </Holo>;
};

/** Barras de «los más afectados». items: [{at, label, icon, v}] */
export const Bars = ({items, y = 520, title}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 70, right: 70, top: y, zIndex: 34}}>
    {title && <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 46, color: CY, letterSpacing: 4, marginBottom: 26, textShadow: `0 0 12px ${CY}`}}>{title}</div>}
    {items.map((it, i) => { const p = f < it.at ? 0 : interpolate(f, [it.at, it.at + 16], [0, it.v], clamp); const c = it.v > 0.8 ? RD : it.v > 0.6 ? '#FFB020' : '#FFD43B';
      return <div key={i} style={{marginBottom: 30, opacity: f < it.at - 30 ? 0.35 : 1}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 54, color: '#fff', marginBottom: 8}}>{it.icon} {it.label}</div>
        <div style={{height: 44, borderRadius: 22, background: 'rgba(255,255,255,0.1)', border: `3px solid ${CY}66`, overflow: 'hidden'}}>
          <div style={{width: `${p * 100}%`, height: '100%', background: `linear-gradient(90deg, ${c}88, ${c})`, boxShadow: `0 0 24px ${c}`}} /></div></div>; })}
  </div>;
};

/** Cuadrícula de pantallas que se vuelven azules (fallo informático). */
export const Screens = ({at = 0, y = 560, n = 48, dur = 40}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 12, zIndex: 33}}>
    {Array.from({length: n}).map((_, i) => { const r = (i * 37) % n; const on = f >= at + (r / n) * dur;
      return <div key={i} style={{height: 78, borderRadius: 8, border: '3px solid #5A6A8A', background: on ? '#1F5FD0' : '#0E1626', boxShadow: on ? '0 0 14px #2F7AFF' : 'none', color: '#fff', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{on ? ':(' : ''}</div>; })}
  </div>;
};

/** Medidor de red móvil que se satura. */
export const Meter = ({at = 0, red = 1e9, y = 1420}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const p = interpolate(f, [at, red], [0.35, 1], clamp);
  return <Holo at={at} x={120} y={y} w={840} color={f >= red ? RD : CY}>
    <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 40, color: f >= red ? RD : CY, letterSpacing: 3}}>📶 RED MÓVIL {f >= red ? '· SATURADA' : ''}</div>
    <div style={{display: 'flex', gap: 10, marginTop: 14, alignItems: 'flex-end', height: 120}}>
      {Array.from({length: 12}).map((_, i) => { const on = i / 12 < p; return <div key={i} style={{flex: 1, height: 30 + i * 8, borderRadius: 6, background: on ? (i > 8 ? RD : i > 5 ? '#FFB020' : GR) : 'rgba(255,255,255,0.12)', boxShadow: on ? `0 0 10px ${i > 8 ? RD : GR}` : 'none'}} />; })}
    </div>
  </Holo>;
};

/** Tarjeta de red social apagada (sin marcas reales: iconos genéricos). */
export const Feed = ({at = 0, y = 380}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const card = (i) => <div key={i} style={{display: 'flex', gap: 18, alignItems: 'center', padding: '16px 0', borderTop: i ? '2px solid rgba(57,230,255,0.2)' : 'none', opacity: 0.55}}>
    <div style={{width: 74, height: 74, borderRadius: 37, background: '#3A4458'}} />
    <div style={{flex: 1}}><div style={{height: 20, width: '70%', borderRadius: 10, background: '#3A4458'}} /><div style={{height: 20, width: '45%', borderRadius: 10, background: '#2C3446', marginTop: 12}} /></div>
    <div style={{fontSize: 46, filter: 'grayscale(1)'}}>🤍</div></div>;
  return <Holo at={at} x={110} y={y} w={860} color={CY}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 38, color: CY, letterSpacing: 2}}><span>🔔 0 NOTIFICACIONES</span><span style={{color: RD, opacity: f % 20 < 12 ? 1 : 0.3}}>⟳</span></div>
    {[0, 1, 2].map(card)}
  </Holo>;
};

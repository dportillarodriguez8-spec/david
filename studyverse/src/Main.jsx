import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import TL from './timeline.json';
import {makeHelpers} from '../../shared/src/helpers';
import {Subs, Pop, OUT} from './Ui';
import {Kid} from './Kid';

const H = makeHelpers(TL);
const fr = (s) => Math.round(s * 30);
const E = Easing.bezier(0.45, 0, 0.25, 1);
const ev = (k, n) => H.ev(k, n);
const sp = (f, d = 0) => spring({frame: f - d, fps: 30, config: {damping: 13, stiffness: 180, mass: 0.7}});
const IMG = {home: ['s0_home_full.png', 7166], tutor: ['s1_profesor_full.png', 1914], exams: ['s2_examenes_full.png', 3916], cards: ['s3_flashcards_full.png', 1864], sum: ['s4_resumidor_full.png', 3806], learn: ['s5_aprende_full.png', 4932], plan: ['s6_planificador_full.png', 2500], ach: ['s7_logros_full.png', 9384], stats: ['s8_estadisticas_full.png', 7080]};

/** Fondo con degradado de la marca y manchas de luz en movimiento. */
const Bg = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #1E1B4B 0%, #3730A3 45%, #6D28D9 100%)'}}>
      {[[200, 400, '#6366F1'], [900, 1300, '#A855F7'], [300, 1700, '#3B82F6']].map(([x, y, c], i) => <div key={i} style={{position: 'absolute', left: x + Math.sin(f / 50 + i) * 60 - 350, top: y + Math.cos(f / 60 + i) * 60 - 350, width: 700, height: 700, borderRadius: 350, background: c, opacity: 0.35, filter: 'blur(120px)'}} />)}
    </AbsoluteFill>
  );
};

/** Móvil con la web real dentro, desplazándose de `from` a `to` (px de la captura). */
const Phone = ({img, from = 0, to = 0, enter = 0, y = 300, s = 1}) => {
  const f = useCurrentFrame(); const L = H.sLen(H.sStart ? 0 : 0);
  const [file, hgt] = IMG[img];
  const W = 620, SH = 1250, k = W / 860;
  const len = useCurrentFrame;
  const scroll = interpolate(f, [8, 8 + 150], [from, Math.min(to, hgt - SH / k)], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: E});
  const e = sp(f, enter);
  return (
    <div style={{position: 'absolute', left: 540 - (W + 36) / 2, top: y + (1 - e) * 500, transform: `scale(${s}) rotate(${(1 - e) * 6}deg)`, opacity: Math.min(1, e * 1.5)}}>
      <div style={{width: W + 36, height: SH + 36, borderRadius: 70, background: '#0B0B12', padding: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 3px #2A2A35'}}>
        <div style={{width: W, height: SH, borderRadius: 54, overflow: 'hidden', position: 'relative', background: '#F5F6FA'}}>
          <Img src={staticFile(`img/${file}`)} style={{position: 'absolute', left: 0, top: -scroll * k, width: W}} />
          <div style={{position: 'absolute', left: W / 2 - 80, top: 10, width: 160, height: 34, borderRadius: 17, background: '#0B0B12'}} />
        </div>
      </div>
    </div>
  );
};
/** Etiqueta de la función destacada (arriba). */
const Chip = ({text, sub, at = 0}) => {
  const f = useCurrentFrame(); const s = sp(f, at);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s})`, zIndex: 50}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 84, color: '#fff', textShadow: `${OUT(6, '#1E1B4B')}, 0 10px 0 #1E1B4B`}}>{text}</div>
      {sub && <div style={{marginTop: 6, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 40, color: '#C7D2FE'}}>{sub}</div>}
    </div>
  );
};
/** Logo de StudyVerse (insignia «S» con degradado, como en la web). */
const Logo = ({size = 220}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.27, background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(99,102,241,0.6)', fontFamily: 'Fredoka', fontWeight: 700, fontSize: size * 0.7, color: '#fff'}}>S</div>
);
const Tag = () => <div style={{position: 'absolute', left: 40, top: 40, zIndex: 70, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 30, letterSpacing: 2, color: '#fff', background: 'rgba(0,0,0,0.35)', border: '2px solid rgba(255,255,255,0.4)', borderRadius: 14, padding: '6px 16px'}}>PUBLICIDAD</div>;

// Escenas
const S0 = () => { const k = 0; const f = useCurrentFrame(); return (<>
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1 + f / 600})`, transformOrigin: '540px 1100px'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={250 + (i % 2) * 20} y={1520 - i * 70} width={580} height={64} rx={10} fill={['#F2A23A', '#3F7FC2', '#E0262E', '#5BE35B', '#B98BFF'][i]} stroke="#1E1A22" strokeWidth={7} />)}</svg>
    <Kid who="leo" x={290} y={560} s={1.05} f={f} arms="face" eyes={f > 40 ? 'tears' : 'worried'} mouth="worried" />
  </div>
  <Pop text="¿HORAS ESTUDIANDO…" at={2} y={170} size={86} color="#fff" rot={-3} />
  <Pop text="Y NO TE ACUERDAS?" at={ev(k, 'nada0') - 8} y={300} size={96} color="#FFD43B" rot={3} />
</>); };
const S1 = () => { const k = 1; const f = useCurrentFrame(); const st = ev(k, 'studyverse1'); const ph = st + 30; return (<>
  <div style={{position: 'absolute', left: 0, right: 0, top: f < ph ? 620 : interpolate(f, [ph, ph + 18], [620, 120], {extrapolateRight: 'clamp', easing: E}), display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${f < ph ? sp(f, st - 6) : interpolate(f, [ph, ph + 18], [1, 0.55], {extrapolateRight: 'clamp'})})`, transformOrigin: '540px 0px', zIndex: 40}}>
    <Logo />
    <div style={{marginTop: 30, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 120, letterSpacing: 6, color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.4)'}}>STUDYVERSE</div>
  </div>
  {f >= ph && <Sequence from={ph}><Phone img="home" from={0} to={900} y={340} /></Sequence>}
</>); };
const Feature = ({k, img, title, sub, from = 0, to = 600, key2}) => { const f = useCurrentFrame(); return (<>
  <Chip text={title} sub={sub} at={0} />
  <Phone img={img} from={from} to={to} y={340} enter={0} />
</>); };
const S2 = () => <Feature k={2} img="tutor" title="PROFESOR IA" sub="te explica paso a paso" from={0} to={300} />;
const S3 = () => <Feature k={3} img="exams" title="EXÁMENES" sub="con correcciones explicadas" from={0} to={700} />;
const S4 = () => <Feature k={4} img="sum" title="RESUMIDOR" sub="PDF, fotos y apuntes" from={0} to={500} />;
const S5 = () => <Feature k={5} img="cards" title="FLASHCARDS" sub="repaso justo a tiempo" from={0} to={0} />;
const S6 = () => <Feature k={6} img="plan" title="PLANIFICADOR" sub="calendario y avisos" from={0} to={600} />;
const S7 = () => { const k = 7; const f = useCurrentFrame(); return (<>
  <Chip text="XP, NIVELES Y RACHAS" sub="como en un videojuego" />
  <Phone img="ach" from={0} to={900} y={340} />
  <Pop text="+50 XP" at={ev(k, 'nivel7')} y={1000} size={120} color="#FFD43B" rot={-8} />
</>); };
const S8 = () => { const k = 8; const f = useCurrentFrame(); const pe = ev(k, 'perfil8'); const b = Math.abs(Math.sin(f / 6)) * 24; return (<>
  <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${sp(f, 0)})`}}>
    <Logo size={260} />
    <div style={{marginTop: 30, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 130, letterSpacing: 6, color: '#fff'}}>STUDYVERSE</div>
    <div style={{marginTop: 10, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 48, color: '#C7D2FE'}}>Estudia mejor, no más horas</div>
    <div style={{marginTop: 50, fontFamily: 'Fredoka', fontWeight: 600, fontSize: 40, color: '#fff', background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.35)', borderRadius: 24, padding: '14px 30px'}}>studyverse-one-henna.vercel.app</div>
  </div>
  {f >= pe - 6 && <div style={{position: 'absolute', left: 0, right: 0, top: 1140 + b, display: 'flex', justifyContent: 'center', transform: `scale(${sp(f, pe - 6)})`}}>
    <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 84, color: '#1E1B4B', background: '#FFD43B', borderRadius: 30, padding: '20px 44px', boxShadow: '0 14px 0 #B8901E'}}>ENLACE EN MI PERFIL</div>
  </div>}
</>); };
const SC = [S0, S1, S2, S3, S4, S5, S6, S7, S8];

const HITS = Object.values(TL.ev).map((t) => fr(t)).concat(TL.scenes.map((sc) => fr(sc.start))).sort((a, b) => a - b);
const Punch = ({children}) => { const f = useCurrentFrame(); const last = HITS.filter((h) => h <= f).pop() ?? -100; const k = Math.max(0, 1 - (f - last) / 7); return <AbsoluteFill style={{transform: `scale(${1 + 0.035 * k * k})`, transformOrigin: '540px 960px'}}>{children}</AbsoluteFill>; };

export const Main = () => (
  <AbsoluteFill style={{background: '#1E1B4B', fontFamily: 'Fredoka'}}>
    <Bg />
    <Punch>{TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}</Punch>
    <Subs top={1650} />
    <Tag />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

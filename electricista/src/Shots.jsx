import React from 'react';
import {useCurrentFrame, AbsoluteFill} from 'remotion';
import {C, TL, fr, ease, sp, lin, BEAT, GLOW} from './lib';
import {TechScene, Sparks} from './Tech';
import {Panel, Wire, MX} from './Panel';
import {Character} from '../../src/Character';
import {AnimatedText} from '../../src/AnimatedText';
import {FloatingCard, Burst} from '../../src/FloatingCards';

// Electricista: hombre normal, pelo negro corto, uniforme de IP Electricidad
const ELEC = {id: 'el', hairStyle: 'short', hair: '#141414', shirt: '#3E7BFA', shirt2: C.yellow, pants: '#24304F', logo: 'IP', stubble: true,
  style: {filter: `drop-shadow(0 0 10px ${C.cyan}aa)`}};
const Elec = (p) => <Character {...ELEC} {...p} />;
const Title = (p) => <AnimatedText textColor={C.white} glow={GLOW} stagger={2} size={104} top={100} {...p} />;

export const Logo = ({frame, s = 1, start = 0}) => {
  const k = sp(frame, start, {damping: 9, stiffness: 200, mass: 0.6});
  const bolt = 'M12 -50 L-22 6 L2 6 L-10 52 L26 -8 L2 -8 Z';
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26 * s, transform: `scale(${k * s})`, transformOrigin: 'center'}}>
      <svg width={170} height={170} viewBox="-85 -85 170 170" style={{overflow: 'visible', filter: `drop-shadow(0 0 18px ${C.yellow})`}}>
        <circle r={78} fill={C.yellow} stroke={C.navy} strokeWidth={8} />
        <path d={bolt} transform={`scale(1.25) rotate(${Math.sin(frame / 6) * 4})`} fill={C.navy} stroke={C.navy} strokeWidth={3} strokeLinejoin="round" />
      </svg>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, lineHeight: 0.95, color: C.white}}>
        <div style={{fontSize: 150, color: C.orange, WebkitTextStroke: `4px ${C.navy}`, textShadow: `0 0 24px ${C.orange}aa`}}>IP</div>
        <div style={{fontSize: 64, letterSpacing: 6, textShadow: GLOW}}>ELECTRICIDAD</div>
      </div>
    </div>
  );
};
const Chip = ({f, at, x, y, w, text, bg = C.white, color = C.navy, size = 42, rot = -3, from = 'left'}) => (
  <FloatingCard frame={f} start={at} from={from} x={x} y={y} w={w} rot={rot} pad={16} bg={bg}>
    <div style={{fontSize: size, fontWeight: 700, color, textAlign: 'center', lineHeight: 1.1}}>{text}</div>
  </FloatingCard>
);
const PanelAt = ({children, top = 440, left = 130, w = 820}) => <div style={{position: 'absolute', left, top, width: w}}>{children}</div>;

export const ShotView = ({name, idx}) => {
  const f = useCurrentFrame();
  const sh = TL.shots.find((s) => s.name === name);
  const len = fr(sh.end) - fr(sh.start);
  const beatPulse = 1 + 0.025 * Math.max(0, 1 - (f % BEAT) / 6); // golpe de cámara en cada pulso
  const T = ['punch', 'whip', 'zoom', 'up', 'iris', 'flash', 'spin'][idx % 7];
  const scene = {frame: f, transition: idx === 0 ? 'none' : T, seed: idx + 3};
  switch (name) {
    case 'hook': {
      const shake = Math.sin(f * 1.7) * 4;
      return (
        <TechScene {...scene} camera={{scale: (1.06 - ease(f, 0, 10) * 0.06) * beatPulse, x: shake}}>
          <Title frame={f} start={-16} size={118} shake={16} parts={[{t: '¿TU CUADRO'}, {t: 'ESTÁ ASÍ?', hl: true, nl: true}]} />
          <PanelAt top={470} left={170} w={740}><Panel frame={f} tidy={0} width={740} /></PanelAt>
          <Elec frame={f} x={-40} y={1420} scale={0.85} expression="surprised" armL={160} armR={-30} lookX={10} />
        </TechScene>
      );
    }
    case 'intro':
      return (
        <TechScene {...scene} camera={{scale: beatPulse}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center'}}><Logo frame={f} start={0} /></div>
          <Elec frame={f} x={200} y={620 + (1 - sp(f, 4)) * 900} scale={1.6} expression="wink" glasses={f > 18} armL={20} armR={-150} />
          <Chip f={f} at={10} x={60} y={1080} w={600} text="ELECTRICISTA CERTIFICADO" bg={C.yellow} size={44} />
        </TechScene>
      );
    case 'untangle':
      return (
        <TechScene {...scene} camera={{scale: (1 + ease(f, 0, len) * 0.08) * beatPulse, oy: 900}}>
          <Title frame={f} start={2} parts={[{t: 'ORDEN', hl: true}, {t: 'CABLE A CABLE', nl: true}]} />
          <PanelAt top={460} left={140} w={800}><Panel frame={f} tidy={ease(f, 4, len - 6, 0, 1, (t) => t)} width={800} /></PanelAt>
          <Elec frame={f} x={720} y={1460} scale={0.75} expression="thinking" glasses armL={140} armR={-20} />
        </TechScene>
      );
    case 'zip': {
      const ties = Math.min(1, Math.floor(f / BEAT) / 3);
      return (
        <TechScene {...scene} camera={{scale: 1.9 * beatPulse, ox: 140 + (MX(0) + MX(7)) / 2, oy: 460 + 600}} overlay={<><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: `linear-gradient(${C.bgDark}F2 60%, transparent)`}} /><Title frame={f} start={2} size={86} parts={[{t: 'GESTIÓN DE CABLES'}, {t: 'PERFECTA', hl: true, nl: true}]} /></>}>
          <PanelAt top={460} left={140} w={800}><Panel frame={f} tidy={1} ties={ties} width={800} /></PanelAt>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {[0, 1, 2, 3].map((k) => <Burst key={k} frame={f} start={k * BEAT + 9} x={k % 2 ? 790 : 290} y={1000 + (k % 2) * 90} text="¡ZIP!" size={110} rot={k % 2 ? 8 : -8} />)}
          </svg>
        </TechScene>
      );
    }
    case 'sparks':
      return (
        <TechScene {...scene} accent={C.magenta}>
          <div style={{position: 'absolute', inset: 0, opacity: 0.35, filter: 'blur(3px)'}}><PanelAt top={440} left={140} w={800}><Panel frame={f} tidy={1} on={8} width={800} /></PanelAt></div>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <Sparks frame={f} x={540} y={900} count={70} speed={0.28} size={1.4} />
            <Sparks frame={f} x={300} y={780} count={30} speed={0.22} size={0.9} seed={8} start={10} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 90, background: '#000'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: '#000'}} />
          <div style={{position: 'absolute', left: 50, top: 130, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 40, color: C.white, background: C.red, borderRadius: 14, padding: '2px 18px', border: `4px solid ${C.navy}`, display: 'flex', gap: 12, alignItems: 'center'}}>
            <div style={{width: 20, height: 20, borderRadius: 10, background: C.white, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2}} />CÁMARA LENTA
          </div>
          <Title frame={f} start={10} top={1160} size={120} parts={[{t: 'PURA'}, {t: 'PRECISIÓN', hl: true}]} />
        </TechScene>
      );
    case 'breakers': {
      const on = Math.min(8, Math.floor(f / (BEAT * 0.6)));
      return (
        <TechScene {...scene} camera={{scale: 1.55 * beatPulse, oy: 440 + 300, ox: 540, x: (ease(f, 0, len) - 0.5) * -80}} overlay={<><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: `linear-gradient(${C.bgDark}F2 60%, transparent)`}} /><Title frame={f} start={2} parts={[{t: 'CIRCUITOS'}, {t: 'LISTOS', hl: true, nl: true}]} /></>}>
          <PanelAt top={440} left={140} w={800}><Panel frame={f} tidy={1} ties={1} on={on} width={800} /></PanelAt>
        </TechScene>
      );
    }
    case 'screw': {
      const rot = ease(f, 6, len - 4) * 900;
      return (
        <TechScene {...scene} camera={{scale: beatPulse}}>
          <Title frame={f} start={2} size={92} parts={[{t: 'CADA CONEXIÓN'}, {t: 'BIEN APRETADA', hl: true, nl: true}]} />
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <rect x={240} y={560} width={600} height={560} rx={40} fill={C.steel} stroke={C.navy} strokeWidth={10} />
            <rect x={300} y={880} width={480} height={170} rx={20} fill="#B9C3D6" stroke={C.navy} strokeWidth={8} />
            {/* cable entrando en el borne */}
            <g transform={`translate(${-ease(f, 0, 12, 200, 0)} 0)`}>
              <Wire d="M-40 965 L380 965" color={C.brown} w={70} />
              {Array.from({length: 7}).map((_, i) => <path key={i} d={`M380 ${944 + i * 7} L470 ${944 + i * 7}`} stroke={C.copper} strokeWidth={6} strokeLinecap="round" />)}
            </g>
            <g transform={`translate(540 760) rotate(${rot})`}>
              <circle r={130} fill="#D7DEEA" stroke={C.navy} strokeWidth={10} />
              <rect x={-110} y={-18} width={220} height={36} rx={14} fill={C.navy2} />
              <rect x={-18} y={-110} width={36} height={220} rx={14} fill={C.navy2} />
            </g>
            {[0, 1, 2].map((k) => <path key={k} d="M540 600 A160 160 0 0 1 700 760" transform={`rotate(${k * 120 + rot * 0.2} 540 760)`} stroke={C.cyan} strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${C.cyan})`}} />)}
          </svg>
          <Chip f={f} at={len - 14} x={560} y={1170} w={420} text="✓ APRIETE CORRECTO" bg={C.teal} color={C.white} size={36} rot={3} from="right" />
        </TechScene>
      );
    }
    case 'compare': {
      const wipe = ease(f, 8, 28);
      return (
        <TechScene {...scene} camera={{scale: beatPulse}}>
          <PanelAt top={440} left={140} w={800}><Panel frame={f} tidy={0} width={800} /></PanelAt>
          <div style={{position: 'absolute', left: 140, top: 440, width: 800, height: 1000, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}><Panel frame={f} tidy={1} ties={1} on={8} width={800} /></div>
          <div style={{position: 'absolute', left: 140 + wipe * 800 - 6, top: 400, width: 12, height: 1080, background: C.cyan, boxShadow: `0 0 30px ${C.cyan}`, borderRadius: 6}} />
          <Chip f={f} at={2} x={70} y={150} w={360} text="ANTES" bg={C.red} color={C.white} size={70} rot={-5} />
          <Chip f={f} at={20} x={640} y={150} w={380} text="DESPUÉS" bg={C.teal} color={C.white} size={70} rot={5} from="right" />
        </TechScene>
      );
    }
    case 'hero': {
      const ry = Math.sin(f / 18) * 14;
      return (
        <TechScene {...scene} camera={{scale: (1.05 - ease(f, 0, len) * 0.05) * beatPulse}}>
          <Title frame={f} start={2} size={112} parts={[{t: 'CABLEADO'}, {t: 'PERFECTO', hl: true, nl: true}]} />
          <div style={{position: 'absolute', left: 170, top: 470, perspective: 1600}}>
            <div style={{transform: `rotateY(${ry}deg) rotateX(${Math.cos(f / 22) * 5}deg)`}}><Panel frame={f} tidy={1} ties={1} on={8} glow={0.6 + 0.4 * Math.sin(f / 5)} width={740} /></div>
          </div>
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            {Array.from({length: 10}).map((_, i) => { const t = (f / 24 + i / 10) % 1; return <path key={i} transform={`translate(${170 + ((i * 97) % 740)} ${470 + ((i * 173) % 900)}) scale(${Math.sin(t * Math.PI) * 1.2})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7 Z" fill={C.white} style={{filter: `drop-shadow(0 0 8px ${C.cyan})`}} />; })}
          </svg>
          <Elec frame={f} x={700} y={1430} scale={0.8} expression="excited" glasses armL={150} armR={-150} />
        </TechScene>
      );
    }
    case 'outro':
      return (
        <TechScene {...scene}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center'}}><Logo frame={f} start={4} s={1.08} /></div>
          <Title frame={f} start={14} top={520} size={70} width={940} parts={[{t: 'Instalaciones eléctricas con'}, {t: 'ORDEN Y SEGURIDAD', hl: true, nl: true}]} />
          <Elec frame={f} x={300} y={780} scale={1.3} expression={f < 30 ? 'happy' : 'wink'} armL={20} armR={-140} />
          <Chip f={f} at={34} x={180} y={1560} w={720} text="¡PIDE TU PRESUPUESTO!" bg={C.orange} color={C.white} size={58} rot={-2} from="bottom" />
          <AbsoluteFill style={{background: C.bgDark, opacity: ease(f, len - 12, len, 0, 0)}} />
        </TechScene>
      );
    default: return null;
  }
};

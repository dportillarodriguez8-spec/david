import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import * as S from './Sc';
import {Subs} from './Ui';
const SC = Object.keys(S).filter((k) => /^C\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1)).map((k) => S[k]);
const fr = (s) => Math.round(s * 30);
const HITS = Object.values(TL.ev).map((t) => fr(t)).concat(TL.scenes.map((sc) => fr(sc.start))).sort((a, b) => a - b);
/** Pequeño golpe de zoom en cada efecto y en cada corte. */
const Punch = ({children}) => {
  const f = useCurrentFrame();
  const last = HITS.filter((h) => h <= f).pop() ?? -100;
  const k = Math.max(0, 1 - (f - last) / 7);
  const cut = TL.scenes.map((sc) => fr(sc.start)).filter((h) => h <= f).pop() ?? -100; const c = Math.max(0, 1 - (f - cut) / 6);
  return <AbsoluteFill style={{transform: `scale(${1 + 0.05 * k * k + 0.12 * c * c})`, filter: c > 0.05 ? `blur(${(c * 8).toFixed(1)}px)` : undefined, transformOrigin: '540px 960px'}}>{children}</AbsoluteFill>;
};
export const Main = () => (
  <AbsoluteFill style={{background: '#000', fontFamily: 'Fredoka'}}>
    <Punch>{TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}</Punch>
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 40%, rgba(255,210,150,0.10) 0%, rgba(0,0,0,0) 55%, rgba(20,10,30,0.45) 100%)'}} />
    <Subs top={1180} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

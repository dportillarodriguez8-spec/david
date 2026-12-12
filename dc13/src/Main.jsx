import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import * as S from './Sc';
import {Subs} from './Ui';
import {Grain} from './Doc';
const SC = Object.keys(S).filter((k) => /^C\d+$/.test(k)).sort((a, b) => +a.slice(1) - +b.slice(1)).map((k) => S[k]);
const fr = (s) => Math.round(s * 30);
const HITS = Object.values(TL.ev).map((t) => fr(t)).concat(TL.scenes.map((sc) => fr(sc.start))).concat(TL.scenes.filter((sc) => (sc.end - sc.start) * 30 > 75).map((sc) => Math.ceil(fr(sc.start) + (fr(sc.end) - fr(sc.start)) * 0.52) + 1)).sort((a, b) => a - b);
/** Pequeño golpe de zoom en cada efecto y en cada corte. */
const Punch = ({children}) => {
  const f = useCurrentFrame();
  const last = HITS.filter((h) => h <= f).pop() ?? -100;
  const k = Math.max(0, 1 - (f - last) / 7);
  const cut = TL.scenes.map((sc) => fr(sc.start)).filter((h) => h <= f).pop() ?? -100; const c = Math.max(0, 1 - (f - cut) / 6);
  const dir = (TL.scenes.findIndex((sc) => fr(sc.start) === cut) % 2 ? -1 : 1);
  return <AbsoluteFill style={{transform: `translateX(${(dir * 140 * c * c).toFixed(1)}px) rotate(${(dir * 1.2 * k * k).toFixed(2)}deg) scale(${1 + 0.07 * k * k + 0.14 * c * c})`, filter: c > 0.05 ? `blur(${(c * 6).toFixed(1)}px) brightness(${(1 + c * 0.6).toFixed(2)})` : undefined, transformOrigin: '540px 960px'}}>{children}</AbsoluteFill>;
};
export const Main = () => (
  <AbsoluteFill style={{background: '#000', fontFamily: 'Fredoka'}}>
    <Punch>{TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}</Punch>
    <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,8,14,0.7) 100%)'}} />
    <Grain />
    <Subs top={1180} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

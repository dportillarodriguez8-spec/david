import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import * as A from './ScA';
import * as B from './ScB';
import {Subs2} from './Fx';
const SC = [A.S0, A.S1, A.S2, A.S3, A.S4, A.S5, A.S6, A.S7, B.S8, B.S9, B.S10, B.S11, B.S12, B.S13, B.S14];
const fr = (s) => Math.round(s * 30);
const HITS = Object.values(TL.ev).map((t) => Math.round(t * 30)).concat(TL.scenes.map((sc) => Math.round(sc.start * 30))).sort((a, b) => a - b);
/** Dinamismo extra: golpe de zoom en cada cifra/efecto y vaivén suave continuo. */
const Punch = ({children}) => {
  const f = useCurrentFrame();
  const last = HITS.filter((h) => h <= f).pop() ?? -100;
  const k = Math.max(0, 1 - (f - last) / 8);
  const s = 1 + 0.07 * k * k + 0.012 * Math.sin(f / 9);
  const r = 0.8 * Math.sin(f / 23) + (k > 0 ? Math.sin(f * 2.1) * 0.8 * k : 0);
  return <AbsoluteFill style={{transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: '540px 960px'}}>{children}</AbsoluteFill>;
};
export const Main = () => (
  <AbsoluteFill style={{background: '#F6B66E', fontFamily: 'Fredoka'}}>
    <Punch>{TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}</Punch>
    <Subs2 top={1200} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

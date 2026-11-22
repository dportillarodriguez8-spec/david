import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import * as S from './Sc';
import {Subs2} from './Fx';
const SC = [S.C0, S.C1, S.C2, S.C3, S.C4, S.C5, S.C6, S.C7, S.C8, S.C9, S.C10, S.C11, S.C12, S.C13];
const fr = (s) => Math.round(s * 30);
const HITS = Object.values(TL.ev).map((t) => Math.round(t * 30)).concat(TL.scenes.map((sc) => Math.round(sc.start * 30))).sort((a, b) => a - b);
/** Golpe de zoom en cada cifra/efecto y vaivén suave continuo (ingravidez). */
const Punch = ({children}) => {
  const f = useCurrentFrame();
  const last = HITS.filter((h) => h <= f).pop() ?? -100;
  const k = Math.max(0, 1 - (f - last) / 8);
  const s = 1 + 0.07 * k * k + 0.015 * Math.sin(f / 9);
  const r = 1.1 * Math.sin(f / 23) + (k > 0 ? Math.sin(f * 2.1) * 0.8 * k : 0);
  return <AbsoluteFill style={{transform: `scale(${s}) rotate(${r}deg)`, transformOrigin: '540px 960px'}}>{children}</AbsoluteFill>;
};
export const Main = () => (
  <AbsoluteFill style={{background: '#3FA9F5', fontFamily: 'Fredoka'}}>
    <Punch>{TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}</Punch>
    <Subs2 top={1200} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

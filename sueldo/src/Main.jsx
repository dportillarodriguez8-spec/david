import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment} from 'remotion';
import TL from './timeline.json';
import * as A from './ScA';
import * as B from './ScB';
import {Subs2} from './Fx';
const SC = [A.S0, A.S1, A.S2, A.S3, A.S4, A.S5, A.S6, A.S7, B.S8, B.S9, B.S10, B.S11, B.S12, B.S13, B.S14];
const fr = (s) => Math.round(s * 30);
export const Main = () => (
  <AbsoluteFill style={{background: '#F6B66E', fontFamily: 'Fredoka'}}>
    {TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}
    <Subs2 top={1200} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

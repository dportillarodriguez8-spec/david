import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment} from 'remotion';
import TL from './timeline.json';
import * as A from './ScA';
import * as B from './ScB';
import {Subs} from './Kit';
const SC = [A.P0, A.P1, A.P2, A.P3, A.P4, A.P5, A.P6, B.P7, B.P8, B.P9, B.P10, B.P11, B.P12, B.P13];
const fr = (s) => Math.round(s * 30);
export const Main = () => (
  <AbsoluteFill style={{background: '#04162E', fontFamily: 'Fredoka'}}>
    {TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}
    <Subs top={1180} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

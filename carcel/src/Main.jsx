import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment} from 'remotion';
import TL from './timeline.json';
import * as A from './Sc1';
import * as B from './Sc2';
import {Subs} from './Kit';
const SC = [A.C0, A.C1, A.C2, A.C3, A.C4, A.C5, A.C6, A.C7, A.C8, B.C9, B.C10, B.C11, B.C12, B.C13, B.C14, B.C15, B.C16];
const fr = (s) => Math.round(s * 30);
export const Main = () => (
  <AbsoluteFill style={{background: '#3C9BEA', fontFamily: 'Fredoka'}}>
    {TL.scenes.map((s, k) => { const C = SC[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}><C /></Sequence>; })}
    <Subs />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

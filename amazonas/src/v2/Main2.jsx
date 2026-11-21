import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment} from 'remotion';
import TL from '../timeline.json';
import * as A from './ShotsA';
import * as B from './ShotsB';
import {Subs2} from './Fx';

const SHOTS = [A.Q0, A.Q1, A.Q2, A.Q3, A.Q4, A.Q5, A.Q6, A.Q7, A.Q8, A.Q9, A.Q10, B.Q11, B.Q12, B.Q13, B.Q14, B.Q15, B.Q16, B.Q17, B.Q18, B.Q19, B.Q20];
const fr = (s) => Math.round(s * 30);
export const Main2 = () => (
  <AbsoluteFill style={{background: '#F6C98B', fontFamily: 'Fredoka'}}>
    {TL.scenes.map((s, k) => { const C = SHOTS[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Frase ${k + 1}`}><C /></Sequence>; })}
    <Subs2 />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

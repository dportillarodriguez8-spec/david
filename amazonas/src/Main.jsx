import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getRemotionEnvironment, useCurrentFrame, interpolate} from 'remotion';
import TL from './timeline.json';
import * as A from './Shots1';
import * as B from './Shots2';
import {Subs} from './Kit';

const SHOTS = [A.P0, A.P1, A.P2, A.P3, A.P4, A.P5, A.P6, A.P7, A.P8, A.P9, A.P10, B.P11, B.P12, B.P13, B.P14, B.P15, B.P16, B.P17, B.P18, B.P19, B.P20];
const fr = (s) => Math.round(s * 30);
// transición ágil: pequeño destello blanco en cada corte
const Cut = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [0.35, 0], {extrapolateRight: 'clamp'}), pointerEvents: 'none'}} />; };
export const Main = () => (
  <AbsoluteFill style={{background: '#7EC8EE', fontFamily: 'Fredoka'}}>
    {TL.scenes.map((s, k) => { const C = SHOTS[k]; return <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Plano ${k + 1}`}><C />{k > 0 && <Cut />}</Sequence>; })}
    <Subs />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

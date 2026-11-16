import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {C, TL, fr} from './lib';
import {ShotView} from './Shots';

const Progress = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / TL.frames) * 100}%`, background: C.orange, boxShadow: `0 0 12px ${C.orange}`, zIndex: 60}} />;
};

export const MainVideo = () => (
  <AbsoluteFill style={{background: C.bgDark, fontFamily: 'Fredoka, sans-serif'}}>
    {TL.shots.map((s, i) => (
      <Sequence key={i} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={s.name}>
        <ShotView name={s.name} idx={i} />
      </Sequence>
    ))}
    <Progress />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

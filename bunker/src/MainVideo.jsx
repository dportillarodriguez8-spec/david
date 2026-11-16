import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {C, TL, fr} from './lib';
import {ShotView} from './Shots';
import {Subtitles} from './Subtitles';

const Progress = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / TL.frames) * 100}%`, background: C.orange, zIndex: 60}} />;
};

export const MainVideo = () => (
  <AbsoluteFill style={{background: C.bg, fontFamily: 'Fredoka, sans-serif'}}>
    {TL.shots.map((s, i) => (
      <Sequence key={i} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={s.img}>
        <ShotView name={s.img} idx={i} />
      </Sequence>
    ))}
    <Subtitles />
    <Progress />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

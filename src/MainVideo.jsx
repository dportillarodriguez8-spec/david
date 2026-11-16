import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {C, TL, sceneStart, sceneLen} from './lib';
import {Subtitles} from './Subtitles';
import {S1Hook} from './scenes/S1Hook';
import {S2Intro} from './scenes/S2Intro';
import {S3Flow} from './scenes/S3Flow';
import {S4Sensor} from './scenes/S4Sensor';
import {S5Shutoff} from './scenes/S5Shutoff';
import {S6Instant} from './scenes/S6Instant';
import {S7Outro} from './scenes/S7Outro';

const SCENES = [S1Hook, S2Intro, S3Flow, S4Sensor, S5Shutoff, S6Instant, S7Outro];

const Progress = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / TL.frames) * 100}%`, background: C.orange, borderBottomRightRadius: 6, zIndex: 60}} />
  );
};

export const MainVideo = () => (
  <AbsoluteFill style={{background: C.bg, fontFamily: 'Fredoka, sans-serif'}}>
    {SCENES.map((Comp, k) => (
      <Sequence key={k} from={sceneStart(k)} durationInFrames={sceneLen(k)} name={`Escena ${k + 1}`}>
        <Comp />
      </Sequence>
    ))}
    <Subtitles />
    <Progress />
    {/* En el renderizado final el audio se mezcla con ffmpeg (scripts/render.sh) */}
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

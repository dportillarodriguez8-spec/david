import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, getRemotionEnvironment} from 'remotion';
import {C} from '../../src/lib';
import {Subtitles} from './Subtitles';

const Progress = ({TL}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 0, top: 0, height: 12, width: `${(f / TL.frames) * 100}%`, background: C.orange, zIndex: 60}} />;
};
const fr = (s) => Math.round(s * 30);

/** Montaje genérico: una escena por grupo de frases + subtítulos + barra de progreso. */
export const makeMain = (TL, SCENES) => () => (
  <AbsoluteFill style={{background: C.bg, fontFamily: 'Fredoka, sans-serif'}}>
    {TL.scenes.map((s, k) => {
      const Comp = SCENES[k];
      return (
        <Sequence key={k} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)} name={`Escena ${k + 1}`}>
          <Comp />
        </Sequence>
      );
    })}
    <Subtitles TL={TL} />
    <Progress TL={TL} />
    {!getRemotionEnvironment().isRendering && <Audio src={staticFile('audio.wav')} />}
  </AbsoluteFill>
);

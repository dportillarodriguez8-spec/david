import React from 'react';
import {Composition} from 'remotion';
import './fonts.css'; // fuentes incrustadas (sin peticiones de red durante el render)
import {MainVideo} from './MainVideo';
import {TL} from './lib';

export const RemotionRoot = () => (
  <Composition id="MainVideo" component={MainVideo} durationInFrames={TL.frames} fps={30} width={1080} height={1920} />
);

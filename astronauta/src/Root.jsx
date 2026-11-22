import React from 'react';
import {Composition} from 'remotion';
import './fonts.css';
import TL from './timeline.json';
import {Main} from './Main';
export const RemotionRoot = () => <Composition id="Astronauta" component={Main} durationInFrames={TL.frames} fps={30} width={1080} height={1920} />;

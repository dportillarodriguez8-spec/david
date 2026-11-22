import React from 'react';
import {Composition} from 'remotion';
import './fonts.css';
import TL from './timeline.json';
import {Doc} from './Doc';
export const RemotionRoot = () => <Composition id="Documental" component={Doc} durationInFrames={TL.frames} fps={30} width={1920} height={1080} />;

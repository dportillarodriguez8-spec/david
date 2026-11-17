import React from 'react';
import {Composition} from 'remotion';
import './fonts.css';
import TL from './timeline.json';
import {makeMain} from '../../shared/src/Main';
import {SCENES} from './Scenes';
const Main = makeMain(TL, SCENES);
export const RemotionRoot = () => <Composition id="Bostezo" component={Main} durationInFrames={TL.frames} fps={30} width={1080} height={1920} />;

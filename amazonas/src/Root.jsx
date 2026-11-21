import React from 'react';
import {Composition} from 'remotion';
import './fonts.css';
import TL from './timeline.json';
import {Main} from './Main';
import {Main2} from './v2/Main2';
export const RemotionRoot = () => (<>
  <Composition id="Amazonas" component={Main} durationInFrames={TL.frames} fps={30} width={1080} height={1920} />
  <Composition id="AmazonasV2" component={Main2} durationInFrames={TL.frames} fps={30} width={1080} height={1920} />
</>);

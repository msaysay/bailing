import React from 'react';
import {Composition} from 'remotion';
import {Showcase, showcaseDuration} from './demo/Showcase';

export const Root: React.FC = () => (
  <Composition id="Showcase" component={Showcase} durationInFrames={showcaseDuration} fps={30} width={1920} height={1080} />
);

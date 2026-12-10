import React from 'react';
import {Composition} from 'remotion';
import {FPS} from './core/theme';
import {StudioDemo, studioFrames} from './demo/StudioDemo';
import {FinanceDemo, financeFrames} from './demo/FinanceDemo';

export const Root: React.FC = () => (
  <>
    <Composition id="Showcase" component={StudioDemo} width={1920} height={1080} fps={FPS} durationInFrames={studioFrames} />
    <Composition id="ShowcaseVertical" component={FinanceDemo} width={1080} height={1920} fps={FPS} durationInFrames={financeFrames} />
  </>
);

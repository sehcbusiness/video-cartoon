import React from 'react';
import {Composition} from 'remotion';
import timingJson from './data/timing.json';
import {StoryVideo} from './StoryVideo';
import type {TimingData} from './types';

const timing = timingJson as TimingData;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CartoonStory"
      component={StoryVideo}
      durationInFrames={timing.durationInFrames}
      fps={timing.fps}
      width={timing.width}
      height={timing.height}
    />
  );
};

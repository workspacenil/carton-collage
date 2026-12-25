import React from 'react';
import {Composition} from 'remotion';
import timingJson from './data/apolo13.json';
import type {Timing} from './data/schema';
import {Documental} from './Documental';

const timing = timingJson as unknown as Timing;
const frames = Math.ceil(timing.duracion * timing.fps);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="BocetoApolo13"
      component={Documental}
      durationInFrames={frames}
      fps={timing.fps}
      width={timing.ancho}
      height={timing.alto}
      defaultProps={{timing}}
    />
  );
};

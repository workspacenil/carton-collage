import React from 'react';
import {Composition} from 'remotion';
import timingJson from './data/apolo13.json';
import type {Timing} from './data/schema';
import {Documental} from './Documental';

const timing = timingJson as unknown as Timing;
const frames = Math.ceil(timing.duracion * timing.fps);

// El guion define ancho/alto (por defecto 1920x1080). A partir de ahi se registran
// siempre dos composiciones con el mismo audio y los mismos tiempos:
//   - Boceto<Tema>H : horizontal 16:9 (formato principal, 1920x1080)
//   - Boceto<Tema>V : vertical 9:16 (variante Shorts/Reels/TikTok, 1080x1920)
// Documental elige las escenas H o V segun la orientacion del frame.
const anchoH = Math.max(timing.ancho, timing.alto);
const altoH = Math.min(timing.ancho, timing.alto);
const anchoV = altoH;
const altoV = anchoH;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Formato principal: horizontal 16:9 */}
      <Composition
        id="BocetoApolo13H"
        component={Documental}
        durationInFrames={frames}
        fps={timing.fps}
        width={anchoH}
        height={altoH}
        defaultProps={{timing}}
      />
      {/* Variante vertical 9:16 (mismo audio y mismos tiempos) */}
      <Composition
        id="BocetoApolo13V"
        component={Documental}
        durationInFrames={frames}
        fps={timing.fps}
        width={anchoV}
        height={altoV}
        defaultProps={{timing}}
      />
    </>
  );
};

import React from 'react';
import {clamp01} from '../lib/bezier';

export type TrazoManoProps = {
  d: string;
  /** progreso 0..1 del trazo (se calcula con prog() en la escena) */
  progreso: number;
  color?: string;
  grosor?: number;
  /** trazo de la punta de flecha (aparece en el ultimo 20%) */
  puntaD?: string;
  opacidad?: number;
  z?: number;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  viewBox?: string;
};

/** Trazo de rotulador dibujado a mano sobre el tablero (con doble pasada). */
export const TrazoMano: React.FC<TrazoManoProps> = ({
  d,
  progreso,
  color = '#ebe9e1',
  grosor = 8,
  puntaD,
  opacidad = 0.92,
  z,
  left = 0,
  top = 0,
  width = 1080,
  height = 1920,
  viewBox = '0 0 1080 1920',
}) => {
  const p = clamp01(progreso);
  return (
    <svg
      style={{position: 'absolute', left, top, width, height, overflow: 'visible', zIndex: z, pointerEvents: 'none'}}
      viewBox={viewBox}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={grosor}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        opacity={opacidad}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={Math.max(2, grosor * 0.42)}
        strokeLinecap="round"
        transform="translate(2.5 3.5)"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        opacity={opacidad * 0.5}
      />
      {puntaD ? (
        <path
          d={puntaD}
          fill="none"
          stroke={color}
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={opacidad * clamp01((p - 0.8) / 0.2)}
        />
      ) : null}
    </svg>
  );
};

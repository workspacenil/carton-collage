import React from 'react';
import {clamp01, lerp, prog} from '../lib/bezier';
import {FUENTES, TONOS, type Tono} from '../lib/paleta';
import {PapelRecortado} from './PapelRecortado';

export type EtiquetaProps = {
  texto?: string;
  lineas?: string[];
  x: number;
  y: number;
  size?: number;
  tono?: Tono;
  rot?: number;
  seed?: string | number;
  /** tiempo cuantizado (14 fps) y momento de entrada opcional */
  t?: number;
  inicio?: number;
  dur?: number;
  from?: 'izquierda' | 'arriba' | 'derecha';
  z?: number;
};

/** Tira de papel con texto de maquina de escribir (IBM Plex Mono). */
export const Etiqueta: React.FC<EtiquetaProps> = ({
  texto,
  lineas,
  x,
  y,
  size = 32,
  tono = 'negro',
  rot = 0,
  seed = 'etiqueta',
  t,
  inicio,
  dur = 0.5,
  from = 'izquierda',
  z,
}) => {
  const ls = lineas && lineas.length > 0 ? lineas : [texto ?? ''];
  const maxLen = Math.max(...ls.map((l) => l.length));
  const padX = Math.round(size * 1.08);
  const padY = Math.round(size * 0.46);
  const ancho = Math.ceil(padX * 2 + maxLen * size * 0.76);
  const alto = Math.ceil(padY * 2 + ls.length * size * 1.38);

  const p = t !== undefined && inicio !== undefined ? prog(t, inicio, dur) : 1;
  const dx = from === 'izquierda' ? lerp(-320, 0, p) : from === 'derecha' ? lerp(320, 0, p) : 0;
  const dy = from === 'arriba' ? lerp(-140, 0, p) : 0;
  const rotA = rot + (1 - p) * (from === 'derecha' ? -4 : 4);
  const op = clamp01(p * 4);

  return (
    <PapelRecortado
      x={x + dx}
      y={y + dy}
      w={ancho}
      h={alto}
      rot={rotA}
      tono={tono}
      textura="papel"
      seed={seed}
      muesca={false}
      sombra="media"
      opacidad={op}
      z={z}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: `${Math.max(0, padY - 4)}px ${Math.max(0, padX - 6)}px`,
          boxSizing: 'border-box',
        }}
      >
        {ls.map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: FUENTES.mono,
              fontWeight: 400,
              fontSize: size,
              lineHeight: 1.38,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: TONOS[tono].texto,
              whiteSpace: 'nowrap',
            }}
          >
            {l}
          </div>
        ))}
      </div>
    </PapelRecortado>
  );
};

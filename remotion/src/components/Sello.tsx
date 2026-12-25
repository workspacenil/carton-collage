import React from 'react';
import {clamp01, lerp, prog} from '../lib/bezier';
import {FUENTES} from '../lib/paleta';

export type SelloProps = {
  texto: string;
  /** esquina superior izquierda del sello en reposo */
  x: number;
  y: number;
  rot?: number;
  size?: number;
  color?: string;
  t?: number;
  inicio?: number;
  dur?: number;
  z?: number;
  opacidad?: number;
};

/** Sello de goma con doble marco; entra con golpe seco (stop-motion 14 fps). */
export const Sello: React.FC<SelloProps> = ({
  texto,
  x,
  y,
  rot = -6,
  size = 64,
  color = '#efede5',
  t,
  inicio,
  dur = 0.34,
  z,
  opacidad = 0.86,
}) => {
  const p = t !== undefined && inicio !== undefined ? prog(t, inicio, dur) : 1;
  const rotA = rot + (1 - p) * -9;
  const escala = lerp(1.55, 1, p);
  const op = opacidad * clamp01(p * 2.8);
  const borde = Math.max(4, Math.round(size * 0.065));
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: z,
        transform: `rotate(${rotA}deg) scale(${escala})`,
        transformOrigin: 'center center',
        opacity: op,
        color,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          border: `${borde}px solid ${color}`,
          padding: `${Math.round(size * 0.16)}px ${Math.round(size * 0.32)}px`,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            border: `2px solid ${color}`,
            padding: `${Math.round(size * 0.12)}px ${Math.round(size * 0.38)}px`,
            fontFamily: FUENTES.negra,
            fontSize: size,
            lineHeight: 1,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {texto}
        </div>
      </div>
    </div>
  );
};

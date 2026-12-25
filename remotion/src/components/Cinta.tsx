import React from 'react';
import {clamp01, lerp, prog} from '../lib/bezier';
import {CINTA_POLIGONO, hashSeed} from '../lib/random';

export type CintaProps = {
  /** centro de la cinta en px */
  x: number;
  y: number;
  w?: number;
  h?: number;
  rot?: number;
  seed?: string | number;
  opacidad?: number;
  z?: number;
  /** tiempo cuantizado a 14 fps para la entrada stop-motion */
  t?: number;
  inicio?: number;
  dur?: number;
};

/** Trozo de cinta adhesiva translucida con extremos rasgados. */
export const Cinta: React.FC<CintaProps> = ({
  x,
  y,
  w = 170,
  h = 54,
  rot = 0,
  seed = 'cinta',
  opacidad = 1,
  z,
  t,
  inicio,
  dur = 0.4,
}) => {
  const p = t !== undefined && inicio !== undefined ? prog(t, inicio, dur) : 1;
  const signo = hashSeed(seed) % 2 === 0 ? 1 : -1;
  const rotA = rot + (1 - p) * 12 * signo;
  const escala = lerp(1.35, 1, p);
  const op = opacidad * clamp01(p * 3.5);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rotA}deg) scale(${escala})`,
        transformOrigin: 'center center',
        opacity: op,
        zIndex: z,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.4))',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: CINTA_POLIGONO,
          backgroundColor: 'rgba(223,220,207,0.62)',
          backgroundImage:
            'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.05) 22%, rgba(0,0,0,0.06) 55%, rgba(255,255,255,0.14) 82%, rgba(0,0,0,0.05) 100%)',
        }}
      />
    </div>
  );
};

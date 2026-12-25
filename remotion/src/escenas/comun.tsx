import React from 'react';
import type {Escena} from '../data/schema';
import {clamp01, lerp, prog} from '../lib/bezier';
import {RITMO} from '../lib/ritmo';

export type EscenaProps = {e: Escena; tq: number; tf: number; esUltima: boolean};

/** Progreso de salida de escena (0..1) cuantizado a 14 fps. La ultima escena no sale. */
export const salida = (tq: number, e: Escena, esUltima: boolean) =>
  esUltima ? 0 : prog(tq, e.fin - RITMO.salida, RITMO.salida);

export const Grupo: React.FC<{
  dx?: number;
  dy?: number;
  rot?: number;
  op?: number;
  z?: number;
  children: React.ReactNode;
}> = ({dx = 0, dy = 0, rot = 0, op = 1, z, children}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
      opacity: op,
      zIndex: z,
      pointerEvents: 'none',
    }}
  >
    {children}
  </div>
);

/** Las fotos/recortes salen volando hacia la izquierda; los textos caen hacia abajo. */
export const salidaFoto = (p: number) => ({
  dx: lerp(0, -560, p),
  dy: lerp(0, 80, p),
  rot: lerp(0, -8, p),
  op: 1 - clamp01(p * 1.2),
});

export const salidaTexto = (p: number) => ({
  dx: lerp(0, 40, p),
  dy: lerp(0, 540, p),
  rot: lerp(0, 5, p),
  op: 1 - clamp01(p * 1.2),
});

/** El subrayado de la palabra clave arranca cuando la tarjeta esta aterrizando. */
export const subrayadoInicio = (e: Escena) => e.inicio + RITMO.tarjeta + RITMO.subrayado;

/** El resaltado salta en el instante en que Dani pronuncia la palabra. */
export const resalteInicio = (e: Escena) => e.palabraInicio;

export const textoDe = (e: Escena, k: string, def = ''): string => {
  const v = e[k];
  return typeof v === 'string' ? v : def;
};

export const lineasDe = (e: Escena, def: string[] = []): string[] =>
  Array.isArray(e.lineas) ? (e.lineas as string[]) : def;

export const listaDe = (e: Escena, k: string, def: string[] = []): string[] =>
  Array.isArray(e[k]) ? (e[k] as string[]) : def;

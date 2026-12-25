import React from 'react';
import {Img, staticFile} from 'remotion';
import {SOMBRAS, TONOS, type Tono} from '../lib/paleta';
import {PapelRecortado} from './PapelRecortado';

export type RecorteFotoProps = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  padding?: number;
  tono?: Tono;
  seed?: string | number;
  sombra?: keyof typeof SOMBRAS;
  ajuste?: 'cover' | 'contain';
  posicion?: string;
  opacidad?: number;
  z?: number;
  children?: React.ReactNode;
};

/** Foto de archivo enmarcada en un trozo de papel recortado con tijera (marco visible). */
export const RecorteFoto: React.FC<RecorteFotoProps> = ({
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  padding = 16,
  tono = 'blanco',
  seed = 'foto',
  sombra = 'alta',
  ajuste = 'cover',
  posicion = 'center',
  opacidad = 1,
  z,
  children,
}) => {
  const iw = w - padding * 2;
  const ih = h - padding * 2;
  return (
    <PapelRecortado
      x={x}
      y={y}
      w={w}
      h={h}
      rot={rot}
      tono={tono}
      textura="papel"
      seed={seed}
      muesca
      sombra={sombra}
      opacidad={opacidad}
      z={z}
    >
      <div
        style={{
          position: 'absolute',
          left: padding,
          top: padding,
          width: iw,
          height: ih,
          overflow: 'hidden',
          backgroundColor: '#111110',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: ajuste,
            objectPosition: posicion,
            display: 'block',
            filter: 'contrast(1.03)',
          }}
        />
      </div>
      {children}
    </PapelRecortado>
  );
};

export type RecorteCutoutProps = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  opacidad?: number;
  z?: number;
  /** borde claro de 1,5 px (como si quedara papel blanco en el canto del recorte) */
  borde?: boolean;
  sombra?: keyof typeof SOMBRAS;
  ajuste?: 'contain' | 'cover';
  children?: React.ReactNode;
};

/** Recorte con transparencia (PNG con alfa): astronautas, modulos, luna... */
export const RecorteCutout: React.FC<RecorteCutoutProps> = ({
  src,
  x,
  y,
  w,
  h,
  rot = 0,
  opacidad = 1,
  z,
  borde = true,
  sombra = 'alta',
  ajuste = 'contain',
  children,
}) => {
  const filtro = borde
    ? `drop-shadow(1.6px 1.8px 0 rgba(238,236,226,0.9)) ${SOMBRAS[sombra]}`
    : SOMBRAS[sombra];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg)`,
        opacity: opacidad,
        zIndex: z,
        filter: filtro,
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: ajuste, display: 'block'}}
      />
      {children}
    </div>
  );
};

/** Texto manuscrito (Permanent Marker) sobre el tablero. */
export const AnotacionMano: React.FC<{
  texto: string;
  x: number;
  y: number;
  size?: number;
  rot?: number;
  color?: string;
  opacidad?: number;
  z?: number;
}> = ({texto, x, y, size = 72, rot = -6, color = TONOS.blanco.texto, opacidad = 1, z}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg)`,
        transformOrigin: 'left center',
        fontFamily: "'Permanent Marker', cursive",
        fontSize: size,
        lineHeight: 1,
        color,
        opacity: opacidad,
        whiteSpace: 'nowrap',
        zIndex: z,
        filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.35))',
      }}
    >
      {texto}
    </div>
  );
};

import React, {useMemo} from 'react';
import {staticFile} from 'remotion';
import {SOMBRAS, TEXTURAS, TONOS, type Tono} from '../lib/paleta';
import {poligonoCirculo, poligonoRecorte} from '../lib/random';

export type PapelProps = {
  /** posicion final en px dentro del frame (1920x1080 en horizontal, 1080x1920 en vertical) */
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  tono?: Tono;
  textura?: 'papel' | 'carton' | 'ninguna';
  seed?: string | number;
  /** clip-path polygon() a medida; si no se pasa se genera un corte de tijera */
  poligono?: string;
  circulo?: boolean;
  muesca?: boolean;
  canto?: boolean;
  sombra?: keyof typeof SOMBRAS;
  opacidad?: number;
  z?: number;
  children?: React.ReactNode;
  estiloCara?: React.CSSProperties;
};

/**
 * Pieza de papel/carton recortada con tijeras:
 *  - capa "canto" desplazada 3-4 px (grosor del papel)
 *  - capa "cara" con textura + tintado en multiply/overlay
 *  - sombra interior para dar volumen al borde cortado
 *  - children sin recortar (el contenido va dentro con padding)
 */
export const PapelRecortado: React.FC<PapelProps> = ({
  x,
  y,
  w,
  h,
  rot = 0,
  tono = 'blanco',
  textura,
  seed = 'papel',
  poligono,
  circulo = false,
  muesca = true,
  canto = true,
  sombra = 'alta',
  opacidad = 1,
  z,
  children,
  estiloCara,
}) => {
  const texturaFinal = textura ?? (tono === 'carton' ? 'carton' : 'papel');
  const clip = useMemo(() => {
    if (poligono) return poligono;
    if (circulo) return poligonoCirculo(seed);
    return poligonoRecorte(seed, {muesca});
  }, [poligono, circulo, seed, muesca]);
  const t = TONOS[tono];
  const tex =
    texturaFinal === 'ninguna' ? undefined : `url(${staticFile(TEXTURAS[texturaFinal])})`;
  const texSize = texturaFinal === 'carton' ? '900px 900px' : '700px 700px';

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
        filter: SOMBRAS[sombra],
        zIndex: z,
        pointerEvents: 'none',
      }}
    >
      {canto ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: clip,
            backgroundColor: t.canto,
            transform: 'translate(3.5px, 4.5px)',
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: clip,
          backgroundColor: t.fondo,
          backgroundImage: tex,
          backgroundBlendMode: tex ? t.mezcla : undefined,
          backgroundSize: texSize,
          backgroundPosition: 'center',
          backgroundRepeat: 'repeat',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: clip,
          boxShadow: 'inset 0 0 56px rgba(0,0,0,0.22), inset 0 0 2px rgba(0,0,0,0.55)',
        }}
      />
      <div style={{position: 'absolute', inset: 0, ...estiloCara}}>{children}</div>
    </div>
  );
};

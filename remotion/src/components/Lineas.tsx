import React from 'react';
import {FUENTES} from '../lib/paleta';
import {PalabraClave} from './PalabraClave';

const RE_CLAVE = /(\{[^}]+\})/g;

export type LineasProps = {
  lineas: string[];
  tFluido: number;
  inicioSubrayado: number;
  inicioResalte: number;
  fontSize: number;
  heroSize?: number;
  fontSizeInline?: number;
  maxHeroWidth?: number;
  lineHeight?: number;
  /** interlineado de la linea que contiene la palabra clave en linea */
  lineHeightInline?: number;
  color?: string;
  /** credito pequeno en mono al pie de la tarjeta */
  pie?: string;
  estilo?: React.CSSProperties;
};

/**
 * Pinta las lineas de una tarjeta. La palabra clave se escribe entre llaves:
 *   "{OXÍGENO}"            -> linea protagonista, tamanio heroe calculado para caber
 *   "pero volvió a {CASA}." -> palabra clave en linea, en Archivo Black y subrayada
 */
export const Lineas: React.FC<LineasProps> = ({
  lineas,
  tFluido,
  inicioSubrayado,
  inicioResalte,
  fontSize,
  heroSize = 200,
  fontSizeInline,
  maxHeroWidth = 848,
  lineHeight = 1.04,
  lineHeightInline = 1.08,
  color = '#121211',
  pie,
  estilo,
}) => {
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', ...estilo}}>
      {lineas.map((linea, i) => {
        const hero = linea.match(/^\{([^}]+)\}$/);
        if (hero) {
          const pal = hero[1];
          // Archivo Black: ~0.745 em por caracter de media (medido con PIL). Si no cabe, baja.
          const size = Math.min(heroSize, Math.floor(maxHeroWidth / (pal.length * 0.745)));
          return (
            <div
              key={i}
              style={{
                fontSize: size,
                height: size * 1.22,
                margin: `${size * 0.02}px 0 ${size * 0.035}px 0`,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <PalabraClave
                palabra={pal}
                hero
                tFluido={tFluido}
                inicioSubrayado={inicioSubrayado}
                inicioResalte={inicioResalte}
                fontSize={size}
                colorTexto={color}
              />
            </div>
          );
        }
        const partes = linea.split(RE_CLAVE).filter((p) => p.length > 0);
        const tieneInline = partes.some((p) => /^\{[^}]+\}$/.test(p));
        const sizeLinea = tieneInline ? Math.max(fontSize, fontSizeInline ?? fontSize) : fontSize;
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              flexWrap: 'nowrap',
              fontFamily: FUENTES.estrecha,
              fontWeight: 700,
              fontSize: sizeLinea,
              lineHeight: tieneInline ? lineHeightInline : lineHeight,
              letterSpacing: '-0.005em',
              color,
              whiteSpace: 'nowrap',
            }}
          >
            {partes.map((p, j) => {
              const k = p.match(/^\{([^}]+)\}$/);
              if (k) {
                const pal = k[1];
                return (
                  <PalabraClave
                    key={j}
                    palabra={pal}
                    tFluido={tFluido}
                    inicioSubrayado={inicioSubrayado}
                    inicioResalte={inicioResalte}
                    fontSize={sizeLinea * 1.04}
                    colorTexto={color}
                  />
                );
              }
              return (
                <span key={j} style={{whiteSpace: 'pre'}}>
                  {p}
                </span>
              );
            })}
          </div>
        );
      })}
      {pie ? (
        <div
          style={{
            fontFamily: FUENTES.mono,
            fontWeight: 400,
            fontSize: 22,
            lineHeight: 1.2,
            letterSpacing: '0.085em',
            textTransform: 'uppercase',
            color: 'rgba(18,18,17,0.58)',
            marginTop: 18,
            whiteSpace: 'nowrap',
          }}
        >
          {pie}
        </div>
      ) : null}
    </div>
  );
};

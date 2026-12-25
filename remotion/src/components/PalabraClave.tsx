import React from 'react';
import {prog} from '../lib/bezier';
import {FUENTES, PAPEL_CLARO, TINTA} from '../lib/paleta';

export type PalabraClaveProps = {
  palabra: string;
  /** tiempo fluido (30 fps): el subrayado y el resaltado son tinta/luz, no papel */
  tFluido: number;
  inicioSubrayado: number;
  /** instante (global) en que Dani dice la palabra: aqui salta el resaltado */
  inicioResalte: number;
  fontSize: number;
  hero?: boolean;
  colorTexto?: string;
  colorBarra?: string;
  colorSobreBarra?: string;
  colorSubrayado?: string;
};

/**
 * Palabra clave del estilo:
 *  1) SIEMPRE subrayada en el papel con un trazo de tinta de doble pasada
 *     (se dibuja mientras la tarjeta aterriza y ya no se va).
 *  2) En el momento exacto en que se pronuncia, una barra de tinta la resalta
 *     de izquierda a derecha (easing carton) y el texto se invierte a color papel,
 *     con un pequeno golpe de escala.
 *
 * Ambas animaciones usan tiempo fluido (30 fps) y cubic-bezier(0.82, 0, 0.3, 1);
 * el papel que la contiene si se mueve a 14 fps.
 */
export const PalabraClave: React.FC<PalabraClaveProps> = ({
  palabra,
  tFluido,
  inicioSubrayado,
  inicioResalte,
  fontSize,
  hero = false,
  colorTexto = '#121211',
  colorBarra = TINTA,
  colorSobreBarra = PAPEL_CLARO,
  colorSubrayado = TINTA,
}) => {
  const pSub = prog(tFluido, inicioSubrayado, 0.5);
  const pHi = prog(tFluido, inicioResalte - 0.02, 0.4);
  const pGolpe = prog(tFluido, inicioResalte - 0.02, 0.62);
  const escala = 1 + 0.045 * Math.sin(Math.PI * pGolpe);
  const clipDerecha = Math.max(0, (1 - pHi) * 100);
  const g1 = Math.max(5, fontSize * 0.058);
  const g2 = Math.max(2.6, fontSize * 0.026);
  const trazoSub = 1 - pSub;

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: FUENTES.negra,
        fontWeight: 400,
        lineHeight: 0.98,
        letterSpacing: '-0.005em',
        paddingBottom: '0.20em',
        transform: `scale(${escala})`,
        transformOrigin: '50% 58%',
        whiteSpace: 'nowrap',
        verticalAlign: 'baseline',
        textShadow: hero ? '0 0.012em 0 rgba(0,0,0,0.16)' : undefined,
      }}
    >
      {/* barra resaltadora (detras del texto) */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: '-0.055em',
          right: '-0.055em',
          top: '0.085em',
          bottom: '0.30em',
          backgroundColor: colorBarra,
          clipPath:
            'polygon(0% 9%, 1.2% 0%, 98.6% 3%, 100% 16%, 99.2% 92%, 97.8% 100%, 1.5% 96%, 0% 84%)',
          transformOrigin: 'left center',
          transform: `scaleX(${pHi}) skewX(-0.5deg)`,
          opacity: pHi > 0.001 ? 1 : 0,
          zIndex: 0,
        }}
      />
      {/* texto base */}
      <span style={{position: 'relative', zIndex: 1, color: colorTexto}}>{palabra}</span>
      {/* copia en color papel que se revela a la vez que la barra */}
      <span
        aria-hidden
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          zIndex: 2,
          color: colorSobreBarra,
          clipPath: `inset(-12% ${clipDerecha}% -14% -4%)`,
          pointerEvents: 'none',
          opacity: pHi > 0.001 ? 1 : 0,
        }}
      >
        {palabra}
      </span>
      {/* subrayado de tinta: doble pasada, siempre presente */}
      <svg
        viewBox="0 0 600 44"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: '-4%',
          width: '108%',
          bottom: '-0.005em',
          height: '0.17em',
          zIndex: 3,
          overflow: 'visible',
        }}
      >
        <path
          d="M 10 24 C 90 12, 160 30, 240 20 S 380 12, 452 23 S 545 17, 593 15"
          fill="none"
          stroke={colorSubrayado}
          strokeWidth={g1}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={trazoSub}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 18 34 C 130 26, 270 37, 392 29 S 520 26, 588 27"
          fill="none"
          stroke={colorSubrayado}
          strokeWidth={g2}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={trazoSub}
          opacity={0.85}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
};

import React, {useMemo} from 'react';
import {clamp01, lerp, prog} from '../lib/bezier';
import {FUENTES, TONOS, type Tono} from '../lib/paleta';
import {rng} from '../lib/random';
import {RITMO} from '../lib/ritmo';
import {PapelRecortado} from './PapelRecortado';

type Chip = {
  ch: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotFinal: number;
  rotIn: number;
  dxIn: number;
  dyIn: number;
  tono: Tono;
  i: number;
};

export type LetrasRecorteProps = {
  texto: string;
  x: number;
  y: number;
  /** tiempo cuantizado 14 fps */
  t: number;
  inicio: number;
  fontSize?: number;
  tonos?: Tono[];
  z?: number;
};

/**
 * Titular con letras recortadas una a una (estilo nota de rescate), cada una en su
 * trocito de papel con tono distinto y cayendo en cascada a 14 fps.
 */
export const LetrasRecorte: React.FC<LetrasRecorteProps> = ({
  texto,
  x,
  y,
  t,
  inicio,
  fontSize = 142,
  tonos = ['blanco', 'carbon', 'hueso', 'blanco', 'negro', 'gris', 'blanco'],
  z,
}) => {
  const chips = useMemo<Chip[]>(() => {
    const r = rng('letras-' + texto);
    const arr: Chip[] = [];
    let cursor = 0;
    let idx = 0;
    for (const ch of texto) {
      if (ch === ' ') {
        cursor += fontSize * 0.32;
        continue;
      }
      const w = fontSize * (0.74 + r() * 0.08);
      const h = Math.ceil(fontSize * 1.07);
      const rotFinal = (r() * 2 - 1) * 3.4;
      const rotIn = (r() * 2 - 1) * 14 + (r() > 0.5 ? 9 : -9);
      const dyIn = -110 - r() * 130;
      const dxIn = (r() * 2 - 1) * 34;
      arr.push({
        ch,
        x: cursor,
        y: (r() * 2 - 1) * 7,
        w,
        h,
        rotFinal,
        rotIn,
        dxIn,
        dyIn,
        tono: tonos[idx % tonos.length],
        i: idx,
      });
      cursor += w + fontSize * 0.03;
      idx++;
    }
    return arr;
  }, [texto, fontSize, tonos]);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: chips.reduce((m, c) => Math.max(m, c.x + c.w), 0),
        height: Math.ceil(fontSize * 1.25),
        zIndex: z,
      }}
    >
      {chips.map((c) => {
        const p = prog(t, inicio + c.i * RITMO.tituloLetra, 0.56);
        const op = clamp01(p * 3.6);
        return (
          <PapelRecortado
            key={c.i}
            x={c.x + c.dxIn * (1 - p)}
            y={c.y + c.dyIn * (1 - p)}
            w={c.w}
            h={c.h}
            rot={c.rotFinal + c.rotIn * (1 - p)}
            tono={c.tono}
            textura="papel"
            seed={`letra-${texto}-${c.i}`}
            muesca
            sombra="alta"
            canto
            opacidad={op}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FUENTES.negra,
                fontSize,
                lineHeight: 1,
                color: TONOS[c.tono].texto,
                paddingBottom: '0.02em',
              }}
            >
              {c.ch}
            </div>
          </PapelRecortado>
        );
      })}
    </div>
  );
};

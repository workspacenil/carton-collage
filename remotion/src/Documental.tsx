import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FondoCarton} from './components/FondoCarton';
import {Grano} from './components/Grano';
import type {Escena, Timing, Variante} from './data/schema';
import {EscenaCierre} from './escenas/EscenaCierre';
import {EscenaLuna} from './escenas/EscenaLuna';
import {EscenaModulo} from './escenas/EscenaModulo';
import {EscenaPortada} from './escenas/EscenaPortada';
import type {EscenaProps} from './escenas/comun';
import {EscenaCierreH} from './escenas/h/EscenaCierreH';
import {EscenaLunaH} from './escenas/h/EscenaLunaH';
import {EscenaModuloH} from './escenas/h/EscenaModuloH';
import {EscenaPortadaH} from './escenas/h/EscenaPortadaH';
import {clamp01, suave} from './lib/bezier';
import {cargarFuentes} from './lib/fonts';
import {RITMO} from './lib/ritmo';
import {tiempoPapel} from './lib/timing';

/** Variantes verticales (1080x1920). */
const VARIANTES: Record<Variante, React.ComponentType<EscenaProps>> = {
  portada: EscenaPortada,
  modulo: EscenaModulo,
  luna: EscenaLuna,
  cierre: EscenaCierre,
};

/** Variantes horizontales (1920x1080). Se eligen segun la orientacion del frame. */
const VARIANTES_H: Record<Variante, React.ComponentType<EscenaProps>> = {
  portada: EscenaPortadaH,
  modulo: EscenaModuloH,
  luna: EscenaLunaH,
  cierre: EscenaCierreH,
};

type EventoSonido = {src: string; at: number; vol: number};

/** Efectos de papel/carton sincronizados con el mismo RITMO que usan las escenas. */
const Sonidos: React.FC<{escenas: Escena[]; fps: number}> = ({escenas, fps}) => {
  const eventos: EventoSonido[] = [];
  escenas.forEach((e, idx) => {
    const i = e.inicio;
    const ultima = idx === escenas.length - 1;
    eventos.push({src: 'sfx/golpe.wav', at: i + RITMO.foto, vol: 0.3});
    eventos.push({src: 'sfx/cinta.wav', at: i + RITMO.cinta, vol: 0.16});
    eventos.push({src: 'sfx/golpe.wav', at: i + RITMO.tarjeta, vol: 0.26});
    eventos.push({src: 'sfx/golpe.wav', at: i + 0.8, vol: 0.14});
    if (e.sello) eventos.push({src: 'sfx/sello.wav', at: i + RITMO.sello, vol: 0.28});
    if (!ultima) eventos.push({src: 'sfx/roce.wav', at: e.fin - RITMO.salida - 0.02, vol: 0.2});
    if (e.variante === 'portada') {
      for (let k = 0; k < 4; k++) {
        eventos.push({src: 'sfx/roce.wav', at: i + RITMO.titulo + k * 0.11, vol: 0.07});
      }
    }
  });
  return (
    <>
      {eventos
        .filter((ev) => ev.at >= 0)
        .map((ev, k) => (
          <Sequence key={'sfx-' + k} from={Math.round(ev.at * fps)} layout="none">
            <Audio src={staticFile(ev.src)} volume={ev.vol} />
          </Sequence>
        ))}
    </>
  );
};

/**
 * Composicion principal: fondo de carton + escena activa + grano de film + voces + SFX.
 * - Los papeles usan tq (14 fps) dentro de cada escena.
 * - La camara (zoom lento + respiracion) y el grano usan tiempo fluido (30 fps).
 * - Si el frame es apaisado (width > height) usa las escenas horizontales 1920x1080;
 *   si es vertical, las de 1080x1920. El audio y los tiempos son los mismos.
 */
export const Documental: React.FC<{timing: Timing}> = ({timing}) => {
  cargarFuentes();
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const esHorizontal = width > height;
  const tf = frame / fps;
  const tq = tiempoPapel(tf);
  const dur = timing.duracion;

  // Camara suave: push-in del 5% + vaiven casi imperceptible (nada de escalones aqui)
  const p = clamp01(tf / dur);
  const zoom = 1.02 + 0.05 * suave(p);
  const sx = Math.sin(tf * 0.83) * 3.2 + Math.sin(tf * 0.31 + 1.7) * 2.2;
  const sy = Math.cos(tf * 0.71 + 0.4) * 2.6;
  const rot = Math.sin(tf * 0.47 + 0.2) * 0.1;

  const escenas = timing.escenas;
  const idxActiva = Math.max(
    0,
    escenas.findIndex((_, k) => (k === escenas.length - 1 ? true : tf < escenas[k + 1].inicio)),
  );
  const activa = escenas[idxActiva];
  const mapa = esHorizontal ? VARIANTES_H : VARIANTES;
  const Comp = mapa[activa.variante] ?? (esHorizontal ? EscenaPortadaH : EscenaPortada);

  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b0a', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${sx}px, ${sy}px) scale(${zoom}) rotate(${rot}deg)`,
          transformOrigin: '50% 48%',
        }}
      >
        <FondoCarton />
        <AbsoluteFill>
          <Comp e={activa} tq={tq} tf={tf} esUltima={idxActiva === escenas.length - 1} />
        </AbsoluteFill>
      </div>

      <Grano />

      {escenas.map((e) => (
        <Sequence key={'voz-' + e.id} from={Math.max(0, Math.round(e.vozInicio * fps))} layout="none">
          <Audio src={staticFile(e.audio)} volume={1} />
        </Sequence>
      ))}
      <Sonidos escenas={escenas} fps={fps} />
    </AbsoluteFill>
  );
};

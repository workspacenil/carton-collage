import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Los papeles se mueven a 14 fps (sensacion stop-motion), aunque el video se renderice
 * a 30 fps. Todo lo que sea "papel, cinta, sello, letra recortada" usa tq (tiempo
 * cuantizado a 14 Hz). Lo que es camara, grano, subrayado de tinta y barra de
 * resaltado usa tf (tiempo fluido, 30 fps) para que el resultado sea suave.
 */
export const FPS_PAPEL = 14;

export const tiempoPapel = (t: number) => Math.floor(t * FPS_PAPEL + 1e-6) / FPS_PAPEL;

export const useTiempoFluido = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

export const useTiempoPapel = () => tiempoPapel(useTiempoFluido());

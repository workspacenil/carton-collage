import {clamp01, lerp} from '../../lib/bezier';

/** Salidas de escena para el formato horizontal 1920x1080 (mismo easing que el vertical). */

/** Las fotos/recortes salen volando hacia la izquierda (recorrido mas largo en 16:9). */
export const salidaFotoH = (p: number) => ({
  dx: lerp(0, -1000, p),
  dy: lerp(0, 70, p),
  rot: lerp(0, -7, p),
  op: 1 - clamp01(p * 1.2),
});

/** Los textos caen hacia abajo. */
export const salidaTextoH = (p: number) => ({
  dx: lerp(0, 30, p),
  dy: lerp(0, 640, p),
  rot: lerp(0, 4, p),
  op: 1 - clamp01(p * 1.2),
});

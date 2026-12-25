/**
 * Easing del estilo: cubic-bezier(0.82, 0, 0.3, 1).
 *
 * Analisis de la curva (x = tiempo normalizado, y = progreso; ver references/analisis-easing.md):
 *   x=0.00 -> y=0.000
 *   x=0.10 -> y=0.006   (el primer 10% del tiempo solo recorre el 0,6%: anticipacion)
 *   x=0.25 -> y=0.043
 *   x=0.50 -> y=0.338
 *   x=0.60 -> y=0.708   (pendiente maxima ~4,2 en x~0.55)
 *   x=0.70 -> y=0.890   (el 89% del recorrido ya esta hecho en el 70% del tiempo)
 *   x=0.90 -> y=0.992
 *   x=1.00 -> y=1.000
 * Sensacion: pausa inicial, aceleracion fuerte y frenada seca. Ideal para "golpes"
 * de carton (aterrizaje) y para barras de resaltado. No sirve para loops ni para
 * movimientos continuos: para la camara usamos una curva suave aparte.
 */
export type Curva = [number, number, number, number];

export const CURVA_CARTON: Curva = [0.82, 0, 0.3, 1];

const A = (a1: number, a2: number) => 1 - 3 * a2 + 3 * a1;
const B = (a1: number, a2: number) => 3 * a2 - 6 * a1;
const C = (a1: number) => 3 * a1;

const calc = (t: number, a1: number, a2: number) => ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
const pendiente = (t: number, a1: number, a2: number) => 3 * A(a1, a2) * t * t + 2 * B(a1, a2) * t + C(a1);

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number {
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    // Newton-Raphson
    let t = x;
    for (let i = 0; i < 8; i++) {
      const v = calc(t, x1, x2) - x;
      if (Math.abs(v) < 1e-6) return calc(t, y1, y2);
      const d = pendiente(t, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      t -= v / d;
    }
    // Biseccion (robusta)
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 28; i++) {
      const v = calc(t, x1, x2);
      if (Math.abs(v - x) < 1e-6) break;
      if (x > v) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return calc(t, y1, y2);
  };
}

export const easeCarton = cubicBezier(...CURVA_CARTON);

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Progreso 0..1 con easing carton entre start y start+dur (tiempo en segundos). */
export const prog = (t: number, start: number, dur: number, ease: (x: number) => number = easeCarton) =>
  ease(clamp01((t - start) / Math.max(1e-6, dur)));

/** Suavizado suave para camara y trazos continuos (sin frenada seca). */
export const suave = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

/** Generadores deterministas de cortes de tijera (poligonos irregulares). */

export function hashSeed(seed: string | number): number {
  const s = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rng(seed: string | number): () => number {
  return mulberry32(hashSeed(seed));
}

export type LadoMuesca = 'top' | 'right' | 'bottom' | 'left';

export type OpcionesRecorte = {
  /** puntos interiores por lado (2-4) */
  n?: number;
  /** desvio maximo perpendicular en % (0.2-0.9) */
  amp?: number;
  /** muesca de tijera (un pico hacia dentro) */
  muesca?: boolean;
  /** lado de la muesca; si no se indica, se elige al azar */
  ladoMuesca?: LadoMuesca;
  /** recorte de esquinas en % (0.3-1.6): ninguna esquina es un angulo recto perfecto */
  esquina?: number;
};

const fmt = (v: number) => `${v.toFixed(2)}%`;

/**
 * Devuelve un clip-path polygon() que imita un rectangulo cortado a tijera:
 * lados casi rectos con pequenos quiebros, esquinas mordidas y, opcionalmente,
 * una muesca (el tipico corte que se pasa un poco).
 */
export function poligonoRecorte(seed: string | number, opts: OpcionesRecorte = {}): string {
  const r = rng(seed);
  const n = Math.max(1, opts.n ?? 2);
  const amp = opts.amp ?? 0.42;
  const esquina = opts.esquina ?? 0.9;
  const lados: LadoMuesca[] = ['top', 'right', 'bottom', 'left'];
  const ladoMuesca = opts.muesca ? opts.ladoMuesca ?? lados[Math.floor(r() * 4)] : null;
  const muescaPos = 0.42 + r() * 0.26;
  const muescaAncho = 0.035 + r() * 0.012;
  const muescaFondo = 1.4 + r() * 0.9;

  const pts: [number, number][] = [];
  // esquinas: cada una se recorta un poco distinto (x e y por separado)
  const cTL: [number, number] = [esquina * (0.3 + r() * 0.7), esquina * (0.3 + r() * 0.7)];
  const cTR: [number, number] = [100 - esquina * (0.3 + r() * 0.7), esquina * (0.3 + r() * 0.7)];
  const cBR: [number, number] = [100 - esquina * (0.3 + r() * 0.7), 100 - esquina * (0.3 + r() * 0.7)];
  const cBL: [number, number] = [esquina * (0.3 + r() * 0.7), 100 - esquina * (0.3 + r() * 0.7)];

  // helper: inserta los puntos interiores de un lado
  const jitter = () => (r() * 2 - 1) * amp;
  const recorrer = (
    a: [number, number],
    b: [number, number],
    lado: LadoMuesca,
    punto: (t: number) => [number, number],
  ) => {
    const ts: number[] = [];
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1) + (r() * 2 - 1) * (0.35 / (n + 1));
      ts.push(t);
    }
    const conMuesca = ladoMuesca === lado;
    if (conMuesca) {
      ts.push(muescaPos - muescaAncho);
      ts.push(muescaPos);
      ts.push(muescaPos + muescaAncho);
    }
    ts.sort((x, y) => x - y);
    for (const t of ts) {
      let [x, y] = punto(t);
      // desplazamiento perpendicular al lado
      if (lado === 'top') y += jitter();
      else if (lado === 'bottom') y -= jitter();
      else if (lado === 'left') x += jitter();
      else x -= jitter();
      // muesca hacia dentro
      if (conMuesca && Math.abs(t - muescaPos) < 1e-6) {
        if (lado === 'top') y += muescaFondo;
        else if (lado === 'bottom') y -= muescaFondo;
        else if (lado === 'left') x += muescaFondo;
        else x -= muescaFondo;
      }
      pts.push([x, y]);
    }
    void a;
    void b;
  };

  pts.push(cTL);
  recorrer(cTL, cTR, 'top', (t) => [cTL[0] + (cTR[0] - cTL[0]) * t, cTL[1] + (cTR[1] - cTL[1]) * t]);
  pts.push(cTR);
  recorrer(cTR, cBR, 'right', (t) => [cTR[0] + (cBR[0] - cTR[0]) * t, cTR[1] + (cBR[1] - cTR[1]) * t]);
  pts.push(cBR);
  recorrer(cBR, cBL, 'bottom', (t) => [cBR[0] + (cBL[0] - cBR[0]) * t, cBR[1] + (cBL[1] - cBR[1]) * t]);
  pts.push(cBL);
  recorrer(cBL, cTL, 'left', (t) => [cBL[0] + (cTL[0] - cBL[0]) * t, cBL[1] + (cTL[1] - cBL[1]) * t]);

  return `polygon(${pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(', ')})`;
}

/** Poligono casi circular con borde de tijera (para lunas y discos de carton). */
export function poligonoCirculo(seed: string | number, n = 56, amp = 0.5): string {
  const r = rng(seed);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const radio = 50 - r() * amp;
    pts.push(fmt(50 + radio * Math.cos(a)) + ' ' + fmt(50 + radio * Math.sin(a)));
  }
  return `polygon(${pts.join(', ')})`;
}

/** Puntos de cinta adhesiva con extremos rasgados. */
export const CINTA_POLIGONO =
  'polygon(0% 14%, 4% 2%, 8% 16%, 12% 4%, 90% 10%, 96% 0%, 100% 20%, 95% 44%, 100% 72%, 95% 96%, 10% 88%, 5% 100%, 0% 78%, 4% 50%)';

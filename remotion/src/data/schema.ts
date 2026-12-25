export type Variante = 'portada' | 'modulo' | 'luna' | 'cierre';

export type Escena = {
  id: string;
  variante: Variante;
  audio: string;
  narracion?: string;
  /** segundos globales del video (rellenados por scripts/build_timing.py) */
  inicio: number;
  fin: number;
  vozInicio: number;
  duracionVoz?: number;
  palabra: string;
  palabraInicio: number;
  palabraFin: number;
  /** NOTA: palabraInicio y palabraFin YA estan en tiempo global del video (no del chunk). */
  palabraInicioGlobal?: number;
  palabraFinGlobal?: number;
  kicker?: string;
  lineas?: string[];
  titulo?: string;
  caption?: string;
  foto?: string;
  fotoApoyo?: string;
  etiqueta?: string[];
  anotacion?: string;
  sello?: string;
  [k: string]: unknown;
};

export type Timing = {
  id: string;
  titulo: string;
  fps: number;
  ancho: number;
  alto: number;
  duracion: number;
  escenas: Escena[];
};

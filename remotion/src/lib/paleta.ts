export const FUENTES = {
  negra: "'Archivo Black', Impact, sans-serif",
  estrecha: "'Archivo Narrow', 'Arial Narrow', sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
  mano: "'Permanent Marker', cursive",
} as const;

export type Tono = 'blanco' | 'hueso' | 'gris' | 'carton' | 'carbon' | 'negro';

export const TONOS: Record<
  Tono,
  {fondo: string; mezcla: 'multiply' | 'overlay' | 'soft-light'; texto: string; canto: string}
> = {
  blanco: {fondo: '#f4f2ea', mezcla: 'multiply', texto: '#121211', canto: '#ffffff'},
  hueso: {fondo: '#e0ded4', mezcla: 'multiply', texto: '#121211', canto: '#f6f5ee'},
  gris: {fondo: '#b4b4ae', mezcla: 'multiply', texto: '#0e0e0d', canto: '#dcdcd5'},
  carton: {fondo: '#9d9c95', mezcla: 'multiply', texto: '#0e0e0d', canto: '#c9c8bf'},
  carbon: {fondo: '#232321', mezcla: 'overlay', texto: '#efede5', canto: '#4b4b48'},
  negro: {fondo: '#0f0f0e', mezcla: 'overlay', texto: '#f1efe7', canto: '#3a3a37'},
};

export const SOMBRAS = {
  alta: 'drop-shadow(0 26px 24px rgba(0,0,0,0.55)) drop-shadow(0 4px 3px rgba(0,0,0,0.5))',
  media: 'drop-shadow(0 16px 15px rgba(0,0,0,0.5)) drop-shadow(0 3px 2px rgba(0,0,0,0.45))',
  baja: 'drop-shadow(0 8px 8px rgba(0,0,0,0.45))',
  ninguna: 'none',
} as const;

export const TEXTURAS = {
  papel: 'textures/papel.png',
  carton: 'textures/carton.png',
  grano1: 'textures/grano_1.png',
  grano2: 'textures/grano_2.png',
} as const;

/** Colores de tinta y papel para la palabra clave. */
export const TINTA = '#131312';
export const PAPEL_CLARO = '#f3f1e9';

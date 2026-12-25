/**
 * Ritmo comun de todas las escenas (segundos, relativos al inicio visual de la escena).
 * La voz de cada escena empieza en inicio + pre_roll (0.45 s): los papeles ya estan
 * cayendo cuando entra la narracion.
 */
export const RITMO = {
  titulo: 0.1,
  tituloLetra: 0.055,
  foto: 0.1,
  fotoDur: 0.72,
  etiqueta: 0.24,
  etiquetaDur: 0.5,
  cinta: 0.42,
  cintaDur: 0.4,
  tarjeta: 0.36,
  tarjetaDur: 0.78,
  subrayado: 0.08,
  subrayadoDur: 0.5,
  sello: 1.0,
  selloDur: 0.34,
  salida: 0.46,
  golpeResalte: 0.62,
} as const;

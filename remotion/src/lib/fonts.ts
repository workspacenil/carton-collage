import {continueRender, delayRender, staticFile} from 'remotion';

type Def = {family: string; file: string; weight: string};

const DEFS: Def[] = [
  {family: 'Archivo Black', file: 'fonts/ArchivoBlack-Regular.ttf', weight: '400'},
  {family: 'Archivo Narrow', file: 'fonts/ArchivoNarrow.ttf', weight: '100 900'},
  {family: 'IBM Plex Mono', file: 'fonts/IBMPlexMono-Medium.ttf', weight: '400'},
  {family: 'Permanent Marker', file: 'fonts/PermanentMarker-Regular.ttf', weight: '400'},
];

let iniciado = false;

/** Carga las fuentes locales (OFL) una sola vez por pestana; Remotion espera con delayRender. */
export function cargarFuentes(): void {
  if (iniciado || typeof document === 'undefined') return;
  iniciado = true;
  const handle = delayRender('Cargando fuentes carton-collage');
  Promise.all(
    DEFS.map(async (d) => {
      const ff = new FontFace(d.family, `url(${staticFile(d.file)}) format('truetype')`, {
        weight: d.weight,
        style: 'normal',
      });
      await ff.load();
      document.fonts.add(ff);
    }),
  )
    .then(() => {
      // segundo cinturon: esperar a que el motor de fuentes las tenga listas
      return document.fonts.ready;
    })
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Error cargando fuentes:', err);
      continueRender(handle);
    });
}

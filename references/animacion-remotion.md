# Animación en Remotion: 14 fps para el papel, 30 fps para la cámara

Plantilla en `remotion/` (Remotion 4, React 19, TypeScript). Composición `BocetoApolo13`
(1080×1920, 30 fps, duración calculada por `build_timing.py`).

## 1. Los dos relojes

```ts
// remotion/src/lib/timing.ts
export const FPS_PAPEL = 14;
export const tiempoPapel = (t: number) => Math.floor(t * 14 + 1e-6) / 14;
```

- `tq = tiempoPapel(tf)` — **14 fps**: todo lo que es papel, cartón, cinta, sello, letra recortada.
  El movimiento se congela 2–3 frames y salta: sensación de stop-motion real.
- `tf = frame / fps` — **30 fps**: cámara (zoom + vaivén), grano de film, subrayado de tinta,
  barra de resaltado de la palabra clave, trazos de rotulador.

En `Documental.tsx` se calculan ambos y se pasan a cada escena (`EscenaProps = {e, tq, tf, esUltima}`).
`prog(t, inicio, dur)` aplica `cubic-bezier(0.82, 0, 0.3, 1)` y `clamp01`.

## 2. Cámara

```ts
const zoom = 1.02 + 0.05 * suave(tf / dur);           // push-in lento
const sx = Math.sin(tf * 0.83) * 3.2 + Math.sin(tf * 0.31 + 1.7) * 2.2;
const sy = Math.cos(tf * 0.71 + 0.4) * 2.6;
const rot = Math.sin(tf * 0.47 + 0.2) * 0.1;
```

La cámara envuelve fondo y escena; el grano va fuera del zoom. `suave()` es smoothstep
(la curva cartón no sirve para movimiento continuo).

## 3. Ritmo común (`remotion/src/lib/ritmo.ts`)

Offsets en segundos desde `e.inicio` (inicio visual de la escena):

| Constante | Valor | Qué es |
| --- | --- | --- |
| `titulo` | 0,10 | empieza la cascada de letras recortadas |
| `tituloLetra` | 0,055 | retraso entre letra y letra |
| `foto` | 0,10 | entra la pieza protagonista (dura `fotoDur` 0,72) |
| `etiqueta` | 0,24 | entra la etiqueta superior (dura 0,5) |
| `cinta` | 0,42 | se pega la cinta |
| `tarjeta` | 0,36 | cae la tarjeta de texto (dura 0,78) |
| `subrayado` | 0,08 | el subrayado arranca en `tarjeta + subrayado` |
| `sello` | 1,00 | se estampa el sello (dura 0,34) |
| `salida` | 0,46 | la escena sale en `fin - salida` |

La voz de la escena empieza en `inicio + pre_roll` (0,45 s). El resaltado de la palabra clave
salta en `e.palabraInicio` (tiempo global real de la voz).

## 4. Librerías (`remotion/src/lib/`)

- `bezier.ts` — `cubicBezier`, `easeCarton` = (0.82, 0, 0.3, 1), `prog(t, inicio, dur, ease?)`,
  `clamp01`, `lerp`, `suave`.
- `timing.ts` — `FPS_PAPEL`, `tiempoPapel`, hooks `useTiempoFluido` / `useTiempoPapel`.
- `random.ts` — `rng(seed)`, `poligonoRecorte(seed, {n, amp, muesca, esquina})` (clip-path de
  rectángulo cortado a tijera con muesca opcional), `poligonoCirculo`, `CINTA_POLIGONO`.
- `paleta.ts` — `FUENTES`, `TONOS` (fondo/mezcla/texto/canto), `SOMBRAS`, `TEXTURAS`, `TINTA`, `PAPEL_CLARO`.
- `fonts.ts` — `cargarFuentes()`: carga las 4 fuentes locales con `FontFace` + `delayRender`.
- `ritmo.ts` — tabla anterior.

## 5. Componentes (`remotion/src/components/`)

| Componente | Props clave | Qué hace |
| --- | --- | --- |
| `PapelRecortado` | `x,y,w,h,rot,tono,textura,seed,poligono,circulo,muesca,canto,sombra,children` | pieza de papel: canto desplazado 3,5/4,5 px, cara con textura y blend, sombra interior, `children` encima |
| `RecorteFoto` | `src,x,y,w,h,rot,padding,seed,children` | marco de papel + `<Img>` en `overflow:hidden` + hijos (pies, etiquetas) |
| `RecorteCutout` | `src,x,y,w,h,rot,borde` | PNG con alfa; borde claro de 1,6 px + sombra |
| `Cinta` | `x,y,w,h,rot,seed,t,inicio,dur` | cinta translúcida rasgada con entrada stop-motion |
| `Etiqueta` | `texto` o `lineas`, `x,y,size,tono,rot,seed,t,inicio,dur,from` | tira de papel con texto mono; se calcula el ancho sola |
| `LetrasRecorte` | `texto,x,y,t,inicio,fontSize,tonos` | letras recortadas una a una en cascada (cada una con su trozo de papel) |
| `PalabraClave` | `palabra,tFluido,inicioSubrayado,inicioResalte,fontSize,hero` | subrayado permanente + barra de resaltado sincronizada + golpe de escala |
| `Lineas` | `lineas,tFluido,inicioSubrayado,inicioResalte,fontSize,heroSize,pie` | pinta las líneas del guion; `{PALABRA}` = protagonista, `texto {PALABRA}.` = en línea |
| `Sello` | `texto,x,y,rot,size,color,t,inicio,dur` | sello de goma de doble marco con golpe seco |
| `TrazoMano` | `d,progreso,color,grosor,puntaD` | trazo SVG de rotulador con doble pasada y `pathLength=1` |
| `AnotacionMano` | `texto,x,y,size,rot,color` | texto manuscrito (Permanent Marker) |
| `FondoCarton`, `Grano` | — | fondo y grano de film |

Coordenadas: píxeles absolutos del frame 1080×1920 desde la esquina superior izquierda.
Los componentes se colocan en `position: absolute` dentro de un `<Grupo>` que aplica la
transformación de salida (`salidaFoto`: vuela a la izquierda; `salidaTexto`: cae hacia abajo).

## 6. Escenas (`remotion/src/escenas/`)

Registradas en `Documental.tsx` por el campo `variante` del guion:

| Variante | Escena | Composición |
| --- | --- | --- |
| `portada` | `EscenaPortada` | etiqueta fecha + título con letras recortadas + respaldo de cartón con recorte de tripulación + cinta/pie + tarjeta |
| `modulo` | `EscenaModulo` | plancha de cartón gris con recorte del módulo + etiqueta técnica + anotación "el daño" con flecha + sello + tarjeta |
| `luna` | `EscenaLuna` | disco de papel redondo + Luna recortada + trazo de honda + foto halftone de control de misión con cintas + tarjeta |
| `cierre` | `EscenaCierre` | foto halftone del amerizaje con cintas + tarjeta con palabra clave en línea + sello + créditos |

Cada escena lee sus textos de `e` (el JSON de timing): `kicker`, `titulo`, `lineas`, `etiqueta`,
`anotacion`, `sello`, `caption`, `foto`, `foto_apoyo`.

Para crear una **variante nueva**: copiar una escena, cambiar composición y textos, registrarla en
`VARIANTES` y usar `"variante": "nueva"` en el guion. Si solo cambian textos/fotos, no hace
falta tocar código.

## 7. Audio

- Voces: un `<Sequence from={vozInicio*fps}>` por escena con `<Audio src={staticFile(e.audio)}>`.
- SFX: `Sonidos` en `Documental.tsx` genera eventos con los mismos offsets de `RITMO`
  (`golpe` en foto/tarjeta, `cinta`, `sello`, `roce` en salidas y letras del título).
  Si se añade un sello o una cinta a una escena, añadir su evento en `Sonidos`.
- La narración completa (`public/audio/<id>_narracion.mp3`) sirve para revisar el ritmo sin
  renderizar; el vídeo usa los chunks por escena.

## 8. Comandos

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')
Set-Location .claude\skills\carton-collage\remotion
npm install                    # una vez
npx tsc --noEmit               # typecheck
npx remotion still src/index.ts BocetoApolo13 out.png --frame=195
npx remotion render src/index.ts BocetoApolo13 ..\bocetos\apolo13.mp4 --codec=h264 --crf=17 --concurrency=6
```

O desde la raíz de la skill: `scripts\render.ps1` y `scripts\pipeline.ps1` (ver `SKILL.md`).

Notas de entorno (Windows):
- Remotion descarga Chrome Headless Shell la primera vez que se renderiza.
- `remotion.config.ts` usa `Config.setChromiumOpenGlRenderer('angle')`; si diera error de GL,
  cambiar a `'swangle'`.
- Node LTS se instaló con winget: en cada shell nuevo hay que refrescar el `PATH`
  (Machine + User) para que `node`/`npx` estén disponibles.

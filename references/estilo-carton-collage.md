# Manual de estilo: cartón documental / collage B/N recortado con tijeras

Estilo visual para documental en **horizontal (1920×1080, 30 fps)**, con voz en off; existe la
misma composición como variante vertical (1080×1920, Shorts/Reels/TikTok). La idea de fondo:
un **expediente de cartón viejo** sobre el que alguien ha ido pegando recortes de periódico,
fotos de archivo, etiquetas de máquina de escribir, cinta adhesiva y notas escritas a mano.
Todo en **blanco y negro**, con texturas y sombras reales, como si se fotografiara una mesa
de collage con luz lateral.

## 1. Capas (de atrás hacia delante)

| Capa | Componente | Notas |
| --- | --- | --- |
| Fondo | `FondoCarton` | plancha de cartón corrugado oscuro (textura procedural + viñeta + degradados) |
| Fotos / recortes | `RecorteFoto`, `RecorteCutout`, `PapelRecortado` | cada pieza con canto de 3,5 px y sombra `drop-shadow` en dos niveles |
| Cinta | `Cinta` | trozos translúcidos con extremos rasgados; sujetan fotos y tarjetas |
| Etiquetas | `Etiqueta` | tiras de papel con texto mono en mayúsculas y tracking amplio |
| Tarjeta de texto | `PapelRecortado` + `Lineas` | papel claro grande, rotado 1–1,5°, con muesca de tijera |
| Tinta / rotulador | `PalabraClave`, `TrazoMano`, `AnotacionMano`, `Sello` | subrayado, flechas, anotaciones manuscritas, sellos de goma |
| Grano | `Grano` | grano de film a 30 fps con `mix-blend-mode: overlay` |

## 2. Color y tonos

Solo escala de grises. Paleta en `remotion/src/lib/paleta.ts`:

- `blanco #f4f2ea`, `hueso #e0ded4`, `gris #b4b4ae`, `carton #9d9c95`, `carbon #232321`, `negro #0f0f0e`.
- Textura de papel (`textures/papel.png`) y de cartón (`textures/carton.png`) generadas proceduralmente
  (`scripts/make_textures.py`) y aplicadas con `background-blend-mode: multiply` (tonos claros)
  u `overlay` (tonos oscuros).
- Nada de color de acento. El único "color" es la **tinta negra** de la barra de resaltado.
- Fondo: `brightness(0.42) contrast(1.5) sepia(0.28) saturate(1.25)` sobre `carton.png`
  (da un cartón gris cálido, no un negro plano) + viñeta.

## 3. Tipografía (todas OFL, en `remotion/public/fonts`)

| Uso | Fuente | Tamaño típico |
| --- | --- | --- |
| Titular con letras recortadas | Archivo Black | 142 px por letra (`LetrasRecorte`) |
| Palabra clave | Archivo Black | 165–200 px en línea propia; ~1,04× del cuerpo si va en línea |
| Cuerpo de la tarjeta | Archivo Narrow 700 | 62–92 px según longitud de línea |
| Etiquetas / créditos | IBM Plex Mono Medium | 22–34 px, mayúsculas, `letter-spacing: 0.12em` |
| Anotaciones manuscritas | Permanent Marker | 72 px |

Reglas de composición (horizontal 1920×1080; entre paréntesis, la variante vertical):
- **Dos columnas en horizontal**: tarjeta de texto a la izquierda (x 84–88, ancho 800–880, cuerpo
  60–74 px, héroe 134–150 px) y pieza visual a la derecha (x 1000–1240, ancho 600–960); en
  `cierre` se invierte (foto a la izquierda x 84, tarjeta a la derecha x 1064, ancho 770).
  En vertical (1080×1920) las piezas se apilan en una columna.
- Márgenes de seguridad: 56–64 px a los lados. Ningún texto baja de `y ≈ 1700` (V) / `y ≈ 1000`
  (H) ni sube de `y ≈ 120` (V) / `y ≈ 64` (H). Con el zoom final (×1,07) nada debe tocar el borde.
- Todo papel lleva una rotación leve distinta (±1–3,5°); los sellos y notas a mano, más (±5–10°).
- Cada elemento entra desde fuera de cuadro con **golpe seco** (easing cartón): la foto desde la
  derecha, la etiqueta desde la izquierda, la tarjeta desde abajo, las letras en cascada desde arriba.
- Al final de cada escena (salvo la última) las fotos salen volando a la izquierda y los textos
  caen hacia abajo mientras entra la siguiente escena por detrás (no hay fundido a negro).
- Densidad: una imagen protagonista + 1–2 piezas pequeñas (etiqueta, cinta, sello, anotación) +
  una tarjeta de texto. No amontonar.

## 4. La palabra clave (regla de oro)

Cada escena tiene **una sola** palabra clave, escrita en el guion entre llaves: `{EXPLOTA}`,
`{OXÍGENO}`, `{LUNA}`, `{CASA}`. El componente `PalabraClave` garantiza:

1. **Siempre subrayada**: un trazo de tinta de doble pasada (SVG) se dibuja mientras la tarjeta
   aterriza y permanece hasta que la escena termina. Se ve aunque nadie esté hablando.
2. **Resaltada justo cuando se pronuncia**: en `palabraInicio` (marca de tiempo real de la voz,
   calculada por `build_timing.py`) una barra de tinta negra barre la palabra de izquierda a
   derecha, el texto se invierte a color papel y la palabra da un pequeño golpe de escala (4,5%).
3. Subrayado y barra usan **tiempo fluido (30 fps)** y `cubic-bezier(0.82, 0, 0.3, 1)`.
   El papel que la contiene sí se mueve a 14 fps.

No se subraya ninguna otra palabra. Si una escena necesita dos conceptos, se parte en dos escenas.

## 5. Movimiento (resumen; detalle en `analisis-easing.md` y `animacion-remotion.md`)

- **Papeles a 14 fps**: todo lo que es papel, cinta, sello, letra recortada se evalúa en
  `tq = floor(t × 14) / 14`. Da el tirón de stop-motion.
- **Cámara y tinta a 30 fps**: zoom lento 1,02 → 1,07, vaivén de ±3 px y rotación ±0,1°; grano
  animado cada frame; subrayado, barra de resaltado y trazos de rotulador.
- **Easing único** `cubic-bezier(0.82, 0, 0.3, 1)` para todo lo que se mueve con intención
  (entradas, salidas, barra, sello). Para la cámara se usa `suave()` (smoothstep) porque la
  curva cartón no es adecuada para movimiento continuo.
- Duraciones de referencia (`remotion/src/lib/ritmo.ts`): foto 0,72 s, tarjeta 0,78 s, etiqueta
  0,5 s, sello 0,34 s, letra 0,56 s, salida 0,46 s.

## 6. Sonido

- Voz: **Dani** (VoiceStudio local) por escena, con `pre_roll` 0,45 s y `gap` 0,60 s.
- SFX procedurales (`scripts/sfx_papel.py`, WAV mono 44,1 kHz): `golpe`, `roce`, `cinta`, `sello`,
  `corte`. En `Documental.tsx` se colocan con los mismos offsets que las animaciones:
  golpe al caer foto/tarjeta, cinta al pegarse, roce en la salida, sello al estampar.
- Mezcla: voz a 1,0; SFX entre 0,07 y 0,3.

## 7. Lo que NO se hace

- No usar color, degradados de color ni sombras difusas de interfaz.
- No animar los papeles a 30 fps (pierde el stop-motion) ni la cámara a 14 fps (se nota a tirones).
- No usar otra curva para los golpes de papel.
- No poner texto sobre la foto sin etiqueta/cinta que lo justifique.
- No usar imágenes de archivo sin acreditar en `sources.json` y en pantalla cuando lo pida la licencia.

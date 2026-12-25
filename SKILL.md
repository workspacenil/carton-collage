---
name: carton-collage
description: >-
  Crea vídeos documentales en horizontal (16:9, 1920x1080) con variante vertical (Shorts/Reels/TikTok
  1080x1920) y estilo de cartón documental: collage en blanco y negro de recortes con tijeras,
  fotos reales de archivo (NASA, archive.org), papeles animados a 14 fps stop-motion con easing
  cubic-bezier(0.82, 0, 0.3, 1), cámara fluida, voz local "Dani" (VoiceStudio) y una palabra clave
  por escena siempre subrayada y resaltada justo cuando se pronuncia. Úsala cuando el usuario pida
  un documental o short con estética de collage, cartón, papel recortado, archivo B/N o stop-motion,
  o cuando pida un tema nuevo, guion, boceto o render con este estilo.
---

# carton-collage · documental de cartón y collage B/N

Skill completa (scripts + plantilla Remotion + boceta renderizado) para producir piezas
documentales de 28–40 s con aspecto de **expediente de cartón**: recortes de archivo en B/N,
cintas, etiquetas de máquina de escribir, tinta y stop-motion a 14 fps.

- Repo: <https://github.com/workspacenil/carton-collage>
- Boceto de referencia: `bocetos/apolo13.mp4` (tema Apolo 13, 29,66 s, **horizontal 1920×1080**).
- **Formato principal: horizontal 16:9 (1920×1080).** La variante vertical 9:16 (1080×1920,
  Shorts/Reels/TikTok) está disponible con la composición `BocetoApolo13V` y los mismos tiempos y
  audio. El guion decide la orientación con `ancho`/`alto` (ancho > alto = horizontal).

## Reglas no negociables del estilo

1. **Cartón documental real, B/N, recortado con tijeras.** Fotos reales de archivo (dominio público
   o licencia compatible), sin color, con texturas de papel/cartón, canto y sombra física.
2. **Una palabra clave por escena**, siempre **subrayada** con tinta (visible aunque no se hable)
   y **resaltada en el instante exacto en que se pronuncia** (barra de tinta + texto invertido +
   pequeño golpe). En el guion va entre llaves: `{EXPLOTA}`, `{OXÍGENO}`, `{LUNA}`, `{CASA}`.
3. **Papeles a 14 fps** (stop-motion: `tq = floor(t × 14) / 14`); **cámara, grano, subrayado y
   barra a 30 fps** fluidos.
4. **Easing único `cubic-bezier(0.82, 0, 0.3, 1)`** para todo lo que se mueve con intención
   (entradas, salidas, sello, barra, subrayado, trazos). La cámara usa smoothstep.
5. **Voz "Dani"** (VoiceStudio local, español) por escenas, con marcas de tiempo reales por palabra
   (faster-whisper) para clavar el resaltado.
6. **Fuentes acreditadas**: cada asset con su ficha en `sources.json`; crédito en pantalla cuando
   corresponda ("NASA · S70-35644", "ARCHIVO · NASA · IMÁGENES DE DOMINIO PÚBLICO").
7. **Bocetos de prueba renderizados** antes de dar nada por bueno; revisar stills a ojo.

## Referencias (leer según necesidad)

| Archivo | Contenido |
| --- | --- |
| `references/estilo-carton-collage.md` | manual de estilo: capas, paleta, tipografía, composición, palabra clave, sonido, prohibiciones |
| `references/analisis-easing.md` + `curva-carton.svg` | análisis matemático de la curva, tabla de valores, dónde se usa cada reloj |
| `references/animacion-remotion.md` | plantilla Remotion: relojes, cámara, ritmo, librerías, componentes, escenas, comandos |
| `references/fuentes-archivo.md` | NASA, archive.org, licencias, modos de procesado (cutout, luminance, halftone…) |
| `references/voz-dani.md` | VoiceStudio, voz Dani, TTS, alineado, solución de problemas |
| `references/guion-y-temas.md` | esquema del guion JSON, reglas de escritura, medidas de texto, temas propuestos |

## Requisitos del entorno (Windows)

- **Node.js LTS + npm** (refrescar PATH en cada shell nuevo:
  `$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')`).
- **ffmpeg / ffprobe** en el PATH.
- **VoiceStudio** (`%LOCALAPPDATA%\Programs\VoiceStudio\resources\cli\voicestudio.exe`) con la voz `Dani`.
- Python de `edit-labs-ai` (creados en la Fase 1 del proyecto):
  - `venv-motion`: faster-whisper, numpy → `tts_dani.py` (y decodifica con ffmpeg).
  - `venv-colagem`: rembg, onnxruntime, opencv, scipy, Pillow → `procesar_assets.py`, `make_textures.py`, `sfx_papel.py`.
  - Python del sistema (solo librería estándar) → `fetch_nasa.py`, `fetch_archive.py`, `build_timing.py`.
- `remotion/node_modules` instalado (`npm install` dentro de `remotion/`; el Chrome Headless Shell
  se descarga solo en el primer render).

## Flujo de trabajo

Todos los comandos desde la carpeta de la skill:
`C:\Users\Nil\Documents\Jugada Maestra\.claude\skills\carton-collage`.

### 0. Pensar el tema y el guion

- Elegir un tema con **material real localizable** (NASA, archive.org, Library of Congress…).
- 4–6 escenas, cada una con una idea y una palabra clave. Ver reglas y medidas de texto en
  `references/guion-y-temas.md`.
- Copiar `plantillas/guion-apolo13.json` → `plantillas/guion-<tema>.json` y reescribir: `id`,
  `composicion` (p. ej. `Boceto<Tema>H`), `ancho`/`alto` (1920/1080 horizontal), `titulo`,
  `narracion` (números escritos como se pronuncian), `palabra`, `palabra_buscar`,
  `lineas` (con `{PALABRA}`), textos de apoyo y rutas de fotos.

### 1. Material de archivo y procesado

```powershell
# Buscar / descargar NASA (guarda metadatos y licencia en sources.json)
python scripts\fetch_nasa.py --search "apollo 13 splashdown" --limit 15
python scripts\fetch_nasa.py --ids S69-62224 S70-35644 --out remotion\public\assets\<tema>\raw --fuentes remotion\public\assets\<tema>\sources.json
# archive.org (licencia declarada por item)
python scripts\fetch_archive.py --search "apollo 13 splashdown" --rows 15
python scripts\fetch_archive.py --ids <identifier> --solo-fotos --out remotion\public\assets\<tema>\raw --fuentes remotion\public\assets\<tema>\sources.json
```

Crear `plantillas/assets-<tema>.json` (copiar de `plantillas/assets-ejemplo.json`) y procesar con
`venv-colagem`:

```powershell
& "$env:USERPROFILE\.local\share\edit-labs-ai\venv-colagem\Scripts\python.exe" scripts\procesar_assets.py --spec plantillas\assets-<tema>.json
```

Modos: `cutout` (personas/objetos), `luminance` (objetos claros sobre cielo negro), `halftone`
(trama de periódico), `foto`, `circulo`. Verificar los PNG resultantes a ojo (leer la imagen).

Las texturas (`public/textures`) y los SFX (`public/sfx`) ya están generados; para regenerarlos:
`venv-colagem\Scripts\python.exe scripts\make_textures.py` y `scripts\sfx_papel.py`.

### 2. Voz Dani + alineado

```powershell
$env:PYTHONUTF8='1'; $env:PYTHONIOENCODING='utf-8'
& "$env:USERPROFILE\.local\share\edit-labs-ai\venv-motion\Scripts\python.exe" scripts\tts_dani.py --guion plantillas\guion-<tema>.json --remotion remotion
```

Genera `remotion/public/audio/<id>_sN.wav` + `.words.json`. Revisar la transcripción que imprime:
si una escena alucina (p. ej. "Subtítulos realizados por la comunidad de Amara.org") o no reconoce
la palabra clave, cambiar `"seed"` de esa escena (probar 7) o añadir alias a `palabra_buscar`.
Opciones: `--skip-tts` (solo alinear), `--skip-align` (solo voz), `--speed`, `--seed`, `--texto`.

### 3. Tiempos

```powershell
python scripts\build_timing.py --guion plantillas\guion-<tema>.json --remotion remotion --narracion
```

Escribe `remotion/src/data/<id>.json` (inicio, fin, vozInicio, palabraInicio, palabraFin…) y monta
`public/audio/<id>_narracion.mp3`. Comprobar la tabla que imprime: la palabra clave debe caer
después de que la tarjeta haya aterrizado (≥ `inicio + 1,2 s`) y antes de que acabe la voz.

### 4. Remotion: composición y escenas

- `remotion/src/Root.tsx` importa `src/data/apolo13.json` y registra dos composiciones con el
  mismo audio y tiempos: **`BocetoApolo13H`** (horizontal 1920×1080, formato principal) y
  **`BocetoApolo13V`** (vertical 1080×1920, variante). Para un tema nuevo: añadir su par de
  composiciones `<Tema>H` / `<Tema>V` con su `src/data/<id>.json` y poner la H en `"composicion"`.
- `Documental.tsx` elige las escenas según la orientación del frame (`width > height` → H).
  Variantes de escena disponibles (campo `"variante"`): `portada`, `modulo`, `luna`, `cierre`,
  cada una con su versión vertical en `src/escenas/Escena*.tsx` y horizontal en
  `src/escenas/h/Escena*H.tsx`. Leen los textos de `e` (`kicker`, `titulo`, `lineas`, `etiqueta`,
  `anotacion`, `sello`, `caption`, `foto`, `foto_apoyo`). Si el tema necesita otra composición,
  copiar una escena V y su H, ajustar posiciones y registrarlas en `VARIANTES` y `VARIANTES_H`
  de `Documental.tsx`.
- Si se añade un sello o cinta a una escena, añadir su SFX en `Sonidos` (`Documental.tsx`).
- Typecheck: `cd remotion; npx tsc --noEmit`.

### 5. Stills de control y render

```powershell
# Desde la raíz de la skill (por defecto usa la composicion del guion: BocetoApolo13H, horizontal):
.\scripts\render.ps1 -Still 195 -Out bocetos\stills\portada.png      # un fotograma
.\scripts\render.ps1 -Out bocetos\<id>.mp4 -Concurrency 6             # vídeo completo (H)
.\scripts\render.ps1 -Escala 0.5 -Out bocetos\borrador.mp4            # borrador rápido
.\scripts\render.ps1 -Composicion BocetoApolo13V -Out bocetos\apolo13_vertical.mp4   # variante vertical
```

Atajos de frames útiles en el boceto (30 fps): 132 = portada con la palabra subrayada **sin**
resaltar; 195 = portada con EXPLOTA resaltada; 378, 555, 855 = palabras resaltadas de s2, s3, s4.

Revisar siempre los stills con la herramienta de lectura de imagen: buscar letras cortadas, textos
que se salen de la tarjeta, solapes feos, la palabra clave sin subrayar o mal alineada, fondos
demasiado negros. Iterar y volver a renderizar.

El render máster sale con mucho grano (CRF 17 ≈ 34 Mbps, ~127 MB en 30 s). Para el repo se
recomprime a CRF 26 `-preset slow` (~36 MB) y el máster NO se versiona (ignorado en `.gitignore`):

```powershell
# master (p. ej. en una carpeta temporal o bocetos\apolo13_master.mp4) -> bocetos\apolo13.mp4
ffmpeg -i $env:TEMP\apolo13_master.mp4 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a copy bocetos\apolo13.mp4
```

Y generar la hoja de contactos (12 fotogramas elegidos a mano para que no caigan en
transiciones; rejilla 4×3 para horizontal):

```powershell
ffmpeg -i bocetos\apolo13.mp4 -vf "select='eq(n,45)+eq(n,120)+eq(n,189)+eq(n,234)+eq(n,300)+eq(n,360)+eq(n,414)+eq(n,480)+eq(n,564)+eq(n,615)+eq(n,720)+eq(n,846)',scale=480:-1,tile=4x3:padding=6:margin=6:color=0x0d0d0c" -fps_mode passthrough -frames:v 1 -q:v 3 bocetos\contacto.jpg
```

(`fps=1/2.47` también sirve, pero muestrea a ciegas y puede caer en el vuelo de salida de una escena.)

### 6. Cierre

- Actualizar `bocetos/README.md` (tabla de piezas y cronología) y `sources.json`.
- Commit y push al repo (rama `main`).
- Entregar al usuario: enlace del vídeo/stills, duración, palabras clave y qué tema se propone.

## Canalización en un solo comando

```powershell
.\scripts\pipeline.ps1 -Guion plantillas\guion-apolo13.json
# opciones: -SkipTts  -SkipRender  -SoloStill 195  -Escala 0.5  -Out bocetos\x.mp4
#           -Composicion BocetoApolo13V (variante vertical; por defecto lee "composicion" del guion)
```

## Mapa de archivos

```
carton-collage/
├─ SKILL.md
├─ references/                  manual de estilo, easing, remotion, fuentes, voz, guion
├─ scripts/
│  ├─ fetch_nasa.py             NASA Images API -> raw + sources.json
│  ├─ fetch_archive.py          archive.org -> raw + sources.json (licencia declarada)
│  ├─ procesar_assets.py        cutout / luminance / halftone / foto / circulo
│  ├─ make_textures.py          papel.png, carton.png, grano_1/2.png
│  ├─ sfx_papel.py              golpe, roce, cinta, sello, corte (WAV)
│  ├─ tts_dani.py               VoiceStudio voz Dani + alineado faster-whisper
│  ├─ build_timing.py           guion + words.json -> src/data/<id>.json + narracion.mp3
│  ├─ render.ps1                still / render Remotion
│  └─ pipeline.ps1              orquesta todo
├─ plantillas/
│  ├─ guion-apolo13.json        guion del boceto
│  └─ assets-ejemplo.json       spec de procesado
├─ remotion/                    plantilla Remotion 4 + React 19 + TS
│  ├─ src/lib/                  bezier, timing, random, paleta, fonts, ritmo
│  ├─ src/components/           PapelRecortado, RecorteFoto, Cinta, Etiqueta, Sello,
│  │                            LetrasRecorte, PalabraClave, Lineas, TrazoMano, FondoCarton, Grano
│  ├─ src/escenas/              EscenaPortada, EscenaModulo, EscenaLuna, EscenaCierre, comun (vertical V)
│  ├─ src/escenas/h/            EscenaPortadaH, EscenaModuloH, EscenaLunaH, EscenaCierreH, comunH (horizontal H, principal)
│  ├─ src/Documental.tsx        composición principal (cámara, voces, SFX, grano; elige H o V)
│  ├─ src/Root.tsx, index.ts    registro de composiciones
│  ├─ src/data/apolo13.json     tiempos generados por build_timing.py
│  └─ public/                   fonts, textures, sfx, assets, audio
└─ bocetos/                     apolo13.mp4, contacto.jpg, stills/, README.md
```

## Comprobaciones antes de publicar

- [ ] Cada escena tiene exactamente una palabra clave y está subrayada desde que aterriza la tarjeta.
- [ ] El resaltado salta en `palabraInicio` (coincide con la voz; comprobar en `src/data/<id>.json`).
- [ ] Papeles con `tq` (14 fps) y cámara/tinta con `tf` (30 fps); todo con `easeCarton` salvo cámara.
- [ ] Ningún texto se corta ni se sale del papel en ningún fotograma (revisar stills de cada escena).
- [ ] Sin color; fondos con textura de cartón visible; créditos de archivo en pantalla.
- [ ] Voz Dani inteligible, sin alucinaciones de whisper, sin huecos raros; SFX a volumen bajo.
- [ ] `sources.json` al día con `licencia` por asset; nada con copyright dudoso.
- [ ] mp4 final < 50 MB para el repo, 1920×1080 horizontal (o 1080×1920 en la variante V), 30 fps, H.264 yuv420p/yuvj420p + AAC 48 kHz estéreo.
- [ ] En horizontal: la tarjeta no toca el borde derecho ni con el zoom final (×1,07); la palabra clave no se sale de la tarjeta (pasar `maxHeroWidth` acorde al ancho interior).

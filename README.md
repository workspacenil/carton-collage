# carton-collage

Skill de vídeo documental con estilo de **cartón documental**: collage en blanco y negro de recortes
de archivo hechos con tijeras, cinta adhesiva, etiquetas de máquina de escribir, tinta y papel
animado a **14 fps** (stop-motion), cámara fluida, voz local en español **"Dani"** (VoiceStudio) y
una **palabra clave por escena siempre subrayada y resaltada justo cuando se pronuncia**.

> **Formato principal: horizontal 16:9 (1920×1080, 30 fps, 28–40 s)** con material real de NASA,
> archive.org u otras fuentes de archivo documentadas. La misma pieza está disponible como
> **variante vertical 9:16 (1080×1920)** para Shorts / Reels / TikTok, con el mismo audio y tiempos.

## Ver el boceto

- [`bocetos/apolo13.mp4`](bocetos/apolo13.mp4) — **Apolo 13: 4 días para volver a casa** (29,66 s, horizontal 1920×1080)
- [`bocetos/apolo13_vertical.mp4`](bocetos/apolo13_vertical.mp4) — la misma pieza en la variante vertical 1080×1920
- [`bocetos/contacto.jpg`](bocetos/contacto.jpg) — hoja de contactos del horizontal
- `bocetos/stills/` — fotogramas de control (portada subrayada, palabras clave resaltadas en las 4 escenas)
- Más detalle en [`bocetos/README.md`](bocetos/README.md)

Versión del boceto: `v2 · 2026-12-25` (pasa a horizontal; el vertical queda como variante).

## Qué incluye

| Carpeta | Contenido |
| --- | --- |
| `SKILL.md` | instrucciones de la skill (flujo de trabajo completo y comprobaciones) |
| `references/` | manual de estilo, análisis de la curva `cubic-bezier(0.82, 0, 0.3, 1)`, animación Remotion, fuentes y licencias, voz Dani, guion y temas |
| `scripts/` | descarga NASA/archive.org, procesado de assets (cutout, luminance, halftone…), texturas, SFX, TTS + alineado, tiempos, render y pipeline |
| `plantillas/` | guion del boceto (`guion-apolo13.json`) y spec de procesado (`assets-ejemplo.json`) |
| `remotion/` | plantilla Remotion 4 + React 19 + TypeScript (componentes de collage, escenas H y V, composición) |
| `bocetos/` | vídeos renderizados, hoja de contactos y stills |

## Estilo en 6 puntos

1. **Cartón documental real, B/N**: fondo de cartón corrugado, papeles con canto y sombra, cinta,
   etiquetas mono, rotulador, sellos de goma, grano de film. Cero color.
2. **14 fps para el papel**: `tq = floor(t × 14) / 14` en todo lo que sea papel, cinta, sello o letra
   recortada. La cámara, el grano, la tinta y la barra de resaltado van a 30 fps.
3. **Easing `cubic-bezier(0.82, 0, 0.3, 1)`** en todo lo que se mueve con intención: anticipación
   corta, golpe fuerte (pendiente máx. ≈ 4,2) y frenada seca. Análisis en `references/analisis-easing.md`.
4. **Palabra clave**: siempre subrayada con tinta; en el instante en que se pronuncia, una barra
   negra la barre y el texto se invierte. Una sola por escena (`{EXPLOTA}`, `{OXÍGENO}`, `{LUNA}`, `{CASA}`).
5. **Voz Dani** (VoiceStudio) renderizada por escena y alineada por palabra con faster-whisper para
   clavar el resaltado; SFX de papel/cartón sintetizados.
6. **Material real**: NASA Images API y archive.org; cada asset con su ficha y licencia en `sources.json`.

## Horizontal y vertical

- `BocetoApolo13H` — **1920×1080**, escenas en `remotion/src/escenas/h/` (dos columnas: tarjeta a la
  izquierda y pieza visual a la derecha; en `cierre`, foto a la izquierda y tarjeta a la derecha).
- `BocetoApolo13V` — **1080×1920**, escenas en `remotion/src/escenas/` (una columna).
- `Documental.tsx` elige H o V según la orientación del frame; fondo, grano y audio son comunes.
- El guion decide la composición por defecto con `"composicion": "BocetoApolo13H"` y la orientación
  con `"ancho": 1920, "alto": 1080`.

## Uso rápido

Requisitos: Node LTS, ffmpeg, VoiceStudio con la voz `Dani`, y los entornos Python de
`edit-labs-ai` (`venv-motion`, `venv-colagem`). Detalle en `SKILL.md`.

```powershell
# Refrescar PATH en cada shell nuevo (Node instalado con winget)
$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')
Set-Location .claude\skills\carton-collage

# 1) Dependencias de Remotion (una vez)
cd remotion; npm install; cd ..

# 2) Todo el pipeline: voz Dani -> alineado -> tiempos -> render (horizontal por defecto)
.\scripts\pipeline.ps1 -Guion plantillas\guion-apolo13.json

# Pasos sueltos
$py = "$env:USERPROFILE\.local\share\edit-labs-ai\venv-motion\Scripts\python.exe"
& $py scripts\tts_dani.py --guion plantillas\guion-apolo13.json --remotion remotion
python scripts\build_timing.py --guion plantillas\guion-apolo13.json --remotion remotion --narracion
.\scripts\render.ps1 -Still 195 -Out bocetos\stills\portada.png
.\scripts\render.ps1 -Out bocetos\apolo13.mp4 -Concurrency 6

# Variante vertical
.\scripts\render.ps1 -Composicion BocetoApolo13V -Out bocetos\apolo13_vertical.mp4
```

## Cómo usar la skill

- **Claude Code / OpenCode**: si la skill está en `.claude/skills/carton-collage` dentro del
  proyecto, reinicia la app y pide algo como *"hazme un documental con este estilo sobre Palomares 1966"*
  o invoca `carton-collage`. La skill contiene el flujo y las referencias que se cargan bajo demanda.
- **A mano**: sigue `SKILL.md` paso a paso (guion → assets → voz → tiempos → render → revisión).

## Temas propuestos

| Tema | Gancho | Palabras clave |
| --- | --- | --- |
| **Apolo 13** (boceto) | Una explosión a 330.000 km de casa | EXPLOTA · OXÍGENO · LUNA · CASA |
| Palomares, 1966 | Una bomba H cae sobre un pueblo español | BOMBA · PLAYA · BÚSQUEDA · LIMPIEZA |
| La guerra de los mundos (1938) | La radio hace creer que Marte invade Nueva Jersey | MARTE · RADIO · PÁNICO · REALIDAD |
| Earthrise / Apolo 8 | La primera foto de la Tierra entera | TIERRA · NOCHE · NAVIDAD · 1968 |
| Voyager | Algo hecho por humanos sale del sistema solar | VOYAGER · DISCO · 1977 · INFINITO |
| Titanic | El barco "insumergible" choca con un iceberg | ICEBERG · 1912 · BOTES · 1.500 |

## Créditos y licencias

- **Imágenes**: NASA (dominio público según las guías de uso de medios de la NASA; ver
  `remotion/public/assets/apollo13/sources.json`). Atribución en pantalla: `NASA · <ID>`.
- **Fuentes tipográficas** (OFL / Apache, licencias en `remotion/public/fonts/`):
  Archivo Black, Archivo Narrow, IBM Plex Mono, Permanent Marker.
- **Texturas y SFX**: generados proceduralmente en este repo (`make_textures.py`, `sfx_papel.py`).
- **Voz**: generada localmente con VoiceStudio (voz "Dani"); no se distribuye ningún modelo de voz.
- **Código**: plantilla propia sobre Remotion 4 (licencia MIT). Los datos y fotos de archivo
  mantienen la licencia de su fuente.

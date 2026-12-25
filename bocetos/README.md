# Bocetos de prueba

| Archivo | Qué es | Cómo se hizo |
| --- | --- | --- |
| `apolo13.mp4` | **Boceto completo en horizontal (1920×1080)** — 29,66 s (890 frames), 30 fps, H.264 High + AAC 48 kHz estéreo, 10,4 Mbps, 37,6 MB. 4 escenas, voz Dani, SFX, palabra clave subrayada y resaltada en cada escena. | `scripts/tts_dani.py` → `scripts/build_timing.py` → `scripts/render.ps1` (composición `BocetoApolo13H`, máster CRF 17 de 125 MB) → recomprimido a CRF 26 `-preset slow` para que pese ~37 MB en el repo. |
| `apolo13_vertical.mp4` | La misma pieza en la **variante vertical 1080×1920** (mismo audio, mismos tiempos; composición `BocetoApolo13V`), 36,0 MB. | `scripts/render.ps1 -Composicion BocetoApolo13V` + misma recompresión CRF 26. |
| `contacto.jpg` | Hoja de contactos del horizontal: 12 fotogramas elegidos a mano (rejilla 4×3), con las palabras clave antes y después de resaltarse. | `ffmpeg -i apolo13.mp4 -vf "select='eq(n,45)+eq(n,120)+eq(n,189)+eq(n,234)+eq(n,300)+eq(n,360)+eq(n,414)+eq(n,480)+eq(n,564)+eq(n,615)+eq(n,720)+eq(n,846)',scale=480:-1,tile=4x3:padding=6:margin=6:color=0x0d0d0c" -fps_mode passthrough -frames:v 1 -q:v 3 contacto.jpg` |
| `stills/apolo13_f132.png` | Horizontal. Portada con la palabra clave **subrayada pero aún sin resaltar** (t = 4,40 s, antes de que Dani diga "explota"). Demuestra la regla: la palabra siempre está subrayada. | `scripts\render.ps1 -Still 132` (o fotograma 132 del mp4) |
| `stills/apolo13_f195.png` | Horizontal. Portada con **EXPLOTA** resaltada (t = 6,50 s, tras `palabraInicio` 5,22 s). | `scripts\render.ps1 -Still 195` |
| `stills/apolo13_f378.png` | Horizontal. Escena 2: módulo de servicio, "el daño", sello FALLO, **OXÍGENO** resaltada. | `scripts\render.ps1 -Still 378` |
| `stills/apolo13_f555.png` | Horizontal. Escena 3: Luna, control de misión, trazo de honda, **LUNA** resaltada. | `scripts\render.ps1 -Still 555` |
| `stills/apolo13_f855.png` | Horizontal. Escena 4: amerizaje en halftone a la izquierda, tarjeta con **CASA** resaltada en línea, sello 4 DÍAS. | `scripts\render.ps1 -Still 855` |

## Cronología del boceto (la calcula `build_timing.py`, idéntica en H y V)

| Escena | Visual | Voz Dani | Palabra clave | Se resalta en |
| --- | --- | --- | --- | --- |
| s1 Portada | 0,00 – 8,71 s | 0,45 – 8,56 s | EXPLOTA | 5,22 s |
| s2 Módulo | 8,71 – 14,49 s | 9,16 – 14,35 s | OXÍGENO | 11,45 s |
| s3 Luna | 14,49 – 21,28 s | 14,94 – 21,13 s | LUNA | 17,79 s |
| s4 Cierre | 21,28 – 29,66 s | 21,73 – 28,56 s | CASA | 27,78 s |

## Composición horizontal (1920×1080)

- **s1 Portada**: etiqueta de fecha + título APOLO 13 con letras recortadas + tarjeta con `{EXPLOTA}` (izquierda); respaldo de cartón con la tripulación recortada, cinta y pie "TRIPULACIÓN · LOVELL · SWIGERT · HAISE" (derecha); etiqueta "EXPEDIENTE · APOLO 13" abajo.
- **s2 Módulo**: etiquetas "EL DIAGNÓSTICO" y ficha técnica + tarjeta con `{OXÍGENO}` (izquierda); plancha gris con el módulo de servicio recortado, cintas, anotación a mano "el daño" con flecha y sello FALLO (derecha).
- **s3 Luna**: etiqueta "LA MANIOBRA" + tarjeta con `{LUNA}` (izquierda); disco de papel con la Luna recortada, trazo de honda y recorte halftone del control de misión con cintas (derecha).
- **s4 Cierre**: foto halftone del amerizaje con cintas, sello 4 DÍAS y crédito "ARCHIVO · NASA · IMÁGENES DE DOMINIO PÚBLICO" (izquierda); tarjeta con `...pero volvió a {CASA}.` y pie de foto (derecha).

## Cómo regenerarlo

```powershell
Set-Location .claude\skills\carton-collage
.\scripts\pipeline.ps1                      # voz + tiempos + render horizontal (composicion del guion)
.\scripts\pipeline.ps1 -SkipTts             # saltar la voz (reusar audios y alinear)
.\scripts\pipeline.ps1 -SoloStill 195 -Out bocetos\stills\apolo13_f195.png
.\scripts\pipeline.ps1 -Composicion BocetoApolo13V -Out bocetos\apolo13_vertical.mp4   # variante vertical
```

El render máster sale grande (34 Mbps, ~125 MB en 30 s) por el grano de film; para publicar en el
repo se renderiza el máster a una carpeta temporal y se recomprime directamente a `bocetos\`:

```powershell
# 1) máster (CRF 17) fuera del repo
.\scripts\render.ps1 -Out "$env:TEMP\apolo13_master.mp4" -Concurrency 6
# 2) recomprimir (CRF 26 -preset slow, ~37 MB)
ffmpeg -i "$env:TEMP\apolo13_master.mp4" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a copy bocetos\apolo13.mp4
```

Nota: Remotion entrega los fotogramas en JPEG (rango completo), así que el mp4 resultante se
etiqueta como `yuvj420p` / `color_range=pc`. Los reproductores y plataformas lo aceptan sin
problema; si necesitas rango limitado (`tv`) para un editor antiguo, añade
`-vf "scale=in_range=full:out_range=tv" -color_range tv`.

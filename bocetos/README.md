# Bocetos de prueba

| Archivo | Qué es | Cómo se hizo |
| --- | --- | --- |
| `apolo13.mp4` | **Boceto completo** (29,66 s, 1080×1920, 30 fps, H.264 + AAC). 4 escenas, voz Dani, SFX, palabra clave subrayada y resaltada en cada escena. | `scripts/tts_dani.py` → `scripts/build_timing.py` → `scripts/render.ps1` (render máster CRF 17) → recomprimido a CRF 26 `-preset slow` para que pese 36 MB en el repo. |
| `contacto.jpg` | Hoja de contactos del vídeo (12 fotogramas cada ~2,5 s). | `ffmpeg -i apolo13.mp4 -vf "fps=1/2.47,scale=360:-1,tile=6x2" ...` |
| `stills/apolo13_f132.png` | Portada con la palabra clave **subrayada pero aún sin resaltar** (t = 4,40 s, antes de que Dani diga "explota"). Demuestra la regla: la palabra siempre está subrayada. | `scripts\render.ps1 -Still 132` |
| `stills/apolo13_f195.png` | Portada con **EXPLOTA** resaltada (t = 6,50 s, tras `palabraInicio` 5,22 s). | `scripts\render.ps1 -Still 195` |
| `stills/apolo13_f378.png` | Escena 2: módulo de servicio, "el daño", sello FALLO, **OXÍGENO** resaltada. | `scripts\render.ps1 -Still 378` |
| `stills/apolo13_f555.png` | Escena 3: Luna, control de misión, trazo de honda, **LUNA** resaltada. | `scripts\render.ps1 -Still 555` |
| `stills/apolo13_f855.png` | Escena 4: amerizaje en halftone, **CASA** resaltada en línea, sello 4 DÍAS. | `scripts\render.ps1 -Still 855` |

## Cronología del boceto (la calcula `build_timing.py`)

| Escena | Visual | Voz Dani | Palabra clave | Se resalta en |
| --- | --- | --- | --- | --- |
| s1 Portada | 0,00 – 8,71 s | 0,45 – 8,56 s | EXPLOTA | 5,22 s |
| s2 Módulo | 8,71 – 14,49 s | 9,16 – 14,35 s | OXÍGENO | 11,45 s |
| s3 Luna | 14,49 – 21,28 s | 14,94 – 21,13 s | LUNA | 17,79 s |
| s4 Cierre | 21,28 – 29,66 s | 21,73 – 28,56 s | CASA | 27,78 s |

## Cómo regenerarlo

```powershell
Set-Location .claude\skills\carton-collage
.\scripts\pipeline.ps1                      # voz + tiempos + render completo
.\scripts\pipeline.ps1 -SkipTts             # saltar la voz (reusar audios y alinear)
.\scripts\pipeline.ps1 -SoloStill 195 -Out bocetos\stills\apolo13_f195.png
```

El render máster sale grande (34 Mbps, ~127 MB) por el grano de film; para publicar en el repo
se recomprime con:

```powershell
ffmpeg -i bocetos\apolo13.mp4 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -c:a copy bocetos\apolo13_web.mp4
```

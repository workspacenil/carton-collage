# Voz "Dani" (VoiceStudio local) y alineado de palabras

## Qué es

- **VoiceStudio** está instalado en `C:\Users\Nil\AppData\Local\Programs\VoiceStudio\` (app local de TTS).
- CLI: `C:\Users\Nil\AppData\Local\Programs\VoiceStudio\resources\cli\voicestudio.exe`.
- La voz **Dani** se creó con el preset `ml_espanish_explainer` / `ml_spanish_explainer`
  (perfil `be9d0e41`): voz diseñada, masculina, adulto joven, tono moderado, semilla 42,
  español. Se renombró con `voices update be9d0e41 --field name=Dani`.
  Si se quiere otra "Dani" (otra voz o un clon), se crea/cambia y se actualiza el guion.

Comandos útiles:

```powershell
$vs = "$env:LOCALAPPDATA\Programs\VoiceStudio\resources\cli\voicestudio.exe"
& $vs voices list
& $vs speak --voice Dani --language es --text-file texto.txt -o salida.wav --overwrite
& $vs speak --voice Dani --language es --text-file texto.txt -o salida.wav --overwrite --seed 7 --speed 0.97
```

## Guion → voz → tiempos

`scripts/tts_dani.py` recorre las escenas del guion, sintetiza cada `narracion` y alinea
las palabras con **faster-whisper** (modelo `small`, CPU, `int8`, desde la caché local de
Hugging Face: `~/.cache/huggingface/hub/models--Systran--faster-whisper-small`).

```powershell
$py = "$env:USERPROFILE\.local\share\edit-labs-ai\venv-motion\Scripts\python.exe"
& $py scripts\tts_dani.py --guion plantillas\guion-apolo13.json --remotion remotion
& $py scripts\tts_dani.py --guion plantillas\guion-apolo13.json --remotion remotion --skip-tts   # solo alinear
& $py scripts\tts_dani.py --texto "Hola" --out remotion\public\audio\prueba.wav                 # prueba suelta
```

Salidas en `remotion/public/audio/`:
- `apolo13_s1.wav` … `apolo13_s4.wav` (PCM 16 bit, 24 kHz, mono; el `.wav` que devuelve VoiceStudio).
- `apolo13_s1.wav.words.json` … con `palabras: [{w, inicio, fin}]` y `duracion`.

Después `scripts/build_timing.py` calcula los tiempos globales y escribe
`remotion/src/data/apolo13.json` (más `apolo13_narracion.mp3` si se pasa `--narracion`):

```powershell
python scripts\build_timing.py --guion plantillas\guion-apolo13.json --remotion remotion --narracion
```

Reglas de montaje (parámetros del guion):
- `pre_roll: 0.45` — la escena empieza 0,45 s antes que su voz (los papeles ya caen).
- `gap: 0.60` — silencio entre el final de una voz y el inicio de la siguiente.
- `cola: 1.10` — cola final de la última escena.
- `palabraInicio` / `palabraFin` se buscan en las marcas de whisper (`palabra_buscar`).
  Si whisper transcribe mal la palabra (p. ej. "Apolo" → "polo"), se añade alias en
  `palabra_buscar` o se deja la reserva proporcional por posición del carácter.
- `seed` por escena (o global en el guion) para variar la interpretación si una frase sale rara.

## Problemas conocidos y soluciones

| Síntoma | Causa | Solución |
| --- | --- | --- |
| `open() got an unexpected keyword argument 'metadata_errors'` | incompatibilidad PyAV / faster-whisper al leer audio | ya resuelto en `tts_dani.py`: decodifica con `ffmpeg` a float32 16 kHz y pasa un array a `transcribe()` |
| Whisper devuelve "Subtítulos realizados por la comunidad de Amara.org" | alucinación típica con voces TTS de cierta semilla | cambiar la semilla de esa escena (`"seed": 7` en el guion) |
| Whisper no reconoce la palabra clave | transcripción fonética distinta | añadir variantes en `palabra_buscar`; si no, se interpola |
| Voz con ruido o entrecortada | texto con números/símbolos raros | escribir los números como se pronuncian ("mil novecientos setenta", "trece") |
| La voz no existe | perfil renombrado o máquina nueva | crear la voz con el preset y renombrarla a `Dani` (ver arriba) |
| Acentos raros en la consola | PowerShell 5.1 | `$env:PYTHONUTF8='1'; $env:PYTHONIOENCODING='utf-8'` |

## Consejos de locución para este formato

- Frases cortas, una idea por escena (5–9 s). La voz es un narrador cercano, no un locutor de tráiler.
- Escribir como se habla: "trece de abril de mil novecientos setenta", "trescientos treinta mil".
- La palabra clave debe aparecer **una vez** en la escena y, a ser posible, no al principio
  (mejor hacia el 55–75% de la frase), para que dé tiempo a que la tarjeta aterrice.
- Evitar tecnicismos que whisper no reconozca si puedes decirlos de forma natural.
- Para acelerar o frenar: `"speed": 0.95` (global) o `--speed 0.95`.

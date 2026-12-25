# Guion, estructura del JSON y temas propuestos

## 1. Estructura del guion (`plantillas/guion-<tema>.json`)

```json
{
  "id": "apolo13",
  "titulo": "Apolo 13: 4 días para volver a casa",
  "composicion": "BocetoApolo13H",
  "fps": 30, "ancho": 1920, "alto": 1080,
  "voz": "Dani", "idioma": "es",
  "pre_roll": 0.45, "gap": 0.60, "cola": 1.10,
  "escenas": [
    {
      "id": "s1",
      "variante": "portada",
      "audio": "audio/apolo13_s1.wav",
      "narracion": "Trece de abril de mil novecientos setenta. A bordo del Apolo trece, algo explota a trescientos treinta mil kilómetros de la Tierra.",
      "palabra": "EXPLOTA",
      "palabra_buscar": ["explota"],
      "kicker": "13 · ABRIL · 1970",
      "titulo": "APOLO 13",
      "lineas": ["A bordo del Apolo 13,", "algo", "{EXPLOTA}", "a 330.000 km de la Tierra."],
      "caption": "TRIPULACIÓN · LOVELL · SWIGERT · HAISE",
      "foto": "assets/apollo13/crew.png"
    }
  ]
}
```

Campos:
- `composicion`: composición de Remotion que usa `render.ps1` por defecto. Para este tema,
  `BocetoApolo13H` (horizontal 1920×1080, el formato principal); `BocetoApolo13V` es la
  variante vertical 1080×1920. `ancho`/`alto` definen la orientación (ancho > alto = horizontal).
- `narracion`: lo que lee Dani. Escribir números y símbolos como se pronuncian.
- `palabra`: la palabra clave en MAYÚSCULAS tal como se ve en pantalla.
- `palabra_buscar`: variantes que puede transcribir whisper (minúsculas, sin tildes).
- `lineas`: texto de la tarjeta. `{PALABRA}` en una línea propia = protagonista (Archivo Black
  gigante); `texto {PALABRA}.` = palabra clave en línea. Una línea = un renglón (no se parte solo).
- `variante`: `portada` | `modulo` | `luna` | `cierre` (ver `animacion-remotion.md`).
- `foto`, `foto_apoyo`: rutas dentro de `remotion/public/`.
- `seed` (opcional, por escena o global): semilla de VoiceStudio.
- `kicker`, `titulo`, `caption`, `etiqueta` (lista de líneas), `anotacion`, `sello`: textos de apoyo.
- `speed` (opcional): velocidad de voz.

Los campos `inicio`, `fin`, `vozInicio`, `duracionVoz`, `palabraInicio`, `palabraFin` **no se
escriben a mano**: los rellena `scripts/build_timing.py` en `remotion/src/data/<id>.json`.

## 2. Reglas de escritura (horizontal 16:9; sirven igual para la variante vertical)

1. **Una escena = una idea = una palabra clave.** 4–6 escenas, 28–40 s en total.
2. **Duración de voz por escena**: 5–9 s (unas 15–22 palabras). Si se pasa, dividir.
3. **La palabra clave va hacia el final de la frase** (55–80%): la tarjeta necesita ~1,2 s para
   aterrizar antes. En el guion se escribe entre llaves para que el render lo sepa.
4. **Texto en pantalla ≠ narración literal**: la tarjeta resume (4–5 líneas cortas, máximo ~24
   caracteres por línea en cuerpo 62–92 px). La voz puede contar algo más.
   - Medida real de Archivo Narrow 700 a 100 px: ~0,055–0,062 em por carácter.
     A 74 px caben ~11–12 em → ~1,0 em/carácter en una línea de 800 px → 21–22 caracteres.
     Si una línea no cabe, bajar `fontSize` o partirla.
   - En horizontal la tarjeta mide 770–880 px de ancho (padding 40–52 px): el cuerpo va a
     60–74 px y el héroe a 134–150 px; en el boceto, `EXPLOTA` (134 px), `OXÍGENO` (146 px),
     `LUNA` (150 px) y `CASA` en línea (74 px + 1,08 × 78 px). Revisar siempre el still.
   - `{PALABRA}` protagonista: ancho ≈ 0,745 × nº de letras × tamaño. `Lineas` baja el tamaño
     automáticamente si no cabe en `maxHeroWidth` (por defecto 848 px, pensado para vertical;
     en las escenas H se pasa el ancho interior de cada tarjeta: 700 / 750 / 770 px).
5. **Datos verificables**: fechas, cifras y nombres reales; nada inventado. Si algo es una
   hipótesis, decirlo. En el boceto: 13 y 17 de abril de 1970, 330.000 km, tripulación
   Lovell / Swigert / Haise, 4 días.
6. **Estructura narrativa del short**:
   - Escena 1 (`portada`): gancho con fecha/lugar + título + primera palabra clave (el hecho).
   - Escena 2 (`modulo`): el detalle o el diagnóstico (segunda palabra clave).
   - Escena 3 (`luna`): el giro o la maniobra (tercera palabra clave).
   - Escena 4 (`cierre`): resolución + palabra clave final; sello con la cifra redonda.
7. **Primera frase = pregunta o dato imposible**; última frase = respuesta corta y emocional.

## 3. Temas propuestos (todos con material real en NASA / archive.org)

| Tema | Gancho | Palabras clave posibles | Material |
| --- | --- | --- | --- |
| **Apolo 13, 4 días para volver a casa** (elegido) | Un depósito estalla a 330.000 km | EXPLOTA · OXÍGENO · LUNA · CASA | NASA: crew, módulo, Luna, amerizaje, control |
| **Palomares, 1966** | Una bomba H cae sobre un pueblo español | BOMBA · PLAYA · BÚSQUEDA · LIMPIEZA | archive.org: prensa de 1966; US Air Force/Navy |
| **La guerra de los mundos (1938)** | La radio hace creer a miles de oyentes que Marte invade Nueva Jersey | MARTE · RADIO · PÁNICO · REALIDAD | archive.org: grabación y periódicos de 1938 |
| **Earthrise / Apolo 8** | Primera vez que la humanidad ve la Tierra entera | TIERRA · NOCHE · NAVIDAD · 1968 | NASA: AS8-14-2383, tripulación Borman/Lovell/Anders |
| **Voyager** | Un objeto hecho por humanos sale del sistema solar | VOYAGER · DISCO · 1977 · INFINITO | NASA/JPL: retratos, disco dorado, Pale Blue Dot |
| **Titanic** (archive.org) | El barco "insumergible" choca con un iceberg en 2 h 40 min | ICEBERG · 1912 · BOTES · 1.500 | archive.org: portadas y fotos de 1912 |

Para empezar uno nuevo: copiar `plantillas/guion-apolo13.json` a `plantillas/guion-<tema>.json`,
cambiar `id`, textos y rutas de fotos; descargar/procesar assets; ejecutar `scripts\pipeline.ps1`.

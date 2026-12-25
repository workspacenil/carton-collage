# Fuentes de archivo y licencias

Material real (fotos, carteles, portadas) de dominio público o con licencia compatible.
Para cada pieza se guarda su ficha en `remotion/public/assets/<tema>/sources.json`.

## NASA (fuente principal del boceto)

- API de búsqueda: `https://images-api.nasa.gov/search?q=...&media_type=image`
- Metadatos: `https://images-api.nasa.gov/search?nasa_id=<ID>`
- Ficheros: `https://images-api.nasa.gov/asset/<ID>` (se descarga la variante `~orig`/`~large`).
- Licencia: la NASA **generalmente no tiene copyright** sobre sus imágenes y permite uso
  educativo e informativo con atribución ("NASA"); aun así hay marcas y material de terceros.
  Guía oficial: <https://www.nasa.gov/nasa-brand-center/images-and-media/>.
- En pantalla se acredita siempre: `NASA · <ID>` (p. ej. `NASA · S70-35644`).

Script: `scripts/fetch_nasa.py` (solo librería estándar).

```powershell
# Explorar
python scripts\fetch_nasa.py --search "apollo 13 splashdown" --limit 15
# Descargar una lista de IDs y anotar fuentes
python scripts\fetch_nasa.py --ids S69-62224 S70-36485 AS13-59-8562 --out remotion\public\assets\apolo13\raw --fuentes remotion\public\assets\apolo13\sources.json
```

Notas del boceto Apolo 13:
- `S69-62224` tripulación (Apolo 13) → `crew.png` (cutout rembg)
- `AS13-59-8562` módulo de servicio → `modulo.png` (luminance)
- `GSFC_20171208_Archive_e000868` Luna → `luna.png` (luminance)
- `s70-35644` amerizaje → `amerizaje.png` (halftone)
- `S70-34627` control de misión → `control.png` (halftone)
- `S70-35610` rescate, `S70-15501` Lovell → `rescate.png`, `lovell.png` (halftone)
- `AS13-58-8458` devolvió 404 en la API: se sustituyó por `AS13-59-8562`.

## archive.org (Internet Archive)

Útil para portadas de prensa, revistas, carteles, grabaciones y mapas antiguos.
**Las licencias varían**: muchas colecciones son dominio público, otras tienen
`licenseurl` Creative Commons y otras "sin licencia declarada" (hay que revisar la ficha).
El script deja siempre `licencia` y `coleccion` en `sources.json`.

Script: `scripts/fetch_archive.py` (solo librería estándar).

```powershell
# Explorar (muestra licencia declarada por item)
python scripts\fetch_archive.py --search "apollo 13 splashdown" --rows 15
python scripts\fetch_archive.py --search "apollo 13" --mediatype image
# Descargar items concretos (imagen más grande < 25 MB por defecto)
python scripts\fetch_archive.py --ids Apollo13Highlights --solo-fotos --out remotion\public\assets\mi_tema\raw --fuentes remotion\public\assets\mi_tema\sources.json
```

Prueba real en este repo: `--search "apollo 13 splashdown"` devuelve, entre otros,
`Apollo13Highlights` y `MercuryGeminiApolloHdResourceReel` con
`http://creativecommons.org/publicdomain/mark/1.0/`.

## Otras fuentes recomendadas

| Fuente | Contenido | Licencia |
| --- | --- | --- |
| Library of Congress (loc.gov) | fotos históricas, periódicos | mayoritariamente dominio público; revisar ficha |
| Wikimedia Commons | fotos, mapas, carteles | por ficha: PD / CC BY / CC BY-SA (atribuir) |
| ESA / Hubble (esahubble.org) | espacio | CC BY 4.0 (atribuir "ESA/Hubble") |
| JAXA, NOAA, USGS, US Navy, USAF | ciencia, cartografía, militar | dominio público EE. UU. |
| British Pathé / Prelinger (archive.org) | cine documental | revisar por item |

## Flujo de procesado

`plantillas/assets-ejemplo.json` es el spec del tema. Cada trabajo indica `in`, `out`, `mode`:

| Modo | Uso | Parámetros útiles |
| --- | --- | --- |
| `cutout` | personas u objetos que se separan del fondo (rembg u2net) | `max`, `contrast`, `gamma` |
| `luminance` | objetos claros sobre cielo negro (módulo, Luna) | `lo`, `hi` (umbral de alfa), `max` |
| `halftone` | trama de puntos de periódico (fotos de prensa) | `cell` (px de trama), `dot` (0–1), `contrast` |
| `foto` | foto B/N con grano y contraste suave | `contrast`, `gamma`, `max` |
| `circulo` | recorte circular perfecto con alfa | `max`, `contrast` |

```powershell
& "C:\Users\Nil\.local\share\edit-labs-ai\venv-colagem\Scripts\python.exe" scripts\procesar_assets.py --spec plantillas\assets-ejemplo.json
& "C:\Users\Nil\.local\share\edit-labs-ai\venv-colagem\Scripts\python.exe" scripts\procesar_assets.py --spec plantillas\assets-ejemplo.json --only modulo crew
```

Recomendaciones de selección para el estilo:
- Mejor fotos con **un sujeto claro y fondo simple**: se recortan mejor y se leen a tamaño móvil.
- Fotos de prensa/agencia (con trama o grano) funcionan muy bien en modo `halftone`.
- Evitar imágenes con marcas de agua, logos comerciales o personas identificables en contexto sensible.
- Anotar siempre `id`, `fuente`, `titulo`, `anio`, `licencia` en `sources.json` y el crédito que va en pantalla.

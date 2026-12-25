# Análisis de la curva `cubic-bezier(0.82, 0, 0.3, 1)`

Curva única del estilo para todo lo que "se mueve con intención" (papeles que aterrizan,
etiquetas que entran, sellos, barra de resaltado, subrayado). Implementada en
`remotion/src/lib/bezier.ts` (`easeCarton`, `prog`). Gráfica: `curva-carton.svg`.

## 1. Puntos de control

- P0 = (0, 0) y P3 = (1, 1): la curva siempre empieza y acaba donde debe.
- P1 = (0.82, 0): el primer punto de control está muy a la derecha y a la misma altura que P0
  → el inicio es **casi plano** (anticipación: el papel "se queda" antes de salir).
- P2 = (0.3, 1): el segundo está a la izquierda y arriba → la curva **acelera de golpe** en la
  zona central y llega al final con pendiente casi nula (frenada seca, sin rebote).
- La x(t) es monótona creciente (0,82 y 0,3 ∈ [0,1]), así que la curva es válida como easing.

Para obtener y a partir de x se resuelve x(t) con Newton-Raphson (8 iteraciones) y, si no
converge, bisección (28 iteraciones). Error < 1e-6.

## 2. Tabla de valores (calculada con el solver)

| x (tiempo) | y (progreso) | pendiente dy/dx | lectura |
| --- | --- | --- | --- |
| 0,00 | 0,000 | 0,00 | salida |
| 0,05 | 0,001 | 0,05 | casi quieto |
| 0,10 | 0,006 | 0,12 | el primer 10% del tiempo solo recorre el 0,6% |
| 0,20 | 0,026 | 0,29 | arranque suave |
| 0,25 | 0,043 | 0,42 | aún en anticipación |
| 0,30 | 0,068 | 0,58 | despega |
| 0,40 | 0,152 | 1,18 | acelera |
| 0,50 | 0,338 | 2,91 | zona rápida |
| 0,55 | ≈ 0,53 | **≈ 4,2 (máx.)** | máxima velocidad |
| 0,60 | 0,708 | 2,97 | frena |
| 0,65 | ≈ 0,82 | ≈ 1,9 | frenada |
| 0,70 | 0,890 | 1,07 | 89% del recorrido hecho |
| 0,75 | 0,933 | 0,70 | |
| 0,80 | 0,962 | 0,46 | |
| 0,90 | 0,992 | 0,17 | casi asentado |
| 1,00 | 1,000 | 0,00 | aterrizaje |

Hitos: y = 0,10 en x = 0,347 · y = 0,25 en x = 0,464 · y = 0,50 en x = 0,545 ·
y = 0,75 en x = 0,616 · y = 0,90 en x = 0,710 · y = 0,95 en x = 0,777 · y = 0,99 en x = 0,889.

## 3. Qué significa para la animación

- **Mitad del tiempo → un tercio del recorrido** (x=0,5 → y=0,34). La primera mitad es
  "cargar el gesto"; la segunda es el golpe.
- **Entre x=0,40 y x=0,70 (30% del tiempo) se recorre del 15% al 89%**: el 74% del movimiento
  ocurre en ese tramo. Máxima pendiente ≈ 4,2 en x≈0,55.
- **Últimos 10% del tiempo (x 0,9→1): apenas 0,8% del recorrido**. El papel ya está posado;
  ese pequeño resto evita un corte artificial y da sensación de "pegado".
- Comportamiento visual: **entra, choca y se queda**. No hay rebote ni elasticidad. Encaja con
  papel/cartón (peso, rigidez) y con stop-motion (el golpe ocurre en 1–2 saltos de 14 fps).

## 4. Dónde se usa y dónde no

| Uso | Reloj | Curva |
| --- | --- | --- |
| Entrada de foto, tarjeta, etiqueta, sello, letras | `tq` (14 fps) | `easeCarton` |
| Salida de escena (foto vuela, texto cae) | `tq` (14 fps) | `easeCarton` |
| Cinta al pegarse (escala/rotación) | `tq` (14 fps) | `easeCarton` |
| Barra de resaltado de la palabra clave | `tf` (30 fps) | `easeCarton` (0,40 s) |
| Subrayado de tinta (doble pasada) | `tf` (30 fps) | `easeCarton` (0,50 s) |
| Golpe de escala de la palabra (±4,5%) | `tf` (30 fps) | `easeCarton` (0,62 s) |
| Trazo de rotulador (flecha, honda) | `tf` (30 fps) | `easeCarton` (0,55–0,62 s) |
| Cámara (zoom, vaivén, rotación) | `tf` (30 fps) | `suave()` smoothstep, continua |
| Grano de film | frame | alternancia de textura + desplazamiento |

Por qué la cámara no usa `easeCarton`: su pendiente casi nula al principio y al final haría
que el zoom pareciera congelado y luego diera un tirón; el smoothstep mantiene velocidad
constante y suave. La cámara es "cámara", no "papel".

## 5. Duraciones recomendadas con esta curva

Como la curva concentra el movimiento en el tramo central (≈ 0,40–0,70 de la duración),
la duración total debe ser **~2,5 veces** la sensación de golpe que se quiera:

| Efecto | Duración `dur` | Golpe real (0,40–0,70) |
| --- | --- | --- |
| Letra recortada | 0,56 s | ~0,17 s |
| Sello | 0,34 s | ~0,10 s |
| Etiqueta / cinta | 0,40–0,50 s | ~0,12–0,15 s |
| Foto / tarjeta | 0,70–0,78 s | ~0,21–0,23 s |
| Barra de resaltado | 0,40 s | ~0,12 s |
| Subrayado | 0,50 s | ~0,15 s |

Si se acorta demasiado (`dur < 0,25 s`), el paso por 14 fps deja el golpe en 2–3 frames y se
pierde la lectura; si se alarga (`dur > 1 s`), la anticipación se hace pesada.

## 6. Reproducir el análisis

```powershell
python - <<'PY'   # (en PowerShell, guardar como archivo .py)
def bez(t,a1,a2):
    A=1-3*a2+3*a1; B=3*a2-6*a1; C=3*a1
    return ((A*t+B)*t+C)*t
def y_at_x(x):
    lo,hi=0.0,1.0
    for _ in range(60):
        m=(lo+hi)/2
        if bez(m,0.82,0.30)<x: lo=m
        else: hi=m
    return bez((lo+hi)/2,0.0,1.0)
for x in (0.1,0.25,0.5,0.6,0.7,0.9): print(x, round(y_at_x(x),4))
PY
```

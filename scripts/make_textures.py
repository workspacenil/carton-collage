#!/usr/bin/env python
"""Genera texturas procedurales (papel, carton, grano de film) para el collage.

Salida por defecto: remotion/public/textures/
  papel.png        900x900  fibras de papel claro (se tinta con background-blend-mode)
  carton.png       900x900  carton corrugado en gris claro (canal de onda visible)
  grano_1.png      640x640  grano de film (gris medio, usar mix-blend-mode: overlay)
  grano_2.png      640x640  segunda fase para alternar por frame

Requiere numpy, Pillow y scipy (venv-colagem de edit-labs-ai).
Uso: python make_textures.py [carpeta_salida]
"""
from __future__ import annotations

import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter

RNG = np.random.default_rng(1966)


def norm(a: np.ndarray) -> np.ndarray:
    return (a - a.mean()) / (a.std() + 1e-6)


def papel(size: int = 900) -> np.ndarray:
    h = w = size
    base = np.full((h, w), 236.0, dtype=np.float32)
    # fibras largas y suaves (direccion horizontal dominante)
    fib = gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=(0.7, 9.0), mode="wrap")
    fib = norm(fib) * 5.2
    fib2 = gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=(6.0, 0.8), mode="wrap")
    fib2 = norm(fib2) * 2.2
    fino = norm(gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=0.55, mode="wrap")) * 3.6
    manchas = norm(gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=38.0, mode="wrap")) * 3.2
    g = base + fib + fib2 + fino + manchas
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), "L")
    d = ImageDraw.Draw(im)
    # motas oscuras y fibras sueltas
    for _ in range(380):
        x, y = RNG.integers(0, w), RNG.integers(0, h)
        r = float(RNG.choice([0.6, 0.8, 1.0, 1.4, 1.9]))
        v = int(RNG.integers(120, 190))
        d.ellipse((x - r, y - r, x + r, y + r), fill=v)
    for _ in range(26):
        x, y = RNG.integers(0, w), RNG.integers(0, h)
        ln = int(RNG.integers(14, 46))
        ang = RNG.normal(0.1, 0.25)
        d.line((x, y, x + ln * np.cos(ang), y + ln * np.sin(ang)), fill=int(RNG.integers(170, 205)), width=1)
    return np.asarray(im, dtype=np.float32)


def carton(size: int = 900) -> np.ndarray:
    h = w = size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    # onda de la flauta (vertical) con pequena ondulacion
    wob = gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=6.0, mode="wrap")
    wob = norm(wob) * 2.2
    onda = np.sin(2 * np.pi * (x + wob) / 15.0)
    # sombra de la flauta: diente de sierra suave
    onda2 = np.sin(2 * np.pi * (x + wob * 0.5) / 30.0)
    base = 226.0
    relieve = onda * 13.0 + onda2 * 5.0
    fib = norm(gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=(0.9, 5.0), mode="wrap")) * 7.0
    fino = norm(gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=0.6, mode="wrap")) * 5.0
    manchas = norm(gaussian_filter(RNG.normal(0, 1, (h, w)), sigma=44.0, mode="wrap")) * 9.0
    g = base + relieve + fib + fino + manchas
    im = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8), "L")
    d = ImageDraw.Draw(im)
    # rasguños y marcas de uso
    for _ in range(16):
        x0, y0 = RNG.integers(0, w), RNG.integers(0, h)
        ln = int(RNG.integers(30, 150))
        ang = RNG.uniform(-0.5, 0.5)
        pts = [(x0, y0), (x0 + ln * np.cos(ang), y0 + ln * np.sin(ang))]
        d.line(pts, fill=int(RNG.integers(180, 215)), width=1)
    for _ in range(240):
        x, y = RNG.integers(0, w), RNG.integers(0, h)
        r = float(RNG.choice([0.6, 0.9, 1.3, 1.8]))
        d.ellipse((x - r, y - r, x + r, y + r), fill=int(RNG.integers(150, 205)))
    return np.asarray(im, dtype=np.float32)


def grano(size: int = 640, seed: int = 1) -> Image.Image:
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, (size, size)).astype(np.float32)
    suave = gaussian_filter(n, sigma=0.6)
    suave = (suave - suave.mean()) / (suave.std() + 1e-6)
    arr = 128.0 + suave * 46.0
    # polvo: motas blancas y negras
    for _ in range(46):
        x, y = rng.integers(0, size), rng.integers(0, size)
        r = float(rng.choice([0.6, 0.9, 1.2, 1.6, 2.1]))
        arr[max(0, y - int(r)):y + int(r) + 1, max(0, x - int(r)):x + int(r) + 1] = 128 + rng.choice([-1, 1]) * rng.uniform(60, 105)
    # alguna pelusa
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "L")
    d = ImageDraw.Draw(im)
    for _ in range(3):
        x, y = rng.integers(0, size), rng.integers(0, size)
        pts = [(x, y)]
        for _k in range(4):
            pts.append((pts[-1][0] + rng.integers(-14, 15), pts[-1][1] + rng.integers(6, 22)))
        d.line(pts, fill=int(rng.integers(185, 225)), width=1)
    return im.convert("RGB")


def main() -> int:
    here = os.path.dirname(os.path.abspath(__file__))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(here, "..", "remotion", "public", "textures"))
    os.makedirs(out, exist_ok=True)
    Image.fromarray(np.clip(papel(), 0, 255).astype(np.uint8), "L").save(os.path.join(out, "papel.png"), optimize=True)
    Image.fromarray(np.clip(carton(), 0, 255).astype(np.uint8), "L").save(os.path.join(out, "carton.png"), optimize=True)
    grano(seed=11).save(os.path.join(out, "grano_1.png"), optimize=True)
    grano(seed=29).save(os.path.join(out, "grano_2.png"), optimize=True)
    for f in sorted(os.listdir(out)):
        p = os.path.join(out, f)
        if os.path.isfile(p):
            print(f"{f}  {os.path.getsize(p)//1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())

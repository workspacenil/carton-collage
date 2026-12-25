#!/usr/bin/env python
"""Prepara material de archivo para el estilo carton collage (B/N).

Modos:
  cutout     quita el fondo con rembg (u2net) y deja un recorte con alfa
  luminance  recorta por luminancia (ideal para objetos claros sobre cielo negro)
  foto       foto B/N con grano y contraste suave
  halftone   trama de puntos de periodico (tinta negra sobre papel claro)
  circulo    disco perfecto con alfa (lunas, sellos, retratos circulares)

Uso:
  python procesar_assets.py --spec plantillas/assets-ejemplo.json

El spec es una lista de trabajos con rutas relativas a "dir" (carpeta de assets,
normalmente remotion/public/assets/<tema>). Requiere Pillow y numpy; para cutout,
rembg + onnxruntime (venv-colagem de edit-labs-ai); para luminance, opencv-python.
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps


# --------------------------------------------------------------------------- #
# utilidades
# --------------------------------------------------------------------------- #
def load_rgb(path: str) -> Image.Image:
    return ImageOps.exif_transpose(Image.open(path)).convert("RGB")


def crop_rel(im: Image.Image, crop) -> Image.Image:
    """crop = [cx, cy, w, h] en fraccion 0..1 relativo al tamano de la imagen."""
    if not crop:
        return im
    cx, cy, w, h = crop
    W, H = im.size
    left = int(max(0, (cx - w / 2) * W))
    top = int(max(0, (cy - h / 2) * H))
    right = int(min(W, (cx + w / 2) * W))
    bottom = int(min(H, (cy + h / 2) * H))
    return im.crop((left, top, right, bottom))


def limitar(im: Image.Image, max_side: int) -> Image.Image:
    if max(im.size) > max_side:
        f = max_side / max(im.size)
        im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    return im


def gray_array(
    im: Image.Image,
    contrast: float = 1.08,
    gamma: float = 1.0,
    percentiles=(1.0, 99.0),
    grain: float = 0.012,
    seed: int = 7,
) -> np.ndarray:
    """Devuelve un array float 0..1 en blanco y negro con contraste ajustado."""
    g = np.asarray(im.convert("L"), dtype=np.float32) / 255.0
    lo, hi = np.percentile(g, percentiles)
    g = np.clip((g - lo) / max(1e-6, hi - lo), 0.0, 1.0)
    g = np.power(g, gamma)
    g = 0.5 + (g - 0.5) * contrast
    g = np.clip(g, 0.0, 1.0)
    if grain > 0:
        rng = np.random.default_rng(seed)
        g = np.clip(g + rng.normal(0.0, grain, g.shape).astype(np.float32), 0.0, 1.0)
    return g


def rgba_from_gray_alpha(g: np.ndarray, alpha: np.ndarray) -> Image.Image:
    g8 = (np.clip(g, 0, 1) * 255).astype(np.uint8)
    a8 = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    arr = np.dstack([g8, g8, g8, a8])
    return Image.fromarray(arr, "RGBA")


# --------------------------------------------------------------------------- #
# modos
# --------------------------------------------------------------------------- #
def modo_foto(im: Image.Image, job: dict) -> Image.Image:
    im = limitar(crop_rel(im, job.get("crop")), job.get("max", 1100))
    g = gray_array(
        im,
        contrast=job.get("contrast", 1.1),
        gamma=job.get("gamma", 1.0),
        grain=job.get("grain", 0.015),
        seed=job.get("seed", 7),
    )
    return Image.fromarray((g * 255).astype(np.uint8), "L").convert("RGB")


def modo_circulo(im: Image.Image, job: dict) -> Image.Image:
    im = crop_rel(im, job.get("crop"))
    # recorte cuadrado centrado
    W, H = im.size
    s = min(W, H)
    im = im.crop(((W - s) // 2, (H - s) // 2, (W + s) // 2, (H + s) // 2))
    im = limitar(im, job.get("max", 820))
    g = gray_array(
        im,
        contrast=job.get("contrast", 1.1),
        gamma=job.get("gamma", 1.0),
        grain=job.get("grain", 0.012),
        seed=job.get("seed", 11),
    )
    S = 3
    m = Image.new("L", (im.width * S, im.height * S), 0)
    d = ImageDraw.Draw(m)
    pad = 2
    d.ellipse((pad * S, pad * S, im.width * S - pad * S, im.height * S - pad * S), fill=255)
    m = m.resize(im.size, Image.LANCZOS)
    alpha = np.asarray(m, dtype=np.float32) / 255.0
    return rgba_from_gray_alpha(g, alpha)


def modo_luminance(im: Image.Image, job: dict) -> Image.Image:
    import cv2  # opencv-python

    max_side = job.get("max", 1000)
    im = crop_rel(im, job.get("crop"))
    im = limitar(im, int(max_side * 1.3))
    lo = job.get("lo", 16) / 255.0
    hi = job.get("hi", 62) / 255.0
    raw = np.asarray(im.convert("L"), dtype=np.float32) / 255.0
    alpha = np.clip((raw - lo) / max(1e-6, hi - lo), 0.0, 1.0)
    a8 = (alpha * 255).astype(np.uint8)
    a8 = cv2.medianBlur(a8, 3)
    a8 = cv2.morphologyEx(a8, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # conservar componentes relevantes (objeto principal + piezas cercanas)
    n, labels, stats, _ = cv2.connectedComponentsWithStats((a8 > 24).astype(np.uint8), 8)
    if n > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        maxa = int(areas.max())
        keep = np.zeros_like(a8)
        for i in range(1, n):
            if stats[i, cv2.CC_STAT_AREA] >= max(30, 0.004 * maxa):
                keep[labels == i] = 255
        if job.get("close", True):
            keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        # agrandar 1 px para que el alfa no muerda el borde
        keep = cv2.dilate(keep, np.ones((3, 3), np.uint8), iterations=1)
        a8 = cv2.bitwise_and(a8, keep)
    alpha = cv2.GaussianBlur(a8, (3, 3), 0).astype(np.float32) / 255.0
    g = gray_array(
        im,
        contrast=job.get("contrast", 1.12),
        gamma=job.get("gamma", 0.95),
        percentiles=(0.5, 99.7),
        grain=job.get("grain", 0.014),
        seed=job.get("seed", 5),
    )
    out = rgba_from_gray_alpha(g, alpha)
    bbox = out.getbbox()
    if bbox:
        pad = 6
        out = out.crop((max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(out.width, bbox[2] + pad), min(out.height, bbox[3] + pad)))
    return limitar(out.convert("RGBA"), max_side)


def modo_cutout(im: Image.Image, job: dict) -> Image.Image:
    from rembg import new_session, remove  # import perezoso

    im = crop_rel(im, job.get("crop"))
    im = limitar(im, job.get("max_in", 1400))
    session = new_session(job.get("model", "u2net"))
    recorte = remove(im, session=session, alpha_matting=False)
    recorte = recorte.convert("RGBA")
    rgba = np.asarray(recorte, dtype=np.float32) / 255.0
    rgb = Image.fromarray((rgba[..., :3] * 255).astype(np.uint8), "RGB")
    g = gray_array(
        rgb,
        contrast=job.get("contrast", 1.1),
        gamma=job.get("gamma", 1.0),
        percentiles=(1.0, 99.0),
        grain=job.get("grain", 0.012),
        seed=job.get("seed", 3),
    )
    alpha = rgba[..., 3]
    # suavizar un poco el borde y eliminar restos de fondo flotantes
    out = rgba_from_gray_alpha(g, alpha)
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    return limitar(out, job.get("max", 1100))


def modo_halftone(im: Image.Image, job: dict) -> Image.Image:
    im = crop_rel(im, job.get("crop"))
    im = limitar(im, job.get("max", 1100))
    g = gray_array(
        im,
        contrast=job.get("contrast", 1.14),
        gamma=job.get("gamma", 1.0),
        grain=0.0,
        seed=job.get("seed", 1),
    )
    H, W = g.shape
    cell = float(job.get("cell", 5.5))
    ang = math.radians(float(job.get("angle", 45)))
    ink = tuple(job.get("ink", (17, 17, 16)))
    paper = tuple(job.get("paper", (233, 232, 225)))
    S = 3
    canvas = Image.new("RGB", (W * S, H * S), paper)
    draw = ImageDraw.Draw(canvas)
    cx, cy = W / 2.0, H / 2.0
    R = math.hypot(W, H) / 2.0 + cell
    ct, st = math.cos(ang), math.sin(ang)
    n = int(math.ceil(2 * R / cell))
    us = cx + (np.arange(n) - n / 2 + 0.5) * cell
    vs = cy + (np.arange(n) - n / 2 + 0.5) * cell
    U, V = np.meshgrid(us, vs)
    X = cx + (U - cx) * ct - (V - cy) * st
    Y = cy + (U - cx) * st + (V - cy) * ct
    keep = (X > -cell) & (X < W + cell) & (Y > -cell) & (Y < H + cell)
    Xs, Ys = X[keep], Y[keep]
    # muestreo bilineal de la imagen
    x0 = np.floor(Xs).astype(int)
    y0 = np.floor(Ys).astype(int)
    fx = Xs - x0
    fy = Ys - y0
    def at(yy, xx):
        ok = (yy >= 0) & (yy < H) & (xx >= 0) & (xx < W)
        yy2 = np.clip(yy, 0, H - 1)
        xx2 = np.clip(xx, 0, W - 1)
        return np.where(ok, g[yy2, xx2], 1.0)
    val = (
        at(y0, x0) * (1 - fx) * (1 - fy)
        + at(y0, x0 + 1) * fx * (1 - fy)
        + at(y0 + 1, x0) * (1 - fx) * fy
        + at(y0 + 1, x0 + 1) * fx * fy
    )
    dark = 1.0 - val
    # curva de tinta: los negros se cierran, las luces quedan limpias
    dark = np.clip((dark - 0.04) * 1.12, 0.0, 1.0)
    radii = cell * float(job.get("dot", 0.66)) * np.sqrt(dark)
    for (x, y, r) in zip(Xs, Ys, radii):
        if r < 0.18:
            continue
        x0i, y0i = (x - r) * S, (y - r) * S
        x1i, y1i = (x + r) * S, (y + r) * S
        draw.ellipse((x0i, y0i, x1i, y1i), fill=ink)
    out = canvas.resize((W, H), Image.LANCZOS)
    # leve grano de papel
    arr = np.asarray(out, dtype=np.float32)
    rng = np.random.default_rng(job.get("seed", 1))
    arr = np.clip(arr + rng.normal(0, 2.2, arr.shape[:2])[..., None], 0, 255)
    return Image.fromarray(arr.astype(np.uint8), "RGB")


MODOS = {
    "foto": modo_foto,
    "circulo": modo_circulo,
    "luminance": modo_luminance,
    "cutout": modo_cutout,
    "halftone": modo_halftone,
}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--spec", required=True, help="JSON con {dir, jobs:[{in,out,mode,...}]}")
    ap.add_argument("--only", nargs="*", help="procesar solo estos nombres de salida")
    args = ap.parse_args()

    spec_path = os.path.abspath(args.spec)
    spec = json.load(open(spec_path, encoding="utf-8"))
    base = spec.get("dir") or os.path.dirname(spec_path)
    if not os.path.isabs(base):
        base = os.path.join(os.path.dirname(spec_path), base)
    base = os.path.normpath(base)
    os.makedirs(base, exist_ok=True)

    for job in spec.get("jobs", []):
        out_name = job["out"]
        if args.only and out_name not in args.only and os.path.splitext(out_name)[0] not in args.only:
            continue
        src = os.path.join(base, job["in"])
        dst = os.path.join(base, out_name)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        try:
            im = load_rgb(src)
            out = MODOS[job["mode"]](im, job)
            out.save(dst, optimize=True)
            print(f"[ok] {out_name}  {out.size[0]}x{out.size[1]}  {out.mode}  {os.path.getsize(dst)//1024} KB")
        except Exception as e:  # noqa: BLE001
            print(f"[ERROR] {out_name}: {type(e).__name__}: {e}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

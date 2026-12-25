#!/usr/bin/env python
"""Busca y descarga material de archive.org (Internet Archive) con metadatos y licencia.

Muchos fondos de archive.org son de dominio publico o tienen licencias Creative Commons;
NO todas. Este script guarda la licencia declarada (licenseurl / rights) junto a cada
descarga para que puedas revisarla antes de publicar el video.

Uso:
  python fetch_archive.py --search "apollo 13" --rows 15
  python fetch_archive.py --ids apollo13-... --out remotion/public/assets/<tema>/raw --fuentes remotion/public/assets/<tema>/sources.json
  python fetch_archive.py --ids ident1 ident2 --solo-fotos --max-lado 2400

Solo usa la libreria estandar (urllib). Guarda un <identificador>__<fichero> y actualiza sources.json.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.parse
import urllib.request

SEARCH = "https://archive.org/advancedsearch.php"
META = "https://archive.org/metadata/"
DL = "https://archive.org/download/"
UA = {"User-Agent": "carton-collage-skill/1.0 (documental collage; local)"}

EXT_FOTO = (".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp")


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def buscar(query: str, rows: int, mediatype: str | None = None) -> list[dict]:
    q = query
    if mediatype:
        # varios tipos van entre parentesis: mediatype:(image OR movies)
        mt = " OR ".join(t.strip() for t in mediatype.replace(",", " ").split() if t.strip())
        q = f"({query}) AND mediatype:({mt})"
    params = [
        ("q", q),
        ("fl[]", "identifier"),
        ("fl[]", "title"),
        ("fl[]", "year"),
        ("fl[]", "date"),
        ("fl[]", "mediatype"),
        ("fl[]", "licenseurl"),
        ("fl[]", "downloads"),
        ("rows", str(rows)),
        ("sort[]", "downloads desc"),
        ("output", "json"),
    ]
    data = get_json(f"{SEARCH}?{urllib.parse.urlencode(params)}")
    docs = data.get("response", {}).get("docs", [])
    out = []
    for d in docs:
        out.append(
            {
                "identifier": d.get("identifier"),
                "title": d.get("title"),
                "year": d.get("year"),
                "date": d.get("date"),
                "mediatype": d.get("mediatype"),
                "licenseurl": d.get("licenseurl"),
                "downloads": d.get("downloads"),
            }
        )
    return out


def metadatos(identifier: str) -> dict:
    return get_json(META + urllib.parse.quote(identifier))


def elegir_fichero(meta: dict, solo_fotos: bool, max_mb: float) -> dict | None:
    """Elige la mejor imagen del item: prioriza JPG/PNG grandes pero < max_mb."""
    mejor = None
    mejor_peso = -1
    for f in meta.get("files", []):
        nombre = f.get("name", "")
        ext = os.path.splitext(nombre.lower())[1]
        if solo_fotos and ext not in EXT_FOTO:
            continue
        fmt = (f.get("format") or "").lower()
        if solo_fotos and not (ext in EXT_FOTO or "image" in fmt or "jpeg" in fmt or "png" in fmt):
            continue
        try:
            size = int(f.get("size") or 0)
        except ValueError:
            size = 0
        if size <= 0 or size > max_mb * 1024 * 1024:
            continue
        # preferir formatos faciles de leer
        bonus = 1.0
        if ext in (".jpg", ".jpeg"):
            bonus = 1.6
        elif ext == ".png":
            bonus = 1.4
        elif ext in (".tif", ".tiff"):
            bonus = 1.1
        if "thumbnail" in nombre.lower():
            bonus *= 0.2
        peso = size * bonus
        if peso > mejor_peso:
            mejor_peso = peso
            mejor = f
    return mejor


def descargar(url: str, destino: str) -> int:
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    req = urllib.request.Request(url, headers=UA)
    tmp = destino + ".part"
    with urllib.request.urlopen(req, timeout=180) as r, open(tmp, "wb") as f:
        while True:
            trozo = r.read(1 << 16)
            if not trozo:
                break
            f.write(trozo)
    os.replace(tmp, destino)
    return os.path.getsize(destino)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--search", help="consulta de busqueda (listado, no descarga)")
    ap.add_argument("--ids", nargs="+", help="identificadores de archive.org a descargar")
    ap.add_argument("--out", default="remotion/public/assets/archive/raw", help="carpeta de salida")
    ap.add_argument("--fuentes", default=None, help="sources.json donde anotar metadatos (def: <out>/../sources.json)")
    ap.add_argument("--rows", type=int, default=15)
    ap.add_argument("--mediatype", default="image,movies", help="tipos separados por comas; vacio = todos")
    ap.add_argument("--solo-fotos", action="store_true", help="descargar solo imagenes")
    ap.add_argument("--max-mb", type=float, default=25.0, help="tamano maximo por fichero (MB)")
    args = ap.parse_args()

    if args.search:
        for d in buscar(args.search, args.rows, args.mediatype or None):
            lic = d["licenseurl"] or "sin licencia declarada"
            print(f"{d['identifier']:40} {str(d['year'] or d['date'] or '')[:10]:12} {lic}")
            print(f"    {d['title']}")
        return 0

    if not args.ids:
        ap.error("indica --search o --ids")

    out = os.path.abspath(args.out)
    fuentes_path = os.path.abspath(args.fuentes) if args.fuentes else os.path.join(out, "..", "sources.json")
    fuentes: list[dict] = []
    if os.path.exists(fuentes_path):
        try:
            fuentes = json.load(open(fuentes_path, encoding="utf-8"))
        except Exception:  # noqa: BLE001
            fuentes = []

    for ident in args.ids:
        try:
            meta = metadatos(ident)
            m = meta.get("metadata", {}) or {}
            f = elegir_fichero(meta, args.solo_fotos, args.max_mb)
            if not f:
                print(f"[aviso] {ident}: sin ficheros validos (< {args.max_mb} MB)")
                continue
            nombre = os.path.basename(f["name"])
            destino = os.path.join(out, f"{ident}__{nombre}")
            url = f"{DL}{urllib.parse.quote(ident)}/{urllib.parse.quote(f['name'])}"
            size = descargar(url, destino)
            print(f"[ok] {ident} -> {os.path.basename(destino)}  ({size/1024:.0f} KB)")
            fuentes.append(
                {
                    "id": ident,
                    "fuente": f"https://archive.org/details/{ident}",
                    "fichero": f["name"],
                    "descargado": os.path.relpath(destino, os.path.dirname(fuentes_path)).replace("\\", "/"),
                    "titulo": m.get("title"),
                    "autor": m.get("creator"),
                    "anio": m.get("year") or m.get("date"),
                    "licencia": m.get("licenseurl") or m.get("rights") or "sin licencia declarada: revisar antes de usar",
                    "coleccion": m.get("collection"),
                }
            )
            time.sleep(0.4)
        except Exception as ex:  # noqa: BLE001
            print(f"[ERROR] {ident}: {ex}", file=sys.stderr)

    os.makedirs(os.path.dirname(fuentes_path), exist_ok=True)
    with open(fuentes_path, "w", encoding="utf-8") as ff:
        json.dump(fuentes, ff, ensure_ascii=False, indent=2)
    print(f"fuentes -> {fuentes_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

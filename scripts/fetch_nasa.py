#!/usr/bin/env python
"""Busca y descarga imagenes de la NASA (NASA Images API) con metadatos y fuentes.

Las imagenes de la NASA son, por norma general, de dominio publico (uso educativo
e informativo). Revisa igualmente las guias: https://www.nasa.gov/nasa-brand-center/images-and-media/

Uso:
  python fetch_nasa.py --search "apollo 13" --limit 15
  python fetch_nasa.py --ids S69-62224 AS13-58-8458 --out public/assets/apolo13/raw
  python fetch_nasa.py --ids @lista.txt --out ... --fuentes public/assets/apolo13/sources.json

Solo usa la libreria estandar (urllib). Guarda un <id>.jpg y actualiza sources.json.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

API = "https://images-api.nasa.gov"
UA = {"User-Agent": "carton-collage-skill/1.0 (documental collage; local)"}
LICENCIA = (
    "NASA media usage guidelines: generalmente no sujeto a copyright; "
    "https://www.nasa.gov/nasa-brand-center/images-and-media/"
)


def get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def buscar(query: str, media_type: str, limit: int) -> list[dict]:
    qs = urllib.parse.urlencode(
        {"q": query, "media_type": media_type, "page_size": min(limit, 100)}
    )
    data = get_json(f"{API}/search?{qs}")
    col = data.get("collection", {})
    out = []
    for item in col.get("items", []):
        d = item.get("data", [{}])[0]
        links = item.get("links", [])
        out.append(
            {
                "nasa_id": d.get("nasa_id"),
                "title": d.get("title"),
                "media_type": d.get("media_type"),
                "date_created": d.get("date_created"),
                "center": d.get("center"),
                "description": (d.get("description") or "")[:600],
                "thumb": links[0].get("href") if links else None,
            }
        )
    return out[:limit]


def buscar_por_id(nasa_id: str) -> dict:
    qs = urllib.parse.urlencode({"nasa_id": nasa_id})
    data = get_json(f"{API}/search?{qs}")
    items = data.get("collection", {}).get("items", [])
    if items:
        d = items[0].get("data", [{}])[0]
        return {
            "nasa_id": d.get("nasa_id", nasa_id),
            "title": d.get("title") or nasa_id,
            "media_type": d.get("media_type"),
            "date_created": d.get("date_created"),
            "center": d.get("center"),
            "description": (d.get("description") or "")[:800],
        }
    return {"nasa_id": nasa_id, "title": nasa_id}


def elegir_asset(hrefs: list[str], tipo: str) -> str | None:
    ext = ("jpg", "jpeg") if tipo == "image" else ("mp4",)
    prefer = [f"~orig.{e}" for e in ext] + [f"~large.{e}" for e in ext]
    prefer += [f"~medium.{e}" for e in ext] + [f"~small.{e}" for e in ext]
    for suf in prefer:
        for h in hrefs:
            if h.lower().split("?")[0].endswith(suf):
                return h
    for h in hrefs:
        if h.lower().split("?")[0].endswith(tuple("." + e for e in ext)):
            return h
    return None


def resolver_asset(nasa_id: str, tipo: str) -> str | None:
    j = get_json(f"{API}/asset/{urllib.parse.quote(nasa_id)}")
    hrefs = [it.get("href", "") for it in j.get("collection", {}).get("items", [])]
    url = elegir_asset(hrefs, tipo)
    if url and url.startswith("http://"):
        url = "https://" + url[len("http://") :]
    return url


def descargar(url: str, dst: str) -> None:
    if os.path.exists(dst) and os.path.getsize(dst) > 4096:
        print(f"  [ya existe] {os.path.basename(dst)}")
        return
    os.makedirs(os.path.dirname(dst) or ".", exist_ok=True)
    tmp = dst + ".part"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=180) as r, open(tmp, "wb") as f:
        while True:
            chunk = r.read(1 << 16)
            if not chunk:
                break
            f.write(chunk)
    os.replace(tmp, dst)
    print(f"  [ok] {os.path.basename(dst)} ({os.path.getsize(dst)//1024} KB)")


def actualizar_fuentes(path: str, nuevos: list[dict]) -> None:
    data = []
    if os.path.exists(path):
        try:
            data = json.load(open(path, encoding="utf-8"))
        except Exception:
            data = []
    por_id = {d.get("nasa_id"): d for d in data if isinstance(d, dict)}
    for n in nuevos:
        por_id[n["nasa_id"]] = n
    data = sorted(por_id.values(), key=lambda d: str(d.get("nasa_id")))
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"fuentes actualizadas: {path} ({len(data)} entradas)")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--search", help="texto a buscar (solo listado)")
    ap.add_argument("--media-type", default="image", choices=["image", "video", "audio"])
    ap.add_argument("--limit", type=int, default=20)
    ap.add_argument("--ids", nargs="*", help="IDs de la NASA a descargar")
    ap.add_argument("--out", default="public/assets/nasa/raw", help="carpeta de salida")
    ap.add_argument("--sources", default=None, help="ruta de sources.json (por defecto <out>/../sources.json)")
    args = ap.parse_args()

    if args.search:
        res = buscar(args.search, args.media_type, args.limit)
        print(f"{len(res)} resultados para {args.search!r}:")
        for r in res:
            print(f"{r['nasa_id']}\t{r['media_type']}\t{r['date_created']}\t{r['title']}")
        return 0

    ids = args.ids or []
    if len(ids) == 1 and ids[0].startswith("@"):
        ids = [l.strip() for l in open(ids[0][1:], encoding="utf-8") if l.strip() and not l.startswith("#")]
    if not ids:
        ap.error("indica --search o --ids")

    sources = args.sources or os.path.join(os.path.dirname(os.path.abspath(args.out)), "sources.json")
    nuevos = []
    for nasa_id in ids:
        print(f"- {nasa_id}")
        try:
            meta = buscar_por_id(nasa_id)
            tipo = meta.get("media_type") or ("video" if nasa_id.lower().endswith(".mp4") else "image")
            url = resolver_asset(nasa_id, tipo)
            if not url:
                print(f"  [sin asset] {nasa_id}")
                continue
            ext = ".mp4" if tipo == "video" else ".jpg"
            safe = re.sub(r"[^A-Za-z0-9._-]+", "_", nasa_id)
            dst = os.path.join(args.out, safe + ext)
            descargar(url, dst)
            meta.update(
                {
                    "source": "NASA Images API",
                    "source_url": f"https://images.nasa.gov/details/{urllib.parse.quote(nasa_id)}",
                    "download_url": url,
                    "file": os.path.relpath(dst, os.path.join(os.path.dirname(os.path.abspath(args.out)))).replace("\\", "/"),
                    "license": LICENCIA,
                    "credit": "NASA",
                    "downloaded": time.strftime("%Y-%m-%d"),
                }
            )
            nuevos.append(meta)
        except Exception as e:  # noqa: BLE001
            print(f"  [error] {nasa_id}: {e}")
    actualizar_fuentes(sources, nuevos)
    return 0


if __name__ == "__main__":
    sys.exit(main())

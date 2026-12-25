#!/usr/bin/env python
"""Calcula los tiempos del video (escenas, voz y palabra clave) y escribe el JSON de Remotion.

Entrada : guion (plantillas/guion-<tema>.json) + audios y <audio>.words.json generados por tts_dani.py
Salida  : remotion/src/data/<id>.json  (lo consume la composicion Remotion)
Opcional: remotion/public/audio/<id>_narracion.mp3 (narracion completa montada con ffmpeg)

Reglas de montaje:
  - Cada escena tiene su propio chunk de voz (misma voz y semilla) y un hueco de "gap" segundos.
  - La parte visual de la escena arranca "pre_roll" segundos antes de su voz; asi los papeles
    ya estan aterrizando cuando empieza a hablar Dani.
  - La palabra clave se busca en las marcas de tiempo por palabra de faster-whisper. Si no se
    encuentra (error de transcripcion), se interpola por posicion del caracter en la narracion.

Uso:
  python build_timing.py --guion plantillas/guion-apolo13.json --remotion remotion --narracion
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata


def normalizar(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "", s)


def tokens(texto: str) -> list[str]:
    texto = unicodedata.normalize("NFD", texto.lower())
    texto = "".join(c for c in texto if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", texto)


def duracion_audio(path: str) -> float | None:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return None
    try:
        res = subprocess.run(
            [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
            capture_output=True,
            text=True,
            timeout=30,
        )
        return float(res.stdout.strip())
    except Exception:  # noqa: BLE001
        return None


def buscar_palabra(palabras: list[dict], buscar: list[str], narracion: str, dur: float, palabra: str):
    """Devuelve (inicio_local, fin_local) en segundos relativos al chunk de voz."""
    if palabras and buscar:
        toks = [normalizar(w.get("w", "")) for w in palabras]
        aguja = [normalizar(b) for b in buscar]
        aguja = [a for a in aguja if a]
        # 1) coincidencia exacta de palabras consecutivas
        for i in range(0, len(toks) - len(aguja) + 1):
            if toks[i : i + len(aguja)] == aguja:
                return float(palabras[i]["inicio"]), float(palabras[i + len(aguja) - 1]["fin"])
        # 2) coincidencia laxa: el trozo normalizado de la transcripcion contiene la aguja
        unido = "".join(toks)
        pos = unido.find("".join(aguja))
        if pos >= 0:
            # mapear indice de caracter normalizado a indice de palabra
            acc = 0
            ini_i = fin_i = None
            for i, t in enumerate(toks):
                if ini_i is None and acc + len(t) > pos:
                    ini_i = i
                if acc + len(t) >= pos + len("".join(aguja)):
                    fin_i = i
                    break
                acc += len(t)
            if ini_i is not None and fin_i is not None:
                return float(palabras[ini_i]["inicio"]), float(palabras[fin_i]["fin"])
    # 3) reserva: interpolar por posicion del caracter en la narracion
    n = normalizar(narracion)
    p = n.find(normalizar(palabra))
    if p < 0 or not n:
        return dur * 0.45, min(dur, dur * 0.45 + 0.5)
    frac = p / max(1, len(n))
    frac_fin = min(1.0, (p + len(normalizar(palabra))) / max(1, len(n)))
    return dur * frac, dur * frac_fin


def montar_narracion(escenas: list[dict], rem: str, out: str) -> bool:
    """Monta un unico mp3 con los chunks colocados en su tiempo global (ffmpeg)."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("[aviso] ffmpeg no esta en el PATH; no se monta la narracion completa")
        return False
    entradas: list[str] = []
    filtros: list[str] = []
    etiquetas: list[str] = []
    for i, e in enumerate(escenas):
        entradas += ["-i", os.path.join(rem, "public", e["audio"])]
        ms = int(round(e["vozInicio"] * 1000))
        filtros.append(f"[{i}:a]adelay={ms}:all=1,aresample=44100[a{i}]")
        etiquetas.append(f"[a{i}]")
    filtros.append(f"{''.join(etiquetas)}amix=inputs={len(escenas)}:normalize=0:duration=longest[aout]")
    cmd = [ffmpeg, "-y", "-hide_banner", "-loglevel", "error", *entradas, "-filter_complex", ";".join(filtros), "-map", "[aout]", "-c:a", "libmp3lame", "-q:a", "3", out]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print("[aviso] no se pudo montar la narracion:", res.stderr.strip()[:300])
        return False
    print(f"narracion completa: {out}")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--guion", required=True)
    ap.add_argument("--remotion", default="remotion", help="carpeta remotion/")
    ap.add_argument("--narracion", action="store_true", help="montar tambien narracion completa en mp3")
    args = ap.parse_args()

    guion = json.load(open(args.guion, encoding="utf-8"))
    rem = os.path.abspath(args.remotion)
    pre = float(guion.get("pre_roll", 0.45))
    gap = float(guion.get("gap", 0.60))
    cola = float(guion.get("cola", 1.0))

    t_voz = pre
    escenas_out = []
    for idx, e in enumerate(guion["escenas"]):
        audio_rel = e["audio"]
        audio_abs = os.path.join(rem, "public", audio_rel)
        if not os.path.exists(audio_abs):
            print(f"[ERROR] falta el audio {audio_abs}; ejecuta tts_dani.py antes", file=sys.stderr)
            return 1
        words_path = audio_abs + ".words.json"
        words = json.load(open(words_path, encoding="utf-8")) if os.path.exists(words_path) else {}
        dur = duracion_audio(audio_abs) or words.get("duracion") or 5.0
        ini_local, fin_local = buscar_palabra(
            words.get("palabras", []),
            e.get("palabra_buscar") or [e.get("palabra", "")],
            e.get("narracion", ""),
            dur,
            e.get("palabra", ""),
        )
        e2 = dict(e)
        e2["duracionVoz"] = round(dur, 3)
        e2["vozInicio"] = round(t_voz, 3)
        e2["palabraInicio"] = round(t_voz + max(0.0, ini_local - 0.03), 3)
        e2["palabraFin"] = round(t_voz + min(dur, fin_local), 3)
        e2["inicio"] = 0.0
        e2["fin"] = 0.0
        escenas_out.append(e2)
        t_voz += dur + gap

    # tiempos visuales
    for i, e in enumerate(escenas_out):
        if i == 0:
            e["inicio"] = 0.0
        else:
            e["inicio"] = round(max(0.0, e["vozInicio"] - pre), 3)
        if i < len(escenas_out) - 1:
            e["fin"] = round(max(0.0, escenas_out[i + 1]["vozInicio"] - pre), 3)
        else:
            e["fin"] = round(e["vozInicio"] + e["duracionVoz"] + cola, 3)
        # coherencia: la voz no puede empezar antes del inicio visual
        if e["vozInicio"] < e["inicio"]:
            e["vozInicio"] = e["inicio"]

    duracion = escenas_out[-1]["fin"]
    timing = {
        "id": guion["id"],
        "titulo": guion.get("titulo", guion["id"]),
        "fps": int(guion.get("fps", 30)),
        "ancho": int(guion.get("ancho", 1080)),
        "alto": int(guion.get("alto", 1920)),
        "duracion": round(duracion, 3),
        "voz": guion.get("voz", "Dani"),
        "escenas": escenas_out,
    }
    dst = os.path.join(rem, "src", "data", f"{guion['id']}.json")
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(timing, f, ensure_ascii=False, indent=2)

    print(f"timing -> {dst}")
    print(f"{'escena':8} {'visual':>15} {'voz':>8} {'palabra':>22} {'palabraInicio':>14}")
    for e in escenas_out:
        print(
            f"{e['id']:8} {e['inicio']:6.2f}-{e['fin']:6.2f}s   {e['vozInicio']:6.2f}s   "
            f"{e['palabra']:>10} {e.get('palabraInicio', 0):6.2f}-{e.get('palabraFin', 0):5.2f}s"
        )
    print(f"duracion total: {timing['duracion']} s  ({int(round(timing['duracion'] * timing['fps']))} frames a {timing['fps']} fps)")

    if args.narracion:
        out = os.path.join(rem, "public", "audio", f"{guion['id']}_narracion.mp3")
        montar_narracion(escenas_out, rem, out)
    return 0


if __name__ == "__main__":
    sys.exit(main())

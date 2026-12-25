#!/usr/bin/env python
"""Voz local con VoiceStudio (voz "Dani") + alineado de palabras con faster-whisper.

Para cada escena del guion:
  1. Llama al CLI de VoiceStudio:  voicestudio speak --voice Dani --language es --text-file ...
  2. Genera el audio indicado en e["audio"] (p. ej. remotion/public/audio/apolo13_s1.wav)
  3. Alinea palabras (timestamps por palabra) con faster-whisper (modelo en cache local;
     el audio se decodifica con ffmpeg a float32 16 kHz) y guarda <archivo>.words.json junto al audio.

Requiere: VoiceStudio instalado y la voz "Dani" creada (ver references/voz-dani.md),
y faster-whisper en el Python que ejecuta este script (venv-motion de edit-labs-ai).

Uso:
  python tts_dani.py --guion plantillas/guion-apolo13.json --remotion remotion
  python tts_dani.py --texto "Hola..." --voz Dani --out remotion/public/audio/prueba.wav
  python tts_dani.py --guion ... --remotion ... --skip-tts      (solo alinear)
  python tts_dani.py --guion ... --remotion ... --skip-align    (solo voz)
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile

DEFAULT_VS = os.path.expandvars(
    r"%LOCALAPPDATA%\Programs\VoiceStudio\resources\cli\voicestudio.exe"
)
DEFAULT_MODEL = "small"


def ejecutar(cmd: list[str]) -> subprocess.CompletedProcess:
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(
            f"fallo {' '.join(cmd[:3])}: {res.stderr.strip() or res.stdout.strip()}"
        )
    return res


def hablar(
    vs: str,
    voz: str,
    idioma: str,
    texto: str,
    salida: str,
    speed: float | None = None,
    seed: int | None = None,
) -> None:
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".txt", delete=False) as t:
        t.write(texto)
        txt = t.name
    try:
        cmd = [
            vs,
            "speak",
            "--voice",
            voz,
            "--language",
            idioma,
            "--text-file",
            txt,
            "-o",
            salida,
            "--overwrite",
        ]
        if speed is not None:
            cmd += ["--speed", str(speed)]
        if seed is not None:
            cmd += ["--seed", str(seed)]
        try:
            ejecutar(cmd)
        finally:
            pass
    finally:
        try:
            os.unlink(txt)
        except OSError:
            pass
    if not os.path.exists(salida) or os.path.getsize(salida) < 1024:
        raise RuntimeError(f"VoiceStudio no genero un audio valido en {salida}")
    print(f"  [voz] {os.path.basename(salida)}  {os.path.getsize(salida)//1024} KB", flush=True)


def resolver_modelo_local(modelo: str) -> str | None:
    """Busca el snapshot ya descargado en la cache de Hugging Face para no depender de la red."""
    hub = os.path.join(os.path.expanduser("~"), ".cache", "huggingface", "hub")
    base = os.path.join(hub, f"models--Systran--faster-whisper-{modelo}", "snapshots")
    if not os.path.isdir(base):
        return None
    for snap in sorted(os.listdir(base), reverse=True):
        d = os.path.join(base, snap)
        if os.path.exists(os.path.join(d, "model.bin")):
            return d
    return None


def decodificar_16k(audio: str):
    """Decodifica a float32 mono 16 kHz con ffmpeg.

    Evita depender de PyAV para leer el audio (algunas versiones de faster-whisper
    y av son incompatibles en el argumento metadata_errors).
    """
    import numpy as np

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        for cand in (
            r"C:\Program Files\ffmpeg\bin\ffmpeg.exe",
            r"C:\Users\Nil\AppData\Local\Microsoft\WinGet\Links\ffmpeg.exe",
        ):
            if os.path.exists(cand):
                ffmpeg = cand
                break
    if not ffmpeg:
        raise RuntimeError("no se encuentra ffmpeg en el PATH")
    cmd = [ffmpeg, "-nostdin", "-v", "error", "-i", audio, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]
    res = subprocess.run(cmd, capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg no pudo decodificar {audio}: {res.stderr.decode('utf-8', 'replace')[:300]}")
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def alinear(audio: str, modelo: str, language: str, modelo_dir: str | None = None) -> dict:
    from faster_whisper import WhisperModel

    ruta = modelo_dir or resolver_modelo_local(modelo)
    if ruta:
        model = WhisperModel(ruta, device="cpu", compute_type="int8", local_files_only=True)
    else:
        # si no hay cache local, faster-whisper lo descargara la primera vez
        model = WhisperModel(modelo, device="cpu", compute_type="int8", local_files_only=False)
    pcm = decodificar_16k(audio)
    segments, info = model.transcribe(pcm, language=language, word_timestamps=True, beam_size=5)
    palabras = []
    texto = []
    for seg in segments:
        texto.append(seg.text.strip())
        for w in seg.words or []:
            word = (w.word or "").strip()
            if not word:
                continue
            palabras.append({"w": word, "inicio": round(float(w.start), 3), "fin": round(float(w.end), 3)})
    data = {
        "audio": os.path.basename(audio),
        "idioma": language,
        "modelo": modelo,
        "duracion": round(float(info.duration), 3),
        "texto": " ".join(texto),
        "palabras": palabras,
    }
    out = audio + ".words.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"  [alineado] {os.path.basename(out)}  {len(palabras)} palabras", flush=True)
    return data


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--guion", help="JSON de guion (plantillas/guion-*.json)")
    ap.add_argument("--remotion", default="remotion", help="carpeta remotion/ (para resolver rutas de audio)")
    ap.add_argument("--voz")
    ap.add_argument("--texto")
    ap.add_argument("--out")
    ap.add_argument("--idioma", default="es")
    ap.add_argument("--vs", default=DEFAULT_VS, help="ruta a voicestudio.exe")
    ap.add_argument("--speed", type=float, default=None)
    ap.add_argument("--seed", type=int, default=None, help="semilla de generacion (una por escena con 'seed' en el guion)")
    ap.add_argument("--modelo", default=DEFAULT_MODEL, help="modelo faster-whisper (small/base/...)")
    ap.add_argument("--modelo-dir", default=None, help="ruta local del modelo CTranslate2 (opcional)")
    ap.add_argument("--skip-tts", action="store_true", help="no sintetizar, solo alinear audios existentes")
    ap.add_argument("--skip-align", action="store_true", help="no alinear")
    args = ap.parse_args()

    if args.texto:
        if not args.out:
            ap.error("--texto requiere --out")
        hablar(args.vs, args.voz or "Dani", args.idioma, args.texto, args.out, args.speed)
        if not args.skip_align:
            alinear(args.out, args.modelo, args.idioma, args.modelo_dir)
        return 0

    if not args.guion:
        ap.error("indica --guion o --texto")
    if not os.path.exists(args.vs):
        print(f"[AVISO] no se encuentra VoiceStudio en {args.vs}; usa --vs o --skip-tts", file=sys.stderr)
    guion = json.load(open(args.guion, encoding="utf-8"))
    rem = os.path.abspath(args.remotion)
    voz = args.voz or guion.get("voz", "Dani")
    idioma = guion.get("idioma", "es")
    speed = args.speed if args.speed is not None else guion.get("speed")

    ok = True
    for e in guion["escenas"]:
        audio = os.path.join(rem, "public", e["audio"])
        print(f"- escena {e['id']}", flush=True)
        try:
            if not args.skip_tts:
                seed = e.get("seed", guion.get("seed"))
                hablar(args.vs, voz, idioma, e["narracion"], audio, speed, seed)
            if not args.skip_align:
                if not os.path.exists(audio):
                    raise FileNotFoundError(f"falta {audio}; ejecuta sin --skip-tts")
                alinear(audio, args.modelo, idioma, args.modelo_dir)
        except Exception as ex:  # noqa: BLE001
            ok = False
            print(f"  [ERROR] {ex}", file=sys.stderr)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

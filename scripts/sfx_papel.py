#!/usr/bin/env python
"""Sintetiza efectos de sonido de papel y carton (WAV mono 44.1 kHz).

Salida por defecto: remotion/public/sfx/
  golpe.wav    carton/papel que aterriza (slap sordo + chasquido)
  roce.wav     papel que se desliza
  cinta.wav    trozo de cinta adhesiva que se pega
  sello.wav    sello de goma sobre papel
  corte.wav    tijera (dos cortes rapidos) para transiciones o rotulos

Requiere numpy y scipy (venv-colagem de edit-labs-ai).
Uso: python sfx_papel.py [carpeta_salida]
"""
from __future__ import annotations

import os
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(13)


def filt(x: np.ndarray, kind: str, fc, order: int = 4) -> np.ndarray:
    if isinstance(fc, (tuple, list)):
        sos = butter(order, [fc[0] / (SR / 2), fc[1] / (SR / 2)], btype=kind, output="sos")
    else:
        sos = butter(order, fc / (SR / 2), btype=kind, output="sos")
    return sosfilt(sos, x)


def env_exp(n: int, decay: float, attack: float = 0.002) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-5), 0, 1)
    return a * np.exp(-t / decay)


def noise(n: int) -> np.ndarray:
    return RNG.normal(0, 1, n).astype(np.float32)


def normalizar(x: np.ndarray, peak: float = 0.88) -> np.ndarray:
    m = np.max(np.abs(x)) + 1e-9
    return (x / m * peak).astype(np.float32)


def fade(x: np.ndarray, ms_in: float = 2.0, ms_out: float = 30.0) -> np.ndarray:
    n = len(x)
    a = int(SR * ms_in / 1000)
    b = int(SR * ms_out / 1000)
    y = x.copy()
    if a > 0:
        y[:a] *= np.linspace(0, 1, a) ** 0.7
    if b > 0:
        y[-b:] *= np.linspace(1, 0, b) ** 1.4
    return y


def golpe() -> np.ndarray:
    n = int(0.30 * SR)
    t = np.arange(n) / SR
    # cuerpo sordo
    f = 92 * np.exp(-t / 0.09) + 48
    cuerpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.055)
    # slap de carton: ruido en banda media-baja
    slap = filt(noise(n), "bandpass", (180, 1400), 2) * env_exp(n, 0.020, 0.0015)
    # chasquido de fibra
    click = filt(noise(n), "highpass", 2800, 2) * env_exp(n, 0.006, 0.0008)
    x = 0.75 * cuerpo + 0.85 * slap + 0.28 * click
    x = np.tanh(x * 1.4)
    return normalizar(fade(x, 1.0, 60.0))


def roce() -> np.ndarray:
    n = int(0.36 * SR)
    t = np.arange(n) / SR
    base = filt(noise(n), "bandpass", (650, 4200), 2)
    # textura irregular de fibra
    mod = 0.55 + 0.45 * np.abs(filt(noise(n), "lowpass", 42, 2))
    mod /= mod.max()
    env = np.sin(np.pi * np.clip(t / 0.36, 0, 1)) ** 1.4
    x = base * mod * env
    return normalizar(fade(x, 8.0, 60.0), 0.7)


def cinta() -> np.ndarray:
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    base = filt(noise(n), "highpass", 1900, 2)
    # crujido: pulsos cortos aleatorios
    crack = np.zeros(n, dtype=np.float32)
    for _ in range(26):
        i = int(RNG.uniform(0, 0.19) * SR)
        ln = int(RNG.uniform(0.001, 0.005) * SR)
        crack[i:i + ln] += np.hanning(ln) * RNG.uniform(0.3, 1.0)
    crack = filt(crack, "bandpass", (1400, 7000), 2)
    env = np.clip(t / 0.012, 0, 1) * np.exp(-t / 0.085)
    x = base * env * 0.55 + crack * 1.3
    return normalizar(fade(x, 2.0, 50.0), 0.75)


def sello() -> np.ndarray:
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    cuerpo = np.sin(2 * np.pi * (74 * t) + 0.6 * np.exp(-t / 0.03)) * env_exp(n, 0.07)
    golpe_ruido = filt(noise(n), "lowpass", 700, 2) * env_exp(n, 0.026, 0.001)
    tinta = filt(noise(n), "highpass", 3200, 2) * env_exp(n, 0.008, 0.0006)
    x = 0.9 * cuerpo + 0.6 * golpe_ruido + 0.16 * tinta
    x = np.tanh(x * 1.5)
    return normalizar(fade(x, 1.0, 70.0))


def corte() -> np.ndarray:
    n = int(0.42 * SR)
    x = np.zeros(n, dtype=np.float32)
    for start, amp in ((0.0, 1.0), (0.19, 0.8)):
        i0 = int(start * SR)
        m = int(0.12 * SR)
        t = np.arange(m) / SR
        # hoja metalica: barrido de banda + chirrido
        shing = filt(noise(m), "bandpass", (3600, 8500), 2)
        env = np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.032)
        chirp = np.sin(2 * np.pi * (5200 - 1800 * t) * t) * np.exp(-t / 0.022) * 0.25
        seg = (shing * 0.9 + chirp) * env * amp
        x[i0:i0 + m] += seg.astype(np.float32)
    return normalizar(fade(x, 1.0, 60.0), 0.8)


def guardar(nombre: str, data: np.ndarray, out: str) -> None:
    pcm = np.int16(np.clip(data, -1, 1) * 32767)
    with wave.open(os.path.join(out, nombre), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{nombre}  {len(data)/SR:.2f}s  {os.path.getsize(os.path.join(out, nombre))//1024} KB")


def main() -> int:
    here = os.path.dirname(os.path.abspath(__file__))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(here, "..", "remotion", "public", "sfx"))
    os.makedirs(out, exist_ok=True)
    guardar("golpe.wav", golpe(), out)
    guardar("roce.wav", roce(), out)
    guardar("cinta.wav", cinta(), out)
    guardar("sello.wav", sello(), out)
    guardar("corte.wav", corte(), out)
    return 0


if __name__ == "__main__":
    sys.exit(main())

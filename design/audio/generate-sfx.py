"""Synthesises the Chore Quest sound effects from scratch (sine/saw partials, filtered noise).

No samples, recordings or third-party audio are used, so there is nothing to license: the output is
original to this project. Run from the repo root:

    python design/audio/generate-sfx.py

Needs numpy and ffmpeg (libvorbis + libmp3lame). Writes `<name>.ogg` and `<name>.mp3` into
public/assets/adventures/pirate/audio/. Every sound is short, soft and peaks well below full scale
because children use headphones.
"""

import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path("public/assets/adventures/pirate/audio")
rng = np.random.default_rng(7)  # fixed seed: the noise is the same on every run


def t_axis(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.minimum(t / max(attack, 1e-4), 1.0)
    return a * np.exp(-t / decay)


def bell(freq: float, sec: float, decay: float, gain: float = 1.0) -> np.ndarray:
    """A struck-bell tone: inharmonic partials that die away at different speeds."""
    t = t_axis(sec)
    out = np.zeros_like(t)
    for ratio, amp, d in ((1.0, 1.0, 1.0), (2.76, 0.35, 0.6), (5.4, 0.15, 0.35), (0.5, 0.25, 1.2)):
        out += amp * np.sin(2 * np.pi * freq * ratio * t) * env(len(t), 0.004, decay * d)
    return gain * out / 1.75


def tone(freq: float, sec: float, decay: float, wave_kind: str = "sine", gain: float = 1.0) -> np.ndarray:
    t = t_axis(sec)
    if wave_kind == "saw":
        # Band-limited-ish saw: sum of the first eight harmonics.
        sig = sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, 9)) * 0.55
    else:
        sig = np.sin(2 * np.pi * freq * t)
    return gain * sig * env(len(t), 0.012, decay)


def lowpass(sig: np.ndarray, cutoff: float) -> np.ndarray:
    a = np.exp(-2 * np.pi * cutoff / SR)
    out = np.zeros_like(sig)
    y = 0.0
    for i, x in enumerate(sig):
        y = (1 - a) * x + a * y
        out[i] = y
    return out


def place(canvas: np.ndarray, sig: np.ndarray, at: float) -> None:
    i = int(at * SR)
    end = min(len(canvas), i + len(sig))
    canvas[i:end] += sig[: end - i]


def finish(sig: np.ndarray, peak: float = 0.5) -> np.ndarray:
    sig = sig / max(np.abs(sig).max(), 1e-6) * peak
    fade = int(0.02 * SR)
    sig[-fade:] *= np.linspace(1, 0, fade)
    return sig


def tap() -> np.ndarray:
    c = np.zeros(int(0.16 * SR))
    place(c, tone(420, 0.12, 0.03, gain=1.0), 0)
    place(c, tone(840, 0.08, 0.015, gain=0.4), 0)
    place(c, lowpass(rng.standard_normal(int(0.02 * SR)), 2500) * env(int(0.02 * SR), 0.0005, 0.006) * 3, 0)
    return finish(c, 0.45)


def solved() -> np.ndarray:
    c = np.zeros(int(1.3 * SR))
    for i, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        place(c, bell(f, 0.9, 0.35), 0.11 * i)
    return finish(c)


def oops() -> np.ndarray:
    c = np.zeros(int(0.7 * SR))
    place(c, tone(293.66, 0.35, 0.16, gain=1.0), 0)
    place(c, tone(220.0, 0.45, 0.2, gain=1.0), 0.16)  # a gentle step down, never harsh
    return finish(lowpass(c, 1800), 0.4)


def claim() -> np.ndarray:
    c = np.zeros(int(1.6 * SR))
    # Chest lid: a short low thump, then coins glittering upward.
    place(c, tone(110, 0.25, 0.08, gain=1.0), 0)
    place(c, lowpass(rng.standard_normal(int(0.12 * SR)), 900) * env(int(0.12 * SR), 0.002, 0.03) * 4, 0.01)
    for i, f in enumerate((1318.5, 1568.0, 1760.0, 2093.0, 1568.0, 2349.3, 2637.0)):
        place(c, bell(f, 0.7, 0.18, gain=0.6), 0.2 + 0.085 * i)
    return finish(c)


def purchase() -> np.ndarray:
    c = np.zeros(int(0.9 * SR))
    place(c, bell(1975.5, 0.5, 0.12), 0)
    place(c, bell(2637.0, 0.7, 0.2), 0.09)
    return finish(c, 0.45)


def fanfare() -> np.ndarray:
    c = np.zeros(int(2.6 * SR))
    notes = ((392.0, 0.0, 0.2), (392.0, 0.2, 0.2), (523.25, 0.4, 0.2), (659.25, 0.6, 0.2), (783.99, 0.8, 0.9))
    for f, at, d in notes:
        place(c, lowpass(tone(f, 1.0, 0.35 if d > 0.5 else 0.12, "saw"), 2400), at)
    # The last chord rings under a bell, warmer than a plain beep.
    for f in (523.25, 659.25, 1046.5):
        place(c, lowpass(tone(f, 1.6, 0.6, "saw", gain=0.5), 2000), 0.8)
    place(c, bell(1568.0, 1.5, 0.5, gain=0.6), 0.8)
    return finish(c, 0.5)


SOUNDS = {"tap": tap, "solved": solved, "oops": oops, "claim": claim, "purchase": purchase, "fanfare": fanfare}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make in SOUNDS.items():
        pcm = (make() * 32767).astype("<i2")
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / f"{name}.wav"
            with wave.open(str(wav), "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(SR)
                w.writeframes(pcm.tobytes())
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-c:a", "libvorbis", "-q:a", "3", str(OUT / f"{name}.ogg")], check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-c:a", "libmp3lame", "-q:a", "5", str(OUT / f"{name}.mp3")], check=True)
        print(name, round(len(pcm) / SR, 2), "s")


if __name__ == "__main__":
    main()

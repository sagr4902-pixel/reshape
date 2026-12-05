"""Sound for the Personal Assistant launch film (AssistantLaunch / AssistantLaunchNoVO).

Reads src/launch/timeline.json (the same file the picture uses), so every sound sits on its frame.
  * Voice: the coach's voice (ElevenLabs "mohammed alsagr", audio-src/launch/vo_take1.wav), cut into
    sentences at silences and placed per timeline.vo.
  * Effects: impacts / whooshes / riser / taps from public/ad/sfx, plus UI sounds synthesised here
    (keyboard clicks, answer chime, highlight swipes, bubble pops, link ping, sparkle).
  * Bed: an original low pad (no music), ducked under the voice, lifting into the end card.
Writes public/audio/launch/mix_vo.wav (-14 LUFS) and mix_novo.wav (-16 LUFS), 48 kHz stereo,
plus stems in audio-src/launch/stems/ (voice, effects, bed; FLAC) for re-editing.
Usage: python3 scripts/launch/build_audio.py
"""
import json
import os
import warnings

import numpy as np
import pyloudnorm
import soundfile as sf
from scipy import signal

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, "src/launch/timeline.json")))
B = TL["b"]
END = TL["end"]
N = int(SR * END)
rng = np.random.default_rng(7)
warnings.filterwarnings("ignore", message="Possible clipped samples")


def sos(kind, f, order=2):
    return signal.butter(order, f, kind, fs=SR, output="sos")


def filt(x, kind, f, order=2):
    return signal.sosfilt(sos(kind, f, order), x)


def pan(x, p):
    """Equal-power pan, p in [-1 (left), 1 (right)]."""
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)


def place(buf, x, at, g=1.0):
    """Mix x (mono or stereo) into the stereo buffer at time `at` (s)."""
    if x.ndim == 1:
        x = pan(x, 0.0)
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    x = x[: max(0, len(buf) - i)]
    buf[i : i + len(x)] += x * g


def load(name):
    y, sr = sf.read(os.path.join(ROOT, f"public/ad/sfx/{name}.wav"))
    assert sr == SR
    return y.mean(axis=1) if y.ndim > 1 else y


def fade(x, a=0.004, b=0.004):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def tt(dur):
    return np.arange(int(dur * SR)) / SR


# ---------------------------------------------------------------- synthesised UI sounds
def key_click(i):
    t = tt(0.03)
    n = rng.normal(size=len(t)) * np.exp(-t / 0.0022)
    n = filt(n, "bandpass", [1900, 7500])
    f = 1150 + 90 * rng.uniform(-1, 1)
    tone = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005)
    body = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.004)
    g = 0.85 + 0.25 * rng.uniform()
    return fade((0.55 * n + 0.45 * tone + 0.25 * body) * g, 0.0005, 0.005)


def chime():
    """Answer arrived: soft two-note bell (E6 → B6)."""
    out = np.zeros(int(1.4 * SR))
    for k, (f, at, a) in enumerate([(1318.5, 0.0, 1.0), (1975.5, 0.085, 0.8)]):
        t = tt(1.3)
        env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.32)
        x = a * env * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3.01 * f * t))
        i = int(at * SR)
        out[i : i + len(x)] += x[: len(out) - i]
    return fade(out * 0.5, 0.001, 0.05)


def swipe(dur=0.24):
    """Highlighter sweep: airy band of noise that swells and falls."""
    t = tt(dur)
    n = filt(rng.normal(size=len(t)), "bandpass", [2200, 7000])
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    tick = np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.004)
    return fade(0.35 * n * env + 0.35 * tick, 0.001, 0.01)


def pop(f0=1100, f1=520):
    t = tt(0.16)
    f = f1 + (f0 - f1) * np.exp(-t / 0.012)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / 0.045)
    x += 0.25 * filt(rng.normal(size=len(t)), "highpass", 3000) * np.exp(-t / 0.002)
    return fade(x * 0.8, 0.0005, 0.02)


def sparkle():
    out = np.zeros(int(0.8 * SR))
    for k, f in enumerate([3136.0, 4186.0, 5274.0, 6272.0]):
        t = tt(0.6)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12) * (0.6 - 0.1 * k)
        i = int(k * 0.045 * SR)
        out[i : i + len(x)] += x
    return fade(out * 0.35, 0.001, 0.05)


def ping():
    t = tt(0.7)
    x = (np.sin(2 * np.pi * 2637 * t) + 0.4 * np.sin(2 * np.pi * 3951 * t)) * (1 - np.exp(-t / 0.0015)) * np.exp(-t / 0.18)
    return fade(x * 0.4, 0.001, 0.05)


def soft_tick():
    t = tt(0.05)
    x = np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.006) + 0.3 * filt(rng.normal(size=len(t)), "highpass", 4000) * np.exp(-t / 0.0015)
    return fade(x * 0.6, 0.0005, 0.01)


def sub_hit(f=48, dur=1.4):
    t = tt(dur)
    fr = f + 40 * np.exp(-t / 0.04)
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.35)
    return fade(x, 0.001, 0.1)


def autopan(x, p0, p1):
    """Mono → stereo, pan moving from p0 to p1 across the sound."""
    p = np.linspace(p0, p1, len(x))
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)


# ---------------------------------------------------------------- voice
def build_voice():
    vo_src, sr = sf.read(os.path.join(ROOT, "audio-src/launch/vo_take1.wav"))
    assert sr == SR
    vo_src = vo_src.mean(axis=1) if vo_src.ndim > 1 else vo_src
    vo_src = filt(vo_src, "highpass", 70)
    # gentle presence + de-mud for the phone speaker
    b, a = signal.iirpeak(3200 / (SR / 2), 1.2)
    vo_src = vo_src + 0.12 * signal.lfilter(b, a, vo_src)
    vo = np.zeros((N, 2))
    for seg in TL["vo"]:
        x = vo_src[int(seg["from"] * SR) : int(seg["to"] * SR)]
        place(vo, fade(x, 0.01, 0.03), seg["at"])
    return vo


# ---------------------------------------------------------------- effects
def build_fx():
    fx = np.zeros((N, 2))
    W1, W2 = load("whoosh1"), load("whoosh2")
    # 01 — light rises on the phone
    place(fx, autopan(W2, 0.4, -0.2), 0.35, 0.35)
    place(fx, load("boom2"), B["l2"], 0.32)
    place(fx, sub_hit(44, 1.6), B["l2"], 0.35)
    # 02 — wake, announcement, push into the assistant card
    place(fx, autopan(W1, -0.3, 0.3), B["s1out"] + 0.45 - 0.35, 0.45)
    place(fx, load("phone_wake"), B["wake"], 0.55)
    place(fx, pop(1500, 700), B["pill"], 0.45)
    place(fx, autopan(sparkle(), 0.2, -0.2), B["pill"] + 0.35, 0.5)
    place(fx, autopan(W1, 0.2, -0.2), B["pushA"] + 0.6 - 0.35, 0.3)
    place(fx, load("boom1"), B["head2"], 0.42)
    place(fx, swipe(0.5), B["outline"], 0.35)
    riser = load("riser")
    place(fx, riser, B["s3"] - 2.51, 0.28)
    # 03 — tap, view change, answer, three highlights
    place(fx, load("tap"), B["tap1"], 1.3)
    place(fx, autopan(W2, -0.2, 0.2), B["vt1"], 0.28)
    place(fx, chime(), B["ans1"], 0.55)
    for k, at in enumerate([B["hlEx"], B["hlDose"], B["hlRest"]]):
        place(fx, autopan(swipe(), 0.35, -0.35), at, 0.55)
    place(fx, load("boom2"), B["head3"], 0.18)
    # 04 — field, delete, typing, send, answer, highlights, link
    place(fx, autopan(W1, 0.25, -0.25), B["cam4A"] + 0.45 - 0.35, 0.32)
    place(fx, load("tap"), B["tapIn"], 1.2)
    for o in TL["del"]:
        place(fx, key_click(0), B["tapIn"] + o, 0.42)
    for i, at in enumerate(TL["keys"]):
        place(fx, key_click(i), at, 0.5)
    place(fx, load("tap"), B["tapSend"], 1.3)
    place(fx, pop(900, 500), B["tapSend"] + 0.02, 0.25)
    place(fx, chime(), B["ans2"], 0.55)
    for at in [B["hlDoseB"], B["hlNote"], B["hlVideo"]]:
        place(fx, autopan(swipe(), 0.35, -0.35), at, 0.55)
    place(fx, ping(), B["link"], 0.5)
    # 05 — pull back, questions fly out
    place(fx, autopan(W1, -0.2, 0.2), B["cam5A"] + 0.55 - 0.35, 0.4)
    for k, (q, p) in enumerate([("q1", 0.35), ("q2", -0.35), ("q3", 0.35), ("q4", -0.35), ("q5", 0.35)]):
        place(fx, pan(pop(900 + 70 * k, 430 + 45 * k), p), B[q], 0.55)
    place(fx, load("boom2"), B["head5"], 0.22)
    # 06 — exit, logo, call to action
    place(fx, autopan(W2, 0.0, 0.0), B["exitA"], 0.4)
    place(fx, autopan(W1, 0.3, -0.3), B["exitB"] - 0.35, 0.35)
    place(fx, load("logo_hit"), B["logo"], 0.55)
    place(fx, load("boom1"), B["logo"], 0.35)
    place(fx, sub_hit(40, 2.2), B["logo"], 0.4)
    place(fx, soft_tick(), B["cta"], 0.45)
    place(fx, pop(1300, 650), B["url"], 0.45)
    place(fx, autopan(sparkle(), -0.3, 0.3), B["url"] + 0.5, 0.35)
    # small room so the UI sounds sit in the same space as the voice
    ir_t = tt(0.45)
    ir = np.stack([rng.normal(size=len(ir_t)), rng.normal(size=len(ir_t))], 1) * np.exp(-ir_t / 0.09)[:, None]
    ir = filt(ir.T, "lowpass", 6000).T
    ir /= np.sqrt((ir**2).sum(axis=0))
    wet = np.stack([signal.fftconvolve(fx[:, c], ir[:, c])[:N] for c in range(2)], 1)
    return fx + 0.12 * wet


# ---------------------------------------------------------------- bed (original pad, no music)
def build_bed():
    t = np.arange(N) / SR
    bed = np.zeros((N, 2))

    def voice(f, amp, det_cents, phase, lp):
        out = np.zeros((N, 2))
        for c, d in enumerate([-det_cents, det_cents]):
            ff = f * 2 ** (d / 1200)
            saw = 2 * ((t * ff + phase + 0.37 * c) % 1.0) - 1
            out[:, c] = filt(saw, "lowpass", lp, 2) * amp
        return out

    # E minor (add 9) through scenes 1–5, resolving to C major 9 on the logo
    chord_a = [(82.41, 1.0), (123.47, 0.7), (164.81, 0.55), (185.0, 0.35), (196.0, 0.3)]
    chord_b = [(65.41, 1.0), (98.0, 0.7), (130.81, 0.55), (146.83, 0.35), (164.81, 0.35), (246.94, 0.2)]
    xa = sum(voice(f, a, 6, k * 0.13, 520) for k, (f, a) in enumerate(chord_a))
    xb = sum(voice(f, a, 6, k * 0.29, 700) for k, (f, a) in enumerate(chord_b))
    sw = np.clip((t - (B["logo"] - 0.05)) / 0.6, 0, 1)
    pad = xa * (1 - sw)[:, None] + xb * sw[:, None]
    # slow breathing movement
    pad *= (0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t))[:, None]
    env = np.interp(t, [0, 2.4, B["s6"] - 0.4, B["logo"], B["logo"] + 1.0, END - 2.2, END], [0, 1, 1, 0.7, 1.25, 1.1, 0])
    bed += pad * env[:, None]
    sub = np.sin(2 * np.pi * 41.2 * t) * np.interp(t, [0, 2.0, B["s6"], B["logo"], END - 1.5, END], [0, 0.5, 0.5, 0.2, 0.45, 0]) * (1 - sw)
    sub += np.sin(2 * np.pi * 32.7 * t) * sw * np.interp(t, [0, B["logo"], B["logo"] + 1.0, END - 1.5, END], [0, 0, 0.5, 0.45, 0])
    bed += pan(sub, 0) * 0.9
    return bed


def duck(bed, vo, depth_db=7.0):
    v = np.abs(vo).max(axis=1)
    win = int(0.03 * SR)
    env = np.sqrt(np.convolve(v**2, np.ones(win) / win, "same"))
    env = env / (env.max() + 1e-9)
    gate = (env > 0.02).astype(float)
    # attack 60 ms, release 450 ms
    out = np.zeros_like(gate)
    a, r = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.45 * SR))
    g = 0.0
    for i, x in enumerate(gate):
        g = a * g + (1 - a) * x if x > g else r * g + (1 - r) * x
        out[i] = g
    gain = 10 ** (-depth_db * out / 20)
    return bed * gain[:, None]


def limit(x, ceiling_db=-1.5, release=0.08, look=0.004):
    """Look-ahead peak limiter (sample peak), keeps true peak under about -1 dBTP after AAC."""
    c = 10 ** (ceiling_db / 20)
    peak = np.abs(x).max(axis=1)
    need = np.minimum(1.0, c / np.maximum(peak, 1e-9))
    L = int(look * SR)
    # minimum over the look-ahead window
    from scipy.ndimage import minimum_filter1d

    g = minimum_filter1d(need, size=2 * L + 1, origin=0)
    r = np.exp(-1 / (release * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else r * cur + (1 - r) * v
        out[i] = cur
    return x * out[:, None]


def true_peak(x):
    return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-12)


def master(x, lufs, tp_max=-1.2):
    m = pyloudnorm.Meter(SR)
    ceiling = -1.5
    y = x
    for _ in range(6):
        y = x
        for _ in range(3):
            y = pyloudnorm.normalize.loudness(y, m.integrated_loudness(y), lufs)
            y = limit(y, ceiling)
        tp = true_peak(y)
        if tp <= tp_max:
            break
        ceiling -= tp - tp_max + 0.1
    return y, m.integrated_loudness(y), true_peak(y)


def main():
    vo = build_voice()
    fx = build_fx()
    bed = build_bed()
    vo_n = vo / (np.abs(vo).max() + 1e-9) * 0.8
    bed_n = bed / (np.abs(bed).max() + 1e-9)
    mix_vo = vo_n + 0.5 * duck(fx, vo_n, 3.0) + 0.09 * duck(bed_n, vo_n)
    mix_novo = 0.5 * fx + 0.12 * bed_n
    out = os.path.join(ROOT, "public/audio/launch")
    os.makedirs(out, exist_ok=True)
    stems = os.path.join(ROOT, "audio-src/launch/stems")
    os.makedirs(stems, exist_ok=True)
    for name, x, lufs in [("mix_vo", mix_vo, -14.0), ("mix_novo", mix_novo, -16.0)]:
        y, l, tp = master(x, lufs)
        sf.write(os.path.join(out, f"{name}.wav"), y, SR, subtype="PCM_24")
        print(f"{name}: {l:.2f} LUFS, true peak {tp:.2f} dBTP, {len(y) / SR:.2f} s")
    for name, x in [("voice", vo_n), ("effects", 0.5 * fx), ("bed", 0.09 * bed_n)]:
        sf.write(os.path.join(stems, f"{name}.flac"), np.clip(x, -1, 1), SR, subtype="PCM_24")


if __name__ == "__main__":
    main()

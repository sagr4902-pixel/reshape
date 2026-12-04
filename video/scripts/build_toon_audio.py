"""Mix for a code-animated toon reel: the coach's voice (ElevenLabs, voice "mohammed alsagr") + SFX from
public/ad/sfx. Usage: python3 scripts/build_toon_audio.py <name> <vo.mp3> <vo_offset_s> <duration_s> <sfx json>
sfx json: [[time_s, "name", gain], ...]. Output: public/audio/toon/<name>_mix.wav (-14 LUFS)."""
import json, subprocess, sys
import numpy as np, pyloudnorm, soundfile as sf
from scipy import signal
SR = 48000
name, vo_path, off, dur, sfx = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), json.loads(sys.argv[5])
N = int(SR * dur)
def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
def place(buf, x, at, g=1.0):
    i = int(at * SR); x = x[: max(0, len(buf) - i)]; buf[i:i + len(x)] += x * g
vo = np.zeros(N); x = decode(vo_path); x = signal.sosfilt(signal.butter(2, 70, "highpass", fs=SR, output="sos"), x); place(vo, x, off)
fx = np.zeros(N)
for at, n, g in sfx:
    y, sr = sf.read(f"public/ad/sfx/{n}.wav"); y = y.mean(axis=1) if y.ndim > 1 else y; place(fx, y, at, g)
mix = vo / (np.abs(vo).max() + 1e-9) * 0.8 + fx * 0.5
m = pyloudnorm.Meter(SR); mix = pyloudnorm.normalize.loudness(mix, m.integrated_loudness(mix), -14.0)
mix *= min(1.0, 0.89 / (np.abs(mix).max() + 1e-9))
sf.write(f"public/audio/toon/{name}_mix.wav", np.stack([mix, mix], 1).astype(np.float32), SR)
print("ok", name, round(len(mix) / SR, 2))

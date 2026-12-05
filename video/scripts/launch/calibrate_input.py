"""Checks that the live text drawn in the assistant's input (device.tsx InputText) lands exactly on the
real capture: renders the LaunchCal composition (empty focused input + live text at the capture's 3x)
and diffs it with public/launch/v2/ask_focus_typed.png. Expect best shift (0, 0) and a tiny mean diff.
Usage (from video/): COMP=LaunchCal node scripts/launch/stills.mjs out/cal 1 0, then this script.
"""
import sys

import numpy as np
from PIL import Image

a = np.asarray(Image.open(sys.argv[1] if len(sys.argv) > 1 else "out/cal/f_0.png").convert("L")).astype(float)
b = np.asarray(Image.open("public/launch/v2/ask_focus_typed.png").convert("L")).astype(float)
y0, y1, x0, x1 = 309 * 3, 354 * 3, 100 * 3, 352 * 3
A, Bm = a[y0:y1, x0:x1], b[y0:y1, x0:x1]
best = min(
    (np.abs(np.roll(np.roll(A, dy, 0), dx, 1)[15:-15, 15:-15] - Bm[15:-15, 15:-15]).mean(), dx, dy)
    for dy in range(-12, 13)
    for dx in range(-12, 13)
)
print("mean diff at (0,0): %.3f   best shift: dx=%d dy=%d (capture px) diff %.3f" % (np.abs(A - Bm).mean(), best[1], best[2], best[0]))

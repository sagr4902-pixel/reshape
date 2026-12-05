"""Builds public/launch/v2/dash_strip.png (the scrollable dashboard content) from the two captures
strip_0 (scrollY 0) and strip_T (scrollY = shots.json dash.scrollY), then checks the layered
reconstruction (strip + glass header + tab bar, as device.tsx draws it) against the real composites
ref_dash_top / ref_dash_T. Run inside public/launch/v2 after scripts/launch/capture.spec.js.
"""
import json

import numpy as np
from PIL import Image

d = json.load(open("../../../src/launch/shots.json"))
T = d["dash"]["scrollY"]
S = 3  # capture scale
VH = 844  # app viewport height (CSS px)
CUT = 726  # rows below this come from the scrolled capture (fixed layers differ at the bottom)

a = np.asarray(Image.open("strip_0.png").convert("RGB"))
b = np.asarray(Image.open("strip_T.png").convert("RGB"))
strip = np.concatenate([a[: CUT * S], b[(CUT - T) * S : VH * S]], axis=0)
Image.fromarray(strip).save("dash_strip.png", optimize=True)
print("strip", strip.shape)


def over(base, img, y):
    im = np.asarray(img).astype(float)
    al = im[..., 3:4] / 255
    h = im.shape[0]
    base[y : y + h] = base[y : y + h] * (1 - al) + im[..., :3] * al


def tint(base, y0, y1, rgb, al):
    base[y0:y1] = base[y0:y1] * (1 - al) + np.array(rgb) * al


ht, hs, nv = Image.open("head_top.png"), Image.open("head_scrolled.png"), Image.open("nav.png")
for sc, ref in [(0, "ref_dash_top.png"), (T, "ref_dash_T.png")]:
    c = strip[sc * S : sc * S + VH * S].astype(float).copy()
    if sc > 8:
        tint(c, 0, 201, (243, 242, 240), 0.72)
        c[200:201] = c[200:201] * (1 - 0.09) + np.array((28, 27, 28)) * 0.09
        over(c, hs, 0)
    else:
        over(c, ht, 0)
    tint(c, 766 * S, VH * S, (243, 242, 240), 0.9)
    c[766 * S : 766 * S + 3] = c[766 * S : 766 * S + 3] * (1 - 0.08) + np.array((20, 18, 16)) * 0.08
    over(c, nv, 766 * S)
    r = np.asarray(Image.open(ref).convert("RGB")).astype(float)
    df = np.abs(c - r).mean(axis=2)
    print(ref, "header", round(df[:201].mean(), 2), "content", round(df[201 : 766 * S].mean(), 2), "nav", round(df[766 * S :].mean(), 2))

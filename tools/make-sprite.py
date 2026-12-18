#!/usr/bin/env python3
"""
Turn your own animation into Rizz's sprite images.

  python3 tools/make-sprite.py my-run.gif                 # GIF with a white background
  python3 tools/make-sprite.py frames/ --keep-alpha       # folder of transparent PNGs (sorted by name)
  python3 tools/make-sprite.py my-run.gif --idle-frame 6  # pick which frame is the standing pose

Writes public/pet/inky-run.webp, inky-idle.webp, inky-blink.webp and prints the numbers to
paste into SPRITES in src/components/inkyScript.ts.

Needs:  pip install pillow numpy scipy
"""
import argparse, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ap = argparse.ArgumentParser()
ap.add_argument("src", help="a .gif, or a folder of .png frames")
ap.add_argument("--out", default="public/pet")
ap.add_argument("--keep-alpha", action="store_true", help="frames already have transparency; skip white removal")
ap.add_argument("--scale", type=float, default=0.62, help="shrink factor (displayed ~120px wide; 2x for sharp screens)")
ap.add_argument("--idle-frame", type=int, default=0, help="frame index used as the standing pose")
ap.add_argument("--no-blink", action="store_true", help="skip the eyes-closed image")
a = ap.parse_args()

# ---- load frames
if os.path.isdir(a.src):
    imgs = [Image.open(f).convert("RGBA") for f in sorted(glob.glob(os.path.join(a.src, "*.png")))]
else:
    g = Image.open(a.src); imgs = []
    for i in range(g.n_frames):
        g.seek(i); imgs.append(g.convert("RGBA"))
print(f"{len(imgs)} frames, {imgs[0].size[0]}x{imgs[0].size[1]}")

def cut_white(im):
    """Make the white background transparent; keeps white eyes (enclosed areas) opaque."""
    rgb = np.asarray(im.convert("RGB")).astype(float); L = rgb.mean(2)
    lab, _ = ndi.label(L > 235)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    alpha = np.where(bg, np.clip((255 - L - 22) / (255 - 70 - 22), 0, 1), 1.0)
    out = np.where(bg[..., None], np.array([18, 18, 20.]), rgb)
    return np.dstack([out, alpha * 255]).astype(np.uint8), bg

frames, eyes = [], []
for im in imgs:
    if a.keep_alpha:
        arr = np.asarray(im); bg = arr[..., 3] < 10
    else:
        arr, bg = cut_white(im)
    frames.append(arr)
    L = arr[..., :3].mean(2)
    e = (L > 200) & ~bg & (arr[..., 3] > 200)
    lab, n = ndi.label(e); m = np.zeros_like(e)
    for k in range(1, n + 1):
        yy, xx = np.where(lab == k)
        if 150 < len(yy) < 2500 and (yy.max() - yy.min()) > (xx.max() - xx.min()): m |= lab == k
    eyes.append(ndi.binary_dilation(m, iterations=4) & (L > 45))

# ---- shared crop so every frame lines up
ys, xs = [], []
for f in frames:
    m = f[..., 3] > 12; r = np.where(m.any(1))[0]; c = np.where(m.any(0))[0]
    ys += [r[0], r[-1]]; xs += [c[0], c[-1]]
y0, y1, x0, x1 = min(ys) - 2, max(ys) + 2, min(xs) - 2, max(xs) + 2
w, h = int((x1 - x0 + 1) * a.scale), int((y1 - y0 + 1) * a.scale)
crop = lambda arr: Image.fromarray(arr[y0:y1 + 1, x0:x1 + 1], "RGBA").resize((w, h), Image.LANCZOS)

os.makedirs(a.out, exist_ok=True)
sheet = Image.new("RGBA", (w * len(frames), h))
for i, f in enumerate(frames): sheet.paste(crop(f), (i * w, 0))
sheet.save(os.path.join(a.out, "inky-run.webp"), lossless=True, method=6)

i = min(a.idle_frame, len(frames) - 1)
crop(frames[i]).save(os.path.join(a.out, "inky-idle.webp"), lossless=True, method=6)
if not a.no_blink and eyes[i].any():
    b = frames[i].copy(); b[eyes[i]] = [30, 30, 33, 255]
    lab, n = ndi.label(eyes[i])
    for k in range(1, n + 1):
        yy, xx = np.where(lab == k); cy = int(yy.mean())
        b[cy:cy + 2, xx.min() - 1:xx.max() + 2] = [235, 235, 235, 255]
    crop(b).save(os.path.join(a.out, "inky-blink.webp"), lossless=True, method=6)
    print("blink image written")
else:
    print("no eyes detected: delete the `blink` line in SPRITES, or draw your own inky-blink.webp")

print(f"\nPaste into src/components/inkyScript.ts:\n  run: {{ src: \"/pet/inky-run.webp\", frames: {len(frames)}, fps: 10 }},\n  aspect: {w} / {h},")

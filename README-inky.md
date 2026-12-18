# Using your own Rizz artwork

Rizz needs three transparent images in `public/pet/`:

| file | what it is |
|---|---|
| `inky-run.webp` | the **moving** animation: all frames side by side in one horizontal strip, every frame the same size |
| `inky-idle.webp` | one **standing** pose (breathing, floating and wiggling are added by CSS) |
| `inky-blink.webp` | optional: same pose with **eyes closed**, flashed every few seconds |

Do NOT use a GIF directly. GIFs can't have smooth transparent edges, and a GIF can't be mirrored, paused or swapped for an idle pose. Convert it to a strip instead.

## Option A: you have a GIF (or PNG frames)

```bash
pip install pillow numpy scipy
python3 tools/make-sprite.py my-animation.gif                  # GIF on a white background
python3 tools/make-sprite.py frames/ --keep-alpha              # folder of transparent PNGs
python3 tools/make-sprite.py my-animation.gif --idle-frame 4   # choose the standing frame
```

The script writes the three files and prints the numbers (`frames`, `aspect`) to paste into `SPRITES` in `src/components/inkyScript.ts`.

## Option B: make the strip yourself

Export your frames as transparent PNG/WebP, same canvas size, then join them left to right. Update `SPRITES` in `src/components/inkyScript.ts`:

```ts
run:  { src: "/pet/inky-run.webp", frames: 8, fps: 12 },
idle: { src: "/pet/inky-idle.webp" },
blink: { src: "/pet/inky-blink.webp" },   // or remove this line
aspect: 200 / 150,                         // one frame's width / height
facesRight: true,                          // false if your Rizz faces left
width: { desktop: 120, mobile: 84 },
```

Tips: 6 to 12 frames at 8 to 12 fps looks good. Leave a little empty margin so the blob's edges don't get cut. Draw him facing right (or set `facesRight: false`). He is mirrored automatically when walking left.

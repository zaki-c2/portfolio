#!/usr/bin/env python3
"""Make the dithered site images from a photo.

Usage:
  python3 tools/dither.py PHOTO OUT_PREFIX --crop x1,y1,x2,y2 --width 336 --method ordered
  python3 tools/dither.py PHOTO OUT_PREFIX --crop x1,y1,x2,y2 --width 352 --method diffusion

Writes OUT_PREFIX-color.png, OUT_PREFIX-tint.png and OUT_PREFIX-bw.png.
  ordered   : Bayer 8x8 pattern, graphic and grid-like (used for the hero portrait)
  diffusion : Floyd-Steinberg, organic (used for the story photo)
Needs: pip install pillow numpy
"""
import argparse
import numpy as np
from PIL import Image, ImageOps

DARK = np.array([4, 7, 13], float)       # --bg
LIGHT = np.array([223, 231, 241], float)  # --text
B8 = np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
               [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]]) / 64.0

def lum(im, c=1.15):
    a = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1)) / 255.0
    return np.clip((a - .5) * c + .5, 0, 1)

def tile(h, w):
    return np.tile(B8, (h // 8 + 1, w // 8 + 1))[:h, :w]

def tint(im):  # light dots keep the photo's own colour
    rgb = np.asarray(im).astype(float) / 255
    mx = rgb.max(axis=2, keepdims=True) + 1e-6
    return 0.15 * LIGHT + 0.85 * np.clip(rgb / mx, 0, 1) ** 0.9 * 255

def fs_bits(a):
    a = a.copy(); h, w = a.shape; out = np.zeros((h, w), bool)
    for y in range(h):
        for x in range(w):
            o = a[y, x]; n = 1.0 if o > .5 else 0.0; out[y, x] = n > .5; e = o - n
            if x + 1 < w: a[y, x + 1] += e * 7 / 16
            if y + 1 < h:
                if x > 0: a[y + 1, x - 1] += e * 3 / 16
                a[y + 1, x] += e * 5 / 16
                if x + 1 < w: a[y + 1, x + 1] += e / 16
    return out

def fs_levels(ch, levels):
    a = ch.copy(); h, w = a.shape; out = np.zeros((h, w))
    for y in range(h):
        for x in range(w):
            o = a[y, x]; n = min(1, max(0, round(o * levels) / levels)); out[y, x] = n; e = o - n
            if x + 1 < w: a[y, x + 1] += e * 7 / 16
            if y + 1 < h:
                if x > 0: a[y + 1, x - 1] += e * 3 / 16
                a[y + 1, x] += e * 5 / 16
                if x + 1 < w: a[y + 1, x + 1] += e / 16
    return out

def save(arr, path):
    Image.fromarray(arr.astype(np.uint8)).save(path, optimize=True)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('photo'); ap.add_argument('prefix')
    ap.add_argument('--crop', required=True); ap.add_argument('--width', type=int, default=336)
    ap.add_argument('--method', choices=['ordered', 'diffusion'], default='ordered')
    a = ap.parse_args()
    box = tuple(int(v) for v in a.crop.split(','))
    im = Image.open(a.photo).convert('RGB').crop(box)
    im = im.resize((a.width, round(a.width * im.height / im.width)), Image.LANCZOS)
    h, w = im.height, im.width
    if a.method == 'ordered':
        bits = lum(im) > tile(h, w)
        rgb = np.clip((np.asarray(im) / 255. - .5) * 1.1 + .5, 0, 1)
        color = np.floor(rgb * 3 + tile(h, w)[..., None]).clip(0, 3) / 3 * 255
    else:
        bits = fs_bits(lum(im, 1.1))
        rgb = np.clip((np.asarray(im) / 255. - .5) * 1.08 + .5, 0, 1)
        color = np.stack([fs_levels(rgb[..., i], 3) for i in range(3)], axis=2) * 255
    save(np.where(bits[..., None], LIGHT, DARK), f'{a.prefix}-bw.png')
    save(np.where(bits[..., None], tint(im), DARK), f'{a.prefix}-tint.png')
    save(color, f'{a.prefix}-color.png')
    print('wrote', a.prefix + '-{color,tint,bw}.png', f'({w}x{h})')

if __name__ == '__main__':
    main()

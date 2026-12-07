#!/usr/bin/env python3
"""Turn photos of children's artwork into transparent cutouts for the website.

Usage (from the repository root):

    pip install pillow numpy        # once
    python3 tools/prepare_art.py

It reads every photo in artwork/originals/ (jpg, jpeg, png, heic is not
supported -- export as jpg first), removes the paper, and writes:

    art/<name>.webp         transparent cutout used on the site
    art/thumbs/<name>.webp  small preview used by the Artwork studio
    art/manifest.js         the list of artwork the site knows about

The file name becomes the artwork's name, so name photos descriptively,
e.g. "rainbow.jpg" or "dinosaur-parade.jpg". Re-running is safe: every
output is regenerated from the originals.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "artwork" / "originals"
OUT = ROOT / "art"
THUMBS = OUT / "thumbs"

WORK_SIZE = 1600   # longest side used while processing
OUT_SIZE = 1200    # longest side of the published cutout
THUMB_SIZE = 220
SOFT, HARD = 22.0, 70.0  # colour distance from paper: transparent -> opaque


def slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "art"


def paper_colour(px: np.ndarray) -> np.ndarray:
    """The most common colour in the photo, which is the paper."""
    q = (px // 16).reshape(-1, 3).astype(np.int32)
    keys = q[:, 0] * 256 + q[:, 1] * 16 + q[:, 2]
    top = np.bincount(keys).argmax()
    flat = px.reshape(-1, 3)
    return np.median(flat[keys == top], axis=0)


def blur(a: np.ndarray, radius: float) -> np.ndarray:
    """Cheap wide blur of a float array: shrink by area-averaging, grow back smoothly."""
    h, w = a.shape[:2]
    step = max(radius / 2, 1)
    small = (max(int(w / step), 2), max(int(h / step), 2))
    chans = a[..., None] if a.ndim == 2 else a
    out = []
    for c in range(chans.shape[2]):
        img = Image.fromarray(np.ascontiguousarray(chans[..., c], dtype=np.float32), "F")
        img = img.resize(small, Image.BOX).resize((w, h), Image.BICUBIC)
        out.append(np.asarray(img))
    res = np.stack(out, axis=2)
    return res[..., 0] if a.ndim == 2 else res


def ink_distance(px: np.ndarray, bg: np.ndarray) -> np.ndarray:
    """How different each pixel is from the paper, ignoring soft shadows.

    A shadow on paper is the paper colour, only darker. So we split the
    difference into a colour shift (always counts) and darkening (only
    counts once it is stronger than a crease or a vignette would be).
    """
    k = (px * bg).sum(2) / np.maximum((bg * bg).sum(2), 1)
    shift = np.linalg.norm(px - k[..., None] * bg, axis=2)
    dark = np.clip(0.78 - k, 0, None) * np.linalg.norm(bg, axis=2)
    return shift + 1.4 * dark


def local_paper(px: np.ndarray, paper: np.ndarray) -> np.ndarray:
    """Paper colour at each pixel, following uneven lighting and tints.

    Starts from the overall paper colour and repeatedly re-averages only
    the pixels that still look like paper, so the estimate creeps into
    warm corners and shadows but never into the drawing itself.
    """
    h, w, _ = px.shape
    bg = np.broadcast_to(paper, px.shape).astype(np.float32)
    size = max(h, w)
    passes = ((size / 10, 70), (size / 16, 55), (size / 24, 48), (size / 32, 44),
              (size / 44, 42), (size / 60, 40), (size / 80, 38))
    for radius, thr in passes:
        is_paper = (ink_distance(px, bg) < thr).astype(np.float32)
        weight = blur(is_paper, radius)
        est = blur(px * is_paper[..., None], radius) / np.maximum(weight, 1e-4)[..., None]
        trust = np.clip(weight * 4, 0, 1)[..., None]
        bg = trust * est + (1 - trust) * bg
    return bg


def cutout(path: Path) -> Image.Image:
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    # Trim the outer edge of the photo, where the table usually shows.
    inset = int(min(im.size) * 0.02)
    im = im.crop((inset, inset, im.width - inset, im.height - inset))
    im.thumbnail((WORK_SIZE, WORK_SIZE), Image.LANCZOS)
    px = np.asarray(im, dtype=np.float32)

    bg = local_paper(px, paper_colour(px))
    dist = ink_distance(px, bg)
    alpha = np.clip((dist - SOFT) / (HARD - SOFT), 0, 1)

    # Drop paper-grain speckles, then soften the edge.
    a_img = Image.fromarray((alpha * 255).astype(np.uint8))
    a_img = a_img.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(0.7))
    alpha = np.asarray(a_img, dtype=np.float32) / 255

    # Lift the paper out of semi-transparent strokes so colours stay clean.
    a = np.maximum(alpha, 1e-3)[..., None]
    colour = np.clip((px - (1 - a) * bg) / a, 0, 255)
    colour = np.where(alpha[..., None] > 0.05, colour, px)

    rgba = np.dstack([colour, alpha * 255]).astype(np.uint8)
    out = Image.fromarray(rgba, "RGBA")

    # Crop to the drawing: rows/columns that hold a meaningful amount of ink.
    solid = alpha > 0.5
    rows = np.where(solid.sum(1) > w_min(solid, 1))[0]
    cols = np.where(solid.sum(0) > w_min(solid, 0))[0]
    if rows.size and cols.size:
        pad = int(max(out.size) * 0.025)
        out = out.crop((max(cols[0] - pad, 0), max(rows[0] - pad, 0),
                        min(cols[-1] + pad, out.width), min(rows[-1] + pad, out.height)))
    return out


def w_min(mask: np.ndarray, axis: int) -> int:
    """Ink pixels a row/column needs before it counts as part of the drawing."""
    return max(3, int(mask.shape[axis] * 0.004))


def main() -> int:
    photos = sorted(p for p in SRC.iterdir()
                    if p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"})
    if not photos:
        print(f"No photos found in {SRC}")
        return 1

    THUMBS.mkdir(parents=True, exist_ok=True)
    for old in list(OUT.glob("*.webp")) + list(THUMBS.glob("*.webp")):
        old.unlink()

    entries = []
    for photo in photos:
        name = slug(photo.stem)
        art = cutout(photo)
        art.thumbnail((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
        art.save(OUT / f"{name}.webp", "WEBP", quality=82, method=6)
        thumb = art.copy()
        thumb.thumbnail((THUMB_SIZE, THUMB_SIZE), Image.LANCZOS)
        thumb.save(THUMBS / f"{name}.webp", "WEBP", quality=80, method=6)
        entries.append({
            "id": name,
            "title": photo.stem.replace("-", " ").replace("_", " ").strip().capitalize(),
            "src": f"art/{name}.webp",
            "thumb": f"art/thumbs/{name}.webp",
            "ratio": round(art.width / art.height, 3),
        })
        print(f"  {photo.name:32} -> art/{name}.webp  ({art.width}x{art.height})")

    (OUT / "manifest.js").write_text(
        "// Generated by tools/prepare_art.py -- do not edit by hand.\n"
        "window.ABAKADA_ARTWORK = " + json.dumps(entries, indent=2) + ";\n"
    )
    print(f"Wrote {len(entries)} artworks to art/manifest.js")
    return 0


if __name__ == "__main__":
    sys.exit(main())

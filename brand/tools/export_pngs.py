#!/usr/bin/env python3
"""Rasterise the SVG kit to PNG at a chosen width (Brave headless, transparent)."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render_svg  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = os.path.join(ROOT, "kit", "svg")
OUT = os.path.join(ROOT, "kit", "png")

JOBS = [
    ("lockup-horizontal-colour.svg", 1600),
    ("lockup-horizontal-white.svg", 1600),
    ("lockup-horizontal-black.svg", 1600),
    ("lockup-stacked-colour.svg", 900),
    ("lockup-stacked-white.svg", 900),
    ("symbol-colour.svg", 512),
    ("symbol-white.svg", 512),
    ("symbol-black.svg", 512),
    ("symbol-small.svg", 64),
    ("wordmark.svg", 1200),
]


def size_of(path):
    raw = open(path, encoding="utf-8").read()
    vb = re.search(r'viewBox="([^"]+)"', raw).group(1)
    _, _, w, h = (float(v) for v in vb.split())
    return w, h


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, width in JOBS:
        src = os.path.join(SVG, name)
        vw, vh = size_of(src)
        height = max(1, round(width * vh / vw))
        out = os.path.join(OUT, name.replace(".svg", f"-{width}w.png"))
        render_svg(src, out, width, height)
        print("  png", os.path.relpath(out, ROOT))


if __name__ == "__main__":
    main()

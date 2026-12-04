#!/usr/bin/env python3
"""Convert a line of text to an SVG path using a TTF (fontTools).

Usage:
  python3 text_to_svg.py "hamstash" font.ttf out.svg --size 100 --tracking -0.02 --fill "#4C1D95"
"""
import argparse
import os
import re

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.misc.transform import Transform


def build(text, font_path, size=100.0, tracking_em=0.0, fill="#000000", title=None):
    font = TTFont(font_path)
    glyphset = font.getGlyphSet()
    cmap = font.getBestCmap()
    upm = font["head"].unitsPerEm
    hmtx = font["hmtx"]
    scale = size / upm
    tracking = tracking_em * size

    x = 0.0
    parts = []
    bpen = BoundsPen(glyphset)

    for ch in text:
        gname = cmap[ord(ch)]
        glyph = glyphset[gname]

        pen = SVGPathPen(glyphset)
        glyph.draw(TransformPen(pen, Transform(scale, 0, 0, -scale, x, 0)))
        parts.append(pen.getCommands())

        glyph.draw(TransformPen(bpen, Transform(scale, 0, 0, -scale, x, 0)))
        x += hmtx[gname][0] * scale + tracking

    x_min, y_min, x_max, y_max = bpen.bounds
    w = x_max - x_min
    h = y_max - y_min
    pad = size * 0.04
    vw = w + pad * 2
    vh = h + pad * 2

    d = " ".join(parts)
    d = re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group(0)):.2f}", d)
    title = title or text
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw:.3f} {vh:.3f}" role="img" aria-label="{title}">
  <title>{title}</title>
  <g transform="translate({pad - x_min:.3f} {pad - y_min:.3f})">
    <path fill="{fill}" d="{d}"/>
  </g>
</svg>
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("text")
    ap.add_argument("font")
    ap.add_argument("out")
    ap.add_argument("--size", type=float, default=100.0)
    ap.add_argument("--tracking", type=float, default=0.0, help="tracking in em, e.g. -0.02")
    ap.add_argument("--fill", default="#000000")
    ap.add_argument("--title", default=None)
    args = ap.parse_args()

    svg = build(args.text, args.font, args.size, args.tracking, args.fill, args.title)
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as fh:
        fh.write(svg)
    print(f"wrote {args.out}")


if __name__ == "__main__":
    main()

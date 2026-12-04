#!/usr/bin/env python3
"""Render size tests: downsample a 1024 px render to 16/24/32/48 and magnify.

Usage: python3 size_test.py out.png source.svg [source.svg ...]
"""
import os
import subprocess
import sys

from PIL import Image

SIZES = (16, 24, 32, 48)
ZOOM = 8
GAP = 24


def render(svg, tmpdir):
    subprocess.run(
        ["qlmanage", "-t", "-s", "1024", "-o", tmpdir, svg],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return os.path.join(tmpdir, os.path.basename(svg) + ".png")


def main():
    out, sources = sys.argv[1], sys.argv[2:]
    tmpdir = os.path.dirname(os.path.abspath(out))
    tiles = []
    for src in sources:
        big = Image.open(render(src, tmpdir)).convert("RGBA")
        for size in SIZES:
            small = big.resize((size, size), Image.LANCZOS)
            tiles.append(small.resize((size * ZOOM, size * ZOOM), Image.NEAREST))

    cols = len(SIZES)
    rows = len(sources)
    cell = SIZES[-1] * ZOOM + GAP
    canvas = Image.new("RGBA", (cols * cell + GAP, rows * cell + GAP), (245, 243, 255, 255))
    for i, tile in enumerate(tiles):
        r, c = divmod(i, cols)
        canvas.paste(tile, (GAP + c * cell + (cell - tile.width) // 2,
                            GAP + r * cell + (cell - tile.height) // 2), tile)
    canvas.save(out)
    print("wrote", out)


if __name__ == "__main__":
    main()

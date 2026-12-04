#!/usr/bin/env python3
"""Build every logo variant from the masters in brand/final.

Masters
  paw-coin.svg              colour symbol (gold coin, purple ring and paw)
  paw-coin-one-colour.svg   one-colour symbol; the paw and the ring gap are holes
  paw-coin-small.svg        simplified symbol for 16-48 px
  paw-coin-small-reversed.svg  simplified symbol, white paw on brand purple
  wordmark.svg              "hamstash" outlines (Inter Bold)

Output: brand/kit/svg/*.svg with delivery names.
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FINAL = os.path.join(ROOT, "final")
OUT = os.path.join(ROOT, "kit", "svg")

BASELINE = 0.951
XHEIGHT = 0.667
PAINT = re.compile(r'(fill|stroke)="(#[0-9A-Fa-f]{3,8})"')


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print("wrote", os.path.relpath(path, ROOT))


def recolour(text, color):
    return PAINT.sub(lambda m: f'{m.group(1)}="{color}"', text)


def inner(text):
    return text[text.index(">") + 1:text.rindex("</svg>")].strip()


def viewbox(text):
    return re.search(r'viewBox="([^"]+)"', text).group(1)


def tighten(text, crop="40 40 176 176"):
    return re.sub(r'viewBox="[^"]*"', f'viewBox="{crop}"', text, count=1)


def nest(content, vb, x, y, w, h):
    """Flatten to <g transform> so every renderer (and the audit) sees real coordinates."""
    minx, miny, vw = (float(v) for v in vb.split()[:3])
    scale = w / vw
    tx, ty = x - minx * scale, y - miny * scale
    return (f'  <g transform="translate({tx:.3f} {ty:.3f}) scale({scale:.6f})">\n'
            f'{content}\n  </g>')


def lockup(symbol, wordmark, layout):
    sym_vb, wm_vb = viewbox(symbol), viewbox(wordmark)
    wm_w0, wm_h0 = (float(v) for v in wm_vb.split()[2:])

    if layout == "horizontal":
        sym_size, wm_h, gap, margin, left = 148, 84, 46, 12, 24
        wm_w = wm_w0 * (wm_h / wm_h0)
        sym_y = margin
        # centre the wordmark's x-height band on the coin
        baseline = sym_y + sym_size / 2 + XHEIGHT * wm_h * 0.55
        wm_y = baseline - BASELINE * wm_h
        wm_x = left + sym_size + gap
        width = int(wm_x + wm_w + left)
        height = int(sym_size + 2 * margin)
        parts = [nest(inner(symbol), sym_vb, left, sym_y, sym_size, sym_size),
                 nest(inner(wordmark), wm_vb, round(wm_x, 3), round(wm_y, 3), round(wm_w, 3), wm_h)]
    else:
        sym_size, wm_h, gap, top, W = 168, 84, 26, 24, 560
        wm_w = wm_w0 * (wm_h / wm_h0)
        sym_x, wm_x = (W - sym_size) / 2, (W - wm_w) / 2
        wm_y = top + sym_size + gap
        width, height = W, int(wm_y + wm_h + top)
        parts = [nest(inner(symbol), sym_vb, round(sym_x, 3), top, sym_size, sym_size),
                 nest(inner(wordmark), wm_vb, round(wm_x, 3), wm_y, round(wm_w, 3), wm_h)]

    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'role="img" aria-label="Hamstash logo">\n'
        f'  <title>Hamstash — {layout} lockup</title>\n'
        + "\n".join(parts) + "\n</svg>\n"
    )


def main():
    colour_sym = read(os.path.join(FINAL, "paw-coin.svg"))
    onec_sym = read(os.path.join(FINAL, "paw-coin-one-colour.svg"))
    small = read(os.path.join(FINAL, "paw-coin-small.svg"))
    small_rev = read(os.path.join(FINAL, "paw-coin-small-reversed.svg"))
    wordmark = read(os.path.join(FINAL, "wordmark.svg"))

    deep = "#4C1D95"
    white = "#FFFFFF"

    # symbols
    write(os.path.join(OUT, "symbol-colour.svg"), colour_sym)
    write(os.path.join(OUT, "symbol-black.svg"), onec_sym)
    write(os.path.join(OUT, "symbol-white.svg"), recolour(onec_sym, white))
    write(os.path.join(OUT, "symbol-purple.svg"), recolour(onec_sym, "#7C3AED"))
    write(os.path.join(OUT, "symbol-small.svg"), small)
    write(os.path.join(OUT, "symbol-small-reversed.svg"), small_rev)

    # wordmark
    write(os.path.join(OUT, "wordmark.svg"), wordmark)
    write(os.path.join(OUT, "wordmark-black.svg"), recolour(wordmark, "#000000"))
    write(os.path.join(OUT, "wordmark-white.svg"), recolour(wordmark, white))

    # lockups
    sym_tight = tighten(colour_sym)
    onec_tight = tighten(onec_sym)
    for layout in ("horizontal", "stacked"):
        write(os.path.join(OUT, f"lockup-{layout}-colour.svg"),
              lockup(sym_tight, wordmark, layout))
        write(os.path.join(OUT, f"lockup-{layout}-black.svg"),
              lockup(recolour(onec_tight, "#000000"), recolour(wordmark, "#000000"), layout))
        write(os.path.join(OUT, f"lockup-{layout}-white.svg"),
              lockup(recolour(onec_tight, white), recolour(wordmark, white), layout))


if __name__ == "__main__":
    main()

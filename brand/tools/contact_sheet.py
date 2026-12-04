#!/usr/bin/env python3
"""Quick QA sheet: render SVGs and lay them out on light/dark cards."""
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render_svg  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(ROOT, "renders", "_qa")

CARD_W, CARD_H, COLS, PAD = 460, 300, 3, 20
LIGHT = (255, 255, 255, 255)
DARK = (31, 17, 71, 255)
BG = (237, 233, 254, 255)


def render(svg, box=760):
    os.makedirs(TMP, exist_ok=True)
    out = os.path.join(TMP, os.path.basename(svg) + ".png")
    vb = re.search(r'viewBox="([^"]+)"', open(svg, encoding="utf-8").read()).group(1)
    vw, vh = (float(v) for v in vb.split()[2:])
    scale = min(box / vw, (CARD_H - 60) / vh)
    render_svg(svg, out, max(1, round(vw * scale)), max(1, round(vh * scale)))
    return Image.open(out).convert("RGBA")


def main():
    out, dark_names = sys.argv[1], set()
    sources = []
    for arg in sys.argv[2:]:
        if arg == "--dark":
            dark_names = set(sources)
        else:
            sources.append(arg)

    cols = min(COLS, len(sources))
    rows = (len(sources) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * (CARD_W + PAD) + PAD,
                               rows * (CARD_H + PAD) + PAD), BG)
    for i, src in enumerate(sources):
        im = render(src)
        scale = min((CARD_W - 40) / im.width, (CARD_H - 40) / im.height)
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
        card = Image.new("RGBA", (CARD_W, CARD_H), DARK if src in dark_names else LIGHT)
        card.paste(im, ((CARD_W - im.width) // 2, (CARD_H - im.height) // 2), im)
        r, c = divmod(i, cols)
        sheet.paste(card, (PAD + c * (CARD_W + PAD), PAD + r * (CARD_H + PAD)))
    sheet.save(out)
    print("wrote", out)


if __name__ == "__main__":
    main()

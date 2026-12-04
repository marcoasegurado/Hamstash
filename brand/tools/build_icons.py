#!/usr/bin/env python3
"""Build the app / web icon set for Hamstash.

Rasterises with Brave (Chromium) headless, which is the only renderer on this
machine that keeps transparency. Output lands in brand/kit/icons.
"""
import os
import subprocess

from PIL import Image

BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FINAL = os.path.join(ROOT, "final")
ICONS = os.path.join(ROOT, "kit", "icons")

PURPLE = "#4C1D95"
GOLD = "#FBBF24"

PAW = """<g fill="{paw}">
  <path d="M128 124 C144 124 156 136 156 150 C156 164 144 172 128 172 C112 172 100 164 100 150 C100 136 112 124 128 124 Z"/>
  <ellipse cx="98" cy="104" rx="11" ry="13"/>
  <ellipse cx="128" cy="94" rx="11" ry="14"/>
  <ellipse cx="158" cy="104" rx="11" ry="13"/>
</g>"""

COIN = '<circle cx="128" cy="128" r="78" fill="' + GOLD + '"/>\n' + PAW.format(paw=PURPLE)


def svg(viewbox, body, title):
    """width/height make Chromium render the file at 1:1 instead of 300x150."""
    w, h = viewbox.split()[2:]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="{viewbox}" role="img" aria-label="{title}">\n'
        f'  <title>{title}</title>\n{body}\n</svg>\n'
    )


def coin_group(size, disc_fraction):
    """The coin, scaled so the gold disc is disc_fraction of the canvas width."""
    scale = (size * disc_fraction) / 156  # the disc is 156 units across
    offset = (size - 256 * scale) / 2
    body = "\n".join("  " + line for line in COIN.splitlines())
    return f'<g transform="translate({offset:.2f} {offset:.2f}) scale({scale:.5f})">\n{body}\n</g>'


def tile(size, disc_fraction, rounded):
    radius = size * 0.22 if rounded else 0
    rect = f'<rect width="{size}" height="{size}" rx="{radius:.0f}" fill="{PURPLE}"/>'
    return rect + "\n" + coin_group(size, disc_fraction)


def write(name, text):
    path = os.path.join(FINAL, name)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)
    print("wrote", os.path.relpath(path, ROOT))
    return path


def raster(svg_path, out_path, size):
    """Screenshot at size x size. Brave's headless viewport is ~81 px shorter than
    --window-size, so ask for extra height and crop the top-left square."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp = out_path + ".tmp.png"
    subprocess.run(
        [BRAVE, "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
         f"--screenshot={tmp}", f"--window-size={size},{size + 96}",
         "--default-background-color=00000000", f"file://{svg_path}"],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    im = Image.open(tmp).convert("RGBA").crop((0, 0, size, size))
    im.save(out_path)
    os.remove(tmp)
    print("  png", os.path.relpath(out_path, ROOT), f"{size}px")


def main():
    app_icon = write(
        "app-icon.svg",
        svg("0 0 1024 1024", tile(1024, 0.62, False), "Hamstash app icon"),
    )
    adaptive_fg = write(
        "adaptive-icon-foreground.svg",
        svg("0 0 1024 1024", coin_group(1024, 0.60), "Hamstash adaptive icon foreground"),
    )
    adaptive_bg = write(
        "adaptive-icon-background.svg",
        svg("0 0 1024 1024", f'<rect width="1024" height="1024" fill="{PURPLE}"/>',
            "Hamstash adaptive icon background"),
    )
    write(os.path.join(ROOT, "kit", "svg", "app-icon.svg"), open(app_icon, encoding="utf-8").read())
    maskable = write(
        "maskable-icon.svg",
        svg("0 0 1024 1024", tile(1024, 0.56, False), "Hamstash maskable icon"),
    )

    raster(app_icon, os.path.join(ICONS, "icon-1024.png"), 1024)
    raster(app_icon, os.path.join(ICONS, "apple-touch-icon-180.png"), 180)
    raster(app_icon, os.path.join(ICONS, "icon-192.png"), 192)
    raster(app_icon, os.path.join(ICONS, "icon-512.png"), 512)
    raster(maskable, os.path.join(ICONS, "maskable-512.png"), 512)
    raster(adaptive_fg, os.path.join(ICONS, "adaptive-icon-foreground-1024.png"), 1024)
    raster(adaptive_bg, os.path.join(ICONS, "adaptive-icon-background-1024.png"), 1024)

    small = os.path.join(FINAL, "paw-coin-small.svg")
    master = os.path.join(ICONS, ".favicon-master.png")
    raster(small, master, 1024)
    big = Image.open(master).convert("RGBA")
    favicons = []
    for size in (16, 32, 48):
        out = os.path.join(ICONS, f"favicon-{size}.png")
        big.resize((size, size), Image.LANCZOS).save(out)
        print("  png", os.path.relpath(out, ROOT), f"{size}px")
        favicons.append(Image.open(out).convert("RGBA"))
    os.remove(master)
    favicons[-1].save(os.path.join(ICONS, "favicon.ico"),
                      sizes=[(16, 16), (32, 32), (48, 48)])
    print("  ico", os.path.relpath(os.path.join(ICONS, "favicon.ico"), ROOT))


if __name__ == "__main__":
    main()

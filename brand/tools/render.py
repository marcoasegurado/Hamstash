#!/usr/bin/env python3
"""Shared rasteriser: Brave headless, exact size, transparent background."""
import os
import subprocess
import tempfile

from PIL import Image

BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
CHROME_LOSS = 96  # Brave's headless viewport is ~81 px shorter than --window-size


def render_html(html, out_path, width, height):
    """Screenshot an HTML string into a PNG of exactly width x height."""
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as fh:
        fh.write(html)
        tmp_html = fh.name
    tmp_png = out_path + ".shot.png"
    try:
        subprocess.run(
            [BRAVE, "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
             f"--screenshot={tmp_png}", f"--window-size={width},{height + CHROME_LOSS}",
             "--default-background-color=00000000", f"file://{tmp_html}"],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        Image.open(tmp_png).convert("RGBA").crop((0, 0, width, height)).save(out_path)
    finally:
        for path in (tmp_html, tmp_png):
            if os.path.exists(path):
                os.remove(path)


def render_svg(svg_path, out_path, width, height):
    """Draw an SVG at an exact size (no browser centring, no cropping surprises)."""
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    html = (
        "<!doctype html><html><head><meta charset='utf-8'><style>"
        "html,body{margin:0;padding:0;background:transparent}"
        f"img{{display:block;width:{width}px;height:{height}px}}"
        "</style></head><body>"
        f"<img src='file://{os.path.abspath(svg_path)}'></body></html>"
    )
    render_html(html, out_path, width, height)

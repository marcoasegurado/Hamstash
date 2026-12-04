# Hamstash brand

The Paw Coin mark: a peso coin with a hamster paw stamped on it.

**Start here → [`GUIDELINES.md`](GUIDELINES.md)**
**See it in use → open [`board.html`](board.html) in a browser**

## What is where

| Folder | Contents |
|---|---|
| `kit/svg/` | Logo masters: symbol (colour / black / white / purple / small), wordmark, horizontal and stacked lockups, plus the app-icon tile. All outlines, no live text. |
| `kit/png/` | Transparent PNGs of the same files at fixed widths. |
| `kit/icons/` | App icon, Android adaptive pair, maskable icon, favicons (16/32/48 + `.ico`), Apple touch icon. |
| `final/` | The working masters the kit is generated from. |
| `concepts/` | The three directions from the first round, plus the concept sheet. Kept for the record. |
| `tools/` | Scripts that build the variants, icons and PNGs, and the size/QA sheets. |
| `BRIEF.md` | The design brief and the assumptions it was built on. |
| `board-spec.json` | Content for the presentation board. |

## Rebuilding

```bash
python3 brand/tools/build_variants.py   # kit/svg from final/
python3 brand/tools/build_icons.py      # kit/icons
python3 brand/tools/export_pngs.py      # kit/png
python3 /Users/atgoffice/.config/opencode/skills/logo-design/scripts/presentation_board.py \
  brand/board-spec.json -o brand/board.html
```

Rasterising uses Brave headless (`brand/tools/render.py`) because it is the only
renderer here that keeps transparency.

## Not done yet

Nothing has been copied into `assets/` — the app still ships its old mascot icon.
See section 9 of the guidelines for the four files to swap.

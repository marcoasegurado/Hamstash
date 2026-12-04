# Hamstash — logo guidelines

One page. Everything in `brand/kit/` follows these rules.

---

## 1. The idea

A hamster's cheek pouch *is* a stash. The logo compresses that into a single
object: **a peso coin with a hamster paw stamped on it** — the animal's mark on
the money. It reads as money first, as Hamstash second, which is the right order
for an app icon.

The mark is not the mascot. The mascot is a character with a face and a story;
the coin is a stamp. Keep them apart: never put both at the same size on the
same surface.

---

## 2. Construction

Drawn on a 256 × 256 grid, all circles and arcs, no freehand curves.

| Part | Geometry | Meaning |
|---|---|---|
| Coin | circle r 78, gold | a peso |
| Rim | ring 82 → 88, purple | the coin's edge; it is a **hole**, not a stroke |
| Paw | one pad + three toes | the hamster |

The rim gap is transparent, so the mark sits on white, on lavender and on photos
without a white halo. The one-colour file uses the same geometry with the paw cut
out as a hole.

---

## 3. Colour

| Token | Hex | Where |
|---|---|---|
| Deep purple | `#4C1D95` | wordmark, paw, rim — the ink |
| Gold | `#FBBF24` | the coin, and only the coin |
| Brand purple | `#7C3AED` | app UI, links, buttons — **not** in the logo |
| Ink | `#1F1147` | body text |
| Lavender | `#F5F3FF` | app background |
| White | `#FFFFFF` | reversed mark, paper |

Gold is reserved. If gold starts appearing in buttons and charts, the coin stops
being special. Gold on white is only 1.6:1 contrast, which is why the rim exists:
it draws the edge the gold cannot.

---

## 4. Versions

| Version | Use |
|---|---|
| **Colour** (`symbol-colour`, `lockup-*-colour`) | default, on white or lavender |
| **Black** (`symbol-black`, `lockup-*-black`) | print, embroidery, stamps, anything one-colour |
| **White** (`symbol-white`, `lockup-*-white`) | on deep purple, photos, dark UI |
| **Purple** (`symbol-purple`) | single-colour brand use where black is too hard |
| **Small** (`symbol-small`, `symbol-small-reversed`) | 48 px and below: the rim is dropped and the paw is enlarged |

At 16–32 px the rim turns into grey mush. Use `symbol-small` there — it is not a
scaled-down copy, it is redrawn.

---

## 5. Space and size

**Clear space** = the width of the paw pad (about 25 % of the mark's height) on
all four sides. Nothing — text, screen edge, another logo — enters that band.

**Minimum sizes**

| File | Minimum |
|---|---|
| `symbol-*` | 24 px |
| `symbol-small` | 16 px |
| `lockup-horizontal-*` | 120 px wide |
| `lockup-stacked-*` | 80 px wide |

Below the minimum, switch version rather than shrink further.

---

## 6. Type

The wordmark is **Inter Bold**, lowercase, tracking −0.02 em, converted to
outlines. Inter is already the app's typeface, so the logo and the UI speak the
same language. Do not retype it — always use `wordmark.svg`, which contains no
live text.

Lowercase is deliberate: it is friendlier than "Hamstash" and it matches the
rounded, soft shapes of the coin.

---

## 7. Do and don't

**Do**
- put the colour mark on white or lavender
- use the white mark on deep purple
- use the symbol alone when the name is already on screen
- keep the coin perfectly round

**Don't**
- recolour the coin or the paw
- place the colour mark on a purple or photo background (use white)
- stretch, rotate, add shadows, glows, gradients or outlines
- set the name in another font, or in capitals
- put the mascot and the logo side by side at the same size
- rebuild the coin from circles in code — use the files

---

## 8. Files

```
brand/kit/svg/     masters, editable, no live text
brand/kit/png/     ready-to-use PNGs (transparent)
brand/kit/icons/   app icon, adaptive icon pair, favicons, maskable
brand/board.html   presentation board — open in a browser
brand/final/       working masters used to build the kit
brand/tools/       the scripts that build and rasterise everything
```

---

## 9. Putting it in the app (Expo)

Copy these over, then restart the dev server:

| App file | Kit file |
|---|---|
| `assets/images/icon.png` | `kit/icons/icon-1024.png` |
| `assets/images/android-icon-foreground.png` | `kit/icons/adaptive-icon-foreground-1024.png` |
| `assets/images/favicon.png` | `kit/icons/favicon-48.png` |
| `assets/images/splash-icon.png` | `kit/png/symbol-colour-512w.png` |

`app.json` already points at those paths. One optional tweak: the adaptive icon
background is `#7C3AED`; `#4C1D95` (deep purple) matches the app-icon tile and
gives the gold more punch.

---

## 10. Known trade-offs

- The paw softens below 24 px. That is what `symbol-small` is for.
- `symbol-small-reversed` paints a white paw on a purple disc. The audit flags it
  as a "white knockout", but the disc is opaque, so it is a badge, not a hole —
  it is correct as drawn.
- The horizontal lockup is 4.5 : 1. It is wide by design; use the stacked version
  when width is tight.

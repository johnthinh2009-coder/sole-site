# Codex: ŚOLE assets to rebuild the hero exactly like the Lounge clip
Image task only. Don't edit code. Save to `_reference/clip/`.

Reference: `_reference/v3/lounge/contact-1.jpg` (top row) and the frames in that folder. The Lounge site uses:
- **flat, realistic studio renders of takeaway paper cups**, each a single clean product shot on transparent background, with simple 2-colour printing:
  - a line-art cup logo
  - a tiny "COFFEE CUP" label
  - a small paragraph
  - a **huge condensed wordmark** wrapping the cup
- **die-cut stickers** (a white border, a slight drop shadow) of cute objects.

Make ŚOLE's versions. Same lighting for every cup (soft key light from the upper left), a slight perspective from above, **no background, PNG with alpha**, 2048 px tall.

## Cups (each one file, the cup alone, upright, a ¾ view showing the lid top)
The print on all cups:
- the ŚOLE arch-cup line icon
- small text "ŚOLE COFFEE" and "St Clair · since 2026"
- one tiny paragraph line
- a **huge condensed wordmark "ŚOLE"** wrapping around the lower half (cut off by the curve, like the clip's "LOUNGE").
- Accurate letters only. If the AI garbles letters, leave the wordmark area blank and say so; it will be added in code.

| File | Cup body | Lid | Print colour |
|---|---|---|---|
| `cup-burgundy.png` | burgundy #5B1220 | ivory | gold #B08D57 |
| `cup-sand.png` | warm sand/gold #D9B57A | charcoal | burgundy |
| `cup-charcoal.png` | charcoal #1F1A1A | charcoal | sand-gold |
| `cup-terracotta.png` | terracotta #B5532F | ivory | ivory |

Also make `cup-charcoal-front.png`: the same charcoal cup **straight-on, larger**, for the scroll section.

## Stickers (die-cut, a 6px white border, a soft shadow, transparent PNG, 1024 px)
- `sticker-moka.png`: a moka pot
- `sticker-croissant.png`: a croissant
- `sticker-spritz.png`: a spritz glass
- `sticker-arch.png`: a little burgundy arch with a lit edge
- `sticker-bean.png`: one coffee bean.

Illustrated, cute but clean, in ŚOLE colours. No faces, no text.

## Pills (rounded capsules for inline text images, 1200×400, crop-ready)
- `pill-beans.png`: roasted beans close-up
- `pill-latte.png`: latte art top-down
- `pill-focaccia.png`: focaccia crumb close-up.

## Deliver
A `contact-sheet.jpg` of everything on cream, and a list of anything with garbled letters.

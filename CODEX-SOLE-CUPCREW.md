# Codex: ŚOLE "Cup crew" mascots (sticker style)
Image task only. Don't edit code. Save to `_reference/cupcrew/`.

Look first at `_reference/clip/` (the four ŚOLE cups and the die-cut stickers): match their colours, lids, printing and the **sticker look** (a 6px white die-cut border, a soft drop shadow, transparent PNG).

## Characters
Cute but clean coffee-cup mascots, one per ŚOLE cup colour:
- **burgundy** #5B1220
- **sand** #D9B57A
- **charcoal** #1F1A1A
- **terracotta** #B5532F

Each is the takeaway cup (the same lid and the small ŚOLE arch-cup icon print, **no other text**) with:
- **thin stick arms and legs** (charcoal line, rounded hands/feet)
- a **simple face**: two dot eyes and a small smile, on the upper cup body
- no blush, no big cartoon eyes, no clothing.

They should feel like a premium brand mascot, not a kids' cartoon.

**Poses** for every cup colour (1024×1024 transparent, each standing on baseline y = 900, the same scale; the cup body ~520px tall):
- `{color}-walk-a.png`, `{color}-walk-b.png` (a two-frame walk cycle)
- `{color}-stand.png`
- `{color}-wave.png`
- `{color}-cheers.png` (one arm raised holding a tiny espresso cup)
- `{color}-jump.png` (both feet off the ground, arms up)
- `{color}-peek.png` (the head/lid and one waving hand only, as if peeking from behind an edge, for the footer)

**Extra characters**, same style and poses `walk-a`, `walk-b`, `stand`, `cheers`:
- `spritz-*`: an orange spritz in a wine glass, with a little face on the glass bowl (for Function)
- `cake-*`: a cake slice with a candle (for birthdays)
- `box-*`: a kraft pastry box with a burgundy band and a handle (for Catering)

Also `sign-board.png`: a tiny blank ivory sign on a stick that a mascot can hold (the name is written in code).

## Deliver
- `_reference/cupcrew/contact-sheet.jpg`: all of them on dark burgundy #2A0A10, labelled.
- One test composition: four cups + one spritz standing in a loose group with a sign.

Redo any image with text, extra limbs, inconsistent scale or baseline, or a style that doesn't match the existing stickers.

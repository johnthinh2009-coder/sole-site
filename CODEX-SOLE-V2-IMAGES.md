# Codex: ŚOLE v2 image set (full rebuild)
**Image task only.** Don't edit code, content, config or any existing file. Only create files under `_reference/v2-images/`.

ŚOLE has almost no real photos, so this set **is** the site's photography. It must look like one professional shoot inside the real venue, never like AI art or a collage.

## 0. Study first (no output)
Open and study:
- `_reference/interior/interior-counter-story.jpg` and `arch-alcoves-acai-board.jpg`: **the real venue.** Every interior you draw must match it:
  - a deep **burgundy plaster wall** with tall **arched alcoves** lit by a warm LED strip along the arch edge
  - a **white vertically-fluted counter** with a pale marble top
  - **gold ŚOLE lettering** on the counter front (don't render letters; see the no-text rule)
  - **ribbed amber-glass mushroom pendants** on brass rods, plus a few dark metal dome pendants
  - a black two-group espresso machine (no brand visible) and a black grinder
  - stacks of **patterned paper cups** (pink/plum/black floral pattern on white)
  - light bentwood chairs, big windows with greenery outside.
- `_reference/ig-posts/*`: their poster style: cream paper, a double gold frame, a ◆ divider.
- `_reference/data/menu.json` and `business.json`: every food/drink shown must be a menu item. Write down which one per image.
- `_reference/v3/lounge/` (contact sheets + NOTES): the motion reference (a glowing bean, a torn-paper reveal) for the intro assets.
- `_reference/brand/*.svg`: the logo (for colour reference only).

## Global rules
- **Grade (all photos):**
  - Warm, rich, filmic.
  - Burgundy **#5B1220**, ivory **#F6F0E6** and brushed gold **#B08D57** run through every frame (walls, linen, ceramics, brass).
  - Deep but clean shadows, natural highlights, 35–85mm look, shallow depth of field.
  - No teal/orange grade, no HDR, no plastic skin or food.
- **No text anywhere:** no letters, logos, numbers, labels, menu boards with readable text, watermarks. Gold lettering areas appear as an out-of-focus gold glint at most.
- **No faces.** Hands and forearms only.
- No CCTV domes, no cables, no clutter, no other brands.
- **One coherent photograph per file:** no cut-outs pasted on, no floating objects (except the isolated assets in §1), no warped cutlery or glass, no extra fingers.
- Food must be plausible, appetising and real-café plated (Adelaide, European-leaning).

## 1. Intro assets (the torn-paper reveal)
| File | Size | What |
|---|---|---|
| `intro-bean.png` | 1536×1024 | A single roasted coffee bean, macro, centred, on a near-black burgundy background (#1A0609 → #2A0A10). Rim-lit in warm gold so its crease glows softly. Nothing else. |
| `intro-bean-fragments.png` | 1024×1024, **transparent** | 6–8 small bean shards and husk flakes, separated, for animating outwards. Same lighting as intro-bean. |
| `paper-tear-edge.png` | 1024×1536, **transparent** | A vertical strip of thick ivory (#F6F0E6) cotton paper with a realistic torn edge on its **left** side (fibres, a slight lift, a subtle shadow), the rest a clean flat paper surface. Used as the edge of the reveal (it gets mirrored for the other side). |

## 2. The four moments (scroll journey: full-bleed scenes)
For each moment make **landscape 1536×1024** (desktop) and **portrait 1024×1536** (phone). Same scene, recomposed, not a crop. Light moves through the day: morning → midday → afternoon → night.

| Files | Moment | Scene |
|---|---|---|
| `m1-coffee-land.png`, `m1-coffee-port.png` | **COFFEE · 7am** | At the white fluted counter, morning window light: a hand sets down a cappuccino in a **patterned paper cup** (or a white ceramic cup) on the marble. The black espresso machine is softly behind, an amber ribbed pendant glowing top-right. |
| `m2-brunch-land.png`, `m2-brunch-port.png` | **BRUNCH · 10am** | 45° view of a brunch table by the window: 2–3 menu brunch dishes, a flat white, ivory linen with a burgundy napkin, a bentwood chair edge, greenery outside. |
| `m3-deli-land.png`, `m3-deli-port.png` | **DELI · 1pm** | Deli counter moment: artisan focaccia sandwiches (from the menu) on a marble board and in **kraft paper wrap with gold twine**. A hand lifts one. The burgundy wall behind. |
| `m4-bar-land.png`, `m4-bar-port.png` | **BAR · 7pm** | Evening: a spritz/cocktail from the menu on the marble counter, condensation, a citrus garnish. The **lit arched alcove** in the burgundy wall glows behind (warm LED edge). Low light, candle-warm. |

## 3. Signature drinks (giant-type showcase)
Three drinks, each **centred, front view, on a seamless plain background** (a studio sweep, not a cut-out). The drink occupies the central ~45% width, with space left and right for huge type. 1536×1024 each:
- `sig-01-cappuccino.png`: cappuccino in the patterned paper cup with a lid off beside it, on an **ivory** sweep.
- `sig-02-iced-latte.png`: iced latte in a tall clear glass, on a **gold-beige** sweep.
- `sig-03-spritz.png`: spritz in a wine glass, on a **burgundy** sweep.

## 4. Menu "niche wall" photos (12 items)
Each item photographed **inside one of ŚOLE's lit arched alcoves**: the burgundy plaster niche, a warm LED line along the arch edge, the item on a small marble or brass stand at the niche's centre.
- Same camera height and same arch framing for all 12, so they tile as a wall.
- Portrait 1024×1536, arch fully in frame with ~8% margin.
- Pick from `menu.json`: **coffee 3, brunch 4, deli 3, bar/drinks 2.**
- Name each `niche-{slug-of-item-name}.png` (e.g. `niche-eggs-on-toast.png`).

## 5. About (Mélange-style editorial)
| File | Size | What |
|---|---|---|
| `about-hero-land.png` + `about-hero-port.png` | 1536×1024 / 1024×1536 | The venue's signature view: the white fluted counter in the foreground, the burgundy wall with two lit arched alcoves behind, amber pendants glowing, no people. Leave calm space in the top third for a giant wordmark (added in code). |
| `about-detail-pendant.png` | 1024×1536 | Close-up of an amber ribbed-glass pendant glowing against the burgundy wall. |
| `about-detail-cups.png` | 1024×1024 | A stack of the patterned paper cups beside a brass tamper on marble. |
| `about-detail-hands.png` | 1536×1024 | Hands pouring latte art into a ceramic cup at the counter. |
| `about-detail-counter.png` | 1536×1024 | A low angle along the fluted counter front, its gold lettering as an out-of-focus gold glint (unreadable), warm light. |

## 6. Deliver
- `_reference/v2-images/contact-sheet.jpg`: everything in sections 1–5, labelled.
- `_reference/v2-images/MANIFEST.md`: each file, its size, which menu item it shows, and the prompt you used.
- Then list:
  - anything you regenerated and why
  - anything still imperfect.

Regenerate any image with text, a face, a warped glass or cutlery, a cut-out look, or a grade that doesn't match the set.

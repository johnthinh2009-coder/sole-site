# ŚOLE: polish round (7 items). FAST, premium, no sloppy work.
Project `sole-site`. Commit per item. Gate: typecheck/lint/build + the specs you touch, then a full e2e once at the end. One Lighthouse run each for home/menu/book (mobile ≥ 85, desktop ≥ 95, CLS < 0.05). Deploy to `sole`. No push. Don't stop to ask.

**Shared look for items 1–5: "the gallery spotlight".**
- A dark burgundy stage (#1A0609 → #2A0A10 radial, a faint plaster texture ≤ 4%).
- A **single warm spotlight** from above: a soft vertical cone (radial/linear gradients, ivory→transparent, ~12–18% opacity).
- A pool of light on the surface below.
- **No glow halos, no particles.**
- Text on dark is ivory #F6F0E6 and sand #D9B57A (AA contrast).
- Build it once as a reusable `<Spotlight>` component.

## 1. Menu: a gallery spotlight on each dish
- The menu page uses the dark stage.
- Each niche card sits in darkness:
  - The arch's LED edge is dim (30%).
  - A narrow spotlight cone falls onto the dish, with a light pool on the marble stand.
- **Hover (desktop)** / **in view at the centre (phones):**
  - The cone brightens and tightens (300ms ease).
  - The dish lifts 4px and the arch LED runs once around.
  - The other cards dim to 70%.
- **Items without a photo:** a dark arch with the dish name in large ivory condensed type inside the spotlight, and the price below (no white box).
- **The croissant sticker** no longer overlaps an arch edge: it sits inside the card corner, or shows on hover only.
- Names/descriptions/prices are ivory/sand. "+ ADD" stays (a burgundy-on-sand button).
- Keep search/tabs/cart logic.

## 2. Book: one question at a time (no Le Bon sentence form)
- **Remove** the sentence form, the 5-cup row and the long suggestion copy. Keep the tabs (Table · Function at ŚOLE / Catering at your place), the limits (Table 1–8, Function 9–40, Catering 10+), the carry-over, the validation and the submit logic.
- **Left: a stepper**, with 4 thin progress bars on top. One question per screen, a slide/fade between steps, Back + Enter to continue:
  1. **HOW MANY?**: a huge condensed number (~22vw max 220px) with − / +. The number **flips like a counter** on change. At 9 on Table, a calm line: "Nine or more? That's a function." + **Switch to Function** (carry the count over).
  2. **WHEN?**: a row of the next 7 days as tall thin cards (weekday + date), then time chips.
  3. **WHO'S COMING?**: name, phone, notes (underline inputs).
  4. **CONFIRM**: a one-line summary + the button.
- **Right: the spotlight object** (the only wow):
  - Table → the sand cup (`cup-sand`); Function → the spritz glass sticker art enlarged; Catering → a stack of kraft pastry boxes (use the existing sticker art).
  - As each step is answered, **a barista marker writes on the object's blank label** (see item 5's label + handwriting): "×5", then "Sat 7pm", then the name.
  - On confirm, the cup gets its lid and does a slow half-turn under the light, with "See you Saturday, {name}."
- Phones: the object small on top, the question below.

## 3. Society: upgrade the card scene + wallets
- **Scene:**
  - The membership card lies on a **marble counter under the spotlight** (a pool of light, a soft contact shadow).
  - On the dark stage, two props in the shadows: a ŚOLE cup at the left, the moka pot at the right, both dimmer.
- **Card:**
  - Keep the current burgundy look.
  - Add the cup's floral pattern debossed at ~6%, the gold double rule, the member name + card number.
  - **Foil sheen** on the gold lettering follows the pointer; the card tilts (max 6°).
  - 8 wax-seal slots. A new stamp presses: the card dips 3px and the wax spreads.
  - At 8, it flips to the reward side (as now).
- **Demo controls** (ADD A VISIT / UNDO / RESET / LOAD 7/8): move them into a small **"Demo tools"** toggle at the bottom-right corner, collapsed by default.
- **Wallets:**
  - Under the card, the official **"Add to Apple Wallet"** badge (Apple's black badge artwork, unaltered, per Apple's guidelines) and **"Add to Google Wallet"** badge.
  - Clicking opens a **pass preview modal**: a burgundy pass with the ŚOLE logo, the member name, stamps x/8 and a QR. Add the note "Demo preview: a real pass needs an Apple Developer certificate and a signing server." No real `.pkpass`.

## 4. Visit: a clear map + the ticket card
- **Map:**
  - A real **Google Maps embed** (`https://www.google.com/maps?q=St+Clair+SA+5011&output=embed`, built from `business.json` so the confirmed address will drop in later), shown directly with no "Show the map" click.
  - Lazy-loaded when near the viewport.
  - Framed in a tall **arch window** with the burgundy LED edge.
  - A subtle warm tint (`filter: sepia(.15) saturate(.9)`) that keeps the streets readable.
  - A small overlay tag at the corner: "ŚOLE · St Clair. Exact spot coming soon".
- **Ticket card:**
  - Keep the ivory card and its condensed type. Add a **perforated top edge** and a **tear-off stub** at the bottom that is the **GET DIRECTIONS** button (a dashed perforation line).
  - A **live status line** from the hours: "OPEN NOW · until 5:00pm" with a tiny arch lamp that's lit when open and off when closed. **Today's row** is highlighted.
  - The demo phone/email are **plain text, not links**, with a small "demo" tag.
  - Hover: a slight tilt, and the ŚOLE wordmark catches the light.
- Put the map and the ticket on the dark spotlight stage.

## 5. Login: the barista writes your name on the cup
- The sand cup under the spotlight (as the hero object).
- Add a **white order label** stuck slightly askew on the cup body, with tiny printed fields "NAME", "DRINK", "☐ EXTRA SHOT".
  - The label follows the cup's curvature: a slight horizontal compression at the edges plus the cylinder shading over it.
- **Typing:** the text appears **in marker handwriting on the label** stroke by stroke (a clip reveal per glyph, ~90ms), with a marker tip following:
  - **Sign in:** write the part of the email before "@".
  - **Create account:** write the first name.
  - **The password is never written**; while typing it, the "EXTRA SHOT" box gets a ✓.
- **Success:** underline + a tiny heart doodle, the lid presses on, the cup does a half turn, then redirect.
- **Error:** a scribble-out over the name + the plain error message.
- This is the same label/handwriting component as Book's (item 2). Build it once.
- Real inputs, labels, keyboard and password managers still work.

## 6. Nav logo: crisp and readable
- Use the **SVG** logo (not a downscaled PNG).
- Round mark **44–48px**; the "ŚOLE" wordmark scaled to match.
- Full-opacity burgundy #5B1220, a slightly heavier ring stroke.
- **Drop the tiny ring text at nav size** (keep it in the footer/large uses).
- Sharp on retina and phones.

## 7. Hero: the cups swap places in a continuous rotation
- Keep the **4 slots exactly as now**, each with its own position, size, tilt and z-index:
  - A: top-left (burgundy now)
  - B: centre-left, biggest (sand)
  - C: centre-right (charcoal)
  - D: right edge (terracotta).
- **The cups rotate through the slots continuously:** each cup glides to the next slot (B→A, A→D, D→C, C→B), so the cluster looks like it's turning by itself.
  - Each move ~1.2s, then a short ~1.6s rest, then the next. Smooth easing, no hard stops, seamless forever.
  - While moving, each cup **interpolates** position, scale, tilt and z-index to its new slot. The cup arriving at the biggest slot ends on top. Swap z-index at the midpoint so nothing pops.
  - Cups keep their gentle float during rests.
- No buttons, no drag. Pause when the tab is hidden or the hero is off-screen. Reduced motion: static.
- Transform/opacity only, one rAF loop or CSS keyframes. 60fps.
- The scroll into Secret Sauce still works: whichever cup sits in slot C when scrolling starts is the one that glides to centre (or keep the charcoal cup, if simpler, but no jump).
- Stickers stay where they are (pointer parallax only).

## Check + deploy
- Check by eye on live at 1440×900 and 390×844: menu hover + phone in-view, the book steps, the society card + wallet modal, the visit map, login typing/success/error, the nav logo, and the hero rotation (record 10s to confirm it's smooth).
- Report ≤ 10 lines.

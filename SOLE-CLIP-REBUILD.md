# ŚOLE: rebuild intro + hero + first scroll EXACTLY like the Lounge clip
Project `sole-site`. **Forget the previous hero briefs.** Ben wants the UI/UX of the clip reproduced 1:1 in layout, motion and scroll behaviour, with ŚOLE's name and colours. Commit, deploy to `sole`, no push.

Speed rules:
- Home spec + typecheck/lint/build only.
- One Lighthouse run on home (mobile ≥ 85, desktop ≥ 95).
- Fast, but it must match the clip.

## References (study before coding)
- `_reference/v3/lounge/contact-1.jpg` (the top row = the finished site), `contact-2.jpg`, and the frames `t000–t055`.
- Ben's clip: the intro 0–1.6s, the hero 1.6–4.4s, the scroll to section 2 at 4.4–6s.
- Assets: `_reference/clip/` (cups, stickers, pills from Codex). If a cup's wordmark is blank or garbled, add "ŚOLE" in code, masked and curved to the cup.

## Remove first (also fixes the lag)
- Delete the three.js 4-cup scene and three.js itself (it causes the lag).
- Delete the rotated burgundy rectangle with the bean (a bug), the fluted strip in the hero, and the giant serif headline layout.
- Everything below is 2D images + CSS/JS transforms (GPU, transform/opacity only).

## 1. Intro (match clip 0–1.6s)
- A **warm dark brown** full screen (#3A1A12 → #2A120D, a subtle vignette), not black.
- The glowing bean in the centre.
- A thin jagged tear line appears down the middle of the bean, then **opens** into a cream gap. The two halves slide left/right, each carrying half the bean.
- **The sand cup rises through the gap between the bean halves** (the clip's frame at 1.3s).
- Then the brown halves exit, revealing the hero.
- Total ≤ 1.8s, once per session, skippable.

## 2. Hero (match the clip's finished frame exactly)
- **Background:** cream #F3E9DD with **soft diagonal light shafts** (2–3 wide, very faint lighter bands at ~-30°, like window light). No paper texture.
- **Nav (thin, like the clip):**
  - ŚOLE logo mark + small wordmark at the left
  - small centred links `HOME · MENU · BOOK · SOCIETY · ABOUT · VISIT` (tiny caps, ~11px)
  - at the right `EN · CART · account` icons
  - no bar background.
- **Stats top-right**, three small groups like the clip: `30+ / Dishes`, `4 / Moments`, `1 / St Clair` (big number ~22px, label 10px).
- **The four cups** (`cup-*.png`), positioned like the clip:
  - **burgundy:** top-left, cut by the top edge, ~38% visible, slight tilt −4°
  - **sand (the hero cup):** centre-left, the largest (~78vh), tilted −8°, overlapping the burgundy one
  - **charcoal:** right of sand, ~62vh, tilted +6°, lower, overlapping the sand one
  - **terracotta:** far right, cut by the right edge, ~58vh, tilted +4°.
  - Each cup has a slow float (±6px, 4–6s, offset phases). Pointer parallax max 10px at different depths.
- **Stickers pop in** after the cups settle (springy scale 0→1.08→1, 120ms stagger), placed like the clip: moka and croissant near the cups, a bean between them.
- **Bottom-left block** (like "Rich & Eromatic Lounge Coffee"):
  - the ŚOLE round brand mark
  - a bold 2-line title "A little European charm," / "a lot of soul." (heavy weight ~40px; a condensed sans like the clip's is allowed here)
  - a small burgundy **Shop now** button (to /menu).
  - Nothing else.
- Phone (390×844): the same composition scaled; the cups cluster in the top 60%, the title + button at the bottom; the stats hidden.

## 3. Scroll to section 2 (match clip 4.4–6s, "Secret Sauce")
- As you scroll from the hero, the **charcoal cup is the shared element**: it moves to the centre, straightens to 0°, and grows (swap to `cup-charcoal-front.png` at the end).
- The other three cups fly out of frame (up/left/right) and the stickers fade.
- Then section 2 is visible:
  - Small `Secret Sauce` top-left, `What's our secret?` top-right.
  - A **huge condensed headline in sand/terracotta tones split around the centred cup**, like the clip:
    - left: "SLOW-POURED" / "FRESH BEANS"
    - right: "FRESHLY" / "BAKED DAILY".
  - **Inline image pills** inside the text lines (`pill-beans`, `pill-latte`, `pill-focaccia`), like the clip's bean/latte capsules.
  - The moka sticker pops near the right text.
- **Implementation:**
  - A sticky stage ~200vh tall, the progress scrubbed by scroll (scroll-timeline or a passive rAF reading scrollY, transform-only).
  - Smooth: no jumps, no dead scroll; the transition completes within the first 100vh of scrolling.
  - Phones: a shorter version (the cup moves to the centre on scroll, the rest fades), with no pinning longer than 100vh.

## 4. Below section 2
Keep the existing sections (moments, signatures, niches, poster, footer) unchanged for now.

## 5. Performance (the lag must be gone)
- Images at display size (AVIF/WebP), the hero cups preloaded, `decoding=async`, no filters/blur on moving elements, `will-change: transform` only during the animation.
- 60fps on scroll on a mid laptop.
- Lighthouse home desktop ≥ 95, mobile ≥ 85, CLS < 0.05.

## Check
Make `qa/clip-compare.jpg`: the clip's frames (intro 1.3s, hero 3.0s, section 2 at 5.6s) side by side with ours at 1440. They must read the same.

Report ≤ 6 lines.

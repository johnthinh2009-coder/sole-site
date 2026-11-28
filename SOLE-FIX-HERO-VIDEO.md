# ŚOLE: hero must match the Lounge video composition (fast, precise)
Project `sole-site`. Only the home **intro end-state + hero**. Commit, deploy to `sole`, no push. Run the home spec + typecheck/lint/build, one Lighthouse run for home (mobile ≥ 85, desktop ≥ 95).

## Problem
Ben wants the hero to look **like the Lounge video**. The current hero doesn't:
- **One** small cup, a giant serif headline dominating the left, blurred bean halves, and a big fluted strip across the bottom.

The video's final hero (see `_reference/v3/lounge/contact-1.jpg`, top row, frames 2–5, and `contact-2.jpg` "images," frame) is:
- **A cream page dominated by a cluster of 4 large takeaway cups** overlapping in a loose arc across the right ~70% of the screen.
- The cups are big: the main one ≈ 70% of the viewport height. The outer ones **bleed off the top and right edges**.
- They're tilted differently (−12° … +10°), at different depths/sizes, each with **huge brand lettering wrapping around the cup**.
- Small beans (and small stickers) float around the cluster.
- The headline is **small and compact, bottom-left** (2 lines), with a small CTA under it.
- A thin nav on top. Nothing else.

Reproduce **that composition and scale** in ŚOLE's brand (burgundy/ivory/gold, Cormorant). Don't use the Lounge's orange, its type or its mascots.

## Build
1. **Four 3D ŚOLE cups** in the existing three.js scene (reuse the current cup model + the code-generated label; same lights, so there's no collage look). The four cups:
   - **A, the hero, centre-right, largest (≈ 70vh), front:** a burgundy body, a gold label: a **huge "ŚOLE" wordmark wrapping around the cup** (letters ~45% of the cup height, partly turning out of view around the curve, as the video's "LOUNGE" does), a thin double rule, an ivory lid.
   - **B, behind-left of A, ~80% of A:** an ivory body, burgundy lettering "COFFEE".
   - **C, behind-right of A, ~75%:** a charcoal body, gold lettering "BAR".
   - **D, far right, ~85%, bleeding off the right edge and the top:** a gold-beige body, burgundy lettering "BRUNCH".
   - Each tilted differently (A −6°, B +10°, C −12°, D +8°), slightly rotated around Y so the lettering wraps.
   - Contact shadows only where the cups would cast them on each other (soft, ambient occlusion feel). No floor, **remove the fluted counter strip from the hero**.
2. **Floating bits:**
   - 6–8 small bean pieces (`intro-bean-fragments`) at varied sizes and blur depths.
   - **One large bean half** (from the intro split) partly visible at the **left edge behind the headline area**, cropped by the viewport, as in the video's transition frame.
   - The pointer parallax max 12px; idle slow drift.
3. **Text block (bottom-left, compact like the video):**
   - Kicker small caps `ŚOLE · COFFEE HOUSE & BAR · ST CLAIR`.
   - H1 in **two lines** at ~56px desktop: "A little European charm," / "a lot of *soul*." Max width ~520px.
   - The status line + the two buttons (smaller: 44px tall), sitting **bottom-left**, ~64px above the fold line.
4. **Intro end-state = this hero:** the tear reveals the cup cluster (the cup A rising through the tear between the bean halves as now). Then the dark halves slide out, and the remaining bean half settles at the left edge. One continuous move, no jump.
5. **Still fallback** (phones, reduced motion, low memory, and the first paint):
   - Pre-render the **whole 4-cup cluster** from the same scene with Playwright, at 2 sizes (desktop 16:9 and phone 4:5), AVIF/WebP, preloaded LCP.
   - The 3D layer only replaces it on desktop after the first interaction (as now).
6. **Phone (390×844):**
   - The cup cluster in the top ~60% (A large and centred, B/C/D partly cropped by the edges).
   - The compact text block at the bottom (kicker, the two-line H1 at ~34px, the buttons). All on the first screen, nothing under the nav.

## Check
- Side-by-side `qa/hero-vs-video.jpg`: the video frame (contact-1 top row, the 3rd frame) next to our hero at 1440 and 390. The composition must read the same: a big overlapping cup cluster dominating the right, the compact headline bottom-left, bits floating.
- The intro still flows into it seamlessly.

Report ≤ 6 lines.

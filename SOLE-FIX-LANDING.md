# ŚOLE: landing cleanup + closer to the clip + smoother motion. FAST.
Project `sole-site`. Home + footer only. Gate: typecheck/lint/build + the home/footer specs, then a full e2e once. One Lighthouse run on home (mobile ≥ 85, desktop ≥ 95). Commit, deploy to `sole`, no push. Don't stop to ask.

## 1. Remove from the landing page (Ben's screenshots)
Delete these sections and their code, CSS, images and tests:
- **The four moments journey** (the full-bleed photos with "7 AM · COFFEE / First light, first pour.", the torn transitions and the ◆ progress rail).
- **The signatures section** ("01 / Cappuccino $5.50 ADD TO ORDER" with the giant faded name and the dots).
- **The niche row** ("THE MENU / Every dish has its own arch." with four arches).
- **The footer's giant "ŚOLE" wordmark** block. Keep the rest of the footer (Visit / Hours / Explore / Follow, the family line), tightened so there's no empty band where the wordmark was.

After removal, the home page is the **clip stage** (intro → hero cup cluster → Secret Sauce), then the opening poster, then the footer. Make sure the spacing flows without gaps.

## 2. Closer to the clip
Re-study `_reference/v3/lounge/` and Ben's clip frames. Match these more tightly:
- **Hero:**
  - The cups' sizes, overlaps and tilts as in the clip's finished frame.
  - The headline block bottom-left, compact.
  - The three stats top-right.
  - Stickers popping in after the cups settle.
  - The soft diagonal light shafts on cream.
- **Scroll into Secret Sauce:**
  - The charcoal cup glides to centre, straightens and grows while the others fly out.
  - The huge condensed lines split around the cup, with the image pills.
  - The moka sticker pops.
- Make `qa/clip-compare-2.jpg` (the clip vs ours at the intro 1.3s, the hero, the Sauce) and adjust until they read the same.

## 3. Smooth motion (it currently feels stepped)
- **One** rAF loop for the stage. Read `scrollY` once per frame (passive listener only sets a flag). Write **only** `transform`/`opacity` through CSS variables on a few elements.
- **Smooth the scroll progress** with a lerp (`p += (target - p) * 0.12` per frame at 60fps, frame-rate independent), so fast wheel ticks glide instead of jumping. Stop the loop when settled.
- Easing on the cup path: cubic-bezier-like smoothstep over the progress, with no linear segments or hard stops.
- `will-change: transform` only on the moving cups/stickers while the stage is active; remove it afterwards.
- Images at display size, `decoding="async"`, no CSS filters/blur on moving elements, no box-shadow animation (use pre-baked shadows in the images).
- Floats/idle loops: CSS keyframes, sine-like ease, seamless.
- Respect reduced motion.
- **Target:** a steady 60fps on scroll (check with a Performance trace; no long tasks > 50ms during scroll), and the Secret Sauce transition completes within ~100vh of scroll, with no dead scroll.

## Report
≤ 6 lines: what was removed, the clip-compare path, the Lighthouse result, and confirmation of smooth 60fps.

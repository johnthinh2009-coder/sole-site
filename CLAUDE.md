@AGENTS.md

# ŚOLE Coffee House & Bar: working rules

- Front end only. **No backend of any kind**: no API routes, no server, no database, no env secrets. Cart, bookings, quote requests, accounts and The ŚOLE Society are browser-only demos (localStorage) behind interfaces (`AuthProvider` in `lib/auth.ts`, the stores in `lib/store.ts`) so a real backend can plug in later.
- `_reference/` (now in `../sole-archive/_reference/`, outside the repo) is read-only source material. Never edit it. The image pipeline (`npm run images`) reads from it (food and drink only from the approved set in `_reference/v2-images/`) and writes to `public/img/`, `content/images.json` and the image log `content/ai-manifest.md`. The home cups, stickers and pills come from `_reference/clip/`. No three.js.
- Sister build `../le-bon-kumo` is the architecture reference only. Nothing here may look like Le Bon: no light blue, no Le Bon copy, no Le Bon photos.
- Always write **ŚOLE** with the accent (U+015A). Slugs and file names use `sole`.
- Copy comes from the build briefs (SOLE-V2-*.md) and content/*.json (read through `lib/content.ts`). Never invent headlines, slogans, facts, years, reviews, awards, staff names or opening dates.
- All content is read through `lib/content.ts` (zod-checked). No hard-coded content in components.
- Demo values carry `demo: true`. `npm run check:content` lists them and exits 1 while any remain (the pre-launch gate).
- Commit locally in logical commits. No `git push`.
- Gate before every commit of code: `npm run gate` (typecheck, lint, unit, build, e2e).

## Brand

- Colours: burgundy `#5B1220` (primary), ivory `#F6F0E6` (paper), gold `#B08D57` (lettering on burgundy, 24px and up, or 18.66px bold and up), `#C9A56B` (small text on burgundy), gold-deep `#84643A` (gold text on ivory; never `#B08D57` on ivory), charcoal `#1E1A18` (body), arch-light `#E8B987` (thin LED edge-lines only, 2px at most). Tints and opacity of these only.
- Fonts: Cormorant Garamond 500/600 (display; italic for one accent word at most), Jost 400/500 (UI and body; small caps tracked at 0.3em). Loaded with `next/font/local` from `app/fonts/` (`npm run fonts` subsets them, Ś included).
- Print language: ivory paper, thin double gold rule frames, a small ◆ on a hairline as divider, centred serif titles, wide-tracked caps.
- Venue motifs, used sparingly and as real elements: the lit arch (thin warm LED edge-line), the white fluted counter (CSS vertical ribbing), the pleated glass pendant (small SVG, footer only).

## Design rules: never add

These read as "AI-made" or as another venue. Do not add them anywhere, and remove them if you find them:

- Pulsing or status dots, a dot with a halo.
- Emoji, in copy or UI.
- Sparkle icons.
- Floating blurred gradient blobs.
- Glassmorphism.
- Neon or text glow.
- Gradient borders.
- Outlined pill "eyebrow" labels.
- Auto "New" / "Popular" badges.
- Rows of three icon cards.
- Fade-up on every element.
- Bouncy or elastic easing.
- Confetti or particles.
- Lemons, olives, tropical leaves, cartoon mascots.
- The Lounge reference's orange/brown palette or streetwear type.
- Light blue (Le Bon) or any sister-venue styling.

## Compositing and images

- Every cut-out sits on a surface with a soft contact shadow; one light direction (upper-left); no halos; no floating objects.
- No duplicated items that read as copy-paste: vary, rotate within ±8°, jitter, cap counts.
- No lettering baked into images. All brand lettering is live text / SVG added in code.
- No auto-traced line art; no forced decorative photos. If an image doesn't fit the context, leave it out.
- Never show faces or the CCTV dome from the interior photos.

## Performance (part of the build)

- Images: AVIF/WebP at displayed sizes, srcset/sizes, explicit width/height. Hero packaging is preloaded at high priority; everything below the fold is lazy.
- Animate only transform/opacity. One rAF loop for pointer/scroll, passive listeners, no layout reads in loops. Pause loops off-screen and on hidden tabs. No large backdrop-filter or blur. Honour `prefers-reduced-motion` everywhere.
- Targets: Lighthouse desktop ≥ 95; mobile ≥ 85 on home, ≥ 90 elsewhere; CLS < 0.05.

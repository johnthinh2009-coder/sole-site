# ŚOLE — Footer: the bar counter (replace the receipt footer)

The receipt footer goes. Lumi Lane already uses that idea, and it's a narrow column in the middle with empty space on both sides. The new footer is **full-bleed, edge to edge**: a long bar counter with the Cup crew on it, and a giant ŚOLE wordmark at the bottom. Draw everything yourself (SVG/CSS). No new raster images except the Cup crew sprites we already have.

## Remove
- The receipt component, its torn edges, barcode, print-in animation, the peeking cups at its sides, and its CSS. Delete the code, don't just hide it.

## Layout (desktop, top → bottom), full width of the viewport, no max-width card
1. **Back wall strip** (~140px): deep burgundy wall (site's darkest burgundy) with a soft warm light pool from 3 small pendant lamps drawn in SVG, evenly spaced across the full width. Pendants sway very slightly (±1.5°, 6s, transform only).
2. **Link boards standing on the counter**: 4 small chalkboard/menu-board shapes standing on the counter top, spread across the width (use a 12-col grid, not a centred column):
   - **Visit**: address "St Clair, Adelaide", a live status line "● OPEN NOW · until 5:00PM" / "○ CLOSED NOW · opens 7:00AM tomorrow" (computed in Adelaide time), hours Mon–Fri / Sat–Sun.
   - **Explore**: Menu, Book a table, The ŚOLE Society, Functions & Catering, About.
   - **Follow**: @sole.coffee.house.bar (demo link, no underline), Instagram/TikTok icons.
   - **Family**: Lumi Lane · Le Bon.
   Board text is the site's normal sans (not monospace), cream on charcoal board, readable size (15–16px links). Links get a chalk underline that draws in on hover.
3. **The counter**: one continuous bar counter across 100% width. Stone/marble top (cream with very subtle veins, 18px thick with a light top highlight edge), a dark walnut front panel below (~90px) with vertical slats and a thin brass foot rail running the full width. The counter top is the line everything sits on.
4. **Cup crew on the counter**: 5–6 Cup crew mascots (the existing approved sprites from the Book page / `_reference/cupcrew/`) sitting or standing along the counter top between the boards, some with legs dangling over the front edge, swinging gently (out of phase). Different cups (latte, espresso, spritz, iced). Scale them believably next to the boards.
   - Hover a link → the nearest cup turns its head/leans toward that board (small rotate + translate, 250ms).
   - One cup at the far right holds a little sign "↑ back to top" (the sign in its hand), clickable → smooth scroll to top. Clicking it: the cup jumps once.
5. **Giant wordmark**: "ŚOLE" in the site's display font, sized so it spans the full viewport width edge to edge (fit with clamp/vw), cream at ~8% opacity on the burgundy floor, with the bottom ~35% cut off by the page bottom. It sits under the counter like the floor. Slight parallax (moves up 30px as you scroll into the footer).
6. **Bottom line** (inside the floor area, above the cut wordmark, small 12px): "© 2026 ŚOLE Coffee House & Bar" left · "Demo: prices & details are placeholders" right.

## Entrance
When the footer scrolls into view (once): the counter wipes in from left to right (clip-path, 600ms), then the boards pop up onto it with a stagger (80ms each), then the cups hop on one by one. transform/opacity/clip-path only. Reduced motion: everything is shown in its place with no motion.

## Mobile (<768px)
- Still full width. The counter stays full width, but shorter (front panel 60px).
- The boards stack in a 2×2 grid ABOVE the counter (Visit full width on top, then Explore / Follow side by side, Family below).
- Only 3 cups on the counter, plus the back-to-top cup at the right.
- The wordmark still spans the full width.
- No horizontal scroll at 360px.

## Quality
- No layout shift, no horizontal overflow at any width, 60fps (animate only transform/opacity/clip-path), sprites lazy-loaded.
- The footer must look the same on every page (Home, Menu, Book, Society, About, Visit).
- Screenshot it yourself at 1920, 1440, 1024, 768, 390, 360. Look at each one: nothing empty on the sides, boards not overlapping cups, text readable, wordmark fills the width. Fix and re-shoot until it's clean.
- Build + existing tests, commit "Footer: full-width bar counter", deploy to the `sole` Vercel project, push to origin main (fast-forward only).
- Move this brief to the archive folder you use for briefs after use. Report in 5 lines + the 1920 and 390 screenshot paths.

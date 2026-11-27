# ŚOLE: fix pass 2 (short)
Same rules: frontend only, commit locally, no push, deploy only to `sole`. Safe mode: `git tag before-fix2`, before/after at 390×844 and 1440 in `qa/fix2/compare/`, revert anything that isn't clearly better.

## 1. Home hero line-up composition (1440)
Right now the four items overlap into a pile: the box hides behind the bag, the spritz is huge and cropped at the top of the viewport, and the cup's lettering is clipped to "COFFE".
- Make it read as a **clear row** like the Lounge reference: four distinct items left→right (COFFEE, BRUNCH, DELI, BAR), overlapping only at their edges (≤ 12% of width), similar visual weight. The spritz glass is no taller than ~1.15× the cup, and nothing touches the viewport's top edge.
- The box sits in the row (not tucked behind the bag), at its own float height.
- **Lettering must never clip:** COFFEE fits fully on the cup's visible face at every width 1280–1920 (adjust size/tracking/arc; ≥ 6px margin from the cup's silhouette). Check BRUNCH on the band and BAR on the bowl the same way.
- Keep the floating heights, tilts, bob, counter shadows and scroll landing.

## 2. Phone hero (390×844)
- The headline and CTAs are below the fold. Shrink the 2×2 group so the **kicker, headline and both CTAs are visible on the first screen** above the counter. The items can sit smaller; their lettering must still read and never clip.
- The announcement bar wraps to 3 lines: shorten it on phones to "Grand opening soon · Instagram".

## 3. Sign in / Create account: make the arch alive
The arch is currently a flat ivory shape; the LED edge isn't visible at rest.
- Show the warm LED edge-line around the arch at rest (thin, soft glow), with an inner shadow so it reads as a lit alcove in the burgundy wall, plus a subtle wall texture.
- **Typing:** the LED brightens progressively with the email length, and each field gets a fine gold underline that draws in on focus.
- Tilt/sheen toward the mouse (small, max 4°).
- Keep the success run-around + open, and the error flicker.
- At 1440 the whole arch (incl. the Sign in button) must fit above the fold: reduce its height/padding.

## 4. Book card
- Add depth so it doesn't read flat: a soft drop shadow and a faint paper texture on the card, and the double gold frame at full contrast. Keep everything else.

## Verify, then deploy
Before/after compares; gate green; Lighthouse home mobile ≥ 90 (no regression); deploy to `sole` and check the live site at 390 and 1440. Report per item: kept/reverted + scores.

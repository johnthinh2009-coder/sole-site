# ŚOLE: Footer bar counter, round 2 (bigger, no giant wordmark)

The bar counter footer is approved. Change only these points. Keep everything else as it is.

## 1. Remove the giant wordmark
- Delete the giant "ŚOLE" wordmark under the counter and its parallax code.
- The floor below the counter shrinks to about 70px. It only holds the existing line: "© 2026 ŚOLE Coffee House & Bar" on the left, "Demo: prices & details are placeholders" on the right.
- The footer ends right there. No empty space below.

## 2. Make the whole bar scene bigger (it fills the space the wordmark took)
Desktop 1440–1920:
- **Back wall + pendants:** taller, so the pendants hang lower and are about 1.4× bigger.
- **Boards:** about 1.35× bigger.
  - Board headings 15px with letter-spacing.
  - Links 19–20px.
  - Padding 28px.
  - Each board at least 300px wide. Spread across the width on the 12-col grid with even gaps.
- **Cup crew:** about 1.5× bigger (the cups roughly as tall as half a board), still sitting/standing on the counter top with their feet on it.
- **Counter:**
  - Stone top 24px.
  - Walnut front panel about 130px.
  - Brass foot rail thicker (6px).
- **Height:** the footer overall should be roughly the height of one viewport section, without crowding.

Tablet and phone: scale down in proportion. Keep the 2×2 board stack above the counter on phones, with 3 cups plus the back-to-top cup. No horizontal scroll at 360px.

## 3. Fix the back-to-top sign
- Right now the sign is a separate post standing next to a cup.
- Make the cup **hold** the sign: the sign's handle sits inside the cup's hand, and the sign moves with the cup.
- Clicking it makes the cup jump once, then smooth-scrolls to the top.

## 4. Board headings
- The headings ("FOLLOW", "FAMILY", "VISIT", "EXPLORE") sit tight against the top edge of the boards and look cut off.
- Give every board 24px of space above its heading, with the heading fully inside the board frame.

## Check, then ship
- Screenshot at 1920, 1440, 1024, 390 and 360, then look at each one yourself:
  - no giant wordmark;
  - nothing cut off;
  - the cups on the counter;
  - the sign in a cup's hand;
  - no empty band below the counter.
- Fix and re-shoot until it's clean.
- Build and run the existing tests.
- Commit "Footer: bigger bar, no wordmark".
- Deploy to the `sole` Vercel project and push origin main (fast-forward only).
- Archive this brief.
- Report in 3 lines, plus the 1920 and 390 screenshot paths.

# ŚOLE — Fix Book: Cup crew stage is a pile-up

Live: /book (Table), /book?type=function, /book?type=catering. Fix only the Book page. Don't touch the footer work.

## What's broken (from screenshots at 1920px)
1. **Table, 6 guests**: the cups crowd a tiny table, overlap each other, arms and legs tangle. Back-row cups float on top of front-row cups with their legs hanging in the air. There's no floor depth.
2. **Function, 10 guests**: cups and spritz glasses are piled together, the cake floats up between them behind the table. It's a messy heap.
3. **Catering, 11**: the boxes are squashed into one overlapping row like a centipede, legs tangled. A stray empty arch outline sits on the right.
4. **The counter number**: the giant "10" / "11" runs into the "GUESTS"/"PEOPLE" label (it's clipped under the number). The + button jumps sideways when the number gets a second digit.

## Fix: a real stage with fixed slots and depth
Build each scene on a visible **floor ellipse** under the spotlight (soft, the spotlight pool). Every guest gets a **pre-defined slot**; nothing is placed by random jitter or by squeezing.

- **Slots and depth**: 2–3 rows. The back row is higher on screen, scaled to ~0.78, slightly darker (filter brightness 0.85), and z-index below. The front row is scale 1. Feet always sit on the floor ellipse (y of each slot = the floor line of that row). Minimum horizontal gap between cups in a row = 12% of a cup's width. **No overlap between cups in the same row**; the back row may be partly hidden behind the front row, but never sit on top of heads.
- **Arms**: cups at rest keep their arms down at their sides (no reaching across neighbours). Only the lead cup holds the name sign (the sign in its hand, the board's handle inside the hand).
- **Table** (1–8): one round café table centre, slightly bigger. Slot order alternates left/right of the table, front row first (max 4), then back row (max 4).
- **Function** (up to 40): replace the small round table with a long low party table (drawn in SVG, cream cloth), and the cake **sits on the table** in the middle (its base on the tabletop, not floating). Front row up to 6, back row up to 6, a third back-most row up to 6 (scale 0.64), mixed coffee cups and spritz glasses. Above the visible cap (18), the stage stays full and a small pill "+N more" appears under the floor in the caption style.
- **Catering**: no row of boxes. The boxes go **onto a hand trolley / a stack**: each +1 adds one box to a neat stacked pyramid (rows of 4, 3, 2, 1… slightly offset, each box resting on the ones below, no legs dangling into the box under it; only the top-row boxes show their little legs). Cap the visible stack at 12, then "+N more". Remove the stray arch outline (or turn it into a proper door frame with a "pick-up" sign; your call, but no empty unexplained shape).
- **+1 / −1**: exactly one guest/box per click, in slot order; −1 removes the last one added (reverse). Enter: the cup walks in from the side to its slot (translate + a 2-step bob, 450ms); boxes drop onto the stack with a tiny squash (220ms). Exit: walk/wave out. Fast repeated clicks queue cleanly, never two cups heading for one slot. Reduced motion: instant.

## Counter number
- Use tabular figures and a fixed-width box sized for 2 digits, so the − and + buttons never move when the number changes.
- Scale the number down a bit (it's too tall). The "GUESTS"/"PEOPLE" label sits fully **below** the number with a 12px gap, never overlapped or clipped.

## Check, then ship
- Screenshot desktop 1920 + 1440 + phone 390 for Table at 1, 4, 8; Function at 1, 6, 12, 18, 30; Catering at 1, 5, 12, 20. Look at each one yourself: no overlaps in a row, nobody floating, the cake on the table, the boxes resting on each other, the number and label clean. Fix and re-shoot until clean.
- Build + existing tests. Commit "Book: Cup crew stage with depth slots", deploy to the `sole` Vercel project, push origin main (fast-forward only).
- Archive this brief after use. Report in 5 lines + the screenshot paths for Function 12 and Catering 12.

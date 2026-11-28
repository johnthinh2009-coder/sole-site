# ŚOLE — Run all 3 briefs in one go

Do these in this order, in this repo, one after another. Each brief has its own details and checks; follow them fully.

1. `SOLE-FIX-BOOK-CREW.md`: the Book Cup crew stage (depth slots, cake on table, box stack, counter number).
2. `SOLE-LOGIN-SEAL.md`: Login as a big wax-sealed Society invitation (replaces the name-on-cup).
3. `SOLE-FOOTER-BAR.md`: the full-width bar counter footer (replaces the receipt).

## How to run them together (to keep it fast)
- Make the changes for all 3. Commit each one separately with the commit message its brief names (3 commits).
- Skip the per-brief deploys. Do the screenshot checks each brief asks for, fixing until clean, then run one build + the existing tests at the end.
- Then deploy **once** to the `sole` Vercel project and push origin main (fast-forward only).
- If one brief gets stuck, still finish and ship the other two, and tell me what blocked it.
- Archive all 4 brief files (these 3 + this one) after use.

## Report (one message)
- 3 lines: what changed in Book / Login / Footer.
- 1 line: build + tests + deploy status with the live URL.
- Screenshot paths: Book Function 12, Book Catering 12, Login 1440 typed state, Footer 1920, Footer 390.

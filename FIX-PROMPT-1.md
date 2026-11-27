# ŚOLE: fix pass 1 (one pass)
Same hard rules as CLAUDE-CODE-PROMPT.md: UI/UX + frontend only, no backend; commit locally, no git push; deploy only to the Vercel project `sole`; never touch `le-bon` or lumi-lane. Keep everything that already works (cart, menu, Society logic, tests, perf). Don't ask questions; note judgement calls in the report.

New images from Codex are in `_reference/gpt-images/`: `enh-interior-counter.png`, `enh-interior-arches.png` (sharpened real interior photos), `wax-seal-blank.png` (a blank burgundy wax seal, no letter). Use them; run them through the image pipeline at display sizes.

## 1. Home hero: "the floating line-up" (replaces the clustered group)
The client wants the original reference's feel (`_reference/v3/lounge/`): products **floating in a row**, not standing in a cluster.
- The 4 packaging items in ONE horizontal row in this order: COFFEE (cup), BRUNCH (box), DELI (bag), BAR (spritz).
  - Spread across ~60% of the width on the right side, slightly overlapping at the edges like the Lounge cups. Large: the tallest item ≈ 62vh at 1440×900.
  - Each item **floats at a different height** and **tilts differently** (cup −9°, box +7°, bag −5°, spritz +10°; varied heights, not a straight line). They bob independently: ±6px, 4–6s, out of phase, sine easing.
- **The ŚOLE counter:** a full-width band at the bottom of the hero (≈ 18vh), built in CSS as the real white fluted counter (vertical ribbing, soft top-edge highlight, marble top lip). Small gold small-caps on its face: `COFFEE HOUSE & BAR · ST CLAIR`.
- **Floating shadows on the counter:** each item casts a soft elliptical shadow on the counter top. Its size, blur and opacity follow the item's current height (higher = smaller, lighter, blurrier) and update with the bob. This is what sells "floating"; get it right.
- **Bigger lettering:** each label about 30% larger and one weight heavier than now, filling ~70–80% of the print-area width (like the Lounge cups' giant type). It must still look printed (curvature, blend, texture). Check at 200%.
- **Motion:**
  - After the tear: items launch up from behind the counter into their float positions (stagger 100ms, gentle overshoot ≤ 4px, no bounce).
  - Mouse: the whole row tilts/parallaxes slightly by depth (max 10px).
  - Hover/focus an item: it rises a further 14px and turns +4°, its counter shadow shrinks, and its hover line shows. Click goes to `/menu#…`.
  - **Scroll (signature):** as the hero scrolls out (scrub over the first ~60vh, transform only), all 4 items descend and **land on the counter**. The shadows tighten into contact shadows and a tiny settle happens on landing. Then the story section takes over.
- **Layout:** headline + kicker + CTAs bottom-left, sitting just above the counter. Floating bits (beans, rosemary, açaí) around the row, fewer (5), never over text.
- **Mobile 375:** a 2×2 floating grid above a shorter counter band, the headline below; no parallax, no scroll-landing scrub (simple fade); keep the bob.
- Keep the intro tear exactly as it is.

## 2. Grand-opening status (content flag)
- Add `status` in content with three values; default **`grand-opening`**:
  - `grand-opening` (default): full site plus
    - a small line above the hero kicker: "Now open in St Clair — grand opening soon.";
    - a poster-style block on home (double gold frame, ◆ divider), placed after the story: title "Grand opening", text "Date coming soon. Follow us so you don't miss it.", Instagram button.
    - Keep the announcement bar. No dates, no free-gift promises.
  - `opening-soon`:
    - hero headline becomes "ŚOLE opens soon in St Clair.";
    - Book becomes a "Join the opening list" form (name + email, browser-only);
    - hide the cart and Add buttons; the menu reads as a preview.
  - `open`: remove all opening notices.
- Unit-test all three states; e2e covers the default.

## 3. Book: "the reservation card" (stop looking like Le Bon)
- Remove the Le Bon-style fill-in sentence and the table scene.
- The form IS a large ivory poster card (double gold frame, ◆ dividers, centred serif titles), centred on a burgundy wall section. Fields sit on the card as underline-only lines.
  - Typed text renders in a gold-deep handwritten-style serif italic, as if written in gold ink (a stroke-reveal on blur, ~300ms).
  - Tabs Table / Function / Catering become three small-caps labels at the card top; switching flips the card (3D Y-rotation, 500ms) to that card's fields.
  - Keep all fields, validation, deep links and the quote flow.
- On submit: the card folds in half (two-step transform), the **wax seal** (`wax-seal-blank.png` with an embossed Ś overlay in SVG, matching lighting, inner shadow) presses onto the fold with a small squash. Then the message: Table "We'll call you to confirm." / Function and Catering: the quote message.
- Catering platter pricing and steppers stay, as a list on the card.
- Mobile: the card fills the width; flip still works; the seal is smaller.

## 4. Login / Create account: "through the arch" (stop looking like Le Bon)
- A burgundy wall with one tall lit arch (thin warm LED edge-line). The form sits inside the arch on ivory.
- Tabs Sign in / Create account.
- On success: the LED edge-line runs once around the arch (~700ms), the arch scales up to fill the screen, then redirect (/society). On error: the LED flickers dim twice, plus a plain-text message; no red boxes.
- Create account: "Your first stamp is on us." stays.

## 5. Society: wax-seal stamps
- Stamps become small burgundy wax seals (`wax-seal-blank.png` + embossed Ś), pressing in with a squash and a slight random rotation, instead of gold foil.
- Keep the 8-stamp logic and the reward ticket.

## 6. Image quality
- About opening and home story: use `enh-interior-counter.png` and `enh-interior-arches.png`. Crop as before (no faces, no CCTV dome).
- If any displayed image is upscaled beyond its source width, cap the container width instead of stretching it.

## 7. Book table scene (only if anything of the old scene remains in Function/Catering visuals)
- No sparse scenes: anything shown must fill its frame (scale up and add 1–2 more real cut-outs).

## Verify, then deploy
- `npm run qa` (or the ported shots script): all routes at 375/768/1440, plus hero frames (intro end, float, hover, mid-scroll landing, landed), the book card flip + seal frames, the login arch frames, and a stamp.
- Score each changed page against the Part 8 checklist of CLAUDE-CODE-PROMPT.md and fix anything under 8. Also check: nothing on Book/Login resembles Le Bon's sentence form, table or passport.
- Run the full gate (typecheck, lint, unit, build, e2e) and update the tests for the new Book/Login UI. Lighthouse: no regression beyond −3 on any page.
- Commit locally in logical commits. Deploy production to the Vercel project `sole` (check .vercel/project.json first) and confirm https://sole-nine-pi.vercel.app shows the changes.
- Report: what changed, gate counts, the QA table, live Lighthouse, judgement calls.

# ŚOLE Coffee House & Bar: full website build (one pass)

## 0. Hard rules (read first)
- We are the UI/UX + frontend team only. **No backend of any kind**: no API routes, no server, no database, no env secrets. Cart, bookings, quote requests, accounts and loyalty are browser-only demos behind interfaces (`AuthProvider`, `BookingStore`, `CartStore`) so a real backend can plug in later.
- Fresh build in this folder (`sole-site`). Do not reuse any old ŚOLE code.
- `_reference/` is read-only source material. Read it all first: `BRIEF.md` (brand rules, demo-content system, data rules), `data/*.json`, `brand/*.svg`, `interior/*.jpg` (the real venue: the design source), `ig-posts/*.jpg` (their print style), `v3/lounge/*` (hero motion reference), `gpt-images/*` (approved images + MANIFEST.md).
- **Proven sister build:** `../le-bon-kumo` (Le Bon) is the approved reference for architecture, features, tests and QA scripts. **Port** its working parts (stack, content layer, cart, `AuthProvider`/`localDemoAuth`, account dropdown + /account, book tabs Table/Function/Catering + quote requests, passport mechanics, QA screenshot script, e2e patterns, perf patterns) and **re-skin them completely** for ŚOLE. Nothing may look like Le Bon: no light blue, no Le Bon copy, no Le Bon photos.
- Commit locally in logical commits. No git push. Deploy only at the end (Part 9).
- Never stop to ask questions. Make the call, note it in the final report under "Judgement calls".

## 1. Lessons from Le Bon (each one cost a fix round; do it right the first time)
1. Keep the home page short (≤ 4.5 screens at 1440×900). Everything else lives on its own page.
2. Use **exactly the copy in Part 4**. Do not invent headlines, slogans, facts, years, reviews or staff names.
3. Put the "never add" list (Part 3) into `CLAUDE.md` in the very first commit.
4. Compositing: every cut-out sits on a surface with a soft contact shadow; one light direction (upper-left); no halos; no floating objects; no duplicated items reading as copy-paste (vary, rotate ±8°, jitter, cap counts).
5. No lettering baked into images. All brand lettering is live text/SVG added in code.
6. No auto-traced line art; no forced decorative photos. If an image doesn't fit the context, leave it out.
7. Performance is part of the build, not a later pass (Part 7).
8. Self-QA with the checklist in Part 8 before you report. Fix anything that fails.

## 2. Brand (from the real venue: `_reference/interior`, `ig-posts`, BRIEF §1)
- Colours: burgundy `#5B1220` (primary), ivory `#F6F0E6` (paper/background), gold `#B08D57` (lettering on burgundy; use `#C9A56B` for small text on burgundy), gold-deep `#84643A` (gold text on ivory), charcoal `#1E1A18` (body text), arch-light `#E8B987` (only for thin warm LED edge-lines). Contrast rules in BRIEF §1 are mandatory.
- Fonts: Cormorant Garamond 500/600 (display, italic for one accent word max), Jost (UI/body; wide-tracked small caps at 0.3em). Use `next/font`, subset Latin, include Ś (U+015A).
- Print language from their posters: ivory paper, thin **double gold rule frames**, small ◆ on a hairline as divider, centred serif titles, wide-tracked caps. Use for frames, cards and dividers.
- Venue motifs (use sparingly, as real elements, never clipart): the **lit arch** (arch shape with a thin warm LED edge-line), the **white fluted counter** (CSS vertical ribbing), pleated glass pendant light (small SVG, only in the footer/loader).
- Always write ŚOLE with the accent (U+015A). Slugs: `sole`.

## 3. Never add (also goes into CLAUDE.md)
Pulsing or status dots, dot+halo, emoji, sparkle icons, floating blurred gradient blobs, glassmorphism, neon or text glow, gradient borders, outlined pill "eyebrow" labels, auto "New"/"Popular" badges, rows of three icon cards, fade-up on every element, bouncy or elastic easing, confetti or particles, lemons, olives, tropical leaves, cartoon mascots, the Lounge reference's orange/brown palette or streetwear type, light blue (Le Bon) or any sister-venue styling.

## 4. Copy (use verbatim; data from `_reference/data/*.json`)
- Kicker (small caps): `COFFEE HOUSE & BAR · ST CLAIR`
- Hero headline: **"A little European charm, a lot of soul."** (italic accent on *soul*)
- Hero CTAs: `Book a table` · `See the menu`
- Packaging labels and hover lines:
  - COFFEE: "Espresso from first light."
  - BRUNCH: "Long breakfasts, slow lunches."
  - DELI: "Artisan focaccia, made for sharing."
  - BAR: "Spritz, wine and cocktails."
- Story block: title "A home away from home." + the four `story.paragraphs` from business.json + "With love, ŚOLE".
- Entry links: Menu: "Coffee, brunch, deli and bar." · Book: "Brunch, long lunches and functions." · The ŚOLE Society: "Eight stamps, a coffee on us."
- Announcement bar (flag `grandOpening: true` in content): "Grand opening soon — follow @sole.coffee.house.bar for the date." with an Instagram link.
- Menu page: title "The menu." sub "Coffee · Brunch · Deli · Bar". Demo note: "Sample menu — our full menu is coming soon."
- Book tabs: Table "Save us a seat." · Function "Host it at ŚOLE." · Catering "Focaccia, by the tray." Quote message: "Thanks — we'll call you within 24 hours with a quote."
- Society: title "The ŚOLE Society." sub "One stamp for every visit. Eight stamps, a coffee on us."
- Login: "Welcome back." · Create account: "Your first stamp is on us."
- About: title "The journey of ŚOLE." (story text) · ending "Come say hello." + `Book a table` · `Get directions`
- Visit: "St Clair, Adelaide" + demo address line, demo hours (business.json), map.
- Footer line: "Our family of cafés: Lumi Lane · Lightsview — Le Bon · Dernancourt" (text only, no logos/links).
- Footer demo note (small grey): "Demo website — menu, prices, hours and contact details are placeholders."

## 5. Home page
### 5.1 Intro: torn-paper reveal (reference `_reference/v3/lounge/`; composition and motion only)
- Full-screen `gpt-images/intro-bean.png` (burgundy-black, gold-rimmed bean).
- After ~0.5s a vertical **torn-paper split** opens through the bean: a hand-built irregular SVG tear path (non-repeating, organic, with a thin ivory paper-fibre edge on each side). Left and right halves slide apart (±55vw, ~1.1s, ease-in-out); each half carries its half of the bean, which drifts and fades.
- Behind it the hero is revealed on ivory paper.
- Plays **once per session** (sessionStorage). Total ≤ 1.8s. Click, scroll or keypress skips it instantly. Reduced motion means no intro. The hero must be fully rendered underneath (no LCP delay; the intro is an overlay).
### 5.2 Hero (ivory poster paper, subtle paper grain ≤ 3%)
- The 4 packaging cut-outs (`pack-cup`, `pack-brunch-box`, `pack-deli-bag`, `pack-spritz`) form one overlapping group in a loose arc, centre-right, like the Lounge cups: different depths and scales (cup and spritz tall at the back, deli bag mid, brunch box in front and lower to hide its higher camera angle), slight rotations (≤ 6°), one shared ground plane with contact shadows.
- **Lettering in code** on each item's blank print area, Cormorant 600 caps, letter-spacing 0.06em:
  - COFFEE in gold on the burgundy cup, curved to the cylinder (SVG text on an arc + slight horizontal compression at the edges);
  - BRUNCH in burgundy on the box's ivory band;
  - DELI in burgundy on the bag;
  - BAR as a gold decal on the spritz glass bowl (semi-transparent, follows the curve).
  - Make it look printed: multiply/overlay blend, slight texture, perspective matched. Test at 200%: no floating stickers.
- Entrance after the tear: items rise into place with a 90ms stagger (transform/opacity only); headline and kicker bottom-left; CTAs under them.
- Idle: very slow float (±4px, desynchronised). Mouse parallax by depth (max 12px).
- Hover/focus an item: it lifts 10px, its shadow softens, and its hover line (Part 4) appears beneath the headline. Click goes to `/menu#coffee|brunch|deli|bar`.
- Floating bits (`bit-bean-1..3`, `bit-rosemary-1..2`, `bit-acai`): 6–8 placed around the group, small (24–70px), varied rotation, gentle drift and parallax; never overlapping text.
- Mobile (375): no parallax; the group scales into a compact cluster above the headline; the headline sits below it; bits reduced to 3.
### 5.3 Below the hero (calm)
1. Story: ivory card with the poster double-gold frame and ◆ divider; the story copy; one real interior photo (`interior/arch-alcoves-acai-board.jpg`, cropped to the lit arch; never show faces or the CCTV dome) inside an **arch mask** with a thin LED edge-line.
2. The three entry links (Part 4) as large serif lines with gold hairlines between them (not cards). On hover the line's arrow slides and a small arch outline lights up.
3. Hours and location strip (demo flagged), then the footer.

## 6. Pages (port from Le Bon, re-skin for ŚOLE)
- **Menu** (Lumi V2 style tile grid):
  - sticky category tabs Coffee · Brunch · Deli · Bar · Açaí; search + sort (port from Le Bon);
  - tiles: image area, name, description, price, Add.
  - **Tiles without a photo must look intentional:** an arch-masked panel in the category colour (Coffee ivory, Brunch kraft `#C8A27A`, Deli gold-deep, Bar burgundy, Açaí `#3B1E3F`) with the item name in large Cormorant and a small ◆. Not "photo coming soon".
  - When `image` is set in content, the tile shows the photo in the same arch mask automatically (content-only change).
  - Map the six `gpt-images/demo-*.png` to matching items; everything else uses the typographic tile.
  - The four `signatures` open the page as a burgundy band with lit-arch frames. Item drawer, cart, demo note.
  - At the bottom: "Hosting something? Functions & catering →".
- **Cart:** port from Le Bon; ivory slide-over with a gold hairline; "Demo — no payment is taken".
- **Book:** port Le Bon's Table / Function / Catering tabs, deep links and quote flow exactly.
  - Re-skin the scenes: the table is the **white marble counter/table** (from the demo photos) seen from above.
  - Function: settings cycle through different real cut-outs (≤ 12, "+N more").
  - Catering: platters on a real-texture wooden board, food only, **focaccia-forward**.
  - Packages and platters come from ŚOLE's demo menu (`content/functions.json`, demo:true, prices = real sums rounded to $0.50, "Demo pricing").
  - The reservation card mirrors the inputs in the poster style (double gold frame).
- **The ŚOLE Society** (loyalty; port Le Bon's passport mechanics):
  - an ivory membership card with a double gold frame and 8 stamp spots;
  - stamps are a **gold foil "Ś" seal** that presses in (scale + slight rotation + foil sheen sweep, once);
  - the 8th stamp turns the card into a reward ticket.
- **Login / Create account:** port Le Bon's flow; the Society card replaces the booklet. While typing, the card tilts slightly. On success, a gold Ś seal presses and the page redirects to /society. On error, a small shake.
- **Account dropdown + /account:** port as is (Sign in pill next to the cart; avatar initials + first name; Profile, The ŚOLE Society, My bookings, Sign out); re-skin.
- **About:**
  - Opening: a single tall lit arch on a burgundy wall; the LED edge-line draws around the arch (~1.2s, once); inside, `interior/interior-counter-story.jpg` cropped to the fluted counter with the gold lettering (no faces, no CCTV), which scales up to full width on scroll (transform/clip-path only).
  - Then the story in a two-column editorial layout with a drop cap and one pull-quote ("The best moments happen around a table.").
  - Ending CTA per Part 4.
- **Visit:** map, demo address/hours/contact (BusinessJSON demo rules: no tel: link while demo), "Grand opening — details on Instagram".
- **Footer:**
  - burgundy background;
  - giant gold ŚOLE wordmark (`brand/wordmark-sole.svg`) as the focal point (≈ 420px desktop / 260px mobile) with the "COFFEE HOUSE & BAR" small caps;
  - a double gold rule frame; Explore / Visit columns; the family-of-cafés line; the demo note;
  - "Functions & Catering" link.

## 7. Performance budget (build it in from the start)
- Images: AVIF/WebP at the sizes actually displayed, responsive srcset/sizes, explicit width/height (CLS 0). The hero packaging is preloaded with fetchpriority high. Everything below the fold is lazy. Downscale every gpt-image to its display size in the pipeline.
- Animate only transform/opacity. One rAF loop for mouse/scroll, passive listeners, no layout reads in loops (measure on resize only). Pause all loops/parallax off-screen and on hidden tabs. Pool the floating bits; no node creation per frame. No large backdrop-filter or blur. will-change only while animating. Honour prefers-reduced-motion everywhere.
- Code-split per route; lazy GSAP plugins; subset fonts.
- Targets: Lighthouse desktop ≥ 95; mobile ≥ 85 on home and ≥ 90 elsewhere; CLS < 0.05; no long tasks while scrolling home.

## 8. Self-QA (mandatory before reporting)
- Run the QA screenshot script (port from Le Bon) for every route at 375, 768 and 1440 into `qa/`, plus frames of the intro (0, 0.4, 0.8, 1.2, 1.8s) and the stamp.
- Score every page 1–10 against this checklist and fix everything under 8 before reporting:
  - [ ] Looks like ŚOLE's real venue/posters, not like Le Bon or a template
  - [ ] Copy matches Part 4 exactly; demo items are flagged
  - [ ] No item from Part 3 anywhere (grep for keyframes/pulse/glow/emoji)
  - [ ] Packaging lettering looks printed at 200% zoom; contact shadows; no halos
  - [ ] Intro once per session, skippable, ≤ 1.8s, no layout jump after
  - [ ] Menu tiles without photos look designed, not empty
  - [ ] Every interactive flow works (cart, book 3 tabs + deep links, quote → My bookings, sign in/up/out, stamps)
  - [ ] Mobile 375: nothing clipped, no horizontal scroll, tap targets ≥ 44px
  - [ ] Home ≤ 4.5 screens at 1440×900
- Tests: port Le Bon's unit + e2e suites and adapt them. The full gate (typecheck, lint, unit, build, e2e) must be green.

## 9. Deploy (frontend only)
- `vercel whoami` (same account as Le Bon). Create a NEW Vercel project `sole`. Check `.vercel/project.json` says `sole` before every deploy. Never touch `le-bon` or any lumi-lane project.
- Static export (`out`), no env vars, no functions. Add noindex: meta robots + `X-Robots-Tag` in vercel.json + a robots.txt that disallows everything. `.vercel` and `.env*` go in .gitignore/.vercelignore. If `vercel build` fails on Windows (symlinks), deploy the source and let Vercel build, as with Le Bon.
- After deploy: run the e2e suite against the public URL and run Lighthouse there (median of 3).

## 10. Final report
Public URL; commits; gate counts; the QA score table per page; Lighthouse table; "Judgement calls"; anything still demo/placeholder that the client must supply (menu, prices, photos, address, phone, hours).

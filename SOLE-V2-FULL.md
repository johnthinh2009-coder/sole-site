# ŚOLE v2: full rebuild in ONE pass (foundation, Home, all pages)
Project `sole-site`. Live: https://sole-nine-pi.vercel.app (Vercel project `sole`). Do **everything** in this file in one run, in order, one commit per numbered item. Work steadily; don't stop to ask.

## Why
v1 reads as a cut-out collage and a Le Bon re-skin. v2 rebuilds **the whole look** from zero. Keep the engine (`AuthProvider`, stores, cart, bookings, Society logic, the content layer, the image pipeline, tests and deploy config); throw away every visual component, every page style and all v1 imagery.

## Rules
- Frontend only, no backend. Commit locally, **no git push**. Deploy only to the `sole` Vercel project. Never touch `le-bon-kumo` or Lumi Lane.
- `git tag sole-v1` before anything. Logical commits.
- **Copy:** use the copy in this file verbatim. Business facts come from `content/*.json`. Update `CLAUDE.md`'s copy rule to "copy comes from the build briefs (SOLE-V2-*.md) and content/*.json".
- Brand tokens stay as in `CLAUDE.md`: burgundy #5B1220, ivory #F6F0E6, gold #B08D57 (+ the contrast rules there), charcoal, arch-light #E8B987, Cormorant Garamond + Jost.
- Never-add list in `CLAUDE.md` still applies. Food photos may show real garnishes (an orange in a spritz, olives on the mezze board); the ban is on decorative clipart.
- **Graphic-first:**
  - Everything that isn't food, drink or the bean is **drawn in code** (SVG/CSS/three.js): arches, the fluted counter, pendants, posters, rules, ◆ dividers, the torn paper, the 3D cup, patterns.
  - Food and drink use **only** the approved Codex set in `_reference/v2-images/` (see its `MANIFEST.md`).
  - Never hand-draw food or people in SVG.
  - Log every image in the AI manifest.
- Performance budget:
  - Lighthouse home mobile ≥ 85, desktop ≥ 95, CLS < 0.05.
  - AVIF/WebP at display sizes, lazy below the fold.
  - Transform/opacity/clip-path only. One rAF loop, paused off-screen.
  - No per-frame JS on phones.
  - `prefers-reduced-motion` respected everywhere.

## 1. Foundation (shared shell, commit 1)
- **Delete** the v1 visual layer: home sections, the packaging line-up and cut-outs, the floating bits, the old nav/footer styles, v1 images from the pipeline.
- **Paper:** the ivory background gets a very fine paper grain (tiled SVG noise, ≤ 3% contrast). Burgundy sections get a faint plaster texture (≤ 4%).
- **Graphic kit** (`components/graphic/`), all SVG/CSS, reused on every page:
  - `Arch`: an arched frame with an optional 2px arch-light LED edge-line that can "run" around (stroke-dashoffset).
  - `DoubleRule`: a thin double gold frame.
  - `Diamond`: the ◆ on a hairline divider.
  - `Fluted`: the white vertical ribbing of the counter (CSS repeating-linear-gradient with a soft shade).
  - `Pendant`: the ribbed amber mushroom pendant on a brass rod, as a flat illustration (gold lines, amber fill at 85%).
  - `TornEdge`: an SVG torn-paper edge with a fibre texture. Also use `_reference/v2-images/paper-tear-edge.png` where a photographic edge reads better (at the reveal seams).
- **Nav** (ŚOLE's own; don't copy Le Bon's floating pill):
  - **Desktop:** a slim ivory top bar. **ŚOLE wordmark centred** (gold-deep on ivory). Links `Menu · Book · Society` on the left and `About · Visit` on the right, in tracked small caps. Sign-in and cart on the far right.
  - A hairline gold rule under the bar. It hides on scroll down and shows on scroll up.
  - **Phone:** the top bar with the wordmark + a "Menu" text button. It opens a full-screen burgundy sheet where each link sits inside its own `Arch` outline. A tap lights the arch's LED edge and navigates.
- **Footer:**
  - A burgundy panel with a giant gold ŚOLE wordmark (SVG from `_reference/brand/`), the tagline, `DoubleRule` framing the address/hours block (demo values flagged as now), and the links.
  - Plus the line "Our family of cafés: Lumi Lane · Lightsview — Le Bon · Dernancourt" (exists in content).
  - One `Pendant` hangs at the top edge.
- Gate, commit.

## 2. Home (commit 2+)
### 2a + 2b. Intro → hero: follow the Lounge video closely (the reference Ben wants)
Study `_reference/v3/lounge/` (contact sheets, frames t000–t055, NOTES.md). Reproduce its **sequence and composition**, in ŚOLE's colours (never the Lounge's orange/brown or its type):

1. **0–0.8s:** a near-black burgundy screen (`#1A0609 → #2A0A10`), `intro-bean.png` centred, glowing softly, scaling 0.92→1.
2. **0.8–1.6s:** a **jagged vertical tear** opens down the middle of the bean. The paper-tear texture sits on both lips, one mirrored. The two dark halves slide apart, each **carrying half of the bean** with it (split the bean image with the same jagged path). `intro-bean-fragments.png` shards burst outward between them.
3. **1.6–2.4s:** through the widening tear, **the 3D ŚOLE cup rises into the centre**, exactly like the cup bursting through between the two bean halves in the video. It is framed by the two bean halves (now large, left and right of the cup, slightly blurred and rim-lit), with shards still drifting.
4. **2.4s →** the dark halves finish sliding off-screen, revealing the **ivory hero page**. The cup stays centre-right, the two bean halves settle as large blurred accents behind it, and a few shards float slowly (parallax with the pointer, max 12px).
   - Text on the left:
     - Kicker (small caps): `ŚOLE · COFFEE HOUSE & BAR · ST CLAIR`
     - H1: "A little European charm, a lot of *soul*." (*soul* in italic gold-deep)
     - The status line from `business.json` (e.g. "Now open in St Clair · grand opening soon")
     - Buttons: **See the menu** (burgundy) · **Book a table** (outline).
- The intro plays **once per session**, can be skipped on any input, and **always ends on the same hero state** (the hero is fully usable underneath for SEO/LCP). Reduced motion: no intro, the hero shows directly.

**The 3D cup (three.js, lazy-loaded):**
- A takeaway paper cup modelled in code: slightly tapered, a rolled rim, an ivory lid with a sip hole, soft PBR (paper: rough 0.8; lid: satin).
- **Texture generated in code (canvas):** burgundy body, a thin gold double rule near the top and bottom, the gold ŚOLE wordmark centred, a small ◆.
- Light from the upper-left. A soft contact shadow on a `Fluted` counter strip once the hero settles.
- **Motion:**
  - Idle: a slow turn (±18° yaw).
  - The pointer tilts it (max 10°).
  - On scroll the cup turns a half turn and lifts as the hero leaves.
- Pause when off-screen or the tab is hidden. DPR capped at 1.5.
- **Fallback (phones, reduced motion, low memory):** a **pre-rendered still** of the same cup scene, made with Playwright from the three scene at build time (AVIF/WebP, preloaded as the LCP).
  - On phones the intro still plays: the bean, the tear and the shards in CSS/transform, with the still cup rising through.
  - The phone hero puts the cup above the text, with H1 and buttons on the first screen at 390×844.

### 2c. The journey: four moments, four tears (the signature)
A pinned scroll section (desktop) / stacked full-screen panels (phone). Each moment is a full-bleed photo (`m1…m4-*-land.png` desktop, `*-port.png` phone) with a big overlaid label (ivory text on a subtle bottom-left darkening so it reads; no glow). The transition between moments is a **torn-paper reveal**: the current image tears open from the centre along a jagged vertical edge (paper-tear texture on both lips) and the next moment shows through. Scroll-scrubbed on desktop; on phones a CSS clip-path animation triggered when the panel enters.

| Moment | Label | Line |
|---|---|---|
| m1 | `7 AM · COFFEE` | "First light, first pour." |
| m2 | `10 AM · BRUNCH` | "Long mornings, slow plates." |
| m3 | `1 PM · DELI` | "Focaccia, wrapped to go." |
| m4 | `7 PM · BAR` | "Evenings under the arches." |

A small progress rail (four ◆ on a hairline, the active one gold) sits at the right edge on desktop. Total section length ~4 viewport heights on desktop; images lazy except m1.

### 2d. Signatures: giant type (after the CUP reference)
Three panels, one at a time, changing with scroll (desktop) or swipe (phone):
- `01 Cappuccino` on ivory (`sig-01`)
- `02 Iced Latte` on gold-beige (`sig-02`)
- `03 Aperol Spritz` on burgundy (`sig-03`).

The drink name is **huge** (Cormorant 600, ~22vw, 8% tinted against the panel colour) **behind** the drink photo. The number sits top-left, the price comes from `menu.json`, plus a small "Add to order" text button (uses the existing cart).

The background colour cross-fades between panels; the type slides 40px; the drink image stays centred and crossfades. Kicker: `SIGNATURES`.

### 2e. The niche teaser
- Kicker `THE MENU`, H2 "Every dish has its own arch."
- A row of four niche photos (`niche-cappuccino`, `niche-eggs-on-toast`, `niche-mortadella-focaccia`, `niche-aperol-spritz`) in `Arch` masks. Hover lights the arch's LED edge.
- The link **See the full menu →**.
- Phone: a horizontal snap scroller.

### 2f. Grand-opening poster (status-driven)
Their print style, built in code: ivory card, `DoubleRule`, ◆ divider, centred serif, on the burgundy plaster.
- **`opening-soon` / `grand-opening`:**
  - Title "Grand opening soon"
  - Body: "We're pouring in St Clair while we get ready for the big day. Follow along for the date."
  - Button: **Follow on Instagram** (the Instagram URL from business.json).
  - No dates and no freebies.
- **`open`:** "Now open in St Clair" + the hours.

## 3. Menu: the niche wall (commit)
- Page head: kicker `THE MENU`, H1 "Coffee to cocktails.", plus a small demo-menu note (existing content flag).
- Category tabs `Coffee · Brunch · Deli · Bar` as text links with a gold underline.
- **Niche wall:** a grid of `Arch` tiles on the burgundy plaster (desktop 4 per row, tablet 3, phone 2).
  - Items with a niche photo (`niche-*.png`) show it masked to the arch.
  - Items without a photo show a **typographic niche**: the item name in Cormorant inside an empty lit arch, the price beneath. Intentional, not "missing".
- **Hover:** the arch's LED edge runs around once and the photo lifts 4px.
- **Click:** the arch zooms (a FLIP transform) into the item drawer: big photo, name, description, price, the qty stepper, **Add to order** (the existing cart).
- Keep search/sort if it exists.

## 4. Book: the reservation poster (commit)
- An ivory poster card (`DoubleRule`, ◆, centred serif) on the burgundy plaster with `Pendant`s above.
- Tabs `Table · Function · Catering` (keep `?type=` and the existing logic, limits and quote requests).
- The fields sit on the card as gold-ink lines that draw in on focus.
- **Submit:** the card folds once (3D, 600ms). A **wax seal** presses on (the existing seal asset + an SVG Ś), then "Requested. We'll confirm by email." (or "Quote requested").
- Depth: a soft drop shadow, a faint paper texture, a slight tilt toward the pointer (max 3°).

## 5. Society (loyalty) (commit)
- A membership card in code:
  - burgundy with a gold double rule
  - the member name in Cormorant
  - **8 wax-seal stamps** (existing logic) in two rows
  - a reward ticket at 8.
- New stamps press in with a squash and a slight turn.
- The card tilts toward the pointer (max 6°), with a gold foil sheen masked to the lettering only.
- Below: the three steps "Order · Get sealed · Eighth one's on us." (copy as written), as a simple numbered list, not icon cards.

## 6. Login / Sign up: through the arch (commit)
- A tall `Arch` cut into the burgundy wall, its LED edge visible at rest (thin, 2px).
- An inner shadow so it reads as a lit alcove. The form sits on ivory inside it.
- **Typing:** the LED edge brightens step by step with the email length, and the fields' gold underlines draw in on focus.
- **Success:**
  - the LED runs around the arch once
  - the arch's interior scales up as if you walk through it (a camera push, 700ms)
  - then go to /society (or `?next=`).
- **Error:** the LED flickers dim twice, with a plain-text message.
- **Create account:** the same, plus the member card appears inside the arch with the first seal.
- The whole arch, including the button, fits above the fold at 1440×900 and 390×844.

## 7. About: editorial (Mélange-style) (commit)
- **Hero:** `about-hero-land.png` (`-port` on phones) full-bleed, with a **giant ŚOLE wordmark** in ivory across its top third (SVG, readable).
- **Story:** keep the existing "Journey of ŚOLE" story copy from content, set editorially: a drop cap, a pull quote (from the existing copy), and `Diamond` dividers.
- **Magazine grid:** `about-detail-pendant`, `about-detail-cups`, `about-detail-hands`, `about-detail-counter` in an asymmetric 2/1/1 grid, captions in small caps:
  - "The pendants"
  - "The cups"
  - "The pour"
  - "The counter".
- **Close:** "Find us in St Clair." + **Visit** / **Book a table**.

## 8. Visit (commit)
- A map embed (or the existing map) inside an `Arch` window on the burgundy wall.
- Beside it, the address + hours on an ivory poster card (`DoubleRule`), demo-flagged as now (no tel/mailto while demo).
- "How to find us" as three short lines of text (from content), no cards.

## 9. QA (light, but real)
- Captures of **every page** at 390×844 and 1440×900 (home also at 768 and 1920) into `qa/v2/`. For home: the intro frames (6, matching the video sequence), the hero, each moment, each signature, the poster. For the others: the key states (the menu drawer, the book fold + seal, a society stamp, login success/error).
- Checks:
  - no text over busy image areas
  - nothing under the phone nav
  - the cup fallback looks identical in framing
  - the tear seams have no gaps or white slivers.
- e2e:
  - the intro shows once per session and is skippable
  - the hero H1 and buttons are visible at 390×844
  - four moments render with their labels
  - signatures cycle with prices from menu.json
  - the poster follows `status`
  - nav and footer links work
  - other pages still load.
- e2e for every page's existing flows (cart, bookings, quotes, society stamps, login/signup) must still pass.
- Lighthouse on live, one run each, mobile + desktop, for home, menu, book and about.

## Deploy + report
Gate green → deploy to `sole` → check live at 390×844 and 1440 by eye.

Report (≤ 30 lines):
- what was built
- Lighthouse
- the fallback rules for the cup
- anything not done or placeholder
- judgement calls.

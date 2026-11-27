# ŚOLE v2, pass A: new foundation + Home ("From first coffee to last cocktail")
Project `sole-site`. Live: https://sole-nine-pi.vercel.app (Vercel project `sole`). Pass B (the other pages) comes after this one is approved.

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
- **Delete** the v1 visual layer: home sections, the packaging line-up and cut-outs, the floating bits, the old nav/footer styles, v1 images from the pipeline (keep files referenced by Society/Book/Login until pass B replaces them).
- **Paper:** the ivory background gets a very fine paper grain (tiled SVG noise, ≤ 3% contrast). Burgundy sections get a faint plaster texture (≤ 4%).
- **Graphic kit** (`components/graphic/`), all SVG/CSS, reusable in pass B:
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
### 2a. Intro: the bean and the tear (once per session, ≤ 2.2s, skippable on any input)
- Full screen `#1A0609 → #2A0A10`, `intro-bean.png` centred, scaling 0.92→1 over 0.8s.
- Then the bean **splits**: `intro-bean-fragments.png` shards drift outward (6 pieces, transform only).
- At the same moment a **vertical torn tear** opens down the centre: two halves move apart, each edge being the paper-tear texture (one mirrored), revealing the hero underneath.
- Reduced motion: no intro.
- Never shown again in the same session.

### 2b. Hero: the 3D ŚOLE cup
- **Layout:**
  - **Desktop:** text left, cup right, on ivory.
  - Kicker (small caps): `ŚOLE · COFFEE HOUSE & BAR · ST CLAIR`
  - H1: "A little European charm, a lot of *soul*." (the tagline; *soul* in italic gold-deep)
  - Status line from `business.json` status, e.g. "Now open in St Clair · grand opening soon".
  - Buttons: **See the menu** (burgundy) · **Book a table** (outline).
- **The cup (three.js, lazy-loaded after the intro):**
  - A takeaway paper cup modelled in code: a slightly tapered cylinder with a rolled rim, an ivory lid with a sip hole and soft PBR (paper: rough 0.8; lid: satin).
  - **Texture generated in code (canvas):** burgundy body, a thin gold double rule near the top and bottom, the gold ŚOLE wordmark centred, a small ◆.
  - Soft studio light from the upper-left. A contact shadow on an implied counter edge: a `Fluted` strip under the cup.
  - **Motion:**
    - Idle: a slow turn (±18° yaw).
    - The pointer tilts it (max 10°).
    - On scroll the cup rotates a half turn and lifts slightly as the hero leaves.
  - Pause the render loop when off-screen or the tab is hidden. DPR capped at 1.5.
- **Fallback:**
  - On phones, when `prefers-reduced-motion` is on, or with low memory, show a **pre-rendered still** of the same cup.
  - Render it with Playwright from the three scene at build time into AVIF/WebP. It's the LCP image, preloaded.
  - The phone layout: the cup above the text, H1 and buttons on the first screen at 390×844.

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

## 3. QA (light, but real)
- Captures of home at 390×844, 768, 1440×900 and 1920 into `qa/v2a/`: the intro frames (4), the hero, each moment, each signature, the poster.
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
- Lighthouse on live, one run each, mobile + desktop for home.

## Deploy + report
Gate green → deploy to `sole` → check live at 390×844 and 1440 by eye.

Report (≤ 20 lines):
- what was built
- Lighthouse
- the fallback rules for the cup
- anything not done or placeholder
- judgement calls.

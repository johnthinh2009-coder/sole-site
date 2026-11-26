# ŚOLE — Website Build Brief

Demo/pitch website for **ŚOLE Coffee House & Bar**, St Clair, Adelaide (SA). Built by B&H Digital.
Same feature set as our Lumi Lane V1 site and the Le Bon site, but its **own** design.
The venue is brand new and has published almost nothing yet, so this site is built as a **finished-looking site with clearly-flagged demo content**. When the client takes it, they either send real info/photos or edit it themselves in a CMS. Read this whole file before writing code.

---

> **UPDATED 27 Nov 2026:** this file now holds only the brand, demo-content and data rules. The old home-page/page layout sections were removed and are superseded by the new build prompt. `photos-demo/` (borrowed Lumi/Le Bon photos) was removed: do not borrow other venues' photos. AI demo images live in `gpt-images/`.

## 0. Folder contents (`_reference/`, read-only)
| Path | What |
|---|---|
| `brand/logo-sole-lockup.svg` | ŚOLE + COFFEE HOUSE & BAR lockup, rebuilt as vector paths to match the venue's signage. `fill="currentColor"`. |
| `brand/wordmark-sole.svg` | Just "ŚOLE" (for the giant hero word). |
| `interior/` | Real interior from the venue's Instagram story (faces blurred). **The design source.** Burgundy wall, lit arched alcoves, white fluted counter, gold lettering, pleated glass pendants. Reference only, not for the site. |
| `ig-posts/` | The venue's own 3 posters: cream card, gold/bronze serif, thin double frame, wide letter-spacing. Their print style. Match it. |
| ~~`photos-demo/cutouts/`~~ (removed) | Transparent food/drink cut-outs **borrowed from sister venues Lumi Lane and Le Bon**. DEMO ONLY. |
| ~~`photos-demo/photos/`~~ (removed) | Rectangular food photos from Le Bon. DEMO ONLY. |
| `data/business.json` | Name, story, interior facts, status, contact, with `demo: true` on every placeholder. |
| `data/menu.json` | DEMO menu in the categories the venue says it serves, with an image map. |

Never invent facts beyond these files: no reviews, quotes, awards, press, staff names, opening dates.

---

## 1. Brand
- **Concept** (their words): European café charm + Mediterranean hospitality. Coffee, brunch, artisan focaccia and deli, little treats, açaí, spritz and cocktails. "A home away from home."
- **Signature motif: the LIT ARCH.** It is the real arched alcove in the venue: a deep burgundy wall, an arch-shaped niche, and a thin warm line of light along its edge. Use it for the hero, the category gallery, image masks and the loyalty seal. Nothing else decorative.
- **Colours** (the client chose deep red as the main colour):
  - Burgundy `#5B1220`: primary and dominant (hero, gallery wall, footer, large fields)
  - Ivory `#F6F0E6`: page background, cards (their poster cream)
  - Gold `#B08D57`: logo, hairlines, small caps and text **on burgundy** (4.4:1, so AA for text ≥ 18.66px bold / 24px; on burgundy use `#C9A56B` (5.9:1) for small caps under that size).
  - Gold-deep `#84643A`: any gold **text on ivory** (4.8:1). Never put `#B08D57` text on ivory (2.7:1 fails).
  - Charcoal `#1E1A18`: body text
  - Arch-light `#E8B987`: only for the thin warm edge-light on arches (≤ 2px line + very soft inner falloff). Not a UI colour.
  - Use tints and opacity of these only.
- **Fonts:** Cormorant Garamond (display and headlines; 500/600; italic for one accent word) + Jost (UI, body, and the wide-tracked small caps like `COFFEE HOUSE & BAR` at letter-spacing 0.3em). Load with `next/font/google`. No Inter/Roboto/system fallback flash.
- **Print language from their posters:** thin double-rule frames, small diamond dividers (◆ on a hairline), centred serif titles, wide-tracked caps. Use sparingly as frames for the slip, seal card and footer.
- **Forbidden ("AI vibe"):** purple/rainbow gradients, glassmorphism, neon glow, emoji, rows of three icon cards, soft-shadow rounded cards everywhere, "✨" copy, bouncy or elastic easing, confetti, particles, and fade-up-on-every-element.
- **Style:** balanced minimalism, hospitality-luxe. Generous space, big serif type, real-looking light. WOW only in the 3 places in §2.

---

## 4. Demo content system (the core of this build)
This site will be shown to the client with placeholder content. Build it so it is impossible to ship placeholders by accident, and trivial to replace them.
1. **One content layer.** All copy, contact, hours, menu, images and status live in `content/` (JSON, copied from `_reference/data`) and are read only through `lib/content.ts` (typed getters with zod validation). No hard-coded content in components.
2. **`demo: true` flags.** Any value flagged demo renders with a tiny gold dotted underline and an `aria-describedby` note "Sample information", and the footer shows a small chip `Sample content. Replace before launch.` while **any** demo value remains.
3. **While any demo remains:** `<meta name="robots" content="noindex">`, no LocalBusiness JSON-LD, no tel: links on demo phones, map iframe hidden.
4. **`status` flag** (`opening-soon` | `open`):
   - `opening-soon`: hero line "Opening soon in St Clair. Grand opening details on Instagram." plus a small "Get opening news" email field (demo submit, localStorage). Book and cart still work as demos.
   - `open`: hero line "Coffee, brunch and focaccia, all day in St Clair." No email field.
   Switching the flag is the only change needed.
5. **`npm run check:content`**: a script that lists every remaining demo value and **exits 1 if any exist**. Add it to the README as the pre-launch gate.
6. **CMS-ready (not connected).** Add `cms/` with **Sanity v3 schema files** matching the JSON shape exactly (`siteSettings`, `business`, `menuSection`, `menuItem` with image + demo flag, `heroRotation`). Do not install Sanity or create a project. Write `cms/README.md` with the 5 steps to connect it later (create project → deploy studio → swap `lib/content.ts` source to GROQ at build time → Cloudflare Pages deploy hook on publish).

---

## 7. Data rules
- Display **ŚOLE** with the accent everywhere (U+015A). Page titles: "ŚOLE Coffee House & Bar · St Clair".
- Only Instagram is real contact data. Everything else follows §4.
- Page titles, meta descriptions, Open Graph image (burgundy + gold lockup, 1200×630, generated at build).


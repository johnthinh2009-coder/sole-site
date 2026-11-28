# ŚOLE: rebuild every other page (a fresh, distinct UI/UX)
Project `sole-site`. Run **after** `SOLE-CLIP-REBUILD.md` (home intro/hero/section 2) in the same session. Commit per page, deploy to `sole` at the end, no push.

**Wipe the current UI of these pages:** Menu, Book, Society, Login/Sign up, About, Visit, plus the nav + footer. Keep the engine: cart, bookings logic, auth demo, Society stamp logic, content JSON, image pipeline.

## Design language (one system for the whole site)
- **From the clip (ŚOLE's own look):**
  - cream #F3E9DD with soft diagonal light shafts
  - product-shot cups and die-cut stickers (`_reference/clip/`)
  - **huge condensed display type** with **inline image pills**
  - small tracked caps for labels
  - colours: burgundy #5B1220, sand #D9B57A, charcoal #1F1A1A, terracotta #B5532F, ivory.
- **From Lumi Lane** (lumi-lane.pages.dev): calm editorial structure (a headline left / intro right, big photo rows, 3-column facts), generous spacing.
- **From OMS** (oms.com.vn/ve-oms): asymmetric photo mosaics (one big + one small, offset), a full-width **colour band** for values/facts.
- **From Le Bon:** the conversational booking sentence form, the guest limits with strong suggestions and carry-over between tabs, a loyalty card that feels physical, a login that reacts as you type.
- **Must NOT look like Le Bon:** no passport, no line-drawn characters, no split-flap board, no floating nav pill, no light-blue.
- **Never:** glow, gradient blobs, particles, confetti, emoji, pill eyebrows, three.js, scroll-jacking beyond the home section-2 transition.
- Motion: transform/opacity only, smooth, reduced-motion respected. Stickers pop in with a springy scale.

## Nav + footer
- **Nav:** the clip's thin style (logo left, small centred caps links, cart/account right, no bar background; a cream background appears once scrolled). Phone: a burgundy full-screen menu with big condensed links.
- **Footer:** a burgundy band, a huge condensed "ŚOLE" wordmark in sand, address/hours (demo-flagged), links, the family line (Lumi Lane · Le Bon).

## Menu
- **Header:** the condensed title "COFFEE TO COCKTAILS" with two inline pills (`pill-beans`, `pill-focaccia`); a small intro right.
- **Tabs:** sticky category tabs (Coffee · Brunch · Deli · Açaí · Bar) as condensed caps with a sand underline.
- **Item cards:**
  - Items with a niche photo use it, cropped to the arch (keep the existing `niche-*` set: ŚOLE's best asset).
  - The others get a clean typographic card on ivory.
  - Each card: name, short description, price, "+ Add".
  - Hover: the photo lifts 4px and a small sticker (matching the category) pops at the corner.
- **The drawer** opens on click (keep the existing cart logic).

## Book (learned from Le Bon's logic, ŚOLE's own visuals)
- **Tabs:** grouped **At ŚOLE**: Table · Function | **At your place**: Catering.
- **Limits:** Table 1–8 (a 6–8 suggestion, and a 9th forces a switch), Function 9–40 (over 40 → "Talk to us"), Catering 10+. Carry over guests/date/time/name between tabs.
- **The sentence form** ("A table for [2 guests] on [a day] at [a time], under the name [your name].") in big serif/condensed mix.
- **The visual: "the order line":** on the right, a counter top with the **cups lined up**:
  - **Table:** one cup per guest; each +1 slides a cup in with a little bounce, and −1 slides it out. Sand/burgundy/charcoal/terracotta in turn.
  - **Function:** spritz-glass stickers + a cake sticker for birthdays; rows of glasses grow with the count.
  - **Catering:** stacked boxes + the croissant sticker; the stack grows with the count; delivery vs pick-up swaps a small van sticker vs a hand-over sticker.
  - Each state keeps a gentle continuous float, so it's never frozen.
- **Submit:** the cups all lift a few px together and a ticket-style confirmation card prints below ("Requested. We'll confirm by email." / "Quote requested").

## Society (loyalty): a punch card
- A **coffee punch card** in code (ivory card stock, a burgundy border print, ŚOLE mark), 8 cup icons.
- Each stamp is a **hole punch**: a cup icon gets punched out with a small paper chad falling away (transform only).
- At 8, the card flips to the reward side: "Your eighth one's on us."
- Below: "How it works" in three short numbered lines (Order · Get punched · Eighth one's on us), no icon cards.

## Login / Sign up: "your name on the cup" (a café ritual)
- **Centre:** the sand cup (product shot) large; the form under it (a centred column ~440px). The tabs Sign in / Create account.
- **Create account:** as the user types their **first name**, it's **written on the cup in barista marker handwriting** (the site's handwriting font, slightly curved to the cup, letters appearing stroke by stroke). Never show the email or password on the cup.
- **Sign in:** the cup shows a generic "ŚOLE" until auth succeeds. On success, the member's name writes on, the lid pops 6px with a tiny tilt, then go to /society (or `?next=`).
- **Error:** a quick marker scribble-out over the cup's name area + the plain error message.
- **Create account success:** the name, then a "MEMBER" sticker slaps onto the cup (a spring), then the punch card appears with the first hole punched.
- Everything above the fold at 1440×900 and 390×844.

## About (Lumi + OMS structure, ŚOLE type)
1. **Opening:** the condensed H1 "A LITTLE EUROPEAN CHARM" with an inline pill (`pill-latte`) / second line "A LOT OF SOUL" (sand); the intro paragraph right.
2. **The OMS mosaic:** `about-hero-land` large + `about-detail-pendant` tall, offset.
3. **Story:** the existing "Journey of ŚOLE" copy in an editorial column, a pull quote.
4. **Burgundy colour band:** four columns, Coffee · Brunch · Deli · Bar, each one line + a small sticker.
5. **Detail row:** `about-detail-cups`, `-hands`, `-counter` with small caps captions.
6. **Close:** the condensed "FIND US IN ST CLAIR" + **Visit** / **Book a table**.

## Visit
- The condensed "FIND US IN ST CLAIR" with an inline pill.
- A map card (rounded, burgundy border) + hours/address on an ivory ticket card (demo-flagged, no tel/mailto while demo).
- "How to find us" as three short lines.

## Verify, then deploy
- Update the e2e specs for these pages (don't weaken them), and run the full gate.
- One Lighthouse run each: home, menu, book, about. Mobile ≥ 85, desktop ≥ 95, CLS < 0.05.
- Captures of every page at 390×844 and 1440×900 into `qa/v3/`, checked by eye: nothing overlaps, no empty half-rows, nothing under the nav.
- Report ≤ 15 lines.

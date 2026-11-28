# ŚOLE: next round (5 items). FAST, premium, no sloppy work.
Project `sole-site`. Run after Codex delivered `_reference/cupcrew/` (if it's missing, do items 2–5 and report). Commit per item. Gate: typecheck/lint/build + the touched specs, then a full e2e once. One Lighthouse run each for home/book/visit (mobile ≥ 85, desktop ≥ 95, CLS < 0.05). Deploy to `sole`, no push. Don't stop to ask.

## 1. Book: "Cup crew"
Keep the one-question-at-a-time stepper, the tabs, the limits, the carry-over and the submit logic. **Replace the right-hand object** (the big cup with the white label) with the cup-crew mascots under the existing spotlight.
- Load the mascots as images (AVIF/WebP at display size).
- **+1 guest:** the next mascot (cycle the 4 cup colours) **walks in** from the side (walk-a/walk-b swap every 140ms while translating, a 2px bob), then settles to `stand` with a tiny squash.
- **−1:** the last mascot switches to `wave` and walks out.
- **Layout:**
  - Mascots gather around a small round café table (draw it simply in code, or reuse an existing prop) in 2–3 depth rows; back rows scale 0.85/0.72.
  - Beyond the visible maximum (~12), show a small "+N" tag.
  - Nobody is cut off by the frame.
- **Idle:** each mascot bobs gently (CSS, 2–3s, random phase). Every ~6s, two neighbours do `cheers` together.
- **The lead mascot** holds `sign-board` with the guest's name written in the marker font as it's typed (step 3).
- **Function:** mix in the `spritz-*` mascots. A birthday adds the `cake-*` mascot in the middle. They clink (`cheers`) more often.
- **Catering:** +1 adds a `box-*` mascot. They line up and march toward the door/edge in a loop (walk cycle). Delivery vs pick-up only changes the caption.
- **Confirm:** all mascots `jump` together once, then "See you {day}, {name}."
- Remove the big labelled cup and its label code from Book.
- Reduced motion: static `stand` poses.
- Phones: the crew above the question, smaller, max 6 visible.
- Tests: +/− changes the visible mascot count on all tabs.

## 2. Society: tiers
- **Lifetime visits** (keep a separate counter in the store; existing stamps still cycle 8 → 1 free) define the tier:
  - **Member** 0–15: the current burgundy card.
  - **Gold** 16–39: a **brushed gold metal** card (fine horizontal brushed texture in CSS, the burgundy lettering debossed), with a stronger sheen on tilt.
  - **Noir** 40+: a **black** card with gold foil lettering, border and a debossed floral pattern.
- **Tier-up moment:** the card does one full flip. The new material sweeps across the face left→right (a mask), the spotlight brightens once, then "Welcome to Gold." / "Welcome to Noir." No confetti, no glow.
- **Under the card:**
  - a thin progress bar ("12 visits · 4 to Gold")
  - one line of the current tier's perks: Member = 8 stamps = 1 free · Gold = + free size upgrade · Noir = + birthday drink, priority booking (all demo)
  - the wallet preview modal uses the tier's colours.
- **Demo tools:** add **Load Gold** and **Load Noir**.
- **Fixes:**
  - The spotlight stage shows as a **hard-edged rectangle**: make the light pool and the surface fade softly into the background on every side (radial masks), with no visible box.
  - The giant "SOCIETY" title is cut off under the nav at the top: push it below the nav.

## 3. Home: remove the "Grand opening soon" poster
Delete the poster section, its torn-edge top and its burgundy block. After Secret Sauce, go straight into the footer with no gap. The opening news stays in the hero status line and on Visit.

## 4. Footer: "the end-of-day receipt"
Replace the 4-column footer (on all pages) with a **café receipt** centred on the dark burgundy stage under a soft spotlight:
- Ivory thermal-paper strip ~520px wide (~92% on phones), with **torn zig-zag top and bottom edges**, a soft shadow and a very slight paper curl.
- Header in ŚOLE's condensed type; body in a **monospace** receipt face.
- **Content:**
  - "ŚOLE · COFFEE HOUSE & BAR / St Clair, Adelaide"
  - "ORDER #ŚOLE-0001" + the **live** local date/time
  - a dashed rule
  - line items with dotted leaders, each a link:
    - "MENU …… 30+ dishes →"
    - "BOOK A TABLE …… seats 1–8 →"
    - "THE ŚOLE SOCIETY …… 8 = 1 free →"
    - "FUNCTIONS & CATERING …… →"
    - "ABOUT · VISIT …… →"
  - a dashed rule
  - HOURS from business.json, with **today's line bold** and "● OPEN NOW" / "○ CLOSED NOW"
  - FOLLOW @handle
  - a dashed rule
  - "TOTAL  A little European charm ×1 / A lot of soul ×1"
  - "THANK YOU · COME AGAIN"
  - a **barcode** (SVG) that acts as **Back to top**
  - "Our family: Lumi Lane · Le Bon"
  - "*Demo: prices & details are placeholders."
- **Print-in:** on entering the view, the receipt slides down out of a dark slot (like a receipt printer) over ~1.2s, with lines revealing one by one. Once per page view; reduced motion: static.
- **Hover a line item:** a sand highlighter swipe behind it, and the → nudges right.
- Two cup-crew mascots (`*-peek.png`) peek from behind the receipt's left/right edges and wave (CSS loop). On phones, one sits on the top edge.
- All links work; keyboard focus is visible.

## 5. Visit: an illustrated postcard map (replace the Google embed)
- Build a **static SVG map of St Clair** from **OpenStreetMap data** (fetch once at build time via the Overpass API, or commit the generated SVG). Credit "© OpenStreetMap contributors" in small type.
- **Style in ŚOLE colours:**
  - an ivory paper background
  - minor streets as thin burgundy lines, major roads (Woodville Rd, Torrens Rd, Port Rd) heavier
  - the rail line as a dashed brushed-gold line
  - parks as a pale sage fill.
- **Real labels**, in ŚOLE type: St Clair Station, Woodville Rd, Torrens Rd, Coles St Clair, St Clair Recreation Centre.
- **Marker:** a burgundy **arch-shaped ŚOLE pin** with a gold edge.
  - The exact address isn't confirmed (business.json demo), so instead of a fake pin, draw a **dashed circle around St Clair** with a handwritten note: "somewhere around here · exact spot soon".
  - When a real lat/lng is set in business.json, render the pin there automatically.
- Keep the **arch frame**. Nothing from Google inside it.
- **Motion:** on entering, the streets draw in (stroke-dashoffset, ~1s), then the circle/pin drops with a small bounce. Gentle pointer parallax (max 8px).
- **Click** the map or GET DIRECTIONS → open Google Maps for the address in a new tab.
- **Ticket card fixes:**
  - The status line reads "CLOSED NOW · opens tomorrow 7:00am" / "OPEN NOW · until 5:00pm".
  - The demo phone/email have **no underline/link styling**.

## Check + report
- Live at 1440×900 and 390×844:
  - Book: +/− on all tabs, the name sign, confirm
  - Society: Load Gold/Noir and the tier-up
  - Home: no poster
  - Footer: the receipt print-in, hover, barcode → top
  - Visit: the map draw-in, click → Google Maps.
- Report ≤ 10 lines.

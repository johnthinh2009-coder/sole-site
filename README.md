# ŚOLE Coffee House & Bar

Demo / pitch website for ŚOLE Coffee House & Bar, St Clair, Adelaide. Front end only: a static export with no
backend, no API routes, no database and no secrets. The cart, bookings, quote requests, accounts and The ŚOLE
Society are browser-only demos (localStorage).

## Run

```
npm install
npm run dev          # http://localhost:3220
npm run gate         # typecheck, lint, unit tests, build, e2e
npx serve out -l 4320 && npm run shots   # QA screenshots into qa/
```

Other scripts: `npm run images` (rebuild `public/img`, `content/images.json`, the image log `content/ai-manifest.md`
and the torn-paper line `content/tear.json` from `_reference/` and `content/photos/`), `npm run cup` (re-render the
cup still from the three.js scene; needs `npm run dev`, then `npm run images`), `npm run fonts` (re-subset the fonts,
Ś included), `npm run perf` (Lighthouse), `npm run shots` (QA captures and checks into `qa/v2/`).

## The 3D cup and its still

The hero cup is modelled and printed in code (`lib/cup/scene.ts`, three.js, loaded lazily after the intro). It runs
only on desktop (≥ 1024px, a fine pointer, no reduced motion, `deviceMemory` ≥ 4); everywhere else, and as the first
paint on desktop, the page shows `cup-still`, a render of the same scene at rest (`npm run cup`), so the framing is
identical and the 3D cup cross-fades in over it.

## Pre-launch gate: `npm run check:content`

The site is built with clearly flagged placeholder content. Every placeholder carries `"demo": true` in
`content/*.json`; on the page it gets a thin dotted gold underline and is described as "Sample information".

```
npm run check:content
```

lists every remaining demo value and demo image and **exits 1 while any remain**. While any remain the site also
stays `noindex`, publishes no structured data and makes no `tel:` / `mailto:` links from the sample details.

## Where things are

| Path | What |
|---|---|
| `content/business.json` | name, story, address, hours, contact (placeholders flagged) |
| `content/menu.json` | the demo menu; `image` is an id in `content/images.json` (a niche photo), or `null` for the typographic niche |
| `content/site.json` | all site copy (from the v2 briefs), the menu tabs |
| `content/functions.json` | function packages and catering platters, priced from the menu |
| `content/photos/` | drop real photos here (`<id>.jpg`), run `npm run images`, set `"image": "<id>"` on the item |
| `lib/content.ts` | the one typed content layer (zod); components never import JSON |
| `lib/auth.ts`, `lib/store.ts` | `AuthProvider`, `CartStore`, `BookingStore`: the interfaces a real backend plugs into |
| `cms/` | Sanity v3 schemas matching the JSON shape (not connected) |
| `_reference/` | read-only source material |

## To make it real

- Send the menu and prices (`content/menu.json`), the street address, phone, email and hours (`content/business.json`).
- Send photos: the food, drink and venue photos are the AI-generated v2 demo set (`content/ai-manifest.md`,
  `_reference/v2-images/MANIFEST.md`).
- Set `status` to `open` (content/business.json) once the grand opening has happened: the home poster then says
  "Now open in St Clair" with the hours.
- Plug a backend into `AuthProvider`, `CartStore` and `BookingStore` if bookings, orders or the Society should be live.

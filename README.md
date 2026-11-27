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

Other scripts: `npm run images` (rebuild `public/img` and `content/images.json` from `_reference/` and
`content/photos/`), `npm run fonts` (re-subset the fonts, Ś included), `npm run perf` (Lighthouse).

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
| `content/menu.json` | the demo menu; `image` is an id in `content/images.json`, or `null` for the typographic tile |
| `content/site.json` | all site copy, the `grandOpening` flag, menu tabs and their colours |
| `content/functions.json` | function packages and catering platters, priced from the menu |
| `content/photos/` | drop real photos here (`<id>.jpg`), run `npm run images`, set `"image": "<id>"` on the item |
| `lib/content.ts` | the one typed content layer (zod); components never import JSON |
| `lib/auth.ts`, `lib/store.ts` | `AuthProvider`, `CartStore`, `BookingStore`: the interfaces a real backend plugs into |
| `cms/` | Sanity v3 schemas matching the JSON shape (not connected) |
| `_reference/` | read-only source material |

## To make it real

- Send the menu and prices (`content/menu.json`), the street address, phone, email and hours (`content/business.json`).
- Send photos: the packaging, food and drinks are AI-generated demo images (`_reference/gpt-images/MANIFEST.md`).
- Set `status` to `open` and `flags.grandOpening` to `false` once the grand opening has happened.
- Plug a backend into `AuthProvider`, `CartStore` and `BookingStore` if bookings, orders or the Society should be live.

# ŚOLE Coffee House & Bar

The website for ŚOLE Coffee House & Bar, St Clair, Adelaide: home, menu, booking (table, function, catering),
The ŚOLE Society, login and account, about and visit.

**Demo data only.** Prices, hours, contact details, food and drink photos are placeholders. Front end only: a
static export with no backend, no API routes, no database and no secrets. The cart, bookings, quote requests,
accounts and the Society are browser-only demos (localStorage).

## Stack

Next.js 16 (App Router, static export to `out/`), React 19, TypeScript, plain CSS, zod for the content layer.
Vitest for unit tests, Playwright for end-to-end tests. Hosted on Vercel (project `sole`).

## Run

```
npm i
npm run dev       # http://localhost:3220
npm run build     # static export into out/
npm test          # unit tests
npm run e2e       # end-to-end tests against out/
npm run gate      # typecheck, lint, unit, build, e2e
```

Deploy: `npx vercel deploy --prod --yes` (the repo is linked to the Vercel project `sole`).

## Pre-launch check

Every placeholder carries `"demo": true` in `content/*.json` and shows a dotted gold underline on the page.
`npm run check:content` lists what remains and exits 1 while any does; until then the site stays `noindex`.

## Where things are

| Path | What |
|---|---|
| `content/*.json` | all copy, the menu, business details and image metadata |
| `lib/content.ts` | the typed content layer (zod); components never import JSON directly |
| `lib/auth.ts`, `lib/store.ts` | `AuthProvider`, `CartStore`, `BookingStore`: where a real backend plugs in |
| `public/img/` | the images, AVIF and WebP at the sizes used |
| `cms/` | Sanity schemas matching the JSON shape (not connected) |

`npm run images` rebuilds `public/img` from the source images, which are kept outside the repo
(`../sole-archive/_reference/`).

# Baker's Mansion · online ordering

Zero-commission ordering website for **Baker's Mansion (Bakes & Fries), Selaiyur, Chennai**.

- **Live preview:** https://jsoumyanarayanan.github.io/bakers_mansion/
- **Status:** design preview with a **sample menu**. No Google sign-in, Sheets, Drive or Telegram yet: orders are saved on the phone only, and the order page has "preview controls" to act as the shop and rider.

## Look and feel

| Area | Inspiration |
| --- | --- |
| Landing page | Netflix: full-screen rotating hero, Top 10 row with giant numerals, horizontal rows per category |
| Menu, cart, checkout | Swiggy: sticky categories, filter chips, ADD button on the photo, sticky "View cart" bar, floating Menu button |
| Theme | The logo's chocolate and gold, with a warm "golden kitchen" light |

Mobile-first throughout: designed at 360 px, bottom tab bar, 44 px touch targets, bottom sheets, safe-area aware, installable as an app (PWA).

## Pages

`/` landing · `/menu` · `/chaat` · `/desserts` · `/item?s=slug` · `/search` · `/cart` · `/checkout` · `/order?id=` · `/offers` · `/bestsellers` · `/reviews` · `/account` · `/custom-cake` · `/about`

## How it runs (₹0)

- **Website:** static Next.js export on **GitHub Pages**. Every push to `main` rebuilds and publishes to the `gh-pages` branch (`.github/workflows/deploy.yml`).
- **Later phase:** Google Sheets + Drive with an Apps Script web app as the backend. A first draft of that backend is in `apps-script/` and is **not wired up yet**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Editing the sample menu

Everything is in `src/data/menu.ts` (prices in paise, GST-inclusive). Real photos will come from a Google Drive folder; until then each dish shows a warm poster with its emoji.

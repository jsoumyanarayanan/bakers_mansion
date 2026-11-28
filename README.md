# Baker's Mansion · online ordering

Zero-commission ordering website for **Baker's Mansion (Bakes & Fries), Selaiyur, Chennai**.

- **Live preview:** https://jsoumyanarayanan.github.io/bakers_mansion/
- **Status:** static owner demo with the full printed menu (19 sections, 206 items) at printed prices. Orders go to WhatsApp; no cart, checkout or sign-in.

## What the demo shows

- Home: logo, "We Love to Bake · Serving since 2010", Open now status, Call / WhatsApp / Order on WhatsApp / Directions, and both branches.
- Menu: printed sections in book order, printed prices, pure vegetarian. Tapping an item opens a WhatsApp order sheet.
- Custom cakes: printed flavours, ½ kg and 1 kg, printed extras, request on WhatsApp (dates as dd/mm/yyyy). Advance notice is "[to be confirmed]".
- About: story, both branches, both phones, email, hours, delivery terms, See reviews on Google.

Style: cream, chocolate and gold everywhere; the dark kitchen look is used only for the home hero. Mobile-first, every control at least 44 px.

The earlier ordering preview (cart, checkout, UPI QR, tracking) is kept in `archive/ordering-preview/` for a later phase and is not built.

## How it runs (₹0)

- **Website:** static Next.js export on **GitHub Pages**. Every push to `main` rebuilds and publishes to the `gh-pages` branch (`.github/workflows/deploy.yml`).
- **Later phase:** Google Sheets + Drive with an Apps Script web app as the backend. A first draft of that backend is in `apps-script/` and is **not wired up yet**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Editing the menu

- Built-in menu: `src/data/menu.ts` (printed sections, rupee prices as printed). Only add items that are in the printed menu.
- Live menu: set the `MENU_SOURCE` repository variable to a published Google Sheet CSV (or a database URL) and the site reads prices and availability from it, falling back to the built-in menu. Template: `data/menu-sheet.csv`. Steps: `docs/DYNAMIC-MENU.md`.
- `npm run menu:check` verifies the menu round-trips through the sheet format; `npm run menu:export` regenerates the template.

# Making the menu live (Google Sheet now, database later)

The site ships with the printed menu built in (`src/data/menu.ts`). Every page can also read the menu **live** from a
Google Sheet or any database endpoint, with no code change. If the live source is missing or fails, the built-in
printed menu is shown, so the site never goes blank.

## The row format (same for Sheet, CSV and database)

| Column | Example | Notes |
| --- | --- | --- |
| `section_id` | `chaat` | Stable id. Known ids keep the printed book order. |
| `section_name` | `Chaat` | Shown as the heading |
| `group` | `Mushroom` | Optional sub-heading inside a section (used by Sandwich) |
| `item` | `Pani Puri` | Item name as printed |
| `price` | `30` | Rupees. Leave blank for cakes. |
| `price_half_kg` | `300` | Cakes only |
| `price_1kg` | `550` | Cakes only |
| `note` | `7 pieces` | Optional |
| `available` | `TRUE` | `FALSE` hides the item without deleting it (sold out, seasonal) |
| `sort` | | Optional number; blank keeps sheet order |

`data/menu-sheet.csv` is the full printed menu (206 items) in this format. Regenerate it with `npm run menu:export`.

## Option A: Google Sheet (free, recommended first)

1. In Google Drive: **New > Google Sheets**, then **File > Import > Upload** `data/menu-sheet.csv` (Replace spreadsheet).
2. **File > Share > Publish to web**: choose the menu tab, format **Comma-separated values (.csv)**, Publish. Copy the link.
3. In GitHub: **Settings > Secrets and variables > Actions > Variables > New repository variable**:
   name `MENU_SOURCE`, value = the CSV link.
4. Re-run the **Deploy to GitHub Pages** workflow once (Actions tab). From then on, price and availability edits in the
   Sheet show on the site within a few minutes (Google caches published CSVs briefly). No redeploy needed.

Only the menu is read from the sheet. Phones, addresses, hours and delivery terms stay in `src/data/menu.ts` for now and
can move to a second tab the same way later.

## Option B: a database later

Any endpoint that returns the same rows works: a JSON array of row objects, or `{ "rows": [...] }`, or CSV.
Examples: the Apps Script web app in `apps-script/` (Sheets-backed), Supabase/Postgres REST, or Firebase.
Point `MENU_SOURCE` at it. The endpoint must allow cross-origin GET (CORS) from the site.

## Checks

- `npm run menu:check` proves the built-in menu survives the round trip to sheet rows and back unchanged. The deploy
  workflow runs it on every push.
- Rows without an item name, or without a price (or both cake prices), are skipped rather than breaking the page.

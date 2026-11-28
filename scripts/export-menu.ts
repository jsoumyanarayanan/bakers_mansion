/**
 * Writes the built-in printed menu as a Google Sheet template: data/menu-sheet.csv
 * Run: npm run menu:export   (then File > Import in Google Sheets)
 */
import { writeFileSync } from "node:fs";
import { toCsv, toRows } from "../src/data/menu-source";

const rows = toRows();
writeFileSync("data/menu-sheet.csv", toCsv(rows));
console.log(`Wrote data/menu-sheet.csv with ${rows.length} items`);

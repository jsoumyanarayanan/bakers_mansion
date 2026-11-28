/** Round-trip check: built-in menu -> sheet rows -> CSV -> parsed -> sections must match exactly. */
import { menu, type Section } from "../src/data/menu";
import { fromRows, parseCsv, toCsv, toRows } from "../src/data/menu-source";

const back = fromRows(parseCsv(toCsv(toRows())));
const norm = (m: Section[]) =>
  JSON.stringify(m.map((s) => ({ id: s.id, name: s.name, items: s.items.map((i) => [i.id, i.name, i.price ?? null, i.sizes ?? null, i.note ?? null, i.group ?? null]) })));
const a = norm(menu);
const b = norm(back);
if (a !== b) {
  console.error("Round trip mismatch");
  process.exit(1);
}
const count = menu.reduce((n, s) => n + s.items.length, 0);
console.log(`OK: ${menu.length} sections, ${count} items round-trip through the sheet format`);

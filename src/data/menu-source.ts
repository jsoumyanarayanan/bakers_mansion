/**
 * Menu source: one flat row format shared by the built-in printed menu, a Google Sheet, or a database.
 *
 * Sheet / CSV columns (header row, in this order):
 *   section_id, section_name, group, item, price, price_half_kg, price_1kg, note, available, sort
 *
 * - One row per item. Cakes use price_half_kg and price_1kg instead of price.
 * - available: TRUE / FALSE (blank = TRUE). FALSE hides the item without deleting it.
 * - sort: optional number; rows keep sheet order when blank.
 *
 * At runtime the site reads NEXT_PUBLIC_MENU_SOURCE (a published Google Sheet CSV link, or any URL that returns
 * a CSV, a JSON array of these rows, or { rows: [...] }). If it is unset or fails, the built-in printed menu is used.
 */
import { sections as printed, sectionOrder, type MenuItem, type Section } from "./menu";

export type MenuSheetRow = {
  section_id: string;
  section_name: string;
  group: string;
  item: string;
  price: string;
  price_half_kg: string;
  price_1kg: string;
  note: string;
  available: string;
  sort: string;
};

export const COLUMNS: (keyof MenuSheetRow)[] = ["section_id", "section_name", "group", "item", "price", "price_half_kg", "price_1kg", "note", "available", "sort"];

/** Built-in printed menu as sheet rows (used to create the Google Sheet template). */
export function toRows(sections: Section[] = printed): MenuSheetRow[] {
  const rows: MenuSheetRow[] = [];
  for (const s of sections) {
    for (const i of s.items) {
      rows.push({
        section_id: s.id,
        section_name: s.name,
        group: i.group ?? "",
        item: i.name,
        price: i.price !== undefined ? String(i.price) : "",
        price_half_kg: i.sizes ? String(i.sizes[0].price) : "",
        price_1kg: i.sizes ? String(i.sizes[1].price) : "",
        note: i.note ?? "",
        available: "TRUE",
        sort: "",
      });
    }
  }
  return rows;
}

const slug = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const num = (v: string | undefined) => {
  const n = Number(String(v ?? "").replace(/[^\d.]/g, ""));
  return v && String(v).trim() !== "" && Number.isFinite(n) ? n : undefined;
};

/** Rows from a sheet or database back into menu sections. Invalid rows are skipped. */
export function fromRows(rows: Partial<MenuSheetRow>[]): Section[] {
  const bySection = new Map<string, Section & { order: number }>();
  const used = new Map<string, number>();
  rows.forEach((r, idx) => {
    const name = String(r.item ?? "").trim();
    const sid = slug(String(r.section_id || r.section_name || ""));
    if (!name || !sid) return;
    if (String(r.available ?? "").trim().toUpperCase() === "FALSE") return;
    const price = num(r.price);
    const half = num(r.price_half_kg);
    const one = num(r.price_1kg);
    if (price === undefined && (half === undefined || one === undefined)) return;
    if (!bySection.has(sid)) {
      const known = printed.find((s) => s.id === sid);
      bySection.set(sid, { id: sid, name: String(r.section_name || known?.name || sid).trim(), blurb: known?.blurb, items: [], order: idx });
    }
    let id = slug(name);
    const k = `${sid}/${id}`;
    used.set(k, (used.get(k) ?? 0) + 1);
    if ((used.get(k) ?? 0) > 1) id = `${id}-${used.get(k)}`;
    const item: MenuItem & { sort: number } = {
      id,
      name,
      group: String(r.group ?? "").trim() || undefined,
      note: String(r.note ?? "").trim() || undefined,
      sort: num(r.sort) ?? idx,
      ...(half !== undefined && one !== undefined && price === undefined ? { sizes: [{ label: "½ kg", price: half }, { label: "1 kg", price: one }] } : { price }),
    };
    bySection.get(sid)!.items.push(item);
  });
  const known = (id: string) => {
    const k = sectionOrder.indexOf(id);
    return k < 0 ? 999 : k;
  };
  return [...bySection.values()]
    .sort((a, b) => known(a.id) - known(b.id) || a.order - b.order)
    .map(({ order: _order, ...s }) => ({ ...s, items: (s.items as (MenuItem & { sort: number })[]).sort((a, b) => a.sort - b.sort).map(({ sort: _s, ...i }) => i) }));
}

/** Minimal RFC 4180 CSV parser (quotes, commas and newlines inside quotes). */
export function parseCsv(text: string): Record<string, string>[] {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); out.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); out.push(row); }
  const [head, ...body] = out.filter((r) => r.some((x) => x.trim() !== ""));
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}

export function toCsv(rows: MenuSheetRow[]) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [COLUMNS.join(","), ...rows.map((r) => COLUMNS.map((c) => esc(r[c])).join(","))].join("\n") + "\n";
}

/** Fetch the live menu from the configured source. Returns null to keep the built-in menu. */
export async function fetchMenu(url = process.env.NEXT_PUBLIC_MENU_SOURCE): Promise<Section[] | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const text = await res.text();
    let rows: Partial<MenuSheetRow>[];
    const t = text.trim();
    if (t.startsWith("[") || t.startsWith("{")) {
      const j = JSON.parse(t);
      rows = Array.isArray(j) ? j : j.rows ?? [];
    } else rows = parseCsv(text);
    const sections = fromRows(rows);
    return sections.length ? sections : null;
  } catch {
    return null;
  }
}

"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { items } from "@/data/menu";
import { PageShell } from "@/components/Chrome";
import ItemRow from "@/components/ItemRow";

const POPULAR = ["Puff", "Brownie", "Fries", "Biryani", "Cake", "Pani puri", "Cold coffee", "Shawarma"];

/** Forgiving match: ignores case, spaces and small typos (one wrong letter per word). */
function score(hay: string, needle: string) {
  const h = hay.toLowerCase();
  const words = needle.toLowerCase().split(/\s+/).filter(Boolean);
  let s = 0;
  for (const w of words) {
    if (h.includes(w)) s += 3;
    else if (w.length > 3 && h.split(/\W+/).some((t) => t.length >= w.length - 1 && near(t.slice(0, w.length + 1), w))) s += 1;
    else return 0;
  }
  return s;
}
function near(a: string, b: string) {
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + Math.abs(a.length - i - (b.length - j)) <= 1;
}

export default function SearchPage() {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    if (!q.trim()) return [];
    return items
      .map((i) => ({ i, s: score(`${i.name} ${i.description} ${(i.tags ?? []).join(" ")}`, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.i);
  }, [q]);

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 pt-4">
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-choc-500" aria-hidden />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Baker's Mansion" inputMode="search" aria-label="Search" className="h-14 w-full rounded-2xl border border-crust bg-white pl-11 pr-12 text-[17px] shadow-card outline-none focus:border-gold-400" />
          {q && <button type="button" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center" aria-label="Clear"><X className="h-5 w-5" /></button>}
        </label>
        {!q && (
          <div className="mt-6">
            <p className="font-display text-lg font-bold">Popular right now</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {POPULAR.map((p) => (
                <button key={p} type="button" onClick={() => setQ(p)} className="h-10 rounded-full border border-crust bg-white px-4 text-sm font-medium text-choc-600">{p}</button>
              ))}
            </div>
          </div>
        )}
        {q && (
          <div className="mt-4">
            <p className="text-sm text-choc-500">{results.length} result{results.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;</p>
            {results.map((i) => <ItemRow key={i.id} item={i} />)}
            {!results.length && <p className="py-12 text-center text-choc-500">No dishes match. Try &ldquo;puff&rdquo; or &ldquo;cake&rdquo;.</p>}
          </div>
        )}
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

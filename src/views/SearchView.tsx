"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import { MenuRow } from "@/components/Menu";
import { useMenu } from "@/lib/menu-context";

const WANT = ["Pani Puri", "Pav Bhaji", "Paneer", "Pizza", "Fries", "Milk Shake", "Mojito", "Red Velvet"];

export default function SearchView() {
  const { allItems } = useMenu();
  const SUGGEST = WANT.filter((s) => allItems.some((i) => `${i.name} ${i.sectionName}`.toLowerCase().includes(s.toLowerCase())));
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    const words = n.split(/\s+/);
    return allItems.filter((i) => words.every((w) => `${i.name} ${i.sectionName} ${i.group ?? ""} ${i.note ?? ""}`.toLowerCase().includes(w)));
  }, [q, allItems]);

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 pt-5">
        <h1 className="font-display text-3xl font-extrabold text-choc-700">Search the menu</h1>
        <label className="relative mt-3 block">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-choc-500" aria-hidden />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try pani puri or red velvet" inputMode="search" aria-label="Search the menu" className="h-14 w-full rounded-2xl border border-crust bg-white pl-11 pr-12 text-[17px] shadow-card outline-none focus:border-gold-400" />
          {q && <button type="button" onClick={() => setQ("")} className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center" aria-label="Clear"><X className="h-5 w-5" /></button>}
        </label>
        {!q && (
          <div className="mt-6 flex flex-wrap gap-2">
            {SUGGEST.map((s) => (
              <button key={s} type="button" onClick={() => setQ(s)} className="h-11 rounded-full border border-crust bg-white px-4 text-sm font-medium text-choc-700">{s}</button>
            ))}
          </div>
        )}
        {q && (
          <div className="mt-4">
            <p className="text-sm text-choc-600">{results.length} result{results.length === 1 ? "" : "s"}</p>
            {results.map((i) => (
              <div key={`${i.sectionId}-${i.id}`}>
                <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-ink">{i.sectionName}</p>
                <MenuRow item={i} sectionId={i.sectionId} />
              </div>
            ))}
            {!results.length && <p className="py-12 text-center text-choc-600">Nothing on the menu matches that.</p>}
          </div>
        )}
        <div className="h-10" />
      </div>
    </PageShell>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Search, X } from "lucide-react";
import { categories, items } from "@/data/menu";
import type { Item } from "@/lib/types";
import ItemRow from "./ItemRow";
import { cx } from "@/lib/format";
import { useStore } from "@/lib/store";

const FILTERS = [
  { id: "veg", label: "Veg", test: (i: Item) => i.diet === "VEG" },
  { id: "egg", label: "Egg", test: (i: Item) => i.diet === "EGG" },
  { id: "nonveg", label: "Non-veg", test: (i: Item) => i.diet === "NONVEG" },
  { id: "best", label: "Bestseller", test: (i: Item) => !!i.tags?.includes("bestseller") },
  { id: "u100", label: "Under ₹100", test: (i: Item) => (i.variants?.[0]?.price ?? i.price) <= 10000 },
];

export default function MenuList({ categoryIds, showSearch = true }: { categoryIds?: string[]; showSearch?: boolean }) {
  const cats = categories.filter((c) => !categoryIds || categoryIds.includes(c.id));
  const [q, setQ] = useState("");
  const [on, setOn] = useState<string[]>([]);
  const [active, setActive] = useState(cats[0]?.id);
  const [menuOpen, setMenuOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const { count } = useStore();

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    // veg/egg/nonveg combine with OR, others with AND
    const diets = FILTERS.filter((f) => ["veg", "egg", "nonveg"].includes(f.id) && on.includes(f.id));
    const rest = FILTERS.filter((f) => !["veg", "egg", "nonveg"].includes(f.id) && on.includes(f.id));
    return items.filter(
      (i) =>
        (!categoryIds || categoryIds.includes(i.categoryId)) &&
        (!needle || (i.name + " " + i.description).toLowerCase().includes(needle)) &&
        (!diets.length || diets.some((f) => f.test(i))) &&
        rest.every((f) => f.test(i)),
    );
  }, [q, on, categoryIds]);

  const grouped = cats.map((c) => ({ c, list: visible.filter((i) => i.categoryId === c.id) })).filter((g) => g.list.length);

  // scroll-spy
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-130px 0px -60% 0px" },
    );
    grouped.forEach((g) => {
      const el = document.getElementById(g.c.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [grouped.length, q, on.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = tabsRef.current?.querySelector(`[data-cat="${active}"]`) as HTMLElement | null;
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 124, behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div>
      <div className="sticky top-16 z-20 border-b border-crust bg-cream/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4">
          {showSearch && (
            <label className="relative mt-3 block">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-choc-500" aria-hidden />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search for puffs, cakes, fries..."
                className="h-12 w-full rounded-xl border border-crust bg-white pl-10 pr-10 text-[16px] outline-none focus:border-gold-400"
                aria-label="Search the menu"
                inputMode="search"
              />
              {q && (
                <button type="button" onClick={() => setQ("")} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          )}
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3" role="group" aria-label="Filters">
            {FILTERS.map((f) => {
              const sel = on.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => setOn((x) => (sel ? x.filter((y) => y !== f.id) : [...x, f.id]))}
                  className={cx("h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition", sel ? "border-choc-700 bg-choc-700 text-gold-200" : "border-crust bg-white text-choc-600")}
                >
                  {f.label}
                  {sel && <X className="ml-1 inline h-3.5 w-3.5" aria-hidden />}
                </button>
              );
            })}
          </div>
          {grouped.length > 1 && (
            <div ref={tabsRef} className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4" role="tablist" aria-label="Categories">
              {grouped.map(({ c }) => (
                <button
                  key={c.id}
                  data-cat={c.id}
                  role="tab"
                  aria-selected={active === c.id}
                  type="button"
                  onClick={() => jump(c.id)}
                  className={cx("relative h-11 shrink-0 px-3 text-sm font-semibold transition", active === c.id ? "text-choc-700" : "text-choc-500")}
                >
                  {c.name}
                  {active === c.id && <motion.span layoutId="cat-underline" className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-gold-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4">
        {grouped.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-bold text-choc-700">Nothing matches that</p>
            <p className="mt-1 text-choc-500">Try another word or clear the filters.</p>
            <button type="button" onClick={() => { setQ(""); setOn([]); }} className="mt-4 h-11 rounded-xl bg-gold-400 px-5 font-bold text-choc-900">Clear filters</button>
          </div>
        )}
        {grouped.map(({ c, list }) => (
          <section key={c.id} id={c.id} className="scroll-mt-32 pt-6" aria-labelledby={`h-${c.id}`}>
            <h2 id={`h-${c.id}`} className="font-display text-xl font-extrabold text-choc-700">
              {c.name} <span className="font-sans text-sm font-medium text-choc-500">({list.length})</span>
            </h2>
            <p className="text-sm text-choc-500">{c.tagline}</p>
            <div className="mt-1">{list.map((i) => <ItemRow key={i.id} item={i} />)}</div>
          </section>
        ))}
        <div className="h-28" />
      </div>

      {grouped.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={cx(
              "fixed left-1/2 z-30 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-choc-900 px-5 text-sm font-bold text-gold-300 shadow-2xl ring-1 ring-gold-400/50",
              count ? "bottom-[calc(9.5rem+var(--safe-bottom))] sm:bottom-24" : "bottom-[calc(4.75rem+var(--safe-bottom))] sm:bottom-6",
            )}
          >
            <BookOpen className="h-5 w-5" /> Menu
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <button type="button" className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} aria-label="Close menu" />
                <motion.div
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="absolute bottom-[calc(13rem+var(--safe-bottom))] left-1/2 w-72 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-2xl bg-choc-900 p-2 text-white shadow-2xl ring-1 ring-gold-400/40 sm:bottom-40"
                  role="dialog"
                  aria-label="Jump to category"
                >
                  {grouped.map(({ c, list }) => (
                    <button key={c.id} type="button" onClick={() => jump(c.id)} className={cx("flex h-11 w-full items-center justify-between rounded-xl px-3 text-left text-[15px]", active === c.id ? "bg-white/10 font-bold text-gold-300" : "text-white/85")}>
                      {c.name}
                      <span className="text-sm text-white/50">{list.length}</span>
                    </button>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

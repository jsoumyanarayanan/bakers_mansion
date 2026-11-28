"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import ItemRow from "@/components/ItemRow";
import { categories, items } from "@/data/menu";
import { cx } from "@/lib/format";

export default function Bestsellers() {
  const [cat, setCat] = useState("all");
  const list = [...items].filter((i) => cat === "all" || i.categoryId === cat).sort((a, b) => (b.soldThisWeek ?? 0) - (a.soldThisWeek ?? 0)).slice(0, 12);
  return (
    <PageShell>
      <div className="kitchen-light grain px-4 py-10 text-center text-white">
        <Trophy className="mx-auto h-10 w-10 text-gold-400" />
        <h1 className="mt-2 font-display text-4xl font-extrabold text-gold-leaf">Best sellers</h1>
        <p className="text-white/70">What Selaiyur ordered most in the last 14 days</p>
      </div>
      <div className="mx-auto max-w-3xl px-4">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-4">
          {[{ id: "all", name: "All" }, ...categories].map((c) => (
            <button key={c.id} type="button" onClick={() => setCat(c.id)} className={cx("h-9 shrink-0 rounded-full border px-4 text-sm font-medium", cat === c.id ? "border-choc-700 bg-choc-700 text-gold-200" : "border-crust bg-white")}>{c.name}</button>
          ))}
        </div>
        {list.map((i, k) => (
          <div key={i.id} className="relative">
            <span className={cx("absolute -left-1 top-5 z-10 grid h-7 w-7 place-items-center rounded-full text-xs font-extrabold", k < 3 ? "bg-gold-400 text-choc-900" : "bg-choc-700 text-gold-200")}>#{k + 1}</span>
            <div className="pl-8">
              <ItemRow item={i} />
              {i.soldThisWeek && i.soldThisWeek >= 50 ? <p className="-mt-3 mb-3 text-xs font-semibold text-toast">{Math.floor(i.soldThisWeek / 10) * 10}+ ordered this week</p> : null}
            </div>
          </div>
        ))}
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

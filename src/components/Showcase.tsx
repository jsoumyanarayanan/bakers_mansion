"use client";

import { items } from "@/data/menu";
import type { Category } from "@/lib/types";
import ItemArt from "./ItemArt";

/** Themed hero for Chaat Corner and Desserts & Cakes pages. */
export default function Showcase({ eyebrow, title, text, note, cats }: { eyebrow: string; title: string; text: string; note?: string; cats: Category[] }) {
  const featured = items.filter((i) => cats.some((c) => c.id === i.categoryId)).slice(0, 3);
  return (
    <section className="kitchen-light grain relative overflow-hidden text-white">
      <div className="mx-auto grid max-w-5xl items-center gap-6 px-4 py-10 sm:grid-cols-2 sm:px-8 sm:py-14">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold-300">{eyebrow}</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold leading-none text-gold-leaf sm:text-6xl">{title}</h1>
          <p className="mt-3 max-w-md text-white/80">{text}</p>
          {note && <p className="mt-4 inline-block rounded-full border border-gold-400/40 bg-white/5 px-3 py-1.5 text-sm text-gold-200">{note}</p>}
        </div>
        <div className="relative h-56 sm:h-72">
          {featured.map((it, k) => (
            <ItemArt
              key={it.id}
              item={it}
              size="lg"
              rounded="rounded-3xl"
              className={[
                "absolute aspect-square w-40 shadow-2xl ring-1 ring-gold-400/30 sm:w-52",
                k === 0 ? "left-[8%] top-4 -rotate-6" : k === 1 ? "left-[38%] top-0 z-10 rotate-3" : "right-[2%] top-10 rotate-12",
              ].join(" ")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

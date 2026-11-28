"use client";

import type { Item } from "@/lib/types";
import { availability } from "@/lib/pricing";
import { rupees, cx } from "@/lib/format";
import { useStore } from "@/lib/store";
import ItemArt from "./ItemArt";
import AddButton, { needsSheet } from "./AddButton";
import { DietMark, Rating, Tag } from "./Bits";

/** Swiggy-style menu row: details left, photo right with the ADD button overlapping it. */
export default function ItemRow({ item }: { item: Item }) {
  const { openItem } = useStore();
  const av = availability(item);
  const off = av.state === "soldout" || av.state === "later";
  return (
    <article className="flex gap-4 border-b border-dashed border-crust py-5 last:border-0">
      <div className={cx("min-w-0 flex-1", off && "opacity-60")}>
        <div className="flex items-center gap-2">
          <DietMark diet={item.diet} />
          {item.tags?.slice(0, 1).map((t) => <Tag key={t} tag={t} />)}
        </div>
        <button type="button" onClick={() => openItem(item.id)} className="mt-1 text-left">
          <h3 className="font-display text-[17px] font-bold leading-snug text-choc-700">{item.name}</h3>
        </button>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="font-semibold text-choc-700">{item.variants?.length ? "from " : ""}{rupees(item.variants?.[0]?.price ?? item.price)}</span>
          {item.compareAt && <span className="text-sm text-choc-500 line-through">{rupees(item.compareAt)}</span>}
        </div>
        <div className="mt-1"><Rating value={item.rating} count={item.ratingCount} /></div>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-choc-500">{item.description}</p>
        {av.text && <p className={cx("mt-1.5 text-xs font-semibold", av.low ? "text-toast" : "text-nonveg")}>{av.text}</p>}
        {item.preorderHours ? <p className="mt-1.5 text-xs font-semibold text-choc-600">Order {item.preorderHours} h ahead · paid online</p> : null}
      </div>
      <div className="relative w-[118px] shrink-0 sm:w-[150px]">
        <button type="button" onClick={() => openItem(item.id)} className="block w-full" aria-label={`View ${item.name}`}>
          <ItemArt item={item} size="sm" dim={off} className="aspect-square w-full sm:[&>span]:text-6xl" />
        </button>
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
          <AddButton item={item} size="sm" />
        </div>
        {needsSheet(item) && !off && <p className="mt-4 text-center text-[11px] text-choc-500">Customisable</p>}
      </div>
    </article>
  );
}

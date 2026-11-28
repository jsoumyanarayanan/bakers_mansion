"use client";

import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Item } from "@/lib/types";
import { useStore } from "@/lib/store";
import { availability } from "@/lib/pricing";
import { cx } from "@/lib/format";

export const needsSheet = (it: Item) => !!(it.variants?.length || it.addonGroupIds?.length || it.preorderHours);

/** Swiggy-style ADD button that turns into a stepper. */
export default function AddButton({ item, size = "md", dark }: { item: Item; size?: "sm" | "md"; dark?: boolean }) {
  const { qtyOf, add, decItem, openItem } = useStore();
  const qty = qtyOf(item.id);
  const av = availability(item);
  const blocked = av.state === "soldout" || av.state === "later";
  const w = size === "sm" ? "w-[84px] h-9 text-sm" : "w-[104px] h-10";

  const inc = () => {
    if (needsSheet(item)) return openItem(item.id);
    add({ itemId: item.id, qty: 1, addons: [] });
    if (qty === 0) toast.success(`${item.name} added`, { duration: 1400 });
  };

  if (blocked) {
    return (
      <span className={cx(w, "grid place-items-center rounded-xl border text-xs font-bold uppercase tracking-wide", dark ? "border-white/20 bg-black/50 text-white/60" : "border-crust bg-white text-choc-500")}>
        {av.state === "later" ? "Soon" : "Sold out"}
      </span>
    );
  }

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={inc}
        className={cx(
          w,
          "relative rounded-xl border font-extrabold uppercase tracking-wide shadow-card transition active:scale-95",
          dark ? "border-gold-400/70 bg-choc-900/90 text-gold-300 hover:bg-choc-800" : "border-gold-400 bg-white text-choc-700 hover:bg-cream",
        )}
        aria-label={`Add ${item.name}`}
      >
        Add
        <Plus className="absolute right-1.5 top-1.5 h-3 w-3" aria-hidden />
      </button>
    );
  }

  return (
    <div className={cx(w, "flex items-center justify-between overflow-hidden rounded-xl bg-gold-400 font-extrabold text-choc-900 shadow-card")}>
      <button type="button" onClick={() => decItem(item.id)} className="grid h-full w-1/3 place-items-center active:bg-gold-500" aria-label={`Remove one ${item.name}`}>
        <Minus className="h-4 w-4" />
      </button>
      <span aria-live="polite">{qty}</span>
      <button type="button" onClick={inc} className="grid h-full w-1/3 place-items-center active:bg-gold-500" aria-label={`Add one more ${item.name}`}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

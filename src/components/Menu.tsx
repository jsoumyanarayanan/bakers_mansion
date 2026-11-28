"use client";

import { MessageCircle } from "lucide-react";
import type { MenuItem } from "@/data/menu";
import { useSheet } from "@/lib/sheet";
import { asset, rupees, cx } from "@/lib/format";

const key = (sectionId: string, itemId: string) => `${sectionId}/${itemId}`;

/** Typographic item card: logo watermark, name, section in small caps, printed price. No food art. */
export function ItemCard({ item, sectionId, sectionName, className }: { item: MenuItem; sectionId: string; sectionName: string; className?: string }) {
  const { setOpen } = useSheet();
  return (
    <button
      type="button"
      onClick={() => setOpen(key(sectionId, item.id))}
      className={cx("group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-crust transition hover:ring-gold-400", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/logo.webp")} alt="" aria-hidden className="pointer-events-none absolute -bottom-6 -right-6 h-28 w-28 rounded-3xl opacity-[0.08]" />
      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-ink">{sectionName}</span>
      <span className="mt-2 font-display text-lg font-bold leading-tight text-choc-700">{item.name}</span>
      <span className="mt-3 flex items-end justify-between gap-2">
        <span className="text-[15px] font-semibold text-choc-700">
          {item.sizes ? item.sizes.map((s) => `${s.label} ${rupees(s.price)}`).join(" · ") : rupees(item.price!)}
        </span>
        <MessageCircle className="h-5 w-5 shrink-0 text-veg opacity-70 group-hover:opacity-100" aria-hidden />
      </span>
    </button>
  );
}

/** One printed menu line: name (and note), price or ½ kg / 1 kg prices, tap to order on WhatsApp. */
export function MenuRow({ item, sectionId }: { item: MenuItem; sectionId: string }) {
  const { setOpen } = useSheet();
  return (
    <button
      type="button"
      onClick={() => setOpen(key(sectionId, item.id))}
      className="flex min-h-14 w-full items-center gap-3 border-b border-dashed border-crust py-3 text-left last:border-0 hover:bg-cream-2/60"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold text-choc-700">{item.name}</span>
        {item.note && <span className="block text-sm text-choc-500">{item.note}</span>}
      </span>
      {item.sizes ? (
        <span className="flex gap-3 text-right text-[15px] font-semibold tabular-nums text-choc-700">
          {item.sizes.map((s) => (
            <span key={s.label} className="w-16"><span className="block text-[11px] font-medium text-choc-500">{s.label}</span>{rupees(s.price)}</span>
          ))}
        </span>
      ) : (
        <span className="text-[16px] font-semibold tabular-nums text-choc-700">{rupees(item.price!)}</span>
      )}
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream-2 text-veg" aria-hidden>
        <MessageCircle className="h-5 w-5" />
      </span>
    </button>
  );
}

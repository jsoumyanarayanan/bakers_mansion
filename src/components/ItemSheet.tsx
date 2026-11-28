"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Minus, Plus, X } from "lucide-react";
import { cakeExtras, settings, waLink } from "@/data/menu";
import { useMenu } from "@/lib/menu-context";
import { useSheet } from "@/lib/sheet";
import { asset, rupees, cx } from "@/lib/format";

/** Tap any item: choose size and quantity, then send the order line on WhatsApp. No cart. */
export default function ItemSheet() {
  const { open, setOpen } = useSheet();
  const { menu } = useMenu();
  const [sectionId, itemId] = open ? open.split("/") : [];
  const section = menu.find((s) => s.id === sectionId);
  const item = section?.items.find((i) => i.id === itemId);
  const isCake = sectionId === "cakes";

  const [size, setSize] = useState(0);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    setSize(0);
    setQty(1);
    setNote("");
  }, [open]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [item, setOpen]);

  const price = item ? (item.sizes ? item.sizes[size].price : item.price!) : 0;
  const line = item ? `${qty} × ${section && !item.name.toLowerCase().includes(section.name.toLowerCase().split(" ")[0]) ? `${section.name}: ` : ""}${item.name}${item.sizes ? ` (${item.sizes[size].label})` : ""}${item.note ? ` [${item.note}]` : ""} at ${rupees(price)} each` : "";
  const message = `Hi Baker's Mansion, I would like to order:\n${line}${note.trim() ? `\nNote: ${note.trim()}` : ""}\n\nMy name and address:`;

  return (
    <AnimatePresence>
      {item && section && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-choc-950/60" aria-label="Close" onClick={() => setOpen(null)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.name}
            className="relative flex max-h-[min(88dvh,720px)] w-full flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl sm:max-w-md sm:rounded-3xl"
            initial={{ y: 60, opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            {/* header: never scrolls */}
            <div className="relative shrink-0 border-b border-crust bg-white px-5 pb-4 pt-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/logo.webp")} alt="" aria-hidden className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-3xl opacity-[0.08]" />
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-ink">{section.name}</p>
              <h2 className="mt-1 pr-12 font-display text-2xl font-extrabold leading-tight text-choc-700">{item.name}</h2>
              {item.note && <p className="text-sm text-choc-500">{item.note}</p>}
              <p className="mt-1 text-lg font-bold text-choc-700">{rupees(price)}</p>
              <button type="button" onClick={() => setOpen(null)} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-cream-2 text-choc-700" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* body: the only part that scrolls */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              {item.sizes && (
                <fieldset>
                  <legend className="font-display text-base font-bold text-choc-700">Size</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {item.sizes.map((s, k) => (
                      <label key={s.label} className={cx("flex min-h-14 cursor-pointer flex-col justify-center rounded-xl border-2 bg-white px-3", size === k ? "border-gold-400 shadow-glow" : "border-crust")}>
                        <input type="radio" className="sr-only" name="size" checked={size === k} onChange={() => setSize(k)} />
                        <span className="font-semibold text-choc-700">{s.label}</span>
                        <span className="text-sm text-choc-600">{rupees(s.price)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {isCake && (
                <div className="mt-4 rounded-xl bg-white p-3 text-sm text-choc-600 ring-1 ring-crust">
                  <p className="font-semibold text-choc-700">Extras (ask in your message)</p>
                  <ul className="mt-1 space-y-0.5">
                    {cakeExtras.map((e) => (
                      <li key={e.id}>{e.name}: {e.price}</li>
                    ))}
                  </ul>
                  <p className="mt-2">Advance notice: {settings.cakeNotice}</p>
                </div>
              )}
              <label className="mt-4 block">
                <span className="font-display text-base font-bold text-choc-700">Note for the shop</span>
                <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} placeholder={isCake ? "Eggless, message on cake, date..." : "Less spicy, extra cheese..."} className="mt-2 h-12 w-full rounded-xl border border-crust bg-white px-3 text-[16px] outline-none focus:border-gold-400" />
              </label>
            </div>

            {/* action row: always visible above the safe area */}
            <div className="flex shrink-0 items-center gap-3 border-t border-crust bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <div className="flex h-12 items-center rounded-xl border border-crust">
                <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer"><Minus className="h-4 w-4" /></button>
                <span className="w-6 text-center font-bold" aria-live="polite">{qty}</span>
                <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="More"><Plus className="h-4 w-4" /></button>
              </div>
              <a href={waLink(message)} target="_blank" rel="noreferrer" className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-choc-900 font-bold text-cream">
                <MessageCircle className="h-5 w-5 text-gold-400" /> Order on WhatsApp
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

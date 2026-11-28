"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Minus, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { addonGroupById, categoryById, itemById } from "@/data/menu";
import { useStore } from "@/lib/store";
import { availability, unitPrice } from "@/lib/pricing";
import { rupees, cx } from "@/lib/format";
import ItemArt from "./ItemArt";
import { DietMark, Rating, Tag } from "./Bits";

/** Bottom sheet on phones, centred dialog on desktop. Variants, add-ons, message on cake, quantity. */
export default function ItemSheet() {
  const { sheetItem, openItem, add } = useStore();
  const item = sheetItem ? itemById(sheetItem) : undefined;

  const [variantId, setVariantId] = useState<string | undefined>();
  const [picked, setPicked] = useState<Record<string, string | true>>({});
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setVariantId(item?.variants?.[0]?.id);
    setPicked({});
    setQty(1);
    setNotes("");
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openItem(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [item, openItem]);

  const groups = useMemo(() => (item?.addonGroupIds ?? []).map(addonGroupById).filter(Boolean) as NonNullable<ReturnType<typeof addonGroupById>>[], [item]);
  const addons = Object.entries(picked).map(([id, v]) => ({ id, text: typeof v === "string" ? v : undefined }));
  const unit = item ? unitPrice(item, variantId, addons) : 0;
  const missing = groups.find((g) => g.minSelect > 0 && !g.addons.some((a) => picked[a.id]));
  const pairs = (item?.pairIds ?? []).map(itemById).filter(Boolean).slice(0, 3);
  const av = item ? availability(item) : null;
  const blocked = av && (av.state === "soldout" || av.state === "later");

  const toggle = (gid: string, aid: string, isText?: boolean) => {
    const g = addonGroupById(gid)!;
    setPicked((p) => {
      const n = { ...p };
      if (n[aid] !== undefined) delete n[aid];
      else {
        if (g.maxSelect === 1) g.addons.forEach((a) => delete n[a.id]);
        else if (g.addons.filter((a) => n[a.id] !== undefined).length >= g.maxSelect) return p;
        n[aid] = isText ? "" : true;
      }
      return n;
    });
  };

  const submit = () => {
    if (!item || missing) return;
    add({ itemId: item.id, variantId, qty, addons, notes: notes.trim() || undefined });
    toast.success(`${qty} × ${item.name} added`, { duration: 1500 });
    openItem(null);
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" aria-label="Close" onClick={() => openItem(null)} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={item.name}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl sm:max-w-lg sm:rounded-3xl"
            initial={{ y: 60, opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => i.offset.y > 120 && openItem(null)}
          >
            <div className="relative">
              <ItemArt item={item} size="lg" rounded="rounded-none" className="aspect-[16/10] w-full" />
              <span className="absolute left-1/2 top-2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/70 sm:hidden" aria-hidden />
              <button type="button" onClick={() => openItem(null)} className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-4">
              <div className="flex items-center gap-2">
                <DietMark diet={item.diet} />
                {item.tags?.map((t) => <Tag key={t} tag={t} />)}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-choc-700">{item.name}</h2>
              <div className="mt-1 flex items-center gap-3">
                <Rating value={item.rating} count={item.ratingCount} />
                <span className="text-xs text-choc-500">{categoryById(item.categoryId)?.name}</span>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-choc-600">{item.description}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-choc-500">
                {item.serves && <span>{item.serves}</span>}
                {item.shelfLife && <span>{item.shelfLife}</span>}
                {item.allergens?.length ? <span>Contains {item.allergens.join(", ")}</span> : null}
                {item.preorderHours ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-choc-600">
                    <Clock className="h-3.5 w-3.5" /> Order {item.preorderHours} h ahead · paid in full online
                  </span>
                ) : null}
              </div>
              {av?.text && <p className={cx("mt-2 text-sm font-semibold", av.low ? "text-toast" : "text-nonveg")}>{av.text}</p>}

              {item.variants?.length ? (
                <fieldset className="mt-5">
                  <legend className="font-display text-base font-bold text-choc-700">Choose size</legend>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {item.variants.map((v) => (
                      <label key={v.id} className={cx("cursor-pointer rounded-xl border-2 bg-white px-3 py-2.5 text-sm transition", variantId === v.id ? "border-gold-400 shadow-glow" : "border-crust")}>
                        <input type="radio" className="sr-only" name="variant" checked={variantId === v.id} onChange={() => setVariantId(v.id)} />
                        <span className="block font-semibold text-choc-700">{v.name}</span>
                        <span className="text-choc-500">{rupees(v.price)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {groups.map((g) => (
                <fieldset key={g.id} className="mt-5">
                  <legend className="flex w-full items-baseline justify-between font-display text-base font-bold text-choc-700">
                    {g.name}
                    <span className="font-sans text-xs font-normal text-choc-500">{g.minSelect ? "Required, pick 1" : `Optional, up to ${g.maxSelect}`}</span>
                  </legend>
                  <div className="mt-2 divide-y divide-crust rounded-xl border border-crust bg-white">
                    {g.addons.map((a) => {
                      const on = picked[a.id] !== undefined;
                      return (
                        <div key={a.id} className="px-3">
                          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2">
                            <span className="flex items-center gap-3">
                              <input
                                type={g.maxSelect === 1 ? "radio" : "checkbox"}
                                name={g.id}
                                checked={on}
                                onChange={() => toggle(g.id, a.id, a.isText)}
                                className="h-5 w-5 accent-[#e3a200]"
                              />
                              <span className="text-[15px] text-choc-700">{a.name}</span>
                            </span>
                            <span className="text-sm text-choc-500">{a.price ? "+" + rupees(a.price) : "Free"}</span>
                          </label>
                          {a.isText && on && (
                            <input
                              autoFocus
                              maxLength={40}
                              value={String(picked[a.id] || "")}
                              onChange={(e) => setPicked((p) => ({ ...p, [a.id]: e.target.value }))}
                              placeholder={a.placeholder}
                              className="mb-3 w-full rounded-lg border border-crust bg-cream px-3 py-2.5 text-[16px] outline-none focus:border-gold-400"
                              aria-label={a.name}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              <label className="mt-5 block">
                <span className="font-display text-base font-bold text-choc-700">Cooking instructions</span>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={120} placeholder="Less spicy, no onion..." className="mt-2 w-full rounded-xl border border-crust bg-white px-3 py-3 text-[16px] outline-none focus:border-gold-400" />
              </label>

              {pairs.length > 0 && (
                <div className="mt-6">
                  <p className="font-display text-base font-bold text-choc-700">Goes well with</p>
                  <div className="no-scrollbar mt-2 flex gap-3 overflow-x-auto pb-1">
                    {pairs.map((p) => (
                      <button key={p!.id} type="button" onClick={() => openItem(p!.id)} className="w-28 shrink-0 text-left">
                        <ItemArt item={p!} size="sm" className="aspect-square w-full" rounded="rounded-xl" />
                        <p className="mt-1 line-clamp-1 text-sm font-semibold text-choc-700">{p!.name}</p>
                        <p className="text-xs text-choc-500">{rupees(p!.variants?.[0]?.price ?? p!.price)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-crust bg-white px-5 py-3 pb-safe">
              <div className="flex h-12 items-center rounded-xl border border-crust">
                <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-bold" aria-live="polite">{qty}</span>
                <button type="button" className="grid h-full w-11 place-items-center" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="More">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                type="button"
                disabled={!!blocked || !!missing}
                onClick={submit}
                className="h-12 flex-1 rounded-xl bg-gold-400 font-bold text-choc-900 shadow-card transition active:scale-[0.98] disabled:bg-crust disabled:text-choc-500"
              >
                {blocked ? av!.text : missing ? `Choose ${missing.name.toLowerCase()}` : `Add item · ${rupees(unit * qty)}`}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


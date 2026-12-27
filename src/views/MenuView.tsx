"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bike, Clock, Leaf, MapPin, Search, X } from "lucide-react";
import { PageShell, StatusPill } from "@/components/Chrome";
import { MenuRow } from "@/components/Menu";
import SectionPhoto from "@/components/SectionPhoto";
import { cakeExtras, settings } from "@/data/menu";
import { useMenu } from "@/lib/menu-context";
import { cx } from "@/lib/format";

export default function MenuView() {
  const { menu } = useMenu();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(menu[0]?.id);
  const tabsRef = useRef<HTMLDivElement>(null);
  const d = settings.delivery;

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return menu.map((s) => ({ ...s, items: n ? s.items.filter((i) => i.name.toLowerCase().includes(n)) : s.items })).filter((s) => s.items.length);
  }, [q, menu]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => {
        const top = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-140px 0px -60% 0px" },
    );
    shown.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [shown]);

  useEffect(() => {
    const el = tabsRef.current?.querySelector(`[data-tab="${active}"]`) as HTMLElement | null;
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [active]);

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 136, behavior: "smooth" });
  };

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-5">
        <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-crust">
          <h1 className="font-display text-3xl font-extrabold text-choc-700">Menu</h1>
          <p className="mt-1 flex items-center gap-2 font-semibold text-veg"><Leaf className="h-4 w-4" /> Pure vegetarian</p>
          <div className="mt-3"><StatusPill /></div>
          <div className="mt-4 grid gap-2 text-sm text-choc-600 sm:grid-cols-2">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-gold-ink" /> Mappedu, Tambaram · Aalapakkam, New Perungalathur</p>
            <p className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-gold-ink" /> 11 am to 9 pm, all 7 days</p>
            <p className="flex items-center gap-2 sm:col-span-2"><Bike className="h-4 w-4 shrink-0 text-gold-ink" /> Our own riders within {d.radiusKm} km · free above ₹{d.freeAbove} · minimum order ₹{d.minOrder}</p>
          </div>
          <p className="mt-3 text-sm text-choc-500">Tap any item to send your order on WhatsApp.</p>
        </div>
      </section>

      <div className="sticky top-16 z-20 mt-4 border-b border-crust bg-cream/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4">
          <label className="relative mt-3 block">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-choc-500" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu" inputMode="search" aria-label="Search the menu" className="h-12 w-full rounded-xl border border-crust bg-white pl-10 pr-11 text-[16px] outline-none focus:border-gold-400" />
            {q && (
              <button type="button" onClick={() => setQ("")} className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center" aria-label="Clear search"><X className="h-4 w-4" /></button>
            )}
          </label>
          {shown.length > 1 && (
            <div ref={tabsRef} className="no-scrollbar fade-right -mx-4 mt-1 flex gap-1 overflow-x-auto px-4 pr-10" role="tablist" aria-label="Menu sections">
              {shown.map((s) => (
                <button
                  key={s.id}
                  data-tab={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active === s.id}
                  onClick={() => jump(s.id)}
                  className={cx("relative h-11 shrink-0 px-3 text-sm font-semibold", active === s.id ? "text-choc-700" : "text-choc-500")}
                >
                  {s.name}
                  {active === s.id && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-gold-400" />}
                </button>
              ))}
            </div>
          )}
          {shown.length <= 1 && <div className="h-3" />}
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4">
        {!shown.length && (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-bold text-choc-700">Nothing matches &ldquo;{q}&rdquo;</p>
            <button type="button" onClick={() => setQ("")} className="mt-4 h-11 rounded-xl bg-gold-400 px-5 font-bold text-choc-900">Clear search</button>
          </div>
        )}
        {shown.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-36 pt-7" aria-labelledby={`h-${s.id}`}>
            <SectionPhoto sectionId={s.id} ratio={21 / 9} maxWidth={2560} sizes="(min-width:768px) 736px, calc(100vw - 2rem)" className="mb-3 rounded-2xl ring-1 ring-crust" />
            <h2 id={`h-${s.id}`} className="font-display text-2xl font-extrabold text-choc-700">
              {s.name} <span className="font-sans text-sm font-medium text-choc-500">({s.items.length})</span>
            </h2>
            {s.blurb && <p className="text-sm text-choc-600">{s.blurb}</p>}
            <div className="mt-1">
              {s.items.map((i, k) => (
                <div key={i.id}>
                  {i.group && i.group !== s.items[k - 1]?.group && <h3 className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-gold-ink">{i.group}</h3>}
                  <MenuRow item={i} sectionId={s.id} />
                </div>
              ))}
            </div>
            {s.id === "cakes" && !q && (
              <div className="mt-3 rounded-2xl bg-white p-4 text-sm text-choc-600 shadow-card ring-1 ring-crust">
                <p className="font-display text-base font-bold text-choc-700">Cake extras</p>
                <ul className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                  {cakeExtras.map((e) => <li key={e.id}><span className="font-semibold text-choc-700">{e.name}</span>: {e.price}</li>)}
                </ul>
                <p className="mt-2">Custom cakes need advance notice: {settings.cakeNotice}.</p>
              </div>
            )}
          </section>
        ))}
        <div className="h-10" />
      </div>
    </PageShell>
  );
}

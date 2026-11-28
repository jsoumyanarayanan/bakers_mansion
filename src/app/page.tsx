"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Info, ShoppingBag, Star, Clock, Flame } from "lucide-react";
import { banners, categories, itemById, items, offers } from "@/data/menu";
import { PageShell, StatusPill } from "@/components/Chrome";
import { PosterCard, RankCard } from "@/components/PosterCard";
import Row from "@/components/Row";
import ItemArt from "@/components/ItemArt";
import { DietMark } from "@/components/Bits";
import { useStore } from "@/lib/store";
import { rupees } from "@/lib/format";
import { istMinutes } from "@/lib/time";

function Hero() {
  const { openItem } = useStore();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % banners.length), 7000);
    return () => clearInterval(t);
  }, []);
  const b = banners[i];
  const item = itemById(b.itemId)!;

  return (
    <section className="kitchen-light relative isolate overflow-hidden" aria-roledescription="carousel" aria-label="Featured">
      <AnimatePresence mode="wait">
        <motion.div key={b.id} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="absolute inset-0 -z-10">
          <div className="absolute inset-0" style={{ background: `radial-gradient(90% 60% at 50% 22%, ${item.art.from} 0%, ${item.art.to} 45%, #120904 85%)` }} />
          <div className="absolute inset-0 sm:hidden" style={{ background: "radial-gradient(60% 35% at 50% 26%, rgba(255,231,163,.55), transparent 70%)" }} />
          <span aria-hidden className="absolute left-1/2 top-[13%] -translate-x-1/2 select-none text-[9.5rem] leading-none drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)] sm:left-auto sm:right-[8%] sm:top-1/2 sm:-translate-y-1/2 sm:translate-x-0 sm:text-[17rem]">
            {item.art.emoji}
          </span>
          <div className="absolute inset-0 bg-gradient-to-t from-choc-950 via-choc-950/70 to-transparent sm:via-choc-950/30" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-choc-950 via-choc-950/70 to-transparent sm:block" />
          <div className="grain absolute inset-0 opacity-25" />
        </motion.div>
      </AnimatePresence>

      <div className="mx-auto flex min-h-[86svh] max-w-7xl flex-col justify-end px-4 pb-14 pt-28 sm:min-h-[78vh] sm:justify-center sm:px-8 sm:pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={b.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5 }} className="max-w-xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-gold-300">
              <Flame className="h-4 w-4" aria-hidden /> Baker&apos;s Mansion special
            </p>
            <h1 className="mt-3 font-display text-5xl font-extrabold leading-[0.95] text-gold-leaf drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] sm:text-7xl">{b.title}</h1>
            <p className="mt-3 text-lg text-white/85 sm:text-xl">{b.subtitle}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
              <span className="inline-flex items-center gap-1 font-semibold text-veg brightness-150"><Star className="h-4 w-4 fill-current" />{item.rating?.toFixed(1)}</span>
              <span className="inline-flex items-center gap-1.5"><DietMark diet={item.diet} className="h-3.5 w-3.5" />{item.name}</span>
              <span>{rupees(item.variants?.[0]?.price ?? item.price)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" />{item.preorderHours ? `${item.preorderHours} h pre-order` : `${item.prepMinutes + 20} to ${item.prepMinutes + 30} min`}</span>
            </div>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => openItem(item.id)} className="inline-flex h-12 items-center gap-2 rounded-lg bg-gold-400 px-6 text-base font-bold text-choc-900 shadow-glow transition hover:bg-gold-300 active:scale-95">
                <ShoppingBag className="h-5 w-5" /> Order now
              </button>
              <Link href={b.href} className="inline-flex h-12 items-center gap-2 rounded-lg bg-white/20 px-6 text-base font-bold text-white backdrop-blur transition hover:bg-white/30">
                <Info className="h-5 w-5" /> More info
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex items-center gap-4">
          <div className="flex gap-2" role="tablist" aria-label="Featured slides">
            {banners.map((x, k) => (
              <button key={x.id} type="button" role="tab" aria-selected={k === i} aria-label={x.title} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-gold-400" : "w-4 bg-white/35"}`} />
            ))}
          </div>
          <span className="md:hidden"><StatusPill dark /></span>
        </div>
      </div>
    </section>
  );
}

function CategoryTiles() {
  return (
    <section className="px-4 pt-6 sm:px-8" aria-label="Browse by category">
      <h2 className="font-display text-xl font-bold text-white sm:text-2xl">What are you craving?</h2>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {categories.map((c) => (
          <Link key={c.id} href={c.id === "chaat" ? "/chaat/" : c.id === "desserts" || c.id === "cakes" ? `/desserts/#${c.id}` : `/menu/#${c.id}`} className="group w-20 shrink-0 text-center sm:w-24">
            <ItemArt item={{ name: c.name, art: c.art }} size="sm" rounded="rounded-full" className="mx-auto aspect-square w-full ring-2 ring-gold-400/30 transition group-hover:ring-gold-400" />
            <span className="mt-2 block text-xs font-medium leading-tight text-white/85">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function OfferStrip() {
  return (
    <section className="px-4 py-4 sm:px-8" aria-label="Offers">
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {offers.slice(0, 4).map((o) => (
          <Link key={o.id} href="/offers/" className="relative w-[78vw] max-w-sm shrink-0 snap-start overflow-hidden rounded-2xl border border-gold-400/30 bg-gradient-to-br from-choc-800 to-choc-950 p-4">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold-400/20 blur-xl" />
            <p className="font-display text-lg font-bold text-gold-300">{o.title}</p>
            <p className="mt-1 text-sm text-white/70">{o.description}</p>
            {o.code && <p className="mt-3 inline-block rounded-md border border-dashed border-gold-400 px-2 py-1 text-xs font-bold tracking-widest text-gold-200">{o.code}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  const { orders } = useStore();
  const [chaatOpen, setChaatOpen] = useState(true);
  useEffect(() => {
    const m = istMinutes();
    setChaatOpen(m >= 16 * 60 && m < 21 * 60);
  }, []);

  const top10 = useMemo(() => [...items].sort((a, b) => (b.soldThisWeek ?? 0) - (a.soldThisWeek ?? 0)).slice(0, 10), []);
  const byCat = (id: string) => items.filter((i) => i.categoryId === id);
  const reorder = useMemo(() => {
    const ids = Array.from(new Set(orders.flatMap((o) => o.quote.lines.map((l) => l.itemId))));
    return ids.map(itemById).filter(Boolean).slice(0, 10);
  }, [orders]);

  return (
    <PageShell dark>
      <Hero />
      <div className="relative z-10 -mt-10 sm:-mt-16">
        <CategoryTiles />
        {reorder.length > 0 && (
          <Row title="Order again" sub="From your recent orders">
            {reorder.map((it) => <PosterCard key={it!.id} item={it!} />)}
          </Row>
        )}
        <Row title="Top 10 in Selaiyur this week" sub="Most ordered from the shop">
          {top10.map((it, k) => <RankCard key={it.id} item={it} rank={k + 1} />)}
        </Row>
        <OfferStrip />
        <Row title="Fresh from the oven" sub="Puffs, buns and breads">
          {byCat("bakes").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Chaat Corner" sub={chaatOpen ? "Open now till 9 pm" : "Opens at 4 pm · pre-order a slot"} id="chaat">
          {byCat("chaat").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Desserts" sub="Brownies, jars and pastries">
          {byCat("desserts").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Celebration cakes" sub="Order 24 hours ahead · eggless on request">
          {byCat("cakes").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Fries & snacks" sub="Golden, crisp, loaded">
          {byCat("fries").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Burgers, rolls & sandwiches">
          {byCat("burgers").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Chinese & biryani">
          {byCat("meals").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>
        <Row title="Shakes & beverages">
          {byCat("drinks").map((it) => <PosterCard key={it.id} item={it} />)}
        </Row>

        <section className="mx-4 mt-6 rounded-3xl border border-gold-400/25 bg-gradient-to-br from-choc-800 to-choc-950 p-6 text-center sm:mx-8 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold-300">Order direct, zero commission</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-gold-leaf sm:text-4xl">The whole menu, straight from our kitchen</h2>
          <p className="mx-auto mt-2 max-w-xl text-white/70">Delivered by our own riders around Selaiyur. Pay by UPI when you order, or scan the QR when it arrives.</p>
          <Link href="/menu/" className="mt-5 inline-flex h-12 items-center rounded-lg bg-gold-400 px-8 font-bold text-choc-900 hover:bg-gold-300">See the full menu</Link>
        </section>
      </div>
    </PageShell>
  );
}

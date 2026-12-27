"use client";

import Link from "next/link";
import SectionPhoto from "@/components/SectionPhoto";
import { ArrowRight, Cake, MessageCircle, Navigation, Phone } from "lucide-react";
import { Logo, PageShell, StatusPill } from "@/components/Chrome";
import Branches from "@/components/Branches";
import { ORDER_TEXT, PHONE_MAIN, cakeExtras, fromPrice, settings, waLink } from "@/data/menu";
import { useMenu } from "@/lib/menu-context";
import { rupees } from "@/lib/format";

const heroBtn = "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-bold transition active:scale-[0.98]";

function Hero() {
  return (
    <section className="kitchen-light grain" aria-label="Baker's Mansion">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-12 pt-10 text-center sm:px-8 sm:pb-16 sm:pt-14">
        <Logo size={120} className="shadow-glow sm:h-[140px] sm:w-[140px]" />
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-gold-300 sm:tracking-[0.3em]">
          {settings.coverLine} · Serving since {settings.since}
        </p>
        <h1 className="mt-2 font-display text-5xl font-extrabold leading-[0.95] text-gold-leaf sm:text-7xl">Baker&apos;s Mansion</h1>
        <p className="mt-2 text-lg italic text-gold-200 sm:text-xl">{settings.promise}</p>
        <p className="mt-3 max-w-xl text-[15px] text-cream/85 sm:text-base">
          Chaat, sandwiches, fries, pizza, ice cream and celebration cakes. Two branches in Tambaram and New Perungalathur.
        </p>
        <div className="mt-4"><StatusPill dark /></div>
        <div className="mt-6 grid w-full max-w-xl grid-cols-2 gap-2 sm:grid-cols-4">
          <a href={PHONE_MAIN.tel} className={`${heroBtn} bg-cream text-choc-900`}><Phone className="h-5 w-5" /> Call</a>
          <a href={waLink()} target="_blank" rel="noreferrer" className={`${heroBtn} bg-white/10 text-cream ring-1 ring-white/25`}><MessageCircle className="h-5 w-5" /> WhatsApp</a>
          <a href={waLink(ORDER_TEXT)} target="_blank" rel="noreferrer" className={`${heroBtn} col-span-2 bg-gold-400 text-choc-900 sm:col-span-1`}><MessageCircle className="h-5 w-5" /> Order on WhatsApp</a>
          <a href="#branches" className={`${heroBtn} col-span-2 bg-white/10 text-cream ring-1 ring-white/25 sm:col-span-1`}><Navigation className="h-5 w-5" /> Directions</a>
        </div>
      </div>
    </section>
  );
}

function MenuPreview() {
  const { menu } = useMenu();
  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-8" aria-labelledby="menu-h">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 id="menu-h" className="font-display text-2xl font-extrabold text-choc-700 sm:text-3xl">Our menu</h2>
          <p className="text-choc-600">Pure vegetarian. Prices as printed in the shop. Tap any item to order on WhatsApp.</p>
        </div>
        <Link href="/menu/" className="hidden h-11 items-center gap-1 rounded-xl px-3 font-bold text-toast-ink hover:bg-cream-2 sm:inline-flex">Full menu <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {menu.map((s) => (
          <Link key={s.id} href={`/menu/#${s.id}`} className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-crust transition hover:ring-gold-400">
            <SectionPhoto sectionId={s.id} ratio={4 / 3} maxWidth={1280} sizes="(min-width:1024px) 280px, (min-width:640px) 33vw, 50vw" className="transition duration-500 group-hover:scale-[1.03]" />
            <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
              <span className="font-display text-base font-bold leading-tight text-choc-700 sm:text-lg">{s.name}</span>
              <span className="mt-1 text-sm text-choc-600">
                {s.items.length} items · from {rupees(Math.min(...s.items.map(fromPrice)))}
              </span>
            </div>
          </Link>
        ))}
      </div>
      <Link href="/menu/" className="mt-5 flex h-12 items-center justify-center rounded-xl bg-choc-900 font-bold text-cream sm:hidden">See the full menu</Link>
    </section>
  );
}

function CakeBand() {
  const { menu } = useMenu();
  const cakes = menu.find((s) => s.id === "cakes");
  const from = cakes ? Math.min(...cakes.items.map((i) => i.sizes![0].price)) : 0;
  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
      <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-crust sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-cream-2"><Cake className="h-6 w-6 text-gold-ink" /></span>
          <div>
            <h2 className="font-display text-2xl font-extrabold text-choc-700">Fresh cream cakes</h2>
            <p className="text-choc-600">
              {cakes?.items.length} flavours in ½ kg and 1 kg{from ? `, from ${rupees(from)}` : ""}. Custom designs on request. Advance notice: {settings.cakeNotice}.
            </p>
          </div>
        </div>
        <ul className="mt-4 grid gap-x-6 gap-y-1 text-sm text-choc-600 sm:grid-cols-2">
          {cakeExtras.map((e) => (
            <li key={e.id}><span className="font-semibold text-choc-700">{e.name}</span>: {e.price}</li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/custom-cake/" className="inline-flex h-12 items-center rounded-xl bg-gold-400 px-5 font-bold text-choc-900">Request a custom cake</Link>
          <Link href="/menu/#cakes" className="inline-flex h-12 items-center rounded-xl border border-crust px-5 font-bold text-choc-700">See all cake prices</Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <PageShell>
      <Hero />
      <Branches />
      <MenuPreview />
      <CakeBand />
    </PageShell>
  );
}

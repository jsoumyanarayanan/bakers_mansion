"use client";

import Link from "next/link";
import { Copy, Clock } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Chrome";
import { offers } from "@/data/menu";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/format";

const TONE = {
  gold: "from-gold-400 to-toast text-choc-900",
  choc: "from-choc-700 to-choc-950 text-white",
  toast: "from-toast to-[#a33c0b] text-white",
};

export default function OffersPage() {
  const { setCoupon } = useStore();
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 pt-5">
        <h1 className="font-display text-3xl font-extrabold">Offers</h1>
        <p className="text-choc-500">Automatic deals apply by themselves. Codes go in at the cart.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {offers.map((o) => (
            <article key={o.id} className={cx("relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-card", TONE[o.tone])}>
              <div className="grain absolute inset-0 opacity-30" />
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
              <div className="relative">
                <p className="font-display text-2xl font-extrabold leading-tight">{o.title}</p>
                <p className="mt-1 text-sm opacity-85">{o.description}</p>
                {o.startTime && <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold opacity-90"><Clock className="h-3.5 w-3.5" /> {o.startTime} to {o.endTime}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {o.code ? (
                    <>
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(o.code!); setCoupon(o.code!); toast.success(`${o.code} copied and added to your cart`); }} className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-dashed border-current px-3 font-bold tracking-widest">
                        {o.code} <Copy className="h-4 w-4" />
                      </button>
                      {o.firstOrderOnly && <span className="text-xs font-semibold opacity-80">First order only</span>}
                    </>
                  ) : (
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">Applied automatically</span>
                  )}
                  <Link href={o.categoryIds?.includes("chaat") ? "/chaat/" : o.categoryIds?.includes("cakes") || o.itemIds?.length ? "/desserts/" : "/menu/"} className="ml-auto text-sm font-bold underline-offset-4 hover:underline">Shop this offer →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs text-choc-500">Sample offers for the preview. The shop sets real offers, dates and limits from the admin.</p>
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

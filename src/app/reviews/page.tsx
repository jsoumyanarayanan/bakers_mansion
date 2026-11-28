"use client";

import { Star, MessageSquareQuote } from "lucide-react";
import { PageShell } from "@/components/Chrome";

/** Layout preview. Real Google reviews (picked by the owner) and verified-order reviews fill these cards after setup. */
export default function Reviews() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 pt-5">
        <h1 className="font-display text-3xl font-extrabold">Reviews</h1>
        <div className="mt-4 flex items-center gap-5 rounded-3xl bg-white p-5 shadow-card ring-1 ring-crust">
          <div className="text-center">
            <p className="font-display text-5xl font-extrabold text-choc-700">–</p>
            <div className="flex text-gold-400">{[1, 2, 3, 4, 5].map((n) => <Star key={n} className="h-4 w-4 fill-current" />)}</div>
          </div>
          <div className="text-sm text-choc-600">
            <p className="font-semibold">Google rating appears here</p>
            <p>Synced once a day from the Baker&apos;s Mansion Google listing. The owner chooses which reviews show as cards.</p>
            <button type="button" className="mt-2 h-10 rounded-xl bg-choc-700 px-4 text-sm font-bold text-gold-200" disabled>Read all on Google</button>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <article key={n} className="rounded-2xl border-2 border-dashed border-crust bg-white/60 p-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-crust" />
                <div className="space-y-1.5">
                  <div className="h-3 w-28 rounded bg-crust" />
                  <div className="flex text-crust">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className="h-3.5 w-3.5 fill-current" />)}</div>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-choc-500"><MessageSquareQuote className="h-4 w-4" /> Review card {n}: a real customer review goes here</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-choc-500">Preview only. No reviews are shown until real ones are connected, so nothing here is invented.</p>
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

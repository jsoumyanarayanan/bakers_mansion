"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cake, ChevronRight, LogIn, Package, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Chrome";
import { useStore } from "@/lib/store";
import { rupees } from "@/lib/format";

const STATUS: Record<string, string> = {
  AWAITING_PAYMENT: "Waiting for payment", PLACED: "Placed", CONFIRMED: "Accepted", PREPARING: "Preparing", READY: "Ready",
  OUT_FOR_DELIVERY: "On the way", DELIVERED: "Delivered", CANCELLED: "Cancelled",
};

export default function Account() {
  const { orders, add, ready } = useStore();
  const [dates, setDates] = useState({ birthday: "", anniversary: "" });
  useEffect(() => {
    try { setDates(JSON.parse(localStorage.getItem("bm.dates") || '{"birthday":"","anniversary":""}')); } catch { /* ignore */ }
  }, []);
  const reorder = (id: string) => {
    const o = orders.find((x) => x.id === id);
    o?.quote.lines.filter((l) => !l.problem).forEach((l) => add({ itemId: l.itemId, qty: l.qty, addons: l.addons.map((a) => ({ id: a.id, text: a.text })) }));
    toast.success("Added to your cart");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-xl space-y-4 px-4 pt-5">
        <h1 className="font-display text-3xl font-extrabold">Account</h1>
        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-crust">
          <p className="font-semibold">Sign in with Google to see your orders on any device</p>
          <button type="button" onClick={() => toast("Google sign-in switches on when the site is connected to Google.")} className="mt-3 inline-flex h-12 items-center gap-2 rounded-xl bg-choc-700 px-5 font-bold text-gold-200"><LogIn className="h-5 w-5" /> Continue with Google</button>
          <p className="mt-2 text-xs text-choc-500">Preview: orders below are saved on this phone only.</p>
        </div>

        <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-crust">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Cake className="h-5 w-5 text-toast" /> Birthday reminders</h2>
          <p className="text-sm text-choc-500">We&apos;ll remind you 10 days before, with a cake offer. Optional.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(["birthday", "anniversary"] as const).map((k) => (
              <label key={k} className="text-sm font-medium capitalize">{k}
                <input type="date" value={dates[k]} onChange={(e) => { const d = { ...dates, [k]: e.target.value }; setDates(d); localStorage.setItem("bm.dates", JSON.stringify(d)); }} className="mt-1 h-12 w-full rounded-xl border border-crust px-3 text-[16px]" />
              </label>
            ))}
          </div>
        </section>

        <section>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Package className="h-5 w-5 text-toast" /> Your orders</h2>
          {ready && !orders.length && <p className="mt-2 text-choc-500">No orders yet. <Link href="/menu/" className="font-semibold text-toast">Start one</Link></p>}
          <div className="mt-2 space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-crust">
                <Link href={`/order/?id=${o.id}`} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{o.ref} · {STATUS[o.status]}</p>
                    <p className="text-sm text-choc-500">{new Date(o.placedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })} · {rupees(o.quote.total)}</p>
                    <p className="mt-1 line-clamp-1 text-sm text-choc-600">{o.quote.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-choc-500" />
                </Link>
                <button type="button" onClick={() => reorder(o.id)} className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl border border-gold-400 px-3 text-sm font-bold"><RotateCcw className="h-4 w-4" /> Reorder</button>
              </div>
            ))}
          </div>
        </section>
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

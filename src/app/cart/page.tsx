"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgePercent, Minus, Plus, ShoppingBag, Tag as TagIcon, Trash2 } from "lucide-react";
import { items } from "@/data/menu";
import { PageShell } from "@/components/Chrome";
import Bill from "@/components/Bill";
import ItemArt from "@/components/ItemArt";
import AddButton from "@/components/AddButton";
import { DietMark } from "@/components/Bits";
import { useStore } from "@/lib/store";
import { availability, quote } from "@/lib/pricing";
import { rupees, cx } from "@/lib/format";

export default function CartPage() {
  const { cart, setQty, coupon, setCoupon, ready, orders } = useStore();
  const [code, setCode] = useState(coupon);
  const q = useMemo(() => quote(cart, { coupon, firstOrder: orders.length === 0 }), [cart, coupon, orders.length]);
  const cheapAdds = useMemo(
    () => items.filter((i) => !cart.some((c) => c.itemId === i.id) && availability(i).state === "ok" && !i.variants?.length && !i.addonGroupIds?.length && i.price <= 9000).slice(0, 6),
    [cart],
  );

  if (!ready) return <PageShell cartBar={false}><div className="skeleton mx-auto mt-6 h-60 max-w-xl rounded-2xl" /></PageShell>;

  if (!cart.length) {
    return (
      <PageShell cartBar={false}>
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-white shadow-card"><ShoppingBag className="h-10 w-10 text-gold-500" /></div>
          <h1 className="mt-5 font-display text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-1 text-choc-500">Fresh puffs come out of the oven every hour.</p>
          <Link href="/menu/" className="mt-6 inline-flex h-12 items-center rounded-xl bg-gold-400 px-6 font-bold text-choc-900">Browse the menu</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell cartBar={false} footer={false}>
      <div className="mx-auto max-w-xl px-4 pb-40 pt-4">
        <h1 className="font-display text-2xl font-extrabold">Your cart</h1>

        <div className="mt-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-crust">
          {q.lines.map((l) => {
            const it = items.find((i) => i.id === l.itemId)!;
            return (
              <div key={l.key} className="flex gap-3 border-b border-dashed border-crust py-3 last:border-0">
                <ItemArt item={it} size="sm" className="h-16 w-16 shrink-0 [&>span]:text-3xl" rounded="rounded-xl" dim={!!l.problem} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5"><DietMark diet={l.diet} className="h-3.5 w-3.5" /><p className="truncate font-semibold text-choc-700">{l.name}</p></div>
                  <p className="text-xs text-choc-500">{[l.variant, ...l.addons.map((a) => (a.text ? `${a.name}: "${a.text}"` : a.name))].filter(Boolean).join(" · ")}</p>
                  {l.problem ? <p className="mt-1 text-xs font-semibold text-nonveg">{l.problem}</p> : <p className="mt-1 text-sm font-semibold">{rupees(l.lineTotal)}</p>}
                </div>
                <div className="flex h-9 items-center self-center rounded-lg border border-gold-400 bg-cream">
                  <button type="button" className="grid h-full w-8 place-items-center" onClick={() => setQty(l.key, l.qty - 1)} aria-label={`Remove one ${l.name}`}>
                    {l.qty === 1 ? <Trash2 className="h-4 w-4 text-nonveg" /> : <Minus className="h-4 w-4" />}
                  </button>
                  <span className="w-5 text-center text-sm font-bold">{l.qty}</span>
                  <button type="button" className="grid h-full w-8 place-items-center" onClick={() => setQty(l.key, l.qty + 1)} aria-label={`Add one ${l.name}`}><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
          <Link href="/menu/" className="mt-2 inline-block text-sm font-semibold text-toast">+ Add more items</Link>
        </div>

        {q.addForFreeDelivery > 0 && (
          <div className="mt-4 rounded-2xl bg-choc-700 p-4 text-white">
            <p className="text-sm font-semibold">Add {rupees(q.addForFreeDelivery)} more for <span className="text-gold-300">free delivery</span></p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gold-400" style={{ width: `${Math.min(100, (q.subtotal / (q.subtotal + q.addForFreeDelivery)) * 100)}%` }} /></div>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4">
              {cheapAdds.map((i) => (
                <div key={i.id} className="w-32 shrink-0 rounded-xl bg-choc-800 p-2">
                  <ItemArt item={i} size="sm" className="aspect-[4/3] w-full [&>span]:text-4xl" rounded="rounded-lg" />
                  <p className="mt-1 line-clamp-1 text-sm font-semibold">{i.name}</p>
                  <div className="mt-1 flex items-center justify-between"><span className="text-xs text-gold-200">{rupees(i.price)}</span></div>
                  <div className="mt-1.5 flex justify-center"><AddButton item={i} size="sm" dark /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-crust">
          <p className="flex items-center gap-2 font-display text-base font-bold"><BadgePercent className="h-5 w-5 text-toast" /> Offers & coupons</p>
          {q.offerLabel && !q.couponCode && <p className="mt-2 text-sm font-semibold text-veg">Applied automatically: {q.offerLabel}</p>}
          {q.couponCode ? (
            <div className="mt-2 flex items-center justify-between rounded-xl bg-cream p-3">
              <p className="text-sm"><span className="font-bold text-veg">{q.couponCode}</span> applied · you save {rupees(q.discount)}</p>
              <button type="button" className="text-sm font-semibold text-nonveg" onClick={() => { setCoupon(""); setCode(""); }}>Remove</button>
            </div>
          ) : (
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim().toUpperCase()); }}>
              <label className="relative flex-1">
                <TagIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-choc-500" aria-hidden />
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter coupon code" aria-label="Coupon code" autoCapitalize="characters" className="h-11 w-full rounded-xl border border-crust pl-9 pr-3 text-[16px] uppercase outline-none focus:border-gold-400" />
              </label>
              <button className="h-11 rounded-xl bg-choc-700 px-4 font-bold text-gold-200">Apply</button>
            </form>
          )}
          {q.couponError && <p className="mt-2 text-sm text-nonveg">{q.couponError}</p>}
          {q.bestCoupon && (
            <button type="button" onClick={() => { setCode(q.bestCoupon!.code); setCoupon(q.bestCoupon!.code); }} className="mt-3 w-full rounded-xl border border-dashed border-gold-400 bg-cream p-3 text-left text-sm">
              Use <b>{q.bestCoupon.code}</b> and save <b>{rupees(q.bestCoupon.saves)}</b> · tap to apply
            </button>
          )}
          <Link href="/offers/" className="mt-2 inline-block text-sm font-semibold text-toast">See all offers</Link>
        </div>

        <div className="mt-4"><Bill q={q} deliveryKnown={false} /></div>
        {q.prepayOnly && <p className="mt-3 rounded-xl bg-gold-200/50 p-3 text-sm text-choc-700">Your cart has a cake, so this order is paid in full by UPI when you order.</p>}
      </div>

      <div className="fixed inset-x-0 bottom-[calc(3.5rem+var(--safe-bottom))] z-30 border-t border-crust bg-white/95 p-3 backdrop-blur sm:bottom-0">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex-1">
            <p className="text-lg font-bold">{rupees(q.total - q.deliveryFee)}</p>
            <p className="text-xs text-choc-500">{q.minOrderGap ? `Minimum order ${rupees(q.subtotal + q.minOrderGap)}` : "plus delivery"}</p>
          </div>
          <Link
            href="/checkout/"
            aria-disabled={!!q.minOrderGap || q.problems.length > 0}
            className={cx("inline-flex h-12 items-center rounded-xl px-6 font-bold shadow-card", q.minOrderGap || q.problems.length ? "pointer-events-none bg-crust text-choc-500" : "bg-gold-400 text-choc-900")}
          >
            {q.problems.length ? "Fix cart first" : q.minOrderGap ? `Add ${rupees(q.minOrderGap)} more` : "Proceed to checkout"}
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

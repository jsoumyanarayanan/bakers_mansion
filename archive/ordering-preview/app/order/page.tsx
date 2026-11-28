"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { Check, ChefHat, Bike, Home, Phone, Smartphone, Star, Wallet, PackageCheck, XCircle, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Chrome";
import { useStore } from "@/lib/store";
import { settings } from "@/data/menu";
import { rupees, cx } from "@/lib/format";
import { slotLabel } from "@/lib/time";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: { s: OrderStatus; label: string; icon: React.ElementType }[] = [
  { s: "PLACED", label: "Order placed", icon: Check },
  { s: "CONFIRMED", label: "Accepted by the shop", icon: PackageCheck },
  { s: "PREPARING", label: "Being prepared", icon: ChefHat },
  { s: "OUT_FOR_DELIVERY", label: "Out for delivery", icon: Bike },
  { s: "DELIVERED", label: "Delivered", icon: Home },
];
const ORDER: OrderStatus[] = ["AWAITING_PAYMENT", "PLACED", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"];

const upiLink = (o: Order) =>
  `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=${encodeURIComponent(settings.payeeName)}&am=${(o.quote.total / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(o.ref)}&tr=${encodeURIComponent(o.ref)}`;

function PayCard({ o }: { o: Order }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(upiLink(o), { width: 560, margin: 1, color: { dark: "#1c0e07", light: "#ffffff" } }).then(setQr);
  }, [o]);
  const apps = [
    { name: "GPay", scheme: "tez://upi/pay" },
    { name: "PhonePe", scheme: "phonepe://pay" },
    { name: "Paytm", scheme: "paytmmp://pay" },
  ];
  const q = upiLink(o).split("?")[1];
  return (
    <section className="overflow-hidden rounded-3xl bg-white shadow-card ring-2 ring-gold-400">
      <div className="kitchen-light px-5 py-4 text-white">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold-300">{o.paymentMethod === "UPI_NOW" ? "Pay to confirm your order" : "Your rider is here"}</p>
        <p className="mt-1 font-display text-3xl font-extrabold text-gold-leaf">{rupees(o.quote.total)}</p>
        <p className="text-sm text-white/75">Order {o.ref} · note is filled in for you</p>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-2">
          <a href={upiLink(o)} className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-gold-400 text-lg font-extrabold text-choc-900 shadow-card active:scale-[0.98]">
            <Smartphone className="h-5 w-5" /> Pay now with any UPI app
          </a>
          <div className="grid grid-cols-3 gap-2">
            {apps.map((a) => (
              <a key={a.name} href={`${a.scheme}?${q}`} className="grid h-11 place-items-center rounded-xl border border-crust text-sm font-semibold">{a.name}</a>
            ))}
          </div>
          <p className="text-xs text-choc-500">Paying from another phone? Scan the QR. The shop marks your order paid as soon as it shows in their UPI app.</p>
        </div>
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt={`UPI QR code for ${rupees(o.quote.total)}, order ${o.ref}`} className="mx-auto w-56 rounded-xl ring-1 ring-crust sm:w-52" />
        ) : (
          <div className="skeleton mx-auto h-52 w-52 rounded-xl" />
        )}
      </div>
    </section>
  );
}

function OrderView() {
  const id = useSearchParams().get("id");
  const { orders, saveOrder, ready } = useStore();
  const o = orders.find((x) => x.id === id);
  const [rating, setRating] = useState(0);

  if (!ready) return <div className="skeleton mx-auto mt-6 h-80 max-w-xl rounded-2xl" />;
  if (!o) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="font-display text-2xl font-bold">Order not found on this device</p>
        <Link href="/account/" className="mt-4 inline-block rounded-xl bg-gold-400 px-5 py-3 font-bold text-choc-900">My orders</Link>
      </div>
    );
  }

  const update = (patch: Partial<Order>, status?: OrderStatus) => {
    const next: Order = { ...o, ...patch };
    if (status) { next.status = status; next.history = [...o.history, { status, at: new Date().toISOString() }]; }
    saveOrder(next);
  };
  const idx = ORDER.indexOf(o.status);
  const showPay = !o.paid && o.status !== "CANCELLED" && (o.paymentMethod === "UPI_NOW" || (o.paymentMethod === "UPI_ON_DELIVERY" && o.arrived));
  const cancelled = o.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pb-32 pt-4">
      <div>
        <p className="text-sm text-choc-500">Order {o.ref}</p>
        <h1 className="font-display text-3xl font-extrabold">
          {cancelled ? "Order cancelled" : o.status === "AWAITING_PAYMENT" ? "Waiting for payment" : o.status === "DELIVERED" ? "Delivered. Enjoy!" : "Thanks, it's on its way"}
        </h1>
        <p className="text-choc-600">
          {o.scheduledFor ? `Scheduled for ${slotLabel(o.scheduledFor)}` : !cancelled && o.status !== "DELIVERED" ? `Arriving in about ${o.quote.eta.min} to ${o.quote.eta.max} min` : ""}
        </p>
      </div>

      {showPay && <PayCard o={o} />}
      {o.status === "AWAITING_PAYMENT" && <p className="text-center text-sm text-choc-500">Unpaid orders are cancelled after {settings.payTimeoutMin} minutes.</p>}

      {!cancelled ? (
        <ol className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-crust" aria-label="Order progress">
          {STEPS.map((st, k) => {
            const done = idx >= ORDER.indexOf(st.s) && o.status !== "AWAITING_PAYMENT";
            const current = done && (k === STEPS.length - 1 || idx < ORDER.indexOf(STEPS[k + 1].s));
            const at = o.history.find((h) => h.status === st.s)?.at;
            return (
              <li key={st.s} className="relative flex gap-4 pb-6 last:pb-0">
                {k < STEPS.length - 1 && <span className={cx("absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5", done ? "bg-gold-400" : "bg-crust")} />}
                <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full", done ? "bg-gold-400 text-choc-900" : "bg-cream text-choc-500 ring-1 ring-crust", current && "ring-4 ring-gold-400/30")}>
                  <st.icon className="h-5 w-5" />
                </span>
                <div className="pt-2">
                  <p className={cx("font-semibold", done ? "text-choc-700" : "text-choc-500")}>{st.label}</p>
                  {at && <p className="text-xs text-choc-500">{new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>}
                  {st.s === "OUT_FOR_DELIVERY" && current && <p className="text-sm text-choc-600">Rider: Karthik (sample) · <a className="font-semibold text-toast" href="tel:+910000000000">Call</a></p>}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="flex items-center gap-2 rounded-2xl bg-white p-4 text-nonveg shadow-card"><XCircle className="h-5 w-5" /> This order was cancelled.</p>
      )}

      {o.status === "DELIVERED" && (
        <section className="rounded-2xl bg-white p-5 text-center shadow-card ring-1 ring-crust">
          <p className="font-display text-lg font-bold">How was your order?</p>
          <div className="mt-2 flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`} className="p-1">
                <Star className={cx("h-9 w-9", n <= rating ? "fill-gold-400 text-gold-400" : "text-crust")} />
              </button>
            ))}
          </div>
          {rating >= 4 && <p className="mt-2 text-sm">Glad you loved it! Would you share it on Google? <span className="font-semibold text-toast">(review link added at setup)</span></p>}
          {rating > 0 && rating < 4 && <p className="mt-2 text-sm">Sorry about that. The shop will call you to make it right.</p>}
        </section>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-crust">
        <p className="font-display text-lg font-bold">Order details</p>
        {o.quote.lines.filter((l) => !l.problem).map((l) => (
          <div key={l.key} className="flex justify-between py-1.5 text-sm">
            <span>{l.qty} × {l.name}{l.variant ? ` (${l.variant})` : ""}</span>
            <span>{rupees(l.lineTotal)}</span>
          </div>
        ))}
        <div className="my-2 h-px bg-crust" />
        {o.quote.discount > 0 && <div className="flex justify-between text-sm text-veg"><span>{o.quote.offerLabel}</span><span>−{rupees(o.quote.discount)}</span></div>}
        <div className="flex justify-between text-sm"><span>Delivery</span><span>{o.quote.deliveryFee ? rupees(o.quote.deliveryFee) : "FREE"}</span></div>
        <div className="mt-1 flex justify-between font-bold"><span>Total</span><span>{rupees(o.quote.total)}</span></div>
        <p className="mt-2 flex items-center gap-2 text-sm text-choc-600">
          <Wallet className="h-4 w-4" />
          {o.paymentMethod === "CASH" ? "Cash on delivery" : o.paymentMethod === "UPI_NOW" ? "UPI, paid when ordering" : "UPI on delivery"} · {o.paid ? <b className="text-veg">Paid</b> : <b className="text-toast">Not paid yet</b>}
        </p>
        <p className="mt-2 text-sm text-choc-600">{o.name} · {o.phone}<br />{o.address}{o.landmark ? `, ${o.landmark}` : ""}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-crust text-sm font-semibold"><Phone className="h-4 w-4" /> Call shop</a>
          {(o.status === "PLACED" || o.status === "AWAITING_PAYMENT") && !o.paid ? (
            <button type="button" onClick={() => { update({}, "CANCELLED"); toast("Order cancelled"); }} className="h-11 rounded-xl border border-nonveg/40 text-sm font-semibold text-nonveg">Cancel order</button>
          ) : (
            <Link href="/menu/" className="grid h-11 place-items-center rounded-xl bg-gold-400 text-sm font-bold text-choc-900">Order more</Link>
          )}
        </div>
      </section>

      {!cancelled && o.status !== "DELIVERED" && (
        <section className="rounded-2xl border-2 border-dashed border-choc-500/40 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-choc-600"><FlaskConical className="h-4 w-4" /> Preview controls (what the shop and rider will do)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {!o.paid && o.paymentMethod !== "CASH" && (
              <button type="button" className="h-10 rounded-lg bg-choc-700 px-3 text-sm font-semibold text-gold-200" onClick={() => update({ paid: true }, o.status === "AWAITING_PAYMENT" ? "PLACED" : undefined)}>Shop: Mark paid</button>
            )}
            {o.status !== "AWAITING_PAYMENT" && idx < ORDER.indexOf("OUT_FOR_DELIVERY") && (
              <button type="button" className="h-10 rounded-lg bg-choc-700 px-3 text-sm font-semibold text-gold-200" onClick={() => { const n = ORDER[idx + 1] === "READY" ? "OUT_FOR_DELIVERY" : ORDER[idx + 1]; update({}, n); }}>Shop: Next step</button>
            )}
            {o.status === "OUT_FOR_DELIVERY" && !o.arrived && (
              <button type="button" className="h-10 rounded-lg bg-choc-700 px-3 text-sm font-semibold text-gold-200" onClick={() => update({ arrived: true })}>Rider: Arrived (shows QR)</button>
            )}
            {o.status === "OUT_FOR_DELIVERY" && (
              <button type="button" className="h-10 rounded-lg bg-choc-700 px-3 text-sm font-semibold text-gold-200" onClick={() => update({ paid: o.paid || o.paymentMethod === "CASH" }, "DELIVERED")}>Rider: Delivered</button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default function OrderPage() {
  return (
    <PageShell cartBar={false} footer={false}>
      <Suspense fallback={<div className="skeleton mx-auto mt-6 h-80 max-w-xl rounded-2xl" />}>
        <OrderView />
      </Suspense>
    </PageShell>
  );
}

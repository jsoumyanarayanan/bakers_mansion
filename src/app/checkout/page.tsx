"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Banknote, Clock, LocateFixed, MapPin, QrCode, Smartphone, User } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Chrome";
import Bill from "@/components/Bill";
import { useStore } from "@/lib/store";
import { quote } from "@/lib/pricing";
import { slots, storeStatus } from "@/lib/time";
import { settings } from "@/data/menu";
import { rupees, cx } from "@/lib/format";
import type { Order, PaymentMethod } from "@/lib/types";

const MapPicker = dynamic(() => import("@/components/MapPicker"), { ssr: false, loading: () => <div className="skeleton h-56 w-full rounded-2xl sm:h-64" /> });

type Saved = { name: string; phone: string; line1: string; landmark: string; lat: number; lng: number };

function Card({ n, title, children, icon: Icon }: { n: number; title: string; children: React.ReactNode; icon: React.ElementType }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-crust">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-choc-700">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-choc-700 text-sm text-gold-300">{n}</span>
        <Icon className="h-5 w-5 text-toast" aria-hidden /> {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const field = "h-12 w-full rounded-xl border border-crust bg-cream/40 px-3 text-[16px] outline-none focus:border-gold-400 focus:bg-white";

export default function Checkout() {
  const router = useRouter();
  const { cart, coupon, ready, saveOrder, clear, orders } = useStore();
  const [f, setF] = useState<Saved>({ name: "", phone: "", line1: "", landmark: "", lat: settings.shop.lat + 0.006, lng: settings.shop.lng + 0.004 });
  const [pinned, setPinned] = useState(false);
  const [when, setWhen] = useState<"asap" | "later">("asap");
  const [slot, setSlot] = useState("");
  const [day, setDay] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("UPI_ON_DELIVERY");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("bm.address") || "null") as Saved | null;
      if (s) { setF(s); setPinned(true); }
    } catch { /* ignore */ }
  }, []);

  const q = useMemo(() => quote(cart, { coupon, lat: pinned ? f.lat : undefined, lng: pinned ? f.lng : undefined, firstOrder: orders.length === 0, scheduled: when === "later" }), [cart, coupon, f.lat, f.lng, pinned, when, orders.length]);
  const status = useMemo(() => storeStatus(), []);
  const mustSchedule = q.needsSchedule || !status.asap;
  const days = useMemo(() => slots(q.preorderHours, new Date(), q.window), [q.preorderHours, q.window]);

  useEffect(() => { if (mustSchedule) setWhen("later"); }, [mustSchedule]);
  useEffect(() => { if (q.prepayOnly) setMethod("UPI_NOW"); }, [q.prepayOnly]);
  useEffect(() => { if (ready && !cart.length && !busy) router.replace("/cart/"); }, [ready, cart.length, busy, router]);

  const locate = () => {
    if (!navigator.geolocation) return toast.error("Location isn't available on this device");
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((x) => ({ ...x, lat: p.coords.latitude, lng: p.coords.longitude })); setPinned(true); toast.success("Pinned to your location"); },
      () => toast.error("Couldn't get your location. Tap the map instead."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const place = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Please enter your name";
    if (f.phone.replace(/\D/g, "").length !== 10) e.phone = "Enter a 10-digit mobile number";
    if (f.line1.trim().length < 6) e.line1 = "Add your house or flat number and street";
    if (!pinned) e.pin = "Tap the map or use your location to pin the address";
    if (when === "later" && !slot) e.slot = "Pick a delivery slot";
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(Object.keys(e)[0])?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    localStorage.setItem("bm.address", JSON.stringify(f));
    const now = new Date();
    const ref = `BM${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const status = method === "UPI_NOW" ? "AWAITING_PAYMENT" : "PLACED";
    const order: Order = {
      id: crypto.randomUUID().slice(0, 12),
      ref,
      status,
      placedAt: now.toISOString(),
      scheduledFor: when === "later" ? slot : undefined,
      name: f.name.trim(),
      phone: f.phone.replace(/\D/g, ""),
      address: f.line1.trim(),
      landmark: f.landmark.trim(),
      lat: f.lat,
      lng: f.lng,
      notes: notes.trim(),
      paymentMethod: method,
      paid: false,
      arrived: false,
      quote: q,
      history: [{ status, at: now.toISOString() }],
    };
    saveOrder(order);
    clear();
    router.push(`/order/?id=${order.id}`);
  };

  if (!ready || !cart.length) return <PageShell cartBar={false} footer={false}><div className="skeleton mx-auto mt-6 h-80 max-w-xl rounded-2xl" /></PageShell>;

  return (
    <PageShell cartBar={false} footer={false}>
      <div className="mx-auto max-w-xl space-y-4 px-4 pb-44 pt-4">
        <Link href="/cart/" className="inline-flex h-10 items-center gap-1 text-sm font-semibold text-choc-600"><ArrowLeft className="h-4 w-4" /> Cart</Link>
        <h1 className="font-display text-2xl font-extrabold">Checkout</h1>

        <Card n={1} title="Your details" icon={User}>
          <button type="button" className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-crust bg-white font-semibold text-choc-700" onClick={() => toast("Google sign-in switches on when the site is connected to Google. For this preview, just fill in the fields.")}>
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </button>
          <p className="mt-2 text-center text-xs text-choc-500">Preview: sign-in is not connected yet</p>
          <div className="mt-3 grid gap-3">
            <label id="name">
              <span className="text-sm font-medium">Name</span>
              <input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
              {errors.name && <span className="text-sm text-nonveg">{errors.name}</span>}
            </label>
            <label id="phone">
              <span className="text-sm font-medium">Mobile number</span>
              <div className="flex">
                <span className="grid h-12 place-items-center rounded-l-xl border border-r-0 border-crust bg-cream px-3 text-choc-600">+91</span>
                <input className={cx(field, "rounded-l-none")} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d]/g, "").slice(0, 10) })} inputMode="numeric" autoComplete="tel-national" placeholder="98xxxxxxxx" />
              </div>
              {errors.phone && <span className="text-sm text-nonveg">{errors.phone}</span>}
            </label>
          </div>
        </Card>

        <Card n={2} title="Delivery address" icon={MapPin}>
          <div id="pin" className="overflow-hidden rounded-2xl ring-1 ring-crust">
            <MapPicker lat={f.lat} lng={f.lng} onChange={(lat, lng) => { setF((x) => ({ ...x, lat, lng })); setPinned(true); }} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button type="button" onClick={locate} className="inline-flex h-10 items-center gap-2 rounded-xl bg-choc-700 px-3 text-sm font-bold text-gold-200"><LocateFixed className="h-4 w-4" /> Use my location</button>
            <p className="text-right text-sm text-choc-500">{pinned && q.distanceKm !== null ? `${q.distanceKm} km from the shop` : "Tap the map to place your pin"}</p>
          </div>
          {errors.pin && <p className="mt-1 text-sm text-nonveg">{errors.pin}</p>}
          {q.outsideRadius && <p className="mt-2 rounded-xl bg-toast/10 p-3 text-sm text-choc-700">You&apos;re {q.distanceKm} km away, beyond our usual {settings.radiusKm} km. You can still order; the shop may call to confirm or cancel.</p>}
          <div className="mt-3 grid gap-3">
            <label id="line1">
              <span className="text-sm font-medium">House / flat, street, area</span>
              <input className={field} value={f.line1} onChange={(e) => setF({ ...f, line1: e.target.value })} autoComplete="street-address" placeholder="12, 3rd Street, Camp Road" />
              {errors.line1 && <span className="text-sm text-nonveg">{errors.line1}</span>}
            </label>
            <label>
              <span className="text-sm font-medium">Landmark (optional)</span>
              <input className={field} value={f.landmark} onChange={(e) => setF({ ...f, landmark: e.target.value })} placeholder="Near the temple" />
            </label>
          </div>
        </Card>

        <Card n={3} title="When" icon={Clock}>
          {!mustSchedule && (
            <div className="grid grid-cols-2 gap-2">
              {(["asap", "later"] as const).map((w) => (
                <button key={w} type="button" onClick={() => setWhen(w)} className={cx("rounded-xl border-2 p-3 text-left", when === w ? "border-gold-400 bg-cream shadow-glow" : "border-crust")}>
                  <span className="block font-semibold">{w === "asap" ? "As soon as possible" : "Schedule"}</span>
                  <span className="text-sm text-choc-500">{w === "asap" ? `${q.eta.min} to ${q.eta.max} min` : "Pick a slot"}</span>
                </button>
              ))}
            </div>
          )}
          {mustSchedule && (
            <p className="mb-2 text-sm text-choc-600">
              {q.preorderHours ? `Cakes need ${q.preorderHours} hours' notice. ` : ""}
              {q.window && q.needsSchedule ? `Chaat is served ${q.window.from} to ${q.window.to}. ` : ""}
              {!status.asap ? "We're not taking instant orders right now. " : ""}Pick a slot below.
            </p>
          )}
          {when === "later" && (
            <div id="slot" className="mt-3">
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                {days.map((d, k) => (
                  <button key={d.date} type="button" onClick={() => { setDay(k); setSlot(""); }} className={cx("h-10 shrink-0 rounded-full border px-4 text-sm font-semibold", day === k ? "border-choc-700 bg-choc-700 text-gold-200" : "border-crust bg-white")}>
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {days[day]?.slots.map((s) => (
                  <button key={s.at} type="button" onClick={() => setSlot(s.at)} className={cx("h-11 rounded-xl border text-sm", slot === s.at ? "border-gold-400 bg-gold-400 font-bold text-choc-900" : "border-crust bg-white")}>
                    {s.label}
                  </button>
                ))}
              </div>
              {!days.length && <p className="text-sm text-nonveg">No slots in the next week.</p>}
              {errors.slot && <p className="mt-1 text-sm text-nonveg">{errors.slot}</p>}
            </div>
          )}
        </Card>

        <Card n={4} title="Payment" icon={Smartphone}>
          {q.prepayOnly && <p className="mb-2 rounded-xl bg-gold-200/50 p-3 text-sm">Cakes are paid in full by UPI when you order.</p>}
          <div className="grid gap-2" role="radiogroup" aria-label="Payment method">
            {([
              { id: "UPI_NOW", title: "Pay now by UPI", text: "GPay, PhonePe, Paytm or any UPI app. No extra charges.", icon: Smartphone },
              { id: "UPI_ON_DELIVERY", title: "Pay on delivery by UPI", text: "Scan the QR for your order when it arrives.", icon: QrCode },
              { id: "CASH", title: "Cash on delivery", text: "Keep change handy if you can.", icon: Banknote },
            ] as const)
              .filter((m) => !q.prepayOnly || m.id === "UPI_NOW")
              .filter((m) => m.id !== "CASH" || settings.cashEnabled)
              .map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={method === m.id} onClick={() => setMethod(m.id)} className={cx("flex items-center gap-3 rounded-xl border-2 p-3 text-left", method === m.id ? "border-gold-400 bg-cream shadow-glow" : "border-crust")}>
                  <m.icon className="h-6 w-6 shrink-0 text-toast" aria-hidden />
                  <span className="flex-1">
                    <span className="block font-semibold">{m.title}</span>
                    <span className="text-sm text-choc-500">{m.text}</span>
                  </span>
                  <span className={cx("h-5 w-5 rounded-full border-2", method === m.id ? "border-gold-500 bg-gold-400 ring-2 ring-inset ring-white" : "border-crust")} />
                </button>
              ))}
          </div>
          <label className="mt-4 block">
            <span className="text-sm font-medium">Note for the shop (optional)</span>
            <input className={field} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={200} placeholder="Ring the bell twice" />
          </label>
        </Card>

        <Bill q={q} deliveryKnown={pinned} />
        <p className="text-center text-xs text-choc-500">By placing the order you agree to our <Link href="/about/#policies" className="underline">terms and refund policy</Link>.</p>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(3.5rem+var(--safe-bottom))] z-30 border-t border-crust bg-white/95 p-3 backdrop-blur sm:bottom-0">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex-1">
            <p className="text-lg font-bold">{rupees(q.total)}</p>
            <p className="text-xs text-choc-500">{method === "UPI_NOW" ? "Pay by UPI next" : method === "CASH" ? "Cash on delivery" : "UPI QR on delivery"}</p>
          </div>
          <button type="button" onClick={place} disabled={busy} className="h-12 rounded-xl bg-gold-400 px-6 font-bold text-choc-900 shadow-card disabled:opacity-60">
            {busy ? "Placing..." : method === "UPI_NOW" ? "Place order & pay" : "Place order"}
          </button>
        </div>
      </div>
    </PageShell>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Cake, MessageCircle } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import { cakeExtras, settings, waLink } from "@/data/menu";
import { useMenu } from "@/lib/menu-context";
import { dmy, rupees, cx } from "@/lib/format";

const field = "mt-1 h-12 w-full rounded-xl border border-crust bg-white px-3 text-[16px] text-choc-700 outline-none focus:border-gold-400";

export default function CustomCakeView() {
  const { menu } = useMenu();
  const flavours = useMemo(() => menu.find((s) => s.id === "cakes")?.items ?? [], [menu]);
  const [f, setF] = useState({ name: "", phone: "", occasion: "Birthday", flavour: flavours[0]?.id ?? "", size: "½ kg", message: "", date: "", note: "" });
  const [extras, setExtras] = useState<string[]>([]);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const cake = flavours.find((c) => c.id === f.flavour);
  const sizePrice = cake?.sizes?.find((s) => s.label === f.size)?.price;
  const ok = f.name.trim().length > 1 && f.phone.length === 10 && !!f.date;

  const text = [
    "Hi Baker's Mansion, I'd like a custom cake.",
    `Name: ${f.name.trim()}`,
    `Phone: ${f.phone}`,
    `Occasion: ${f.occasion}`,
    `Flavour: ${cake?.name ?? ""}`,
    `Size: ${f.size}${sizePrice ? ` (${rupees(sizePrice)} as printed)` : ""}`,
    extras.length ? `Extras: ${extras.map((id) => cakeExtras.find((e) => e.id === id)?.name).join(", ")}` : "",
    f.message.trim() ? `Message on cake: ${f.message.trim()}` : "",
    `Date needed: ${f.date ? dmy(f.date) : ""}`,
    f.note.trim() ? `Note: ${f.note.trim()}` : "",
  ].filter(Boolean).join("\n");

  return (
    <PageShell>
      <section className="mx-auto max-w-xl px-4 pt-6">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-card ring-1 ring-crust"><Cake className="h-6 w-6 text-gold-ink" /></span>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-choc-700">Custom cakes</h1>
        <p className="mt-1 text-choc-600">Pick a flavour from our fresh cream cake list, add extras, and send the request on WhatsApp. We&apos;ll confirm the design and price.</p>
        <p className="mt-3 rounded-xl bg-white p-3 text-sm font-semibold text-choc-700 ring-1 ring-crust">Advance notice: {settings.cakeNotice}</p>
      </section>

      <form className="mx-auto mt-5 grid max-w-xl gap-4 px-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium text-choc-700">Name<input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
          <label className="text-sm font-medium text-choc-700">Mobile
            <input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" autoComplete="tel-national" placeholder="10 digits" />
          </label>
        </div>
        <label className="text-sm font-medium text-choc-700">Occasion
          <select className={field} value={f.occasion} onChange={(e) => set("occasion", e.target.value)}>
            {["Birthday", "Anniversary", "Wedding", "Baby shower", "Office party", "Other"].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-choc-700">Flavour
          <select className={field} value={f.flavour} onChange={(e) => set("flavour", e.target.value)}>
            {flavours.map((c) => <option key={c.id} value={c.id}>{c.name} · ½ kg {rupees(c.sizes![0].price)} · 1 kg {rupees(c.sizes![1].price)}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm font-medium text-choc-700">Size</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(cake?.sizes ?? []).map((s) => (
              <label key={s.label} className={cx("flex min-h-14 cursor-pointer flex-col justify-center rounded-xl border-2 bg-white px-3", f.size === s.label ? "border-gold-400 shadow-glow" : "border-crust")}>
                <input type="radio" className="sr-only" name="size" checked={f.size === s.label} onChange={() => set("size", s.label)} />
                <span className="font-semibold text-choc-700">{s.label}</span>
                <span className="text-sm text-choc-600">{rupees(s.price)}</span>
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-choc-500">Need a bigger cake? Say so in the note.</p>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-medium text-choc-700">Extras (printed prices)</legend>
          <div className="mt-1 divide-y divide-crust rounded-xl border border-crust bg-white">
            {cakeExtras.map((e) => (
              <label key={e.id} className="flex min-h-12 cursor-pointer items-center gap-3 px-3">
                <input type="checkbox" checked={extras.includes(e.id)} onChange={() => setExtras((x) => (x.includes(e.id) ? x.filter((y) => y !== e.id) : [...x, e.id]))} className="h-5 w-5 accent-[#e3a200]" />
                <span className="flex-1 text-[15px] text-choc-700">{e.name}</span>
                <span className="text-sm text-choc-600">{e.price}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm font-medium text-choc-700">Message on cake<input className={field} value={f.message} onChange={(e) => set("message", e.target.value)} maxLength={40} placeholder="Happy Birthday Anu" /></label>
        <label className="text-sm font-medium text-choc-700">Date needed
          <input type="date" className={field} value={f.date} onChange={(e) => set("date", e.target.value)} />
          {f.date && <span className="mt-1 block text-sm text-choc-600">{dmy(f.date)}</span>}
        </label>
        <label className="text-sm font-medium text-choc-700">Note (design idea, larger size)<input className={field} value={f.note} onChange={(e) => set("note", e.target.value)} maxLength={200} /></label>
        <p className="text-xs text-choc-500">Have a design photo? Attach it in the WhatsApp chat after sending.</p>
        <a
          aria-disabled={!ok}
          href={ok ? waLink(text) : undefined}
          target="_blank"
          rel="noreferrer"
          className={cx("inline-flex h-12 items-center justify-center gap-2 rounded-xl font-bold", ok ? "bg-choc-900 text-cream" : "pointer-events-none bg-crust text-choc-600")}
        >
          <MessageCircle className={cx("h-5 w-5", ok && "text-gold-400")} /> {ok ? "Send request on WhatsApp" : "Add name, mobile and date"}
        </a>
        <div className="h-6" />
      </form>
    </PageShell>
  );
}

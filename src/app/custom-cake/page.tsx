"use client";

import { useState } from "react";
import { Cake, Send } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import { settings } from "@/data/menu";

const field = "mt-1 h-12 w-full rounded-xl border border-crust bg-white px-3 text-[16px] outline-none focus:border-gold-400";

export default function CustomCake() {
  const [f, setF] = useState({ name: "", phone: "", occasion: "Birthday", weight: "1", flavour: "Chocolate truffle", eggless: false, message: "", date: "", budget: "" });
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));
  const text = `Custom cake request%0AName: ${f.name}%0APhone: ${f.phone}%0AOccasion: ${f.occasion}%0AWeight: ${f.weight} kg%0AFlavour: ${f.flavour}${f.eggless ? " (eggless)" : ""}%0AMessage: ${f.message}%0ADate: ${f.date}%0ABudget: ₹${f.budget}`;
  const ok = f.name && f.phone.length >= 10 && f.date;
  return (
    <PageShell>
      <div className="kitchen-light grain px-4 py-10 text-center text-white">
        <Cake className="mx-auto h-10 w-10 text-gold-400" />
        <h1 className="mt-2 font-display text-4xl font-extrabold text-gold-leaf">Custom cakes</h1>
        <p className="mx-auto max-w-md text-white/70">Tell us the occasion and your idea. We reply with a price, and you pay by UPI to confirm.</p>
      </div>
      <form className="mx-auto mt-5 grid max-w-xl gap-3 px-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Name<input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></label>
          <label className="text-sm font-medium">Mobile<input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))} inputMode="numeric" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Occasion<select className={field} value={f.occasion} onChange={(e) => set("occasion", e.target.value)}>{["Birthday", "Anniversary", "Wedding", "Baby shower", "Office party", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label>
          <label className="text-sm font-medium">Weight<select className={field} value={f.weight} onChange={(e) => set("weight", e.target.value)}>{["0.5", "1", "1.5", "2", "3", "5"].map((o) => <option key={o} value={o}>{o} kg</option>)}</select></label>
        </div>
        <label className="text-sm font-medium">Flavour<select className={field} value={f.flavour} onChange={(e) => set("flavour", e.target.value)}>{["Chocolate truffle", "Black forest", "Red velvet", "Butterscotch", "Pineapple", "Rasmalai", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <label className="flex h-12 items-center gap-3 rounded-xl border border-crust bg-white px-3 text-[15px]"><input type="checkbox" checked={f.eggless} onChange={(e) => set("eggless", e.target.checked)} className="h-5 w-5 accent-[#e3a200]" /> Make it eggless</label>
        <label className="text-sm font-medium">Message on cake<input className={field} value={f.message} onChange={(e) => set("message", e.target.value)} maxLength={40} placeholder="Happy 5th Birthday Aadhya" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-medium">Date needed<input type="date" className={field} value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
          <label className="text-sm font-medium">Budget (₹)<input className={field} value={f.budget} onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))} inputMode="numeric" /></label>
        </div>
        <p className="text-xs text-choc-500">Design photo upload goes live with Google Drive. For now, send the photo on WhatsApp with this request.</p>
        <a aria-disabled={!ok} href={`https://wa.me/${settings.whatsapp}?text=${text}`} target="_blank" rel="noreferrer" className={`mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl font-bold ${ok ? "bg-gold-400 text-choc-900" : "pointer-events-none bg-crust text-choc-500"}`}>
          <Send className="h-5 w-5" /> Send request on WhatsApp
        </a>
        <div className="h-24" />
      </form>
    </PageShell>
  );
}

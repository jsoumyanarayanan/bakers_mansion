"use client";

import { Bike, Clock, MapPin } from "lucide-react";
import { PageShell, StatusPill } from "@/components/Chrome";
import MenuList from "@/components/MenuList";
import { settings } from "@/data/menu";
import { rupees } from "@/lib/format";

export default function MenuPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-5">
        <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-card ring-1 ring-crust">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/15 blur-2xl" />
          <h1 className="font-display text-3xl font-extrabold text-choc-700">Baker&apos;s Mansion</h1>
          <p className="text-sm text-choc-500">Bakery · Fries · Chaat · Desserts · Chinese · Biryani</p>
          <div className="mt-3 flex flex-wrap items-center gap-2"><StatusPill /></div>
          <div className="mt-4 grid gap-2 text-sm text-choc-600 sm:grid-cols-3">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-toast" /> Selaiyur, Chennai</p>
            <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-toast" /> 25 to 40 min</p>
            <p className="flex items-center gap-2"><Bike className="h-4 w-4 text-toast" /> Free above {rupees(settings.freeDeliveryAbove)}</p>
          </div>
        </div>
      </section>
      <MenuList />
    </PageShell>
  );
}

"use client";

import Link from "next/link";
import { PageShell } from "@/components/Chrome";
import MenuList from "@/components/MenuList";
import Showcase from "@/components/Showcase";
import { categories } from "@/data/menu";

export default function DessertsPage() {
  return (
    <PageShell>
      <Showcase
        eyebrow="Sweet side of the mansion"
        title="Desserts & Cakes"
        text="Brownies, jar cakes and pastries ready now. Celebration cakes made to order, with your message on top."
        note="Cakes: order 24 hours ahead · paid in full when you order"
        cats={categories.filter((c) => c.id === "cakes" || c.id === "desserts")}
      />
      <div className="mx-auto max-w-3xl px-4 pt-4">
        <Link href="/custom-cake/" className="flex items-center justify-between rounded-2xl border border-gold-400 bg-white p-4 shadow-card">
          <span>
            <span className="block font-display text-lg font-bold text-choc-700">Want a custom design?</span>
            <span className="text-sm text-choc-500">Share a photo and your budget, we&apos;ll send a quote.</span>
          </span>
          <span className="rounded-xl bg-gold-400 px-4 py-2 text-sm font-bold text-choc-900">Request</span>
        </Link>
      </div>
      <MenuList categoryIds={["cakes", "desserts"]} showSearch={false} />
    </PageShell>
  );
}

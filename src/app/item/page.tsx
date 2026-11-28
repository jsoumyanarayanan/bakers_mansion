"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { categoryById, itemById, items } from "@/data/menu";
import { PageShell } from "@/components/Chrome";
import ItemArt from "@/components/ItemArt";
import ItemRow from "@/components/ItemRow";
import AddButton from "@/components/AddButton";
import { DietMark, Rating, Tag } from "@/components/Bits";
import { availability } from "@/lib/pricing";
import { rupees } from "@/lib/format";

function ItemView() {
  const slug = useSearchParams().get("s") ?? "";
  const item = itemById(slug);
  if (!item) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-display text-2xl font-bold">We couldn&apos;t find that item</p>
        <Link href="/menu/" className="mt-4 inline-block rounded-xl bg-gold-400 px-5 py-3 font-bold text-choc-900">Back to menu</Link>
      </div>
    );
  }
  const cat = categoryById(item.categoryId);
  const av = availability(item);
  const pairs = (item.pairIds ?? []).map(itemById).filter(Boolean);
  const more = items.filter((i) => i.categoryId === item.categoryId && i.id !== item.id).slice(0, 4);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-4">
      <Link href="/menu/" className="inline-flex h-10 items-center gap-1 text-sm font-semibold text-choc-600"><ArrowLeft className="h-4 w-4" /> Menu</Link>
      <ItemArt item={item} size="xl" className="mt-2 aspect-[4/3] w-full shadow-card" />
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><DietMark diet={item.diet} />{item.tags?.map((t) => <Tag key={t} tag={t} />)}</div>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-choc-700">{item.name}</h1>
          <p className="text-sm text-choc-500">{cat?.name}</p>
          <div className="mt-1 flex items-center gap-3"><span className="text-lg font-bold">{rupees(item.variants?.[0]?.price ?? item.price)}</span><Rating value={item.rating} count={item.ratingCount} /></div>
        </div>
        <AddButton item={item} />
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-choc-600">{item.description}</p>
      {av.text && <p className="mt-2 font-semibold text-nonveg">{av.text}</p>}
      {item.preorderHours ? <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-choc-600"><Clock className="h-4 w-4" /> Order {item.preorderHours} h ahead · paid in full online</p> : null}
      {pairs.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Goes well with</h2>
          {pairs.map((p) => <ItemRow key={p!.id} item={p!} />)}
        </section>
      )}
      <section className="mt-8">
        <h2 className="font-display text-xl font-bold">More from {cat?.name}</h2>
        {more.map((p) => <ItemRow key={p.id} item={p} />)}
      </section>
    </div>
  );
}

export default function ItemPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="skeleton mx-auto mt-6 aspect-[4/3] max-w-3xl rounded-2xl" />}>
        <ItemView />
      </Suspense>
    </PageShell>
  );
}

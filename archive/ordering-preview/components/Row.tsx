"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionTitle } from "./Bits";

/** Horizontal scroll row with snap on phones and arrow buttons on desktop. */
export default function Row({ title, sub, children, dark = true, id }: { title: string; sub?: string; children: React.ReactNode; dark?: boolean; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" });
  return (
    <section className="group/row relative py-3 sm:py-5" id={id} aria-label={title}>
      <SectionTitle title={title} sub={sub} dark={dark} />
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-4 pt-2 sm:gap-4 sm:scroll-px-8 sm:px-8">
        {children}
      </div>
      <button type="button" onClick={() => scroll(-1)} className="absolute left-0 top-12 bottom-4 hidden w-10 place-items-center bg-gradient-to-r from-black/70 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 sm:grid" aria-label={`Scroll ${title} left`}>
        <ChevronLeft className="h-8 w-8" />
      </button>
      <button type="button" onClick={() => scroll(1)} className="absolute right-0 top-12 bottom-4 hidden w-10 place-items-center bg-gradient-to-l from-black/70 to-transparent text-white opacity-0 transition group-hover/row:opacity-100 sm:grid" aria-label={`Scroll ${title} right`}>
        <ChevronRight className="h-8 w-8" />
      </button>
    </section>
  );
}

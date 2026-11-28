"use client";

import type { Item } from "@/lib/types";
import { availability } from "@/lib/pricing";
import { rupees, cx } from "@/lib/format";
import { useStore } from "@/lib/store";
import ItemArt from "./ItemArt";
import AddButton from "./AddButton";
import { DietMark, Rating } from "./Bits";

/** Netflix-style landscape tile used in the landing page rows. */
export function PosterCard({ item }: { item: Item }) {
  const { openItem } = useStore();
  const av = availability(item);
  const off = av.state !== "ok";
  return (
    <div className="group relative w-[62vw] max-w-[300px] shrink-0 snap-start sm:w-[280px]">
      <button
        type="button"
        onClick={() => openItem(item.id)}
        className="block w-full overflow-hidden rounded-xl ring-1 ring-white/10 transition duration-300 sm:group-hover:scale-[1.04] sm:group-hover:ring-gold-400/60"
        aria-label={`View ${item.name}`}
      >
        <ItemArt item={item} size="md" rounded="rounded-xl" className="aspect-video w-full" dim={av.state === "soldout" || av.state === "later"} />
        <div className="absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10 text-left">
          <div className="flex items-center gap-1.5">
            <DietMark diet={item.diet} className="h-3.5 w-3.5" />
            <h3 className="truncate font-display text-base font-bold text-white">{item.name}</h3>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-sm">
            <span className="font-semibold text-gold-300">{rupees(item.variants?.[0]?.price ?? item.price)}</span>
            <Rating value={item.rating} dark />
            {off && <span className="truncate text-xs text-white/70">· {av.text}</span>}
          </div>
        </div>
      </button>
      <div className="absolute right-2 top-2">
        <AddButton item={item} size="sm" dark />
      </div>
    </div>
  );
}

/** Netflix "Top 10" tile: giant outlined rank numeral beside a portrait poster. */
export function RankCard({ item, rank }: { item: Item; rank: number }) {
  const { openItem } = useStore();
  return (
    <button type="button" onClick={() => openItem(item.id)} className="group relative flex shrink-0 snap-start items-end" aria-label={`Number ${rank}: ${item.name}`}>
      <span className={cx("rank-numeral select-none text-[120px] sm:text-[170px]", rank >= 10 && "tracking-[-0.12em]")} aria-hidden>
        {rank}
      </span>
      <div className="-ml-5 w-[108px] overflow-hidden rounded-lg ring-1 ring-white/10 transition duration-300 sm:-ml-7 sm:w-[140px] sm:group-hover:scale-105 sm:group-hover:ring-gold-400/60">
        <ItemArt item={item} size="sm" rounded="rounded-lg" className="aspect-[2/3] w-full" />
        <div className="absolute bottom-0 right-0 w-[108px] rounded-b-lg bg-gradient-to-t from-black/90 to-transparent p-2 text-left sm:w-[140px]">
          <p className="line-clamp-2 font-display text-sm font-bold leading-tight text-white">{item.name}</p>
        </div>
      </div>
    </button>
  );
}

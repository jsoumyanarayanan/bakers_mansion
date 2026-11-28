import type { Item } from "@/lib/types";
import { cx } from "@/lib/format";

/**
 * Product visual. Uses the real photo when one exists (Google Drive later);
 * until then, a warm "golden kitchen" poster with the item's emoji.
 */
export default function ItemArt({
  item,
  className,
  size = "md",
  dim,
  rounded = "rounded-2xl",
}: {
  item: Pick<Item, "name" | "art" | "images">;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  dim?: boolean;
  rounded?: string;
}) {
  const photo = item.images?.[0];
  const emoji = { sm: "text-4xl", md: "text-6xl", lg: "text-8xl", xl: "text-[9rem] sm:text-[12rem]" }[size];
  return (
    <div
      className={cx("relative isolate overflow-hidden", rounded, dim && "grayscale opacity-60", className)}
      style={{ background: `radial-gradient(120% 90% at 30% 15%, ${item.art.from} 0%, ${item.art.to} 70%, #1c0e07 120%)` }}
      role="img"
      aria-label={item.name}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={item.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      ) : (
        <>
          <div className="grain absolute inset-0 opacity-60" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent" />
          <div className="absolute -top-1/4 left-1/2 h-2/3 w-2/3 -translate-x-1/2 rounded-full bg-white/25 blur-2xl" />
          <span className={cx("absolute inset-0 grid place-items-center drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] select-none", emoji)} aria-hidden>
            {item.art.emoji}
          </span>
        </>
      )}
    </div>
  );
}

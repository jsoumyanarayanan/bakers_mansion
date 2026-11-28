import { Star } from "lucide-react";
import type { Diet } from "@/lib/types";
import { cx } from "@/lib/format";

export function DietMark({ diet, className }: { diet: Diet; className?: string }) {
  const color = diet === "VEG" ? "border-veg" : diet === "EGG" ? "border-egg" : "border-nonveg";
  const label = diet === "VEG" ? "Vegetarian" : diet === "EGG" ? "Contains egg" : "Non-vegetarian";
  return (
    <span title={label} aria-label={label} className={cx("inline-grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-[1.5px] bg-white", color, className)}>
      {diet === "NONVEG" ? (
        <span className="h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-nonveg" />
      ) : (
        <span className={cx("h-2 w-2 rounded-full", diet === "VEG" ? "bg-veg" : "bg-egg")} />
      )}
    </span>
  );
}

export function Rating({ value, count, dark }: { value?: number; count?: number; dark?: boolean }) {
  if (!value) return null;
  return (
    <span className={cx("inline-flex items-center gap-1 text-xs font-semibold", dark ? "text-gold-300" : "text-veg")}>
      <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
      {value.toFixed(1)}
      {count ? <span className={cx("font-normal", dark ? "text-white/60" : "text-choc-500")}>({count})</span> : null}
    </span>
  );
}

const TAGS: Record<string, { label: string; cls: string }> = {
  bestseller: { label: "Bestseller", cls: "text-toast" },
  new: { label: "New", cls: "text-veg" },
  chef: { label: "Chef's special", cls: "text-choc-600" },
  spicy: { label: "Spicy", cls: "text-nonveg" },
  eggless: { label: "Eggless", cls: "text-veg" },
};

export function Tag({ tag }: { tag: string }) {
  const t = TAGS[tag];
  if (!t) return null;
  return (
    <span className={cx("inline-flex items-center gap-1 text-xs font-semibold", t.cls)}>
      {tag === "bestseller" && <Star className="h-3 w-3 fill-current" aria-hidden />}
      {t.label}
    </span>
  );
}

export function SectionTitle({ title, sub, dark, action }: { title: string; sub?: string; dark?: boolean; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 px-4 sm:px-8">
      <div>
        <h2 className={cx("font-display text-xl font-bold leading-tight sm:text-2xl", dark ? "text-white" : "text-choc-700")}>{title}</h2>
        {sub && <p className={cx("text-sm", dark ? "text-white/60" : "text-choc-500")}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

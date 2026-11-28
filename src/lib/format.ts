/** Prices are rupees as printed. */
export const rupees = (r: number) => "₹" + r.toLocaleString("en-IN");

export const asset = (p: string) => (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + p;

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/** dd/mm/yyyy for anything a customer or the owner reads. Accepts an ISO date (yyyy-mm-dd) or a Date. */
export function dmy(d: string | Date) {
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  }
  const x = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric" }).format(x);
}

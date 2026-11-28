/** Money is stored in paise. */
export const rupees = (paise: number) => {
  const r = paise / 100;
  return "₹" + (Number.isInteger(r) ? r.toLocaleString("en-IN") : r.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
};

export const asset = (p: string) => (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + p;

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

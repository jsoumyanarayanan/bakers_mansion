import type { Quote } from "@/lib/types";
import { rupees } from "@/lib/format";

export default function Bill({ q, deliveryKnown }: { q: Quote; deliveryKnown: boolean }) {
  const row = (label: string, value: string, cls = "") => (
    <div className={`flex justify-between py-1 ${cls}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
  return (
    <div className="rounded-2xl bg-white p-4 text-sm text-choc-600 shadow-card ring-1 ring-crust">
      <p className="mb-2 font-display text-base font-bold text-choc-700">Bill details</p>
      {row("Item total", rupees(q.subtotal))}
      {q.discount > 0 && row(q.offerLabel || "Discount", "−" + rupees(q.discount), "text-veg font-semibold")}
      {row(
        deliveryKnown ? `Delivery fee${q.distanceKm !== null ? ` (${q.distanceKm} km)` : ""}` : "Delivery fee",
        deliveryKnown ? (q.deliveryFee ? rupees(q.deliveryFee) : "FREE") : "At checkout",
      )}
      {q.packaging > 0 && row("Packaging", rupees(q.packaging))}
      <div className="my-2 h-px bg-crust" />
      <div className="flex justify-between py-1 text-base font-bold text-choc-700">
        <span>To pay</span>
        <span>{rupees(deliveryKnown ? q.total : q.total - q.deliveryFee)}</span>
      </div>
      <p className="mt-1 text-xs text-choc-500">Prices include GST ({rupees(q.gst)} included).</p>
    </div>
  );
}

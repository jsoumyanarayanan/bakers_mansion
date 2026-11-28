import Link from "next/link";
import { ORDER_TEXT, waLink } from "@/data/menu";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-choc-700">404</p>
        <p className="mt-2 text-choc-600">We couldn&apos;t find that page.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/menu/" className="inline-flex h-12 items-center rounded-xl bg-gold-400 px-6 font-bold text-choc-900">See the menu</Link>
          <a href={waLink(ORDER_TEXT)} className="inline-flex h-12 items-center rounded-xl bg-choc-900 px-6 font-bold text-cream">WhatsApp us</a>
        </div>
      </div>
    </main>
  );
}

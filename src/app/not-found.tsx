import Link from "next/link";

export default function NotFound() {
  return (
    <main className="kitchen-light grid min-h-dvh place-items-center px-4 text-center text-white">
      <div>
        <p className="font-display text-7xl font-extrabold text-gold-leaf">404</p>
        <p className="mt-2 text-white/75">This page went out of the oven.</p>
        <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-xl bg-gold-400 px-6 font-bold text-choc-900">Back home</Link>
      </div>
    </main>
  );
}

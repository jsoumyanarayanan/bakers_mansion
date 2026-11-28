"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Cake, Home, Info, Mail, MessageCircle, Phone, Search, Star, UtensilsCrossed, Clock } from "lucide-react";
import { EMAIL, GOOGLE_LISTING, PHONE_ALT, PHONE_MAIN, branches, settings, waLink } from "@/data/menu";
import { storeStatus, type StoreStatus } from "@/lib/time";
import { asset, cx } from "@/lib/format";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/menu/", label: "Menu" },
  { href: "/custom-cake/", label: "Custom cakes" },
  { href: "/about/", label: "About" },
];

/** The crest on a cream plate. Softly rounded so the artwork is never clipped. */
export function Logo({ size = 48, className }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset("/brand/logo.webp")}
      alt="Baker's Mansion"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cx("shrink-0 rounded-2xl bg-cream object-contain p-0.5 ring-2 ring-gold-400", className)}
    />
  );
}

export function StatusPill({ dark }: { dark?: boolean }) {
  const [s, setS] = useState<StoreStatus | null>(null);
  useEffect(() => {
    setS(storeStatus());
    const t = setInterval(() => setS(storeStatus()), 60000);
    return () => clearInterval(t);
  }, []);
  if (!s) return <span className="inline-block h-8 w-40" aria-hidden />;
  return (
    <span className={cx("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold", dark ? "bg-white/10 text-cream" : "bg-white text-choc-700 ring-1 ring-crust")}>
      <span className={cx("h-2 w-2 rounded-full", s.open ? "bg-[#3ccf6e]" : "bg-[#e5484d]")} aria-hidden />
      {s.label} · {s.detail}
    </span>
  );
}

export function Header() {
  const path = usePathname() ?? "/";
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-crust bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Baker's Mansion, home">
          <Logo size={44} />
          <span className="leading-none">
            <span className="block font-display text-lg font-extrabold text-choc-700">Baker&apos;s Mansion</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-gold-ink">Bakes &amp; Fries</span>
          </span>
        </Link>
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => {
            const on = n.href === "/" ? path === "/" : path.startsWith(n.href.replace(/\/$/, ""));
            return (
              <Link key={n.href} href={n.href} className={cx("grid h-11 place-items-center rounded-lg px-3 text-sm", on ? "font-bold text-choc-700" : "text-choc-600 hover:bg-cream-2")}>
                {n.label}
              </Link>
            );
          })}
          <a href={GOOGLE_LISTING} target="_blank" rel="noreferrer" className="grid h-11 place-items-center rounded-lg px-3 text-sm text-choc-600 hover:bg-cream-2">
            Reviews on Google
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Link href="/search/" className="grid h-11 w-11 place-items-center rounded-full text-choc-700 hover:bg-cream-2" aria-label="Search the menu">
            <Search className="h-5 w-5" />
          </Link>
          <a href={waLink(ORDER)} target="_blank" rel="noreferrer" className="hidden h-11 items-center gap-2 rounded-xl bg-choc-900 px-4 text-sm font-bold text-cream sm:inline-flex">
            <MessageCircle className="h-4 w-4 text-gold-400" /> Order on WhatsApp
          </a>
        </div>
      </div>
    </header>
  );
}

const ORDER = "Hi Baker's Mansion, I would like to place an order.";

export function BottomNav() {
  const path = usePathname() ?? "/";
  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/menu/", label: "Menu", icon: UtensilsCrossed },
    { href: "/custom-cake/", label: "Cakes", icon: Cake },
    { href: waLink(ORDER), label: "WhatsApp", icon: MessageCircle, external: true },
    { href: "/about/", label: "About", icon: Info },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-crust bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden" aria-label="Bottom">
      <ul className="grid grid-cols-5">
        {tabs.map((t) => {
          const on = !t.external && (t.href === "/" ? path === "/" : path.startsWith(t.href.replace(/\/$/, "")));
          const Icon = t.icon;
          const cls = cx("relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", on ? "text-choc-700" : "text-choc-500");
          const inner = (
            <>
              <Icon className={cx("h-5 w-5", on && "stroke-[2.4]", t.external && "text-veg")} aria-hidden />
              {t.label}
              {on && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gold-400" />}
            </>
          );
          return (
            <li key={t.label}>
              {t.external ? (
                <a href={t.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
              ) : (
                <Link href={t.href} className={cls} aria-current={on ? "page" : undefined}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t border-crust bg-cream-2 text-choc-600">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Logo size={64} />
            <div>
              <p className="font-display text-xl font-extrabold text-choc-700">Baker&apos;s Mansion</p>
              <p className="text-sm italic text-gold-ink">{settings.promise}</p>
            </div>
          </div>
          <p className="mt-3 text-sm">Pure vegetarian · Serving since {settings.since}</p>
        </div>
        <div className="space-y-3 text-sm">
          {branches.map((b) => (
            <p key={b.id}>
              <span className="block font-semibold text-choc-700">{b.name}</span>
              {b.address}
            </p>
          ))}
        </div>
        <div className="space-y-1 text-sm">
          <a href={PHONE_MAIN.tel} className="flex min-h-11 items-center gap-2 font-semibold text-choc-700"><Phone className="h-4 w-4 text-gold-ink" />{PHONE_MAIN.display} <span className="font-normal text-choc-500">(Call / WhatsApp)</span></a>
          <a href={PHONE_ALT.tel} className="flex min-h-11 items-center gap-2 font-semibold text-choc-700"><Phone className="h-4 w-4 text-gold-ink" />{PHONE_ALT.display} <span className="font-normal text-choc-500">(Call)</span></a>
          <a href={`mailto:${EMAIL}`} className="flex min-h-11 items-center gap-2 break-all text-choc-700"><Mail className="h-4 w-4 shrink-0 text-gold-ink" />{EMAIL}</a>
          <p className="flex min-h-11 items-center gap-2"><Clock className="h-4 w-4 text-gold-ink" />11 am to 9 pm, all 7 days</p>
        </div>
        <nav className="grid grid-cols-2 content-start gap-x-4 text-sm" aria-label="Footer">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="flex min-h-11 items-center hover:text-choc-700 hover:underline">{n.label}</Link>
          ))}
          <Link href="/search/" className="flex min-h-11 items-center hover:text-choc-700 hover:underline">Search the menu</Link>
          <a href={GOOGLE_LISTING} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-1 hover:text-choc-700 hover:underline"><Star className="h-4 w-4" /> Reviews on Google</a>
        </nav>
      </div>
      <div className="brass-rule mx-auto max-w-6xl" />
      <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-choc-500 sm:px-8">© {new Date().getFullYear()} Baker&apos;s Mansion, Tambaram &amp; New Perungalathur.</p>
    </footer>
  );
}

/** Cream page with header, footer and phone tab bar. main is padded so the tab bar never covers content. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream">
      <Header />
      <main className="pt-16 pb-[calc(3.5rem+env(safe-area-inset-bottom)+8px)] sm:pb-0">
        {children}
        <Footer />
      </main>
      <BottomNav />
    </div>
  );
}

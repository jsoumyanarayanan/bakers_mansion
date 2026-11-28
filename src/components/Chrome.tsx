"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChefHat, Home, Percent, Search, ShoppingBag, User, UtensilsCrossed, ChevronRight, MapPin, Phone, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { quote } from "@/lib/pricing";
import { storeStatus } from "@/lib/time";
import { settings } from "@/data/menu";
import { asset, cx, rupees } from "@/lib/format";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/menu/", label: "Menu" },
  { href: "/chaat/", label: "Chaat Corner" },
  { href: "/desserts/", label: "Desserts & Cakes" },
  { href: "/offers/", label: "Offers" },
  { href: "/bestsellers/", label: "Best sellers" },
  { href: "/reviews/", label: "Reviews" },
];

export function StatusPill({ dark }: { dark?: boolean }) {
  const [s, setS] = useState<ReturnType<typeof storeStatus> | null>(null);
  useEffect(() => {
    setS(storeStatus());
    const t = setInterval(() => setS(storeStatus()), 60000);
    return () => clearInterval(t);
  }, []);
  if (!s) return null;
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", dark ? "bg-white/10 text-white/90" : "bg-white text-choc-600 ring-1 ring-crust")}>
      <span className={cx("h-2 w-2 rounded-full", s.open ? "bg-veg" : "bg-nonveg")} />
      {s.label} · {s.detail}
    </span>
  );
}

export function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const { count } = useStore();
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const dark = variant === "dark";
  const solid = !dark || scrolled;

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        dark ? (scrolled ? "bg-choc-950/95 shadow-lg shadow-black/30 backdrop-blur" : "bg-gradient-to-b from-black/80 to-transparent") : "border-b border-crust bg-cream/95 backdrop-blur",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Baker's Mansion home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo.webp")} alt="" width={40} height={40} className="h-10 w-10 rounded-full bg-cream object-contain ring-2 ring-gold-400" />
          <span className="leading-none">
            <span className={cx("block font-display text-lg font-extrabold", dark ? "text-gold-leaf" : "text-choc-700")}>Baker&apos;s Mansion</span>
            <span className={cx("block text-[10px] font-semibold uppercase tracking-[0.25em]", dark ? "text-gold-300/80" : "text-toast")}>Bakes &amp; Fries</span>
          </span>
        </Link>
        <nav className="ml-4 hidden items-center gap-5 lg:flex" aria-label="Main">
          {NAV.map((n) => {
            const on = n.href === "/" ? path === "/" : path?.startsWith(n.href.replace(/\/$/, ""));
            return (
              <Link key={n.href} href={n.href} className={cx("text-sm transition", dark ? (on ? "font-semibold text-white" : "text-white/70 hover:text-white") : on ? "font-semibold text-choc-700" : "text-choc-500 hover:text-choc-700")}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <span className="hidden md:block">
            <StatusPill dark={dark && !solid ? true : dark} />
          </span>
          <Link href="/search/" className={cx("grid h-11 w-11 place-items-center rounded-full", dark ? "text-white hover:bg-white/10" : "text-choc-700 hover:bg-cream-2")} aria-label="Search">
            <Search className="h-5 w-5" />
          </Link>
          <Link href="/cart/" className={cx("relative hidden h-11 w-11 place-items-center rounded-full sm:grid", dark ? "text-white hover:bg-white/10" : "text-choc-700 hover:bg-cream-2")} aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-[11px] font-bold text-choc-900">{count}</span>}
          </Link>
          <Link href="/account/" className={cx("hidden h-11 w-11 place-items-center rounded-full sm:grid", dark ? "text-white hover:bg-white/10" : "text-choc-700 hover:bg-cream-2")} aria-label="Account">
            <User className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

export function BottomNav({ dark }: { dark?: boolean }) {
  const path = usePathname() ?? "/";
  const { count } = useStore();
  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/menu/", label: "Menu", icon: UtensilsCrossed },
    { href: "/offers/", label: "Offers", icon: Percent },
    { href: "/cart/", label: "Cart", icon: ShoppingBag, badge: count },
    { href: "/account/", label: "Account", icon: User },
  ];
  return (
    <nav className={cx("fixed inset-x-0 bottom-0 z-40 border-t pb-safe sm:hidden", dark ? "border-white/10 bg-choc-950/95 backdrop-blur" : "border-crust bg-white/95 backdrop-blur")} aria-label="Bottom">
      <ul className="grid grid-cols-5">
        {tabs.map((t) => {
          const on = t.href === "/" ? path === "/" : path.startsWith(t.href.replace(/\/$/, ""));
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link href={t.href} className={cx("relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium", on ? (dark ? "text-gold-300" : "text-choc-700") : dark ? "text-white/55" : "text-choc-500")}>
                <Icon className={cx("h-5 w-5", on && "stroke-[2.4]")} aria-hidden />
                {t.label}
                {t.badge ? <span className="absolute right-[22%] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-choc-900">{t.badge}</span> : null}
                {on && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gold-400" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Sticky "View cart" bar, Swiggy style. */
export function CartBar() {
  const { cart, count, ready } = useStore();
  if (!ready || !count) return null;
  const q = quote(cart);
  return (
    <div className="fixed inset-x-0 bottom-[calc(3.5rem+var(--safe-bottom))] z-30 px-3 pb-2 sm:bottom-4 sm:px-0">
      <Link href="/cart/" className="mx-auto flex max-w-xl items-center justify-between rounded-2xl bg-choc-700 px-4 py-3 text-white shadow-2xl ring-1 ring-gold-400/40 active:scale-[0.99]">
        <span>
          <span className="block text-sm font-bold">{count} item{count > 1 ? "s" : ""} · {rupees(q.subtotal)}</span>
          <span className="block text-xs text-gold-200/80">{q.addForFreeDelivery ? `Add ${rupees(q.addForFreeDelivery)} for free delivery` : "Free delivery unlocked"}</span>
        </span>
        <span className="flex items-center gap-1 font-bold text-gold-300">
          View cart <ChevronRight className="h-5 w-5" />
        </span>
      </Link>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="kitchen-light grain mt-12 pb-24 text-white/75 sm:pb-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/logo.webp")} alt="" className="h-14 w-14 rounded-full bg-cream object-contain ring-2 ring-gold-400" />
            <div>
              <p className="font-display text-xl font-extrabold text-gold-leaf">Baker&apos;s Mansion</p>
              <p className="text-sm italic text-gold-200/80">{settings.promise}</p>
            </div>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />{settings.address}</p>
          <p className="flex gap-2"><Phone className="h-4 w-4 text-gold-400" /><a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-white">{settings.phone}</a></p>
          <p className="flex gap-2"><Clock className="h-4 w-4 text-gold-400" />Online orders 11 am to 9 pm, every day</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {NAV.slice(1).map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-white">{n.label}</Link>
          ))}
          <Link href="/custom-cake/" className="hover:text-white">Custom cakes</Link>
          <Link href="/about/" className="hover:text-white">About & contact</Link>
        </div>
        <div className="space-y-2 text-sm">
          <Link href="/about/#policies" className="block hover:text-white">Terms, privacy, refunds, delivery</Link>
          <p className="text-white/50">{settings.fssai}</p>
          <p className="text-white/50">{settings.gstin}</p>
          <p className="flex items-center gap-2 text-white/50"><ChefHat className="h-4 w-4" /> Zero-commission ordering, direct from the shop</p>
        </div>
      </div>
      <div className="brass-rule mx-auto max-w-7xl" />
      <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-white/40 sm:px-8">© {new Date().getFullYear()} Baker&apos;s Mansion, Selaiyur. Design preview with sample menu.</p>
    </footer>
  );
}

export function PageShell({ children, dark, cartBar = true, footer = true }: { children: React.ReactNode; dark?: boolean; cartBar?: boolean; footer?: boolean }) {
  return (
    <div className={cx("min-h-dvh", dark ? "bg-choc-950 text-white" : "bg-cream")}>
      <Header variant={dark ? "dark" : "light"} />
      <main className={cx(!dark && "pt-16")}>{children}</main>
      {footer && <Footer />}
      {cartBar && <CartBar />}
      <BottomNav dark={dark} />
    </div>
  );
}

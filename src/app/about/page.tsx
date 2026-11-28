import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import { settings } from "@/data/menu";

export const metadata = { title: "About & contact" };

const POLICIES = [
  { id: "terms", title: "Terms of use", body: "Orders are accepted subject to availability. Prices include GST. Delivery times are estimates. The shop may call to confirm orders beyond the usual delivery area, or cancel them." },
  { id: "privacy", title: "Privacy", body: "We collect your name, phone, email and delivery address only to deliver your order and, if you choose, send birthday reminders. You can ask us to delete your account at any time." },
  { id: "refunds", title: "Refunds and cancellations", body: "You can cancel before the kitchen accepts the order. Cakes are made to order and paid in advance; cancellations within 24 hours of the delivery time are not refundable. Refunds for paid orders go back to the same UPI account within 3 working days." },
  { id: "delivery", title: "Delivery", body: "Our own riders deliver within about 8 km of the shop. Delivery fees depend on distance and are shown before you pay. Free delivery above the amount shown in the cart." },
];

export default function About() {
  return (
    <PageShell>
      <div className="kitchen-light grain px-4 py-12 text-center text-white">
        <h1 className="font-display text-4xl font-extrabold text-gold-leaf sm:text-5xl">Baker&apos;s Mansion</h1>
        <p className="mt-1 text-lg italic text-gold-200/90">{settings.promise}</p>
        <p className="mx-auto mt-3 max-w-lg text-white/75">A neighbourhood bakery in Selaiyur since 2019. Puffs every hour, cakes to order, and golden fries all day.</p>
      </div>
      <div className="mx-auto grid max-w-3xl gap-4 px-4 pt-6 sm:grid-cols-2">
        <div className="space-y-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-crust text-sm">
          <p className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-toast" />{settings.address}</p>
          <p className="flex gap-3"><Clock className="h-5 w-5 text-toast" />Online orders 11 am to 9 pm daily</p>
          <a className="flex gap-3 font-semibold" href={`tel:${settings.phone.replace(/\s/g, "")}`}><Phone className="h-5 w-5 text-toast" />{settings.phone}</a>
          <a className="flex gap-3 font-semibold" href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle className="h-5 w-5 text-veg" />Chat on WhatsApp</a>
          <p className="text-choc-500">{settings.fssai} · {settings.gstin}</p>
        </div>
        <a href={`https://www.openstreetmap.org/?mlat=${settings.shop.lat}&mlon=${settings.shop.lng}#map=17/${settings.shop.lat}/${settings.shop.lng}`} target="_blank" rel="noreferrer" className="grid place-items-center rounded-2xl bg-choc-700 p-5 text-center text-gold-200 shadow-card">
          <MapPin className="h-10 w-10 text-gold-400" />
          <span className="mt-2 font-display text-lg font-bold">Open in maps</span>
          <span className="text-sm text-white/60">JB Complex, Selaiyur</span>
        </a>
      </div>
      <div id="policies" className="mx-auto max-w-3xl scroll-mt-24 px-4 pt-8">
        <h2 className="font-display text-2xl font-extrabold">Policies</h2>
        <p className="text-xs text-choc-500">Draft wording for the owner to review.</p>
        <div className="mt-3 space-y-3">
          {POLICIES.map((p) => (
            <details key={p.id} id={p.id} className="rounded-2xl bg-white p-4 shadow-card ring-1 ring-crust">
              <summary className="cursor-pointer font-semibold">{p.title}</summary>
              <p className="mt-2 text-sm leading-relaxed text-choc-600">{p.body}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm"><Link href="/menu/" className="font-semibold text-toast">Back to the menu →</Link></p>
        <div className="h-24" />
      </div>
    </PageShell>
  );
}

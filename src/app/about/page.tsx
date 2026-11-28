import type { Metadata } from "next";
import { Leaf, MessageCircle, Phone, Star, Mail } from "lucide-react";
import { PageShell } from "@/components/Chrome";
import Branches from "@/components/Branches";
import { EMAIL, GOOGLE_LISTING, ORDER_TEXT, PHONE_ALT, PHONE_MAIN, settings, waLink } from "@/data/menu";

export const metadata: Metadata = {
  title: "About & contact",
  description: "Baker's Mansion: locally crafted food and cakes, serving since 2010. Branches in Mappedu, Tambaram and Aalapakkam, New Perungalathur. Phones, email, hours, delivery and directions.",
};

const d = settings.delivery;
const NOTES = [
  { title: "Hours", body: "Both branches are open 11 am to 9 pm, all seven days." },
  { title: "Delivery", body: `Our own riders deliver within ${d.radiusKm} km of each shop. Fees: ₹${d.slabs[0].fee} up to ${d.slabs[0].uptoKm} km, ₹${d.slabs[1].fee} up to ${d.slabs[1].uptoKm} km, ₹${d.slabs[2].fee} up to ${d.slabs[2].uptoKm} km, ₹${d.beyond} beyond. Free above ₹${d.freeAbove}. Minimum order ₹${d.minOrder}.` },
  { title: "Ordering", body: "Order by WhatsApp or phone. Prices on this site are the prices printed in our shop menu." },
  { title: "Custom cakes", body: `Send a request on WhatsApp from the Custom cakes page. Advance notice: ${settings.cakeNotice}.` },
];

const btn = "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 font-bold";

export default function About() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-8">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold-ink">{settings.coverLine}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-choc-700 sm:text-5xl">About Baker&apos;s Mansion</h1>
        <p className="mt-1 text-lg italic text-gold-ink">{settings.promise}</p>
        <p className="mt-4 text-[17px] leading-relaxed text-choc-600">
          {settings.story} Our two shops in Mappedu, Tambaram and Aalapakkam, New Perungalathur serve chaat, sandwiches and toasties, fries, veg burgers, pizza, milkshakes, juices and ice cream, with a full counter of fresh cream cakes.
        </p>
        <p className="mt-3 flex items-center gap-2 font-semibold text-veg"><Leaf className="h-5 w-5" /> Pure vegetarian</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <a href={PHONE_MAIN.tel} className={`${btn} bg-choc-900 text-cream`}><Phone className="h-5 w-5 text-gold-400" /> {PHONE_MAIN.display} (Call / WhatsApp)</a>
          <a href={PHONE_ALT.tel} className={`${btn} bg-choc-900 text-cream`}><Phone className="h-5 w-5 text-gold-400" /> {PHONE_ALT.display} (Call)</a>
          <a href={waLink(ORDER_TEXT)} target="_blank" rel="noreferrer" className={`${btn} bg-gold-400 text-choc-900`}><MessageCircle className="h-5 w-5" /> Order on WhatsApp</a>
          <a href={GOOGLE_LISTING} target="_blank" rel="noreferrer" className={`${btn} border border-crust bg-white text-choc-700`}><Star className="h-5 w-5" /> See reviews on Google</a>
          <a href={`mailto:${EMAIL}`} className={`${btn} border border-crust bg-white text-[15px] text-choc-700 sm:col-span-2`}><Mail className="h-5 w-5 shrink-0" /> <span className="break-all">{EMAIL}</span></a>
        </div>
      </section>
      <Branches id="shops" />
      <section className="mx-auto max-w-3xl px-4" aria-labelledby="good-h">
        <h2 id="good-h" className="font-display text-2xl font-extrabold text-choc-700">Good to know</h2>
        <dl className="mt-3 divide-y divide-crust rounded-2xl bg-white shadow-card ring-1 ring-crust">
          {NOTES.map((n) => (
            <div key={n.title} className="p-4">
              <dt className="font-semibold text-choc-700">{n.title}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-choc-600">{n.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}

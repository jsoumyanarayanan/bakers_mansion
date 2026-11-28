import { MapPin, MessageCircle, Navigation, Phone, Star, Mail } from "lucide-react";
import { EMAIL, PHONE_ALT, PHONE_MAIN, branches, settings, waLink } from "@/data/menu";

const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold";

/** The two real branches, each with Call (both numbers), WhatsApp, Directions and, where known, Google reviews. */
export default function Branches({ id = "branches" }: { id?: string }) {
  const d = settings.delivery;
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-8" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="font-display text-2xl font-extrabold text-choc-700 sm:text-3xl">Our two shops</h2>
      <p className="mt-1 text-choc-600">
        Open 11 am to 9 pm daily. Delivery by our own riders within {d.radiusKm} km. Free above ₹{d.freeAbove}. Minimum order ₹{d.minOrder}.
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {branches.map((b) => (
          <article key={b.id} className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-crust">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-ink">Branch</p>
            <h3 className="mt-1 font-display text-xl font-extrabold text-choc-700">{b.name}</h3>
            <p className="mt-2 flex gap-2 text-[15px] text-choc-600">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" aria-hidden />
              {b.address}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={PHONE_MAIN.tel} className={`${btn} bg-choc-900 text-cream`}><Phone className="h-4 w-4 text-gold-400" /> {PHONE_MAIN.display.replace("+91 ", "")}</a>
              <a href={PHONE_ALT.tel} className={`${btn} bg-choc-900 text-cream`}><Phone className="h-4 w-4 text-gold-400" /> {PHONE_ALT.display.replace("+91 ", "")}</a>
              <a href={waLink(`Hi Baker's Mansion (${b.area}), I would like to place an order.`)} target="_blank" rel="noreferrer" className={`${btn} bg-gold-400 text-choc-900`}><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              <a href={b.directions} target="_blank" rel="noreferrer" className={`${btn} border border-crust bg-cream text-choc-700`}><Navigation className="h-4 w-4" /> Directions</a>
              {b.reviews && (
                <a href={b.reviews} target="_blank" rel="noreferrer" className={`${btn} col-span-2 border border-crust bg-cream text-choc-700`}><Star className="h-4 w-4" /> See reviews on Google</a>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-choc-600">
        <Mail className="h-4 w-4 text-gold-ink" aria-hidden />
        <a href={`mailto:${EMAIL}`} className="font-semibold text-toast-ink underline-offset-4 hover:underline">{EMAIL}</a>
      </p>
    </section>
  );
}

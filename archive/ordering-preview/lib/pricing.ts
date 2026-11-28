import { addonGroupById, categoryById, itemById, offers, settings } from "@/data/menu";
import type { CartLine, Item, Offer, Quote, QuoteLine } from "./types";
import { clock, inWindow, toMin } from "./time";

export type Availability = { state: "ok" | "soldout" | "later" | "window"; text: string; low?: boolean };

export function availability(it: Item, now = new Date()): Availability {
  if (it.stockLeft !== undefined && it.stockLeft <= 0) return { state: "soldout", text: "Sold out today" };
  if (it.inStock === false) return it.backAt ? { state: "later", text: `Back at ${clock(toMin(it.backAt))}` } : { state: "soldout", text: "Sold out today" };
  const cat = categoryById(it.categoryId);
  const from = cat?.availableFrom;
  const to = cat?.availableTo;
  if (!inWindow(from, to, now)) return { state: "window", text: `Available ${clock(toMin(from))} to ${clock(toMin(to))}` };
  if (it.stockLeft !== undefined && it.stockLeft <= 3) return { state: "ok", text: `Only ${it.stockLeft} left`, low: true };
  return { state: "ok", text: "" };
}

export function distanceKm(lat: number, lng: number) {
  const R = 6371;
  const { lat: sl, lng: sg } = settings.shop;
  const dLat = ((lat - sl) * Math.PI) / 180;
  const dLng = ((lng - sg) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((sl * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function deliveryFee(km: number, afterDiscount: number) {
  if (settings.freeDeliveryAbove && afterDiscount >= settings.freeDeliveryAbove && km <= settings.radiusKm) return 0;
  for (const s of settings.feeSlabs) if (km <= s.uptoKm) return s.fee;
  return settings.beyondRadiusFee;
}

export function unitPrice(it: Item, variantId?: string, addons: { id: string }[] = []) {
  let unit = it.price;
  if (it.variants?.length) unit = (it.variants.find((v) => v.id === variantId) ?? it.variants[0]).price;
  for (const gid of it.addonGroupIds ?? []) {
    const g = addonGroupById(gid);
    for (const a of addons) {
      const def = g?.addons.find((x) => x.id === a.id);
      if (def) unit += def.price;
    }
  }
  return unit;
}

function offerLive(o: Offer, now: Date) {
  if (o.startTime && o.endTime && !inWindow(o.startTime, o.endTime, now)) return false;
  return true;
}

function offerDiscount(o: Offer, lines: QuoteLine[], subtotal: number) {
  const eligible = lines.filter((l) => {
    const it = itemById(l.itemId)!;
    const byItem = !o.itemIds?.length || o.itemIds.includes(l.itemId);
    const byCat = !o.categoryIds?.length || o.categoryIds.includes(it.categoryId);
    return byItem && byCat;
  });
  const base = eligible.reduce((a, l) => a + l.lineTotal, 0);
  if (!base || subtotal < o.minOrder) return { discount: 0, free: false };
  let d = 0;
  if (o.type === "PERCENT") d = Math.round((base * o.value) / 100);
  else if (o.type === "FLAT") d = Math.min(o.value, base);
  else if (o.type === "FREE_DELIVERY") return { discount: 0, free: true };
  else if (o.type === "BUY_X_GET_Y" && o.buyQty && o.getQty) {
    const units = eligible.flatMap((l) => Array(l.qty).fill(l.unitPrice) as number[]).sort((a, b) => a - b);
    const n = Math.floor(units.length / (o.buyQty + o.getQty)) * o.getQty;
    for (let i = 0; i < n; i++) d += units[i];
  }
  if (o.maxDiscount) d = Math.min(d, o.maxDiscount);
  return { discount: d, free: false };
}

export function quote(
  cart: CartLine[],
  opts: { lat?: number; lng?: number; coupon?: string; firstOrder?: boolean; scheduled?: boolean; now?: Date } = {},
): Quote {
  const now = opts.now ?? new Date();
  const lines: QuoteLine[] = [];
  const problems: string[] = [];
  let subtotal = 0;
  let maxPrep = 0;
  let notice = 0;
  let prepay = false;
  let needsSchedule = false;
  let win: { from: string; to: string } | null = null;
  const cat = (it: Item) => categoryById(it.categoryId);

  for (const c of cart) {
    const it = itemById(c.itemId);
    if (!it) continue;
    const av = availability(it, now);
    let problem: string | undefined;
    if (av.state === "soldout" || av.state === "later") problem = av.text;
    if (cat(it)?.availableFrom) {
      const c = cat(it);
      if (c?.availableFrom && c.availableTo) {
        const w = win as { from: string; to: string } | null;
        win = { from: w && w.from > c.availableFrom ? w.from : c.availableFrom, to: w && w.to < c.availableTo ? w.to : c.availableTo };
      }
      if (av.state === "window") needsSchedule = true;
    }
    const variant = it.variants?.find((v) => v.id === c.variantId) ?? it.variants?.[0];
    const picked = c.addons
      .map((a) => {
        for (const gid of it.addonGroupIds ?? []) {
          const def = addonGroupById(gid)?.addons.find((x) => x.id === a.id);
          if (def) return { id: def.id, name: def.name, price: def.price, text: def.isText ? a.text : undefined };
        }
        return null;
      })
      .filter(Boolean) as QuoteLine["addons"];
    const unit = unitPrice(it, c.variantId, c.addons);
    const lineTotal = unit * c.qty;
    if (problem) problems.push(`${it.name}: ${problem}`);
    else {
      subtotal += lineTotal;
      maxPrep = Math.max(maxPrep, it.prepMinutes);
      notice = Math.max(notice, it.preorderHours ?? 0);
      if (it.prepayRequired) prepay = true;
    }
    lines.push({ key: c.key, itemId: it.id, name: it.name, variant: variant?.name, addons: picked, unitPrice: unit, qty: c.qty, lineTotal, diet: it.diet, problem });
  }

  const okLines = lines.filter((l) => !l.problem);
  // best automatic offer
  let discount = 0;
  let offerLabel = "";
  let free = false;
  for (const o of offers.filter((o) => !o.code && offerLive(o, now))) {
    const r = offerDiscount(o, okLines, subtotal);
    if (r.free) free = true;
    if (r.discount > discount) {
      discount = r.discount;
      offerLabel = o.title;
    }
  }
  let couponCode = "";
  let couponError = "";
  let bestCoupon: Quote["bestCoupon"] = null;
  const visibleCoupons = offers.filter((o) => o.code && offerLive(o, now) && (!o.firstOrderOnly || opts.firstOrder !== false));
  if (opts.coupon) {
    const o = offers.find((x) => x.code && x.code.toUpperCase() === opts.coupon!.trim().toUpperCase());
    if (!o || !offerLive(o, now)) couponError = "This code is not valid right now";
    else if (o.firstOrderOnly && opts.firstOrder === false) couponError = "This code is for first orders only";
    else {
      const r = offerDiscount(o, okLines, subtotal);
      if (!r.discount && !r.free) couponError = subtotal < o.minOrder ? `Add items worth ${"₹"}${(o.minOrder - subtotal) / 100} more to use this code` : "This code doesn't apply to items in your cart";
      else {
        couponCode = o.code!;
        if (r.free) free = true;
        if (r.discount >= discount) {
          discount = r.discount;
          offerLabel = o.title;
        }
      }
    }
  } else {
    for (const o of visibleCoupons) {
      const r = offerDiscount(o, okLines, subtotal);
      if (r.discount > discount && (!bestCoupon || r.discount > bestCoupon.saves)) bestCoupon = { code: o.code!, title: o.title, saves: r.discount };
    }
  }

  const after = subtotal - discount;
  let km: number | null = null;
  let fee = 0;
  let outside = false;
  if (opts.lat && opts.lng) {
    km = distanceKm(opts.lat, opts.lng);
    outside = km > settings.radiusKm;
    fee = free ? 0 : deliveryFee(km, after);
  }
  let gst = 0;
  for (const l of okLines) {
    const share = subtotal ? l.lineTotal - (discount * l.lineTotal) / subtotal : 0;
    gst += Math.round(share - share / 1.05);
  }
  const packaging = okLines.length ? settings.packagingPerOrder : 0;
  const etaBase = maxPrep + Math.ceil((km ?? 3) * 3) + 8;

  return {
    lines,
    subtotal,
    discount,
    offerLabel,
    couponCode,
    couponError,
    bestCoupon,
    deliveryFee: fee,
    packaging,
    gst,
    total: after + fee + packaging,
    distanceKm: km,
    outsideRadius: outside,
    addForFreeDelivery: !free && after < settings.freeDeliveryAbove ? settings.freeDeliveryAbove - after : 0,
    minOrderGap: Math.max(0, settings.minOrder - subtotal),
    prepayOnly: prepay,
    preorderHours: notice,
    eta: { min: etaBase, max: etaBase + 10 },
    problems,
    needsSchedule: needsSchedule || notice > 0,
    window: win,
  };
}

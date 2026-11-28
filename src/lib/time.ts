import { settings } from "@/data/menu";

/** Minutes since midnight in India time. */
export function istMinutes(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

export function clock(min: number) {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const ap = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${ap}`;
}

export type StoreStatus = { open: boolean; label: string; detail: string };

/** Both branches keep the same hours: 11 am to 9 pm, all seven days. */
export function storeStatus(now = new Date()): StoreStatus {
  const m = istMinutes(now);
  const o = toMin(settings.hours.open);
  const c = toMin(settings.hours.close);
  if (m >= o && m < c) return { open: true, label: "Open now", detail: `Closes ${clock(c)}` };
  return { open: false, label: "Closed", detail: `Opens ${clock(o)}${m >= c ? " tomorrow" : ""}` };
}

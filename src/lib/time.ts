import { settings } from "@/data/menu";

/** Minutes since midnight in India time. */
export function istMinutes(d = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function istYmd(d = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

export const toMin = (hhmm?: string) => {
  if (!hhmm) return 0;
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

export type StoreStatus = { open: boolean; asap: boolean; label: string; detail: string };

export function storeStatus(now = new Date()): StoreStatus {
  const m = istMinutes(now);
  const o = toMin(settings.hours.open);
  const c = toMin(settings.hours.close);
  if (m >= o && m < c) {
    const asap = m < c - settings.lastOrderMins;
    return { open: true, asap, label: "Open", detail: `Closes ${clock(c)}` };
  }
  return { open: false, asap: false, label: "Closed", detail: m < o ? `Opens ${clock(o)} today` : `Opens ${clock(o)} tomorrow` };
}

export function inWindow(from?: string, to?: string, now = new Date()) {
  if (!from || !to) return true;
  const m = istMinutes(now);
  return m >= toMin(from) && m < toMin(to);
}

/** Bookable slots for the next N days (preview: no capacity counting). */
export function slots(noticeHours = 0, now = new Date(), win: { from: string; to: string } | null = null) {
  const earliest = now.getTime() + Math.max(45, noticeHours * 60) * 60000;
  const days: { date: string; label: string; slots: { at: string; label: string }[] }[] = [];
  for (let i = 0; i < settings.scheduleDays; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const ymd = istYmd(d);
    const list: { at: string; label: string }[] = [];
    const start = Math.max(toMin(settings.hours.open), win ? toMin(win.from) : 0);
    const end = Math.min(toMin(settings.hours.close), win ? toMin(win.to) : 24 * 60);
    for (let m = start; m + settings.slotMinutes <= end; m += settings.slotMinutes) {
      const at = new Date(`${ymd}T${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00+05:30`);
      if (at.getTime() < earliest) continue;
      list.push({ at: at.toISOString(), label: `${clock(m)} – ${clock(m + settings.slotMinutes)}` });
    }
    if (list.length) {
      const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short" }).format(d);
      days.push({ date: ymd, label, slots: list });
    }
  }
  return days;
}

export function slotLabel(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);
}

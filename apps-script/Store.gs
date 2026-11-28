/**
 * Store settings, opening hours, slots, delivery distance and fees.
 * All times are Asia/Kolkata.
 */

var TZ = 'Asia/Kolkata';
var DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

var DEFAULT_SETTINGS = {
  storeName: "Baker's Mansion",
  tagline: 'Bakes & Fries',
  phone: '+91 87784 03470',
  whatsapp: '918778403470',
  address: '5A/160, Ground Floor, JB Complex, Thiruvancherri Village, Selaiyur, Chennai',
  shopLat: 12.9206,
  shopLng: 80.1385,
  upiId: 'bakersmansion@upi',
  payeeName: "Baker's Mansion",
  gstin: '',
  fssai: '',
  hours: {
    sun: { open: '11:00', close: '21:00' },
    mon: { open: '11:00', close: '21:00' },
    tue: { open: '11:00', close: '21:00' },
    wed: { open: '11:00', close: '21:00' },
    thu: { open: '11:00', close: '21:00' },
    fri: { open: '11:00', close: '21:00' },
    sat: { open: '11:00', close: '21:00' },
  },
  lastOrderMins: 20,
  override: null, // { closed: true, reason: '...', until: ISO }
  busyExtraMin: 0,
  pauseAsap: false,
  slotMinutes: 30,
  slotCapacity: 8,
  scheduleDays: 7,
  minutesPerQueuedOrder: 4,
  minutesPerKm: 3,
  radiusKm: 8,
  feeSlabs: [
    { uptoKm: 3, fee: 2000 },
    { uptoKm: 5, fee: 4000 },
    { uptoKm: 8, fee: 6000 },
  ],
  beyondRadiusFee: 8000,
  freeDeliveryAbove: 49900,
  minOrder: 14900,
  cashEnabled: true,
  payTimeoutMin: 15,
  telegramBotToken: '', // kept server-side only
  telegramChatId: '',
  googlePlaceId: '',
  googleApiKey: '', // kept server-side only
  googleClientId: '',
  birthdayDaysBefore: 10,
  birthdayOffer: 'Celebrate with a Baker’s Mansion cake: use code BDAY10 for 10% off.',
  ratingThreshold: 4,
  bestsellerMinSold: 5,
  stats: null,
};

/** Keys never sent to the browser. */
var PRIVATE_SETTINGS = { telegramBotToken: 1, googleApiKey: 1, stats: 1, costPrice: 1 };

var _settings = null;
function settings_() {
  if (_settings) return _settings;
  var s = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  readAll_('Settings').forEach(function (r) {
    s[r.key] = r.value;
  });
  _settings = s;
  return s;
}

function publicSettings_() {
  var s = settings_();
  var out = {};
  for (var k in s) if (!PRIVATE_SETTINGS[k]) out[k] = s[k];
  return out;
}

function saveSetting_(key, value) {
  var row = findRow_('Settings', key);
  if (row < 0) insert_('Settings', { key: key, value: value });
  else save_('Settings', { _row: row, key: key, value: value });
  _settings = null;
}

// ---------- time helpers ----------

function fmt_(d, pattern) {
  return Utilities.formatDate(d, TZ, pattern);
}
function hhmm_(d) {
  return fmt_(d, 'HH:mm');
}
function ymd_(d) {
  return fmt_(d, 'yyyy-MM-dd');
}
function toMin_(hhmm) {
  if (!hhmm) return null;
  var p = String(hhmm).split(':');
  return Number(p[0]) * 60 + Number(p[1] || 0);
}
function dayKey_(d) {
  return DAY_KEYS[Number(fmt_(d, 'u')) % 7];
}

/** Build a Date for a local IST date (YYYY-MM-DD) and minutes since midnight. */
function istDate_(ymd, minutes) {
  var hh = Math.floor(minutes / 60);
  var mm = minutes % 60;
  var iso = ymd + 'T' + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ':00+05:30';
  return new Date(iso);
}

/** Opening window for a date, considering holidays. Returns {open, close} in minutes or null if closed. */
function windowFor_(d) {
  var s = settings_();
  var key = ymd_(d);
  var hol = readAll_('Holidays').filter(function (h) {
    return h.date === key;
  })[0];
  if (hol) {
    if (hol.closed) return null;
    if (hol.openAt && hol.closeAt) return { open: toMin_(hol.openAt), close: toMin_(hol.closeAt) };
  }
  var h = s.hours[dayKey_(d)];
  if (!h || !h.open || !h.close || h.closed) return null;
  return { open: toMin_(h.open), close: toMin_(h.close) };
}

/** Current store status for the top bar. */
function storeStatus_(now) {
  now = now || new Date();
  var s = settings_();
  if (s.override && s.override.closed) {
    var until = s.override.until ? new Date(s.override.until) : null;
    if (!until || until > now) {
      return { open: false, asap: false, label: 'Closed', reason: s.override.reason || '', reopensAt: s.override.until || null };
    }
  }
  var w = windowFor_(now);
  var mins = toMin_(hhmm_(now));
  if (w && mins >= w.open && mins < w.close) {
    var asap = !s.pauseAsap && mins < w.close - s.lastOrderMins;
    return {
      open: true,
      asap: asap,
      label: s.busyExtraMin > 0 ? 'Busy' : 'Open',
      closesAt: minutesLabel_(w.close),
      busyExtraMin: s.busyExtraMin,
    };
  }
  // find next opening
  for (var i = 0; i < 8; i++) {
    var d = new Date(now.getTime() + i * 86400000);
    var wi = windowFor_(d);
    if (!wi) continue;
    if (i === 0 && mins >= wi.open) continue;
    return { open: false, asap: false, label: 'Closed', opensAt: (i === 0 ? 'today ' : i === 1 ? 'tomorrow ' : fmt_(d, 'EEE') + ' ') + minutesLabel_(wi.open) };
  }
  return { open: false, asap: false, label: 'Closed' };
}

function minutesLabel_(m) {
  var h = Math.floor(m / 60);
  var mm = m % 60;
  var ap = h >= 12 ? 'pm' : 'am';
  var h12 = h % 12 === 0 ? 12 : h % 12;
  return h12 + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + ' ' + ap;
}

/** Is an item (and its category) available at a given time? */
function inWindow_(from, to, d) {
  if (!from || !to) return true;
  var m = toMin_(hhmm_(d));
  return m >= toMin_(from) && m < toMin_(to);
}

/** Bookable delivery slots for the next N days. */
function slots_(minNoticeHours, windowFrom, windowTo) {
  var s = settings_();
  var now = new Date();
  var earliest = now.getTime() + Math.max(45, (minNoticeHours || 0) * 60) * 60000;
  var counts = {};
  readLast_('Orders', 400).forEach(function (o) {
    if (o.scheduledFor && o.status !== 'CANCELLED') counts[o.scheduledFor] = (counts[o.scheduledFor] || 0) + 1;
  });
  var days = [];
  for (var i = 0; i < s.scheduleDays; i++) {
    var d = new Date(now.getTime() + i * 86400000);
    var w = windowFor_(d);
    if (!w) continue;
    var ymd = ymd_(d);
    var list = [];
    var start = w.open;
    var end = w.close;
    if (windowFrom) start = Math.max(start, toMin_(windowFrom));
    if (windowTo) end = Math.min(end, toMin_(windowTo));
    for (var m = start; m + s.slotMinutes <= end; m += s.slotMinutes) {
      var at = istDate_(ymd, m);
      if (at.getTime() < earliest) continue;
      var iso = at.toISOString();
      var used = counts[iso] || 0;
      list.push({ at: iso, label: minutesLabel_(m) + ' – ' + minutesLabel_(m + s.slotMinutes), full: used >= s.slotCapacity });
    }
    if (list.length) days.push({ date: ymd, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmt_(d, 'EEE d MMM'), slots: list });
  }
  return days;
}

// ---------- distance & fee ----------

function distanceKm_(lat, lng) {
  var s = settings_();
  var R = 6371;
  var dLat = ((lat - s.shopLat) * Math.PI) / 180;
  var dLng = ((lng - s.shopLng) * Math.PI) / 180;
  var a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((s.shopLat * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function deliveryFee_(km, subtotalAfterDiscount) {
  var s = settings_();
  if (s.freeDeliveryAbove && subtotalAfterDiscount >= s.freeDeliveryAbove && km <= s.radiusKm) return 0;
  var slabs = (s.feeSlabs || []).slice().sort(function (a, b) {
    return a.uptoKm - b.uptoKm;
  });
  for (var i = 0; i < slabs.length; i++) if (km <= slabs[i].uptoKm) return slabs[i].fee;
  return s.beyondRadiusFee || 0;
}

/** Estimated ASAP minutes range. */
function eta_(maxPrep, km) {
  var s = settings_();
  var queue = readLast_('Orders', 150).filter(function (o) {
    return o.status === 'CONFIRMED' || o.status === 'PREPARING' || o.status === 'PLACED';
  }).length;
  var base = maxPrep + queue * s.minutesPerQueuedOrder + Math.ceil(km * s.minutesPerKm) + (s.busyExtraMin || 0) + 5;
  return { min: Math.round(base), max: Math.round(base + 10) };
}

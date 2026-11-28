/**
 * Baker's Mansion backend: Google Sheets data layer.
 * Each tab is a table with a header row. Money is stored in paise.
 * JSON columns hold arrays/objects as JSON text.
 */

var TABLES = {
  Settings: ['key', 'value'],
  Categories: ['id', 'name', 'slug', 'tagline', 'image', 'sort', 'enabled', 'availableFrom', 'availableTo'],
  Items: [
    'id', 'categoryId', 'name', 'slug', 'description', 'diet', 'price', 'compareAt', 'costPrice', 'gstRate',
    'packaging', 'prepMinutes', 'preorderHours', 'prepayRequired', 'shelfLife', 'serves', 'allergens', 'tags',
    'enabled', 'inStock', 'backInStockAt', 'stockQty', 'dailyResetQty', 'lowStockAt', 'availableFrom',
    'availableTo', 'pinned', 'hideFromRecs', 'sort', 'images', 'variants', 'addonGroupIds', 'pairIds', 'updatedAt',
  ],
  AddonGroups: ['id', 'name', 'minSelect', 'maxSelect', 'addons'],
  Orders: [
    'id', 'ref', 'email', 'status', 'scheduledFor', 'etaMin', 'etaMax', 'customerName', 'phone', 'addressLine',
    'landmark', 'lat', 'lng', 'distanceKm', 'outsideRadius', 'notes', 'items', 'subtotal', 'discount',
    'deliveryFee', 'packaging', 'gst', 'total', 'couponCode', 'offerLabel', 'paymentMethod', 'paymentStatus',
    'paidVia', 'markedPaidBy', 'markedPaidAt', 'utr', 'payBy', 'riderId', 'riderName', 'cancelReason',
    'stockCommitted', 'placedAt', 'confirmedAt', 'preparingAt', 'readyAt', 'dispatchedAt', 'arrivedAt',
    'deliveredAt', 'cancelledAt', 'rated',
  ],
  Customers: [
    'email', 'name', 'image', 'phone', 'birthday', 'anniversary', 'prepayOnly', 'blocked', 'marketingOk',
    'notes', 'addresses', 'lastBirthdayMail', 'createdAt',
  ],
  Offers: [
    'id', 'title', 'description', 'code', 'type', 'value', 'maxDiscount', 'minOrder', 'buyQty', 'getQty',
    'itemIds', 'categoryIds', 'daysOfWeek', 'startTime', 'endTime', 'validFrom', 'validTo', 'usageLimit',
    'perCustomer', 'firstOrderOnly', 'visible', 'active', 'used',
  ],
  Banners: ['id', 'title', 'subtitle', 'image', 'href', 'sort', 'active'],
  Reviews: [
    'id', 'source', 'externalId', 'author', 'authorPhoto', 'rating', 'text', 'relativeTime', 'email', 'orderId',
    'itemId', 'shown', 'sort', 'reply', 'createdAt',
  ],
  Holidays: ['date', 'closed', 'openAt', 'closeAt', 'note'],
  Staff: ['id', 'name', 'phone', 'pinHash', 'role', 'active'],
  Audit: ['at', 'staffId', 'staffName', 'action', 'entity', 'entityId', 'detail'],
  CakeRequests: [
    'id', 'email', 'name', 'phone', 'occasion', 'weightKg', 'flavour', 'eggless', 'message', 'refImage', 'date',
    'budget', 'status', 'quote', 'notes', 'createdAt',
  ],
  StockAlerts: ['email', 'itemId', 'createdAt', 'sentAt'],
  PriceHistory: ['at', 'itemId', 'itemName', 'oldPrice', 'newPrice', 'staffName'],
};

var JSON_COLS = {
  value: 1, allergens: 1, tags: 1, images: 1, variants: 1, addonGroupIds: 1, pairIds: 1, addons: 1, items: 1,
  addresses: 1, itemIds: 1, categoryIds: 1, daysOfWeek: 1, detail: 1,
};
var NUM_COLS = {
  sort: 1, price: 1, compareAt: 1, costPrice: 1, gstRate: 1, packaging: 1, prepMinutes: 1, preorderHours: 1,
  stockQty: 1, dailyResetQty: 1, lowStockAt: 1, minSelect: 1, maxSelect: 1, etaMin: 1, etaMax: 1, lat: 1, lng: 1,
  distanceKm: 1, subtotal: 1, discount: 1, deliveryFee: 1, gst: 1, total: 1, value_num: 1, maxDiscount: 1,
  minOrder: 1, buyQty: 1, getQty: 1, usageLimit: 1, perCustomer: 1, used: 1, rating: 1, weightKg: 1, budget: 1,
  quote: 1, oldPrice: 1, newPrice: 1,
};
var BOOL_COLS = {
  enabled: 1, prepayRequired: 1, inStock: 1, pinned: 1, hideFromRecs: 1, outsideRadius: 1, stockCommitted: 1,
  prepayOnly: 1, blocked: 1, marketingOk: 1, firstOrderOnly: 1, visible: 1, active: 1, shown: 1, closed: 1,
  eggless: 1, rated: 1,
};

/** Per-execution cache of sheet reads. */
var _readCache = {};

function ss_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) throw new Error('Missing sheet tab: ' + name + '. Run setup() once.');
  return sh;
}

function decode_(col, v) {
  if (v instanceof Date) return v.toISOString();
  if (JSON_COLS[col]) {
    if (v === '' || v === null || v === undefined) return col === 'value' ? null : [];
    if (typeof v !== 'string') return v;
    try {
      return JSON.parse(v);
    } catch (e) {
      return v;
    }
  }
  if (NUM_COLS[col] || (TABLE_NUM_OVERRIDES[col] === 1)) {
    if (v === '' || v === null || v === undefined) return null;
    var n = Number(v);
    return isNaN(n) ? null : n;
  }
  if (BOOL_COLS[col]) return v === true || v === 'TRUE' || v === 'true' || v === 1;
  if (v === null || v === undefined) return '';
  return typeof v === 'string' ? v : String(v);
}
var TABLE_NUM_OVERRIDES = {};

function encode_(col, v) {
  if (JSON_COLS[col]) return v === null || v === undefined ? '' : JSON.stringify(v);
  if (v === null || v === undefined) return '';
  if (BOOL_COLS[col]) return v ? true : false;
  return v;
}

/** Read all rows of a table as objects (with _row = sheet row number). */
function readAll_(table) {
  if (_readCache[table]) return _readCache[table];
  var sh = sheet_(table);
  var cols = TABLES[table];
  var last = sh.getLastRow();
  var out = [];
  if (last >= 2) {
    var values = sh.getRange(2, 1, last - 1, cols.length).getValues();
    for (var i = 0; i < values.length; i++) {
      var r = values[i];
      if (r[0] === '' || r[0] === null) continue;
      var o = { _row: i + 2 };
      for (var c = 0; c < cols.length; c++) o[cols[c]] = decode_(cols[c], r[c]);
      out.push(o);
    }
  }
  _readCache[table] = out;
  return out;
}

/** Read only the last n rows (for large logs such as Orders). */
function readLast_(table, n) {
  var sh = sheet_(table);
  var cols = TABLES[table];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var start = Math.max(2, last - n + 1);
  var values = sh.getRange(start, 1, last - start + 1, cols.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    if (r[0] === '' || r[0] === null) continue;
    var o = { _row: start + i };
    for (var c = 0; c < cols.length; c++) o[cols[c]] = decode_(cols[c], r[c]);
    out.push(o);
  }
  return out;
}

function toRow_(table, obj) {
  return TABLES[table].map(function (c) {
    return encode_(c, obj[c]);
  });
}

function insert_(table, obj) {
  var sh = sheet_(table);
  sh.appendRow(toRow_(table, obj));
  delete _readCache[table];
  return obj;
}

function insertMany_(table, objs) {
  if (!objs.length) return;
  var sh = sheet_(table);
  var rows = objs.map(function (o) {
    return toRow_(table, o);
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, TABLES[table].length).setValues(rows);
  delete _readCache[table];
}

/** Find the sheet row holding key=value in the first column (fast column scan). */
function findRow_(table, keyValue) {
  var sh = sheet_(table);
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(keyValue)) return i + 2;
  }
  return -1;
}

function getById_(table, keyValue) {
  var row = findRow_(table, keyValue);
  if (row < 0) return null;
  var cols = TABLES[table];
  var r = sheet_(table).getRange(row, 1, 1, cols.length).getValues()[0];
  var o = { _row: row };
  for (var c = 0; c < cols.length; c++) o[cols[c]] = decode_(cols[c], r[c]);
  return o;
}

/** Write the whole object back to its row (object must carry _row or a findable key). */
function save_(table, obj) {
  var row = obj._row || findRow_(table, obj[TABLES[table][0]]);
  if (row < 0) return insert_(table, obj);
  sheet_(table)
    .getRange(row, 1, 1, TABLES[table].length)
    .setValues([toRow_(table, obj)]);
  delete _readCache[table];
  return obj;
}

/** Update a few fields of a row by key. */
function patch_(table, keyValue, fields) {
  var cur = getById_(table, keyValue);
  if (!cur) throw new Error(table + ' not found: ' + keyValue);
  for (var k in fields) cur[k] = fields[k];
  return save_(table, cur);
}

function remove_(table, keyValue) {
  var row = findRow_(table, keyValue);
  if (row > 0) sheet_(table).deleteRow(row);
  delete _readCache[table];
}

function uid_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

function nowIso_() {
  return new Date().toISOString();
}

function clean_(o) {
  var c = {};
  for (var k in o) if (k !== '_row') c[k] = o[k];
  return c;
}

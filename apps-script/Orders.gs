/**
 * Orders: placing, status changes, Mark paid, cancellations, stock.
 */

var STATUS_FLOW = ['AWAITING_PAYMENT', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED'];
var STATUS_TIME = {
  CONFIRMED: 'confirmedAt',
  PREPARING: 'preparingAt',
  READY: 'readyAt',
  OUT_FOR_DELIVERY: 'dispatchedAt',
  DELIVERED: 'deliveredAt',
  CANCELLED: 'cancelledAt',
};

function nextRef_() {
  var ym = fmt_(new Date(), 'yyMM');
  var seq = settings_().orderSeq || { ym: ym, n: 0 };
  if (seq.ym !== ym) seq = { ym: ym, n: 0 };
  seq.n += 1;
  saveSetting_('orderSeq', seq);
  var n = String(seq.n);
  while (n.length < 4) n = '0' + n;
  return 'BM' + ym + '-' + n;
}

function placeOrder_(req) {
  var who = customer_(req);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    _readCache = {};
    _settings = null;
    var a = req.address || {};
    if (!a.line1 || !a.lat || !a.lng) throw new Error('Please add your delivery address and pin it on the map');
    var phone = String(req.phone || '').replace(/[^\d+]/g, '');
    if (phone.replace(/\D/g, '').length < 10) throw new Error('Please enter a 10-digit phone number');
    var q = quote_(req.cart, {
      lat: a.lat,
      lng: a.lng,
      couponCode: req.couponCode,
      email: who.email,
      scheduledFor: req.scheduledFor,
    });
    if (q.errors.length) {
      var e = new Error(q.errors[0].message);
      e.code = 'CART';
      e.data = q;
      throw e;
    }
    if (!q.lines.length) throw new Error('Your cart is empty');
    if (!q.minOrderOk) throw new Error(q.notices[0]);
    var status = storeStatus_();
    var scheduled = req.scheduledFor ? new Date(req.scheduledFor) : null;
    if (!scheduled && q.needSchedule) throw new Error(status.asap ? 'This order needs a scheduled slot' : 'We are not taking ASAP orders right now. Please pick a slot.');
    if (scheduled) {
      var ok = slots_(q.preorderHours).some(function (d) {
        return d.slots.some(function (s) {
          return s.at === scheduled.toISOString() && !s.full;
        });
      });
      if (!ok) throw new Error('That slot is no longer available. Please pick another.');
    }
    var method = req.paymentMethod;
    if (q.paymentMethods.indexOf(method) < 0) method = q.paymentMethods[0];

    // reserve stock
    commitStock_(q.lines, -1);

    var s = settings_();
    var now = new Date();
    var order = {
      id: uid_(),
      ref: nextRef_(),
      email: who.email,
      status: method === 'UPI_NOW' ? 'AWAITING_PAYMENT' : 'PLACED',
      scheduledFor: scheduled ? scheduled.toISOString() : '',
      etaMin: scheduled ? '' : q.eta.min,
      etaMax: scheduled ? '' : q.eta.max,
      customerName: String(req.name || who.name || '').slice(0, 60),
      phone: phone,
      addressLine: String(a.line1).slice(0, 200),
      landmark: String(a.landmark || '').slice(0, 100),
      lat: Number(a.lat),
      lng: Number(a.lng),
      distanceKm: q.distanceKm,
      outsideRadius: q.outsideRadius,
      notes: String(req.notes || '').slice(0, 300),
      items: q.lines,
      subtotal: q.subtotal,
      discount: q.discount,
      deliveryFee: q.deliveryFee,
      packaging: q.packaging,
      gst: q.gst,
      total: q.total,
      couponCode: q.couponCode || '',
      offerLabel: q.offerLabel || '',
      paymentMethod: method,
      paymentStatus: 'UNPAID',
      paidVia: '',
      markedPaidBy: '',
      markedPaidAt: '',
      utr: '',
      payBy: method === 'UPI_NOW' ? new Date(now.getTime() + s.payTimeoutMin * 60000).toISOString() : '',
      riderId: '',
      riderName: '',
      cancelReason: '',
      stockCommitted: true,
      placedAt: now.toISOString(),
      confirmedAt: '',
      preparingAt: '',
      readyAt: '',
      dispatchedAt: '',
      arrivedAt: '',
      deliveredAt: '',
      cancelledAt: '',
      rated: false,
    };
    insert_('Orders', order);
    if (q.couponCode) bumpOfferUse_(q.couponCode);

    // remember phone and address
    var c = getById_('Customers', who.email);
    if (c) {
      c.phone = phone;
      if (!c.name) c.name = order.customerName;
      var addrs = c.addresses || [];
      var exists = addrs.some(function (x) {
        return x.line1 === a.line1;
      });
      if (!exists && req.saveAddress !== false) {
        addrs.unshift({ id: uid_(), label: a.label || 'Home', line1: a.line1, landmark: a.landmark || '', lat: Number(a.lat), lng: Number(a.lng) });
        c.addresses = addrs.slice(0, 6);
      }
      save_('Customers', c);
    }
    bumpVersion_('orders');
    if (order.status === 'PLACED') notifyNewOrder_(order);
    return { order: customerOrder_(order) };
  } finally {
    lock.releaseLock();
  }
}

function bumpOfferUse_(code) {
  var o = readAll_('Offers').filter(function (x) {
    return x.code === code;
  })[0];
  if (o) {
    o.used = (o.used || 0) + 1;
    save_('Offers', o);
  }
}

/** sign = -1 to take stock, +1 to return it. */
function commitStock_(lines, sign) {
  var changed = {};
  lines.forEach(function (l) {
    var it = changed[l.itemId] || getById_('Items', l.itemId);
    if (!it) return;
    if (it.stockQty !== null && it.stockQty !== undefined && it.stockQty !== '') {
      it.stockQty = Math.max(0, Number(it.stockQty) + sign * l.qty);
    }
    (it.variants || []).forEach(function (v) {
      if (v.id === l.variantId && v.stockQty !== null && v.stockQty !== undefined && v.stockQty !== '') {
        v.stockQty = Math.max(0, Number(v.stockQty) + sign * l.qty);
      }
    });
    changed[l.itemId] = it;
  });
  for (var id in changed) {
    var it = changed[id];
    save_('Items', it);
    if (sign < 0 && it.stockQty !== null && it.stockQty !== '' && it.stockQty <= (it.lowStockAt || 3)) {
      notifyLowStock_(it);
    }
  }
  if (Object.keys(changed).length) bumpVersion_('menu');
}

/** Fields the customer may see. */
function customerOrder_(o) {
  var s = settings_();
  var showQr =
    o.paymentStatus !== 'PAID' &&
    o.status !== 'CANCELLED' &&
    (o.paymentMethod === 'UPI_NOW' || ((o.paymentMethod === 'UPI_ON_DELIVERY' || o.paymentMethod === 'CASH') && !!o.arrivedAt));
  return {
    id: o.id,
    ref: o.ref,
    status: o.status,
    scheduledFor: o.scheduledFor,
    etaMin: o.etaMin,
    etaMax: o.etaMax,
    customerName: o.customerName,
    phone: o.phone,
    addressLine: o.addressLine,
    landmark: o.landmark,
    distanceKm: o.distanceKm,
    outsideRadius: o.outsideRadius,
    notes: o.notes,
    items: o.items,
    subtotal: o.subtotal,
    discount: o.discount,
    deliveryFee: o.deliveryFee,
    packaging: o.packaging,
    gst: o.gst,
    total: o.total,
    couponCode: o.couponCode,
    offerLabel: o.offerLabel,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    paidVia: o.paidVia,
    payBy: o.payBy,
    riderName: o.riderName,
    cancelReason: o.cancelReason,
    placedAt: o.placedAt,
    confirmedAt: o.confirmedAt,
    preparingAt: o.preparingAt,
    readyAt: o.readyAt,
    dispatchedAt: o.dispatchedAt,
    arrivedAt: o.arrivedAt,
    deliveredAt: o.deliveredAt,
    cancelledAt: o.cancelledAt,
    rated: o.rated,
    showQr: showQr,
    upi: showQr ? upiLink_(o) : '',
    shopPhone: s.phone,
  };
}

function upiLink_(o) {
  var s = settings_();
  return (
    'upi://pay?pa=' + encodeURIComponent(s.upiId) +
    '&pn=' + encodeURIComponent(s.payeeName) +
    '&am=' + (o.total / 100).toFixed(2) +
    '&cu=INR&tn=' + encodeURIComponent(o.ref) +
    '&tr=' + encodeURIComponent(o.ref)
  );
}

function myOrder_(req) {
  var who = customer_(req);
  var o = getById_('Orders', req.id);
  if (!o || o.email !== who.email) throw new Error('Order not found');
  return { order: customerOrder_(o) };
}

function cancelMyOrder_(req) {
  var who = customer_(req);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = getById_('Orders', req.id);
    if (!o || o.email !== who.email) throw new Error('Order not found');
    if (['AWAITING_PAYMENT', 'PLACED'].indexOf(o.status) < 0) throw new Error('The kitchen has started. Please call the shop to cancel.');
    if (o.paymentStatus === 'PAID') throw new Error('This order is paid. Please call the shop for a refund.');
    cancel_(o, 'Cancelled by customer', null);
    return { order: customerOrder_(o) };
  } finally {
    lock.releaseLock();
  }
}

function cancel_(o, reason, who) {
  if (o.status === 'CANCELLED') return o;
  if (o.stockCommitted) commitStock_(o.items, +1);
  o.stockCommitted = false;
  o.status = 'CANCELLED';
  o.cancelReason = reason;
  o.cancelledAt = nowIso_();
  save_('Orders', o);
  bumpVersion_('orders');
  if (who) audit_(who, 'cancel', 'Order', o.ref, { reason: reason });
  return o;
}

// ---------- staff actions ----------

function setStatus_(req) {
  var who = staff_(req, 'RIDER');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = getById_('Orders', req.id);
    if (!o) throw new Error('Order not found');
    var to = req.status;
    if (to === 'CANCELLED') {
      if (who.role === 'RIDER') throw new Error('Riders cannot cancel');
      cancel_(o, req.reason || 'Cancelled by shop', who);
      return { order: staffOrder_(o) };
    }
    if (STATUS_FLOW.indexOf(to) < 0) throw new Error('Unknown status');
    if (who.role === 'RIDER' && ['OUT_FOR_DELIVERY', 'DELIVERED'].indexOf(to) < 0) throw new Error('Riders can only mark picked up or delivered');
    if (o.status === 'AWAITING_PAYMENT' && to !== 'PLACED' && o.paymentStatus !== 'PAID') {
      throw new Error('This order is waiting for payment. Mark it paid first.');
    }
    o.status = to;
    if (STATUS_TIME[to]) o[STATUS_TIME[to]] = nowIso_();
    if (to === 'OUT_FOR_DELIVERY' && who.role === 'RIDER' && !o.riderId) {
      o.riderId = who.sid;
      o.riderName = who.name;
    }
    save_('Orders', o);
    bumpVersion_('orders');
    audit_(who, 'status:' + to, 'Order', o.ref, null);
    return { order: staffOrder_(o) };
  } finally {
    lock.releaseLock();
  }
}

function markPaid_(req) {
  var who = staff_(req, 'RIDER');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = getById_('Orders', req.id);
    if (!o) throw new Error('Order not found');
    if (o.status === 'CANCELLED') throw new Error('This order was cancelled');
    if (o.paymentStatus === 'PAID') return { order: staffOrder_(o) };
    o.paymentStatus = 'PAID';
    o.paidVia = req.via === 'CASH' ? 'CASH' : 'UPI';
    o.markedPaidBy = who.name;
    o.markedPaidAt = nowIso_();
    if (req.utr) o.utr = String(req.utr).slice(0, 30);
    var wasWaiting = o.status === 'AWAITING_PAYMENT';
    if (wasWaiting) {
      o.status = 'PLACED';
      o.payBy = '';
    }
    save_('Orders', o);
    bumpVersion_('orders');
    audit_(who, 'markPaid:' + o.paidVia, 'Order', o.ref, { total: o.total });
    if (wasWaiting) notifyNewOrder_(o);
    return { order: staffOrder_(o) };
  } finally {
    lock.releaseLock();
  }
}

function markUnpaid_(req) {
  var who = staff_(req, 'MANAGER');
  var o = getById_('Orders', req.id);
  if (!o) throw new Error('Order not found');
  o.paymentStatus = 'UNPAID';
  o.paidVia = '';
  o.markedPaidBy = '';
  o.markedPaidAt = '';
  save_('Orders', o);
  bumpVersion_('orders');
  audit_(who, 'markUnpaid', 'Order', o.ref, null);
  return { order: staffOrder_(o) };
}

function assignRider_(req) {
  var who = staff_(req, 'COUNTER');
  var o = getById_('Orders', req.id);
  if (!o) throw new Error('Order not found');
  var r = readAll_('Staff').filter(function (x) {
    return x.id === req.riderId;
  })[0];
  o.riderId = r ? r.id : '';
  o.riderName = r ? r.name : '';
  save_('Orders', o);
  bumpVersion_('orders');
  audit_(who, 'assignRider', 'Order', o.ref, { rider: o.riderName });
  return { order: staffOrder_(o) };
}

function riderArrived_(req) {
  var who = staff_(req, 'RIDER');
  var o = getById_('Orders', req.id);
  if (!o) throw new Error('Order not found');
  o.arrivedAt = nowIso_();
  if (o.status !== 'OUT_FOR_DELIVERY') {
    o.status = 'OUT_FOR_DELIVERY';
    o.dispatchedAt = o.dispatchedAt || o.arrivedAt;
  }
  save_('Orders', o);
  bumpVersion_('orders');
  audit_(who, 'arrived', 'Order', o.ref, null);
  return { order: staffOrder_(o) };
}

function staffOrder_(o) {
  var c = customerOrder_(o);
  c.email = o.email;
  c.lat = o.lat;
  c.lng = o.lng;
  c.riderId = o.riderId;
  c.markedPaidBy = o.markedPaidBy;
  c.markedPaidAt = o.markedPaidAt;
  c.utr = o.utr;
  c.upi = upiLink_(o);
  return c;
}

function board_(req) {
  var who = staff_(req, 'RIDER');
  var since = Date.now() - 36 * 3600 * 1000;
  var list = readLast_('Orders', 400).filter(function (o) {
    var active = o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
    var recent = new Date(o.placedAt).getTime() > since;
    var unpaidDone = o.status === 'DELIVERED' && o.paymentStatus !== 'PAID';
    return active || recent || unpaidDone;
  });
  if (who.role === 'RIDER') {
    list = list.filter(function (o) {
      return o.riderId === who.sid || (!o.riderId && o.status === 'READY');
    });
  }
  list.sort(function (a, b) {
    return a.placedAt < b.placedAt ? 1 : -1;
  });
  return {
    orders: list.map(staffOrder_),
    version: version_('orders'),
    store: storeStatus_(),
    riders: readAll_('Staff')
      .filter(function (s) {
        return s.role === 'RIDER' && s.active;
      })
      .map(function (s) {
        return { id: s.id, name: s.name };
      }),
  };
}

function staffOrderDetail_(req) {
  staff_(req, 'RIDER');
  var o = getById_('Orders', req.id);
  if (!o) throw new Error('Order not found');
  var c = getById_('Customers', o.email);
  var past = readLast_('Orders', 2000).filter(function (x) {
    return x.email === o.email && x.status !== 'CANCELLED';
  }).length;
  return { order: staffOrder_(o), customer: c ? { name: c.name, phone: c.phone, notes: c.notes, prepayOnly: c.prepayOnly, orders: past } : null };
}

/** Cancel prepaid orders that were not paid in time. Runs every 5 minutes. */
function expireUnpaid_() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    var now = new Date();
    readLast_('Orders', 300).forEach(function (o) {
      if (o.status === 'AWAITING_PAYMENT' && o.payBy && new Date(o.payBy) < now) {
        cancel_(o, 'Payment not received in time', null);
      }
    });
  } finally {
    lock.releaseLock();
  }
}

// ---------- change versions (cheap polling) ----------

function version_(key) {
  var v = CacheService.getScriptCache().get('ver:' + key);
  return v ? Number(v) : 0;
}
function bumpVersion_(key) {
  CacheService.getScriptCache().put('ver:' + key, String(Date.now()), 21600);
}

/**
 * Menu, availability, pricing (quote) and the offer engine.
 * Menu prices are GST-inclusive; the bill shows the GST included.
 */

function publicItem_(it, now) {
  var avail = availability_(it, now);
  return {
    id: it.id,
    categoryId: it.categoryId,
    name: it.name,
    slug: it.slug,
    description: it.description,
    diet: it.diet || 'VEG',
    price: it.price,
    compareAt: it.compareAt,
    gstRate: it.gstRate,
    prepMinutes: it.prepMinutes,
    preorderHours: it.preorderHours || 0,
    prepayRequired: !!it.prepayRequired,
    shelfLife: it.shelfLife,
    serves: it.serves,
    allergens: it.allergens || [],
    tags: it.tags || [],
    images: it.images || [],
    variants: (it.variants || []).map(function (v) {
      return { id: v.id, name: v.name, price: v.price, inStock: v.inStock !== false && (v.stockQty === null || v.stockQty === undefined || v.stockQty > 0) };
    }),
    addonGroupIds: it.addonGroupIds || [],
    pairIds: it.pairIds || [],
    availableFrom: it.availableFrom || '',
    availableTo: it.availableTo || '',
    pinned: !!it.pinned,
    sort: it.sort || 0,
    state: avail.state, // ok | soldout | later | window
    stateText: avail.text,
    lowStock: avail.low,
  };
}

function availability_(it, now) {
  now = now || new Date();
  var cat = catById_(it.categoryId);
  if (it.stockQty !== null && it.stockQty !== undefined && it.stockQty <= 0) {
    return { state: 'soldout', text: 'Sold out today' };
  }
  if (!it.inStock) {
    if (it.backInStockAt && new Date(it.backInStockAt) > now) {
      return { state: 'later', text: 'Back at ' + minutesLabel_(toMin_(hhmm_(new Date(it.backInStockAt)))) };
    }
    if (!it.backInStockAt) return { state: 'soldout', text: 'Sold out today' };
  }
  var from = it.availableFrom || (cat && cat.availableFrom);
  var to = it.availableTo || (cat && cat.availableTo);
  if (!inWindow_(from, to, now)) {
    return { state: 'window', text: 'Available ' + minutesLabel_(toMin_(from)) + ' to ' + minutesLabel_(toMin_(to)) };
  }
  var low = it.stockQty !== null && it.stockQty !== undefined && it.stockQty <= (it.lowStockAt || 3);
  return { state: 'ok', text: low ? 'Only ' + it.stockQty + ' left' : '', low: low };
}

var _cats = null;
function catById_(id) {
  if (!_cats) {
    _cats = {};
    readAll_('Categories').forEach(function (c) {
      _cats[c.id] = c;
    });
  }
  return _cats[id];
}

/** Auto-restore items whose back-in-stock time has passed. */
function autoRestock_() {
  var now = new Date();
  readAll_('Items').forEach(function (it) {
    if (!it.inStock && it.backInStockAt && new Date(it.backInStockAt) <= now) {
      it.inStock = true;
      it.backInStockAt = '';
      save_('Items', it);
      notifyBackInStock_(it);
    }
  });
}

// ---------- quote ----------

/**
 * cart: [{itemId, variantId, qty, addons:[{id, text}], notes}]
 * opts: {lat, lng, couponCode, paymentMethod, scheduledFor, email}
 */
function quote_(cart, opts) {
  opts = opts || {};
  var now = new Date();
  var s = settings_();
  var items = {};
  readAll_('Items').forEach(function (it) {
    items[it.id] = it;
  });
  var groups = {};
  readAll_('AddonGroups').forEach(function (g) {
    groups[g.id] = g;
  });
  var at = opts.scheduledFor ? new Date(opts.scheduledFor) : now;

  var lines = [];
  var errors = [];
  var subtotal = 0;
  var packaging = 0;
  var gst = 0;
  var maxPrep = 0;
  var maxNotice = 0;
  var prepay = false;
  (cart || []).forEach(function (c, idx) {
    var it = items[c.itemId];
    if (!it || !it.enabled) {
      errors.push({ index: idx, message: 'No longer on the menu' });
      return;
    }
    var avail = availability_(it, at);
    if (avail.state === 'soldout' || avail.state === 'later') {
      errors.push({ index: idx, message: it.name + ': ' + avail.text });
      return;
    }
    if (avail.state === 'window') {
      errors.push({ index: idx, message: it.name + ': ' + avail.text + '. Schedule for later.' });
      return;
    }
    var qty = Math.max(1, Math.min(50, Math.floor(c.qty || 1)));
    if (it.stockQty !== null && it.stockQty !== undefined && it.stockQty < qty) {
      errors.push({ index: idx, message: 'Only ' + it.stockQty + ' ' + it.name + ' left' });
      return;
    }
    var unit = it.price;
    var variantName = '';
    if (c.variantId) {
      var v = (it.variants || []).filter(function (x) {
        return x.id === c.variantId;
      })[0];
      if (!v || v.inStock === false || (v.stockQty !== null && v.stockQty !== undefined && v.stockQty < qty)) {
        errors.push({ index: idx, message: it.name + ': that option is sold out' });
        return;
      }
      unit = v.price;
      variantName = v.name;
    } else if ((it.variants || []).length) {
      var first = it.variants[0];
      unit = first.price;
      variantName = first.name;
    }
    var picked = [];
    var addonBad = false;
    (it.addonGroupIds || []).forEach(function (gid) {
      var g = groups[gid];
      if (!g) return;
      var chosen = (c.addons || []).filter(function (a) {
        return (g.addons || []).some(function (x) {
          return x.id === a.id;
        });
      });
      if (chosen.length < (g.minSelect || 0)) addonBad = 'Choose ' + g.name;
      if (g.maxSelect && chosen.length > g.maxSelect) addonBad = 'Too many choices for ' + g.name;
      chosen.forEach(function (a) {
        var def = g.addons.filter(function (x) {
          return x.id === a.id;
        })[0];
        if (def.inStock === false) addonBad = def.name + ' is sold out';
        picked.push({ id: def.id, name: def.name, price: def.price || 0, text: def.isText ? String(a.text || '').slice(0, 60) : undefined });
        unit += def.price || 0;
      });
    });
    if (addonBad) {
      errors.push({ index: idx, message: it.name + ': ' + addonBad });
      return;
    }
    var line = unit * qty;
    subtotal += line;
    packaging += (it.packaging || 0) * qty;
    maxPrep = Math.max(maxPrep, it.prepMinutes || 10);
    maxNotice = Math.max(maxNotice, it.preorderHours || 0);
    if (it.prepayRequired) prepay = true;
    lines.push({
      itemId: it.id,
      variantId: c.variantId || ((it.variants || [])[0] || {}).id || '',
      name: it.name,
      variant: variantName,
      unitPrice: unit,
      qty: qty,
      addons: picked,
      notes: String(c.notes || '').slice(0, 120),
      lineTotal: line,
      gstRate: it.gstRate || 5,
      categoryId: it.categoryId,
      diet: it.diet,
    });
  });

  // offers
  var off = bestOffer_(lines, subtotal, opts, now);
  var discount = off.discount;
  var afterDiscount = subtotal - discount;

  // delivery
  var km = null;
  var fee = 0;
  var outside = false;
  if (opts.lat && opts.lng) {
    km = distanceKm_(Number(opts.lat), Number(opts.lng));
    outside = km > s.radiusKm;
    fee = off.freeDelivery ? 0 : deliveryFee_(km, afterDiscount);
  }

  // GST included in prices: back it out per line, proportionally to discount
  lines.forEach(function (l) {
    var share = subtotal ? l.lineTotal - (discount * l.lineTotal) / subtotal : 0;
    gst += Math.round(share - share / (1 + l.gstRate / 100));
  });

  var total = afterDiscount + fee + packaging;
  var notices = [];
  if (s.minOrder && subtotal < s.minOrder) notices.push('Minimum order is ₹' + s.minOrder / 100);
  if (outside) notices.push('You are ' + km + ' km away, beyond our usual ' + s.radiusKm + ' km. You can still order; the shop may call to confirm.');
  var nextFree = s.freeDeliveryAbove && afterDiscount < s.freeDeliveryAbove && !off.freeDelivery ? s.freeDeliveryAbove - afterDiscount : 0;

  var status = storeStatus_(now);
  var needSchedule = maxNotice > 0 || !status.asap;
  var customer = opts.email ? getById_('Customers', opts.email) : null;
  var mustPrepay = prepay || (customer && customer.prepayOnly);
  var methods = mustPrepay ? ['UPI_NOW'] : s.cashEnabled ? ['UPI_NOW', 'UPI_ON_DELIVERY', 'CASH'] : ['UPI_NOW', 'UPI_ON_DELIVERY'];

  return {
    lines: lines,
    errors: errors,
    subtotal: subtotal,
    discount: discount,
    offerLabel: off.label,
    couponCode: off.code,
    couponError: off.couponError,
    deliveryFee: fee,
    packaging: packaging,
    gst: gst,
    total: total,
    distanceKm: km,
    outsideRadius: outside,
    notices: notices,
    addForFreeDelivery: nextFree,
    eta: km !== null ? eta_(maxPrep, km) : eta_(maxPrep, 3),
    needSchedule: needSchedule,
    preorderHours: maxNotice,
    paymentMethods: methods,
    prepayReason: prepay ? 'Cakes are paid in full when you order.' : customer && customer.prepayOnly ? 'Please pay online for this order.' : '',
    minOrderOk: !s.minOrder || subtotal >= s.minOrder,
    bestCoupon: off.suggestion || null,
  };
}

// ---------- offers ----------

function offerLive_(o, now) {
  if (!o.active) return false;
  if (o.validFrom && new Date(o.validFrom) > now) return false;
  if (o.validTo && new Date(o.validTo) < now) return false;
  if (o.usageLimit && o.used >= o.usageLimit) return false;
  var dow = Number(fmt_(now, 'u')) % 7;
  if (o.daysOfWeek && o.daysOfWeek.length && o.daysOfWeek.indexOf(dow) < 0) return false;
  if (o.startTime && o.endTime && !inWindow_(o.startTime, o.endTime, now)) return false;
  return true;
}

function offerDiscount_(o, lines, subtotal) {
  var eligible = lines.filter(function (l) {
    var byItem = !o.itemIds || !o.itemIds.length || o.itemIds.indexOf(l.itemId) >= 0;
    var byCat = !o.categoryIds || !o.categoryIds.length || o.categoryIds.indexOf(l.categoryId) >= 0;
    return byItem && byCat;
  });
  var base = eligible.reduce(function (a, l) {
    return a + l.lineTotal;
  }, 0);
  if (!base || subtotal < (o.minOrder || 0)) return { discount: 0, free: false };
  var d = 0;
  if (o.type === 'PERCENT') d = Math.round((base * o.value) / 100);
  else if (o.type === 'FLAT') d = Math.min(o.value, base);
  else if (o.type === 'FREE_DELIVERY') return { discount: 0, free: true };
  else if (o.type === 'BUY_X_GET_Y' && o.buyQty && o.getQty) {
    // cheapest units free, per group of buy+get across eligible lines
    var units = [];
    eligible.forEach(function (l) {
      for (var i = 0; i < l.qty; i++) units.push(l.unitPrice);
    });
    units.sort(function (a, b) {
      return a - b;
    });
    var groupsN = Math.floor(units.length / (o.buyQty + o.getQty));
    for (var g = 0; g < groupsN * o.getQty; g++) d += units[g];
  }
  if (o.maxDiscount) d = Math.min(d, o.maxDiscount);
  return { discount: d, free: false };
}

function customerOrderCount_(email) {
  if (!email) return 0;
  return readLast_('Orders', 2000).filter(function (o) {
    return o.email === email && o.status !== 'CANCELLED';
  }).length;
}

function bestOffer_(lines, subtotal, opts, now) {
  var res = { discount: 0, label: '', code: '', freeDelivery: false, couponError: '', suggestion: null };
  if (!lines.length) return res;
  var offers = readAll_('Offers').filter(function (o) {
    return offerLive_(o, now);
  });
  var firstOrder = customerOrderCount_(opts.email) === 0;
  function allowed(o) {
    if (o.firstOrderOnly && !firstOrder) return false;
    return true;
  }
  // automatic: best one
  offers
    .filter(function (o) {
      return !o.code && allowed(o);
    })
    .forEach(function (o) {
      var r = offerDiscount_(o, lines, subtotal);
      if (r.free && !res.freeDelivery) {
        res.freeDelivery = true;
        res.label = res.label ? res.label + ' + ' + o.title : o.title;
      }
      if (r.discount > res.discount) {
        res.discount = r.discount;
        res.label = o.title;
      }
    });
  var autoDiscount = res.discount;
  // coupon: replaces automatic cart discount if better
  if (opts.couponCode) {
    var code = String(opts.couponCode).trim().toUpperCase();
    var o = offers.filter(function (x) {
      return x.code && x.code.toUpperCase() === code;
    })[0];
    if (!o) res.couponError = 'This code is not valid right now';
    else if (!allowed(o)) res.couponError = 'This code is for first orders only';
    else if (o.perCustomer && opts.email && couponUses_(code, opts.email) >= o.perCustomer) res.couponError = 'You have already used this code';
    else {
      var r = offerDiscount_(o, lines, subtotal);
      if (!r.discount && !r.free) res.couponError = 'Add items worth ₹' + Math.max(0, (o.minOrder - subtotal) / 100) + ' more to use this code';
      else {
        if (r.free) res.freeDelivery = true;
        if (r.discount >= autoDiscount) {
          res.discount = r.discount;
          res.label = o.title;
        }
        res.code = o.code;
      }
    }
  } else {
    // suggest the best visible coupon
    var best = null;
    offers
      .filter(function (x) {
        return x.code && x.visible && allowed(x);
      })
      .forEach(function (x) {
        var r = offerDiscount_(x, lines, subtotal);
        if (r.discount > autoDiscount && (!best || r.discount > best.saves)) best = { code: x.code, title: x.title, saves: r.discount };
      });
    res.suggestion = best;
  }
  return res;
}

function couponUses_(code, email) {
  return readLast_('Orders', 2000).filter(function (o) {
    return o.email === email && o.couponCode === code && o.status !== 'CANCELLED';
  }).length;
}

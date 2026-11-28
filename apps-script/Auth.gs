/**
 * Authentication.
 * Customers: Google Sign-In ID token, verified with Google's tokeninfo endpoint.
 * Staff: phone + PIN, returns an HMAC-signed session token (12 hours).
 */

function secret_() {
  var p = PropertiesService.getScriptProperties();
  var s = p.getProperty('SESSION_SECRET');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    p.setProperty('SESSION_SECRET', s);
  }
  return s;
}

function b64_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function sign_(payload) {
  var body = b64_(Utilities.newBlob(JSON.stringify(payload)).getBytes());
  var sig = b64_(Utilities.computeHmacSha256Signature(body, secret_()));
  return body + '.' + sig;
}

function verifySigned_(token) {
  if (!token || token.indexOf('.') < 0) return null;
  var parts = token.split('.');
  var expect = b64_(Utilities.computeHmacSha256Signature(parts[0], secret_()));
  if (expect !== parts[1]) return null;
  var json = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString();
  var p = JSON.parse(json);
  if (p.exp && p.exp < Date.now()) return null;
  return p;
}

function hashPin_(pin) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, secret_() + ':' + String(pin));
  return b64_(bytes);
}

/** Returns {email, name, picture} or throws. */
function customer_(req) {
  var tok = req.idToken;
  if (!tok) throw authError_('Please sign in with Google');
  var cache = CacheService.getScriptCache();
  var hit = cache.get('id:' + tok.slice(-40));
  if (hit) return JSON.parse(hit);
  var info;
  if (tok.indexOf('dev:') === 0 && PropertiesService.getScriptProperties().getProperty('DEV_LOGIN') === '1') {
    var email = tok.slice(4);
    info = { email: email, name: email.split('@')[0], picture: '' };
  } else {
    var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(tok), { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw authError_('Your sign-in expired. Please sign in again.');
    var t = JSON.parse(res.getContentText());
    var clientId = settings_().googleClientId;
    if (clientId && t.aud !== clientId) throw authError_('Sign-in was for a different app');
    if (String(t.email_verified) !== 'true') throw authError_('Please use a verified Google account');
    info = { email: String(t.email).toLowerCase(), name: t.name || '', picture: t.picture || '' };
  }
  cache.put('id:' + tok.slice(-40), JSON.stringify(info), 1800);
  var c = getById_('Customers', info.email);
  if (!c) {
    insert_('Customers', {
      email: info.email,
      name: info.name,
      image: info.picture,
      phone: '',
      birthday: '',
      anniversary: '',
      prepayOnly: false,
      blocked: false,
      marketingOk: false,
      notes: '',
      addresses: [],
      lastBirthdayMail: '',
      createdAt: nowIso_(),
    });
  } else if (c.blocked) {
    throw authError_('Please call the shop to place an order');
  }
  return info;
}

function authError_(msg) {
  var e = new Error(msg);
  e.code = 'AUTH';
  return e;
}

var ROLE_RANK = { RIDER: 1, COUNTER: 2, MANAGER: 3, OWNER: 4 };

/** Returns the staff session or throws. minRole: RIDER < COUNTER < MANAGER < OWNER */
function staff_(req, minRole) {
  var p = verifySigned_(req.staffToken);
  if (!p || !p.sid) throw authError_('Please log in again');
  if (minRole && ROLE_RANK[p.role] < ROLE_RANK[minRole]) {
    var e = new Error('Your role cannot do this');
    e.code = 'FORBIDDEN';
    throw e;
  }
  return p;
}

function staffLogin_(req) {
  var phone = String(req.phone || '').replace(/\D/g, '').slice(-10);
  var cache = CacheService.getScriptCache();
  var tries = Number(cache.get('try:' + phone) || 0);
  if (tries >= 5) throw new Error('Too many attempts. Wait 10 minutes.');
  var s = readAll_('Staff').filter(function (x) {
    return String(x.phone).replace(/\D/g, '').slice(-10) === phone && x.active;
  })[0];
  if (!s || s.pinHash !== hashPin_(req.pin)) {
    cache.put('try:' + phone, String(tries + 1), 600);
    throw new Error('Wrong phone number or PIN');
  }
  cache.remove('try:' + phone);
  var token = sign_({ sid: s.id, name: s.name, role: s.role, exp: Date.now() + 12 * 3600 * 1000 });
  audit_({ sid: s.id, name: s.name }, 'login', 'Staff', s.id, null);
  return { token: token, staff: { id: s.id, name: s.name, role: s.role } };
}

function audit_(who, action, entity, entityId, detail) {
  insert_('Audit', {
    at: nowIso_(),
    staffId: who ? who.sid : '',
    staffName: who ? who.name : 'system',
    action: action,
    entity: entity,
    entityId: entityId || '',
    detail: detail || null,
  });
}

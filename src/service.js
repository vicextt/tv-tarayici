// TV Tarayıcı servisi: TV'nin içinde çalışır. Telefona kumanda sayfasını sunar ve TV'deki pencereyi yönetir.
// Gezinme telefonda yapılır; TV yalnızca oynatıcıyı gösterir.
var http = require('http');
var fs = require('fs');
var os = require('os');
var url = require('url');
var crypto = require('crypto');
var qrcode = require('qrcode-generator');
var ws = require('./ws.js');
var update = require('./update.js');
var remote = require('./rc.js');
var VER = require('../package.json').version;
var REPO = 'vicextt/tv-tarayici';
var pageScript = require('./page.js');
var pairScript = require('./pair.js');
var phoneHtml = require('./phone.html');
var homeHtml = require('./home.html');
var HOSTS = require('./hosts.txt').split(/\s+/).filter(Boolean);

var PORT = 8790;
var HOME = 'http://127.0.0.1:' + PORT + '/home';
var FILE = '/home/owner/share/tvTarayici.json';
var K = '_' + crypto.randomBytes(8).toString('hex');
var SECRET = crypto.randomBytes(16).toString('hex');

// ---------- Ayarlar ----------
function newCode() {
  var abc = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.randomBytes(8), s = '';
  for (var i = 0; i < 8; i++) s += abc[r[i] % abc.length];
  return s;
}
// raw: sitenin olduğu gibi gösterildiği adresler
var cfg = {
  code: newCode(), block: [], recent: [], raw: [], free: [], cap: 720, subSize: 100, tvKey: '',
  favs: [{ t: 'Google', u: 'https://www.google.com/' }, { t: 'Vikipedi', u: 'https://tr.wikipedia.org/' }]
};
try {
  var saved = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  Object.keys(cfg).forEach(function (k) { if (typeof saved[k] === typeof cfg[k]) cfg[k] = saved[k]; });
} catch (e) {}
function save() { try { fs.writeFileSync(FILE, JSON.stringify(cfg)); } catch (e) { console.log('Ayar kaydedilemedi: ' + e.message); } }
save();

// ---------- Tarayıcı bağlantısı (CDP) ----------
var active = false, conn = null, busy = false, lastError = '', seq = 0, waits = {}, contexts = {}, scriptId = null, mainFrame = null;
var view = { w: 1920, h: 1080 }, pos = { x: 960, y: 540 }, ua = '', netOn = false, netT = null;
var st = { url: '', title: '', loading: false, typing: false, stage: false, ad: false, v: null, ctx: 0, list: null };

function cdp(method, params, cb) {
  if (!conn) { if (cb) cb(new Error('bağlı değil')); return; }
  var id = ++seq;
  if (cb) waits[id] = cb;
  conn.send(JSON.stringify({ id: id, method: method, params: params || {} }));
}
function page(expr, cb) { cdp('Runtime.evaluate', { expression: expr, returnByValue: true }, cb); }
function call(fn, args) { page('window.' + K + '&&' + K + '.' + fn + '(' + args.map(function (a) { return JSON.stringify(a); }).join(',') + ')'); }

// TizenBrew aynı süreçte tarayıcıya bağlı; hata ayıklama kapısını onun açık soketinden öğreniyoruz.
function candidates() {
  var seen = {}, out = [];
  (process._getActiveHandles ? process._getActiveHandles() : []).forEach(function (h) {
    if (!h || !h.remotePort || !h.remoteAddress || h.localPort === PORT || h.localPort === 8081 || h.remotePort === 8001 || h.remotePort === 8002) return;
    var ip = h.remoteAddress.replace(/^::ffff:/, ''), key = ip + ':' + h.remotePort;
    if (h.remotePort === 443 || h.remotePort === 26101 || seen[key]) return;
    seen[key] = 1; out.push({ ip: ip, port: h.remotePort });
  });
  return out;
}
function targets(c, cb) {
  var done = false;
  function fin(r) { if (!done) { done = true; cb(r); } }
  var rq = http.get({ host: c.ip, port: c.port, path: '/json', agent: false }, function (res) {
    var s = '';
    res.setEncoding('utf8');
    res.on('data', function (d) { s += d; if (s.length > 1e6) rq.abort(); });
    res.on('end', function () { try { var j = JSON.parse(s); fin(Array.isArray(j) ? j : null); } catch (e) { fin(null); } });
  });
  rq.on('error', function () { fin(null); });
  rq.setTimeout(1500, function () { rq.abort(); fin(null); });
}
function attach() {
  if (conn || busy || !active) return;
  busy = true;
  var list = candidates();
  if (!list.length) lastError = 'Tarayıcı kapısı bulunamadı';
  (function next() {
    var c = list.shift();
    if (!c) { busy = false; return; }
    targets(c, function (all) {
      var pages = (all || []).filter(function (t) { return t.type === 'page' || t.type === 'webview' || !t.type; });
      var ours = pages.filter(function (t) { return /:8081\/module\/|127\.0\.0\.1:8790/.test(t.url || ''); })[0];
      if (!ours) { if (pages.length) lastError = 'Uygulama penceresi bulunamadı'; return next(); }
      if (!ours.webSocketDebuggerUrl) { lastError = 'Pencereye ikinci bağlantıya izin verilmedi'; return next(); }
      var path = url.parse(ours.webSocketDebuggerUrl).path;
      ws.connect('ws://' + c.ip + ':' + c.port + path, function (err, w) {
        busy = false;
        if (err) { lastError = 'Bağlantı kurulamadı: ' + err.message; return; }
        start(w);
      });
    });
  })();
}
function start(w) {
  trail = []; base = ''; finding = ''; st.text = false;
  conn = w; lastError = ''; contexts = {}; waits = {}; scriptId = null; putting = false; putAgain = null; mainFrame = null; netOn = false;
  w.onmessage = function (s) {
    // Ağ bildirimleri yalnızca film başlayana dek, neyin beklendiğini göstermek için izlenir
    if (s.lastIndexOf('{"method":"Network.', 0) === 0 && (!film() || s.length > 60000 || !/^{"method":"Network\.(requestWillBeSent|responseReceived|loadingFinished|loadingFailed)"/.test(s))) return;
    var m;
    try { m = JSON.parse(s); } catch (e) { return; }
    if (m.id) { var f = waits[m.id]; delete waits[m.id]; if (f) f(m.error ? new Error(m.error.message) : null, m.result); return; }
    if (events[m.method]) events[m.method](m.params);
  };
  w.onclose = function () { if (conn !== w) return; conn = null; active = false; moving = dirty = false; push(); };
  cdp('Page.enable'); cdp('Runtime.enable');
  page('navigator.userAgent', function (e, r) {
    // Kimliğinde Chrome sürümü yazan TV'lerde masaüstü sayfası istenir; yazmayanlarda kimliğe dokunulmaz.
    var v = /Chrome\/([\d.]+)/.exec(r && r.result ? String(r.result.value) : '');
    ua = v ? 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/' + v[1] + ' Safari/537.36' : '';
    net(true);
    install(function () { cdp('Page.navigate', { url: HOME }); });
    // Servis uygulama kapanınca da çalışır; her açılışta yeni sürüme bakılır.
    setTimeout(function () { look(false); }, 1500);
  });
}
// Betik değişimi sıraya girer; üst üste iki değişiklik eskisini tarayıcıda bırakmasın.
var putting = false, putAgain = null;
function install(cb) {
  if (putting) { putAgain = putAgain || []; if (cb) putAgain.push(cb); return; }
  putting = true;
  if (scriptId) cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
  var w = conn, opt = { raw: cfg.raw, q: cfg.cap, sub: cfg.subSize, free: !!free, phone: phones.length > 0 };
  cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + pageScript.toString() + ')(' + [K, SECRET, opt].map(function (x) { return JSON.stringify(x); }).join(',') + ')' }, function (e, r) {
    if (conn !== w) return;
    if (e) lastError = 'Betik eklenemedi: ' + e.message;
    scriptId = r && r.identifier; putting = false;
    if (cb) cb();
    var again = putAgain; putAgain = null;
    if (again) install(function () { again.forEach(function (f) { f(); }); });
  });
}
function hostOf(u) { return (url.parse(u || '').hostname || '').replace(/^www\./, ''); }
function root(h) { return h.split('.').slice(/\.(com|net|org|gov|edu|co|gen|bel|web|info|tv)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.'); }
function isRaw(u) { return cfg.raw.indexOf(hostOf(u)) >= 0; }
// Reklam adresleri yalnızca sayfa açılırken engellenir. Film oynarken ağ izleme tümüyle kapanır: her parça için bildirim TV'yi yorar.
function net(on) {
  clearTimeout(netT);
  if (!conn || netOn === on) { return; }
  netOn = on;
  if (!on) return cdp('Network.disable');
  cdp('Network.enable', { maxTotalBufferSize: 1, maxResourceBufferSize: 1 });
  if (ua) cdp('Network.setUserAgentOverride', { userAgent: ua });
  blockFor(st.url);
}
function blockFor(u) {
  var l = [];
  if (!isRaw(u) && !(free && root(hostOf(u)) === free)) HOSTS.concat(cfg.block).forEach(function (d) { l.push('*://' + d + '/*', '*://*.' + d + '/*'); });
  cdp('Network.setBlockedURLs', { urls: l });
}
function inList(u) { var h = hostOf(u); return HOSTS.concat(cfg.block).some(function (d) { return h === d || h.slice(-d.length - 1) === '.' + d; }); }

var events = {
  'Runtime.executionContextCreated': function (p) {
    var a = p.context.auxData || {};
    if (a.isDefault === false || !a.frameId) return;
    contexts[p.context.id] = a.frameId;
    // Bölümü telefondan siz seçtiniz: tarayıcıya bu dokunuş bildirilir, yoksa sesli videoyu başlatmıyor.
    if (playPage()) cdp('Runtime.evaluate', { expression: '1', contextId: p.context.id, userGesture: true });
  },
  'Network.requestWillBeSent': function (p) { var q = nets[p.requestId] = { u: p.request.url, t: Date.now() }; order.push(p.requestId); if (order.length > 400) delete nets[order.shift()]; if (/^(data|blob):/.test(q.u)) q.ok = true; },
  'Network.responseReceived': function (p) { var q = nets[p.requestId]; if (q) { q.s = p.response.status; q.at = Date.now(); } },
  'Network.loadingFinished': function (p) { var q = nets[p.requestId]; if (q) q.ok = true; },
  'Network.loadingFailed': function (p) { var q = nets[p.requestId]; if (q && !p.canceled || q && p.blockedReason) q.bad = p.blockedReason ? 'engellendi' : String(p.errorText || 'hata').replace('net::ERR_', ''); else if (q) q.ok = true; },
  'Runtime.exceptionThrown': function (p) { if (!film() || errs.length > 5) return; var d = p.exceptionDetails || {}, x = d.exception && d.exception.description || d.text || ''; errs.push(String(x).split('\n')[0].slice(0, 140) + ' (' + brief(d.url || '') + ':' + d.lineNumber + ')'); },
  'Runtime.executionContextDestroyed': function (p) { delete contexts[p.executionContextId]; },
  'Runtime.executionContextsCleared': function () { contexts = {}; },
  'Runtime.consoleAPICalled': function (p) {
    if (p.args.length !== 2 || p.args[0].value !== SECRET) return;
    var m;
    try { m = JSON.parse(p.args[1].value); } catch (e) { return; }
    if (said[m.t]) said[m.t](m, p.executionContextId);
  },
  'Page.frameNavigated': function (p) {
    if (p.frame.parentId) return;
    if (/^https?:\/\/[^\/]+\/robots\.txt$/.test(p.frame.url) && !isRaw(p.frame.url)) return landed(p.frame);
    if (going && going.read && p.frame.url !== HOME) { var want = going.u; heavy[hostOf(want)] = 1; return full(want); }
    var top = trail[trail.length - 1];
    if (going && top && top.u === going.u && !p.frame.unreachableUrl && /^https?:/.test(p.frame.url)) top.u = p.frame.url;
    st.text = false; base = '';
    // Temiz pencere için uğranan ana sayfa, varış sayılmaz
    if (going && going.next && p.frame.url === HOME) { st.url = HOME; st.stage = false; st.v = null; st.list = null; setTimeout(going.next, 300); return; }
    going = null;
    var bad = p.frame.unreachableUrl || (/^chrome-error:/.test(p.frame.url) ? 'x' : ''), was = st.url, film = st.stage || st.v;
    mainFrame = p.frame.id;
    if (bad) { if (inList(bad)) return back(); st.loading = false; send({ toast: 'Sayfa açılamadı' }); return push(); }
    // Film açıkken siz istemeden başka siteye götürülürse geri dön.
    if (film && !isRaw(was) && Date.now() - meant > 15000 && root(hostOf(p.frame.url)) !== root(hostOf(was)) && p.frame.url !== HOME) { meant = Date.now(); send({ toast: hostOf(p.frame.url) + ' reklamı kapatıldı' }); return cdp('Page.navigate', { url: was }); }
    st.at = Date.now();
    st.url = p.frame.url; st.title = ''; st.stage = false; st.ad = false; st.v = null; st.list = null; st.why = ''; st.typing = false; st.auto = false;
    send({ list: null }); net(true); blockFor(st.url); push();
  },
  'Page.navigatedWithinDocument': function (p) { if (p.frameId === mainFrame) { going = null; st.url = p.url; push(); setTimeout(pull, 1200); } },
  'Page.frameStartedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = true; push(); } },
  'Page.frameStoppedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = false; push(); } },
  'Page.javascriptDialogOpening': function (p) {
    cdp('Page.handleJavaScriptDialog', { accept: p.type !== 'confirm' && p.type !== 'prompt' });
    if (p.type === 'alert') send({ toast: 'Site: ' + String(p.message).slice(0, 200) });
  }
};
// ---------- Film neden başlamıyor? ----------
var nets = {}, order = [], errs = [], free = '';
function playPage() { var t = trail[trail.length - 1]; return !!(t && t.play && !st.text && st.url !== HOME); }
function film() { return playPage() && !(st.v && st.v.c > 1); }
function forget() { nets = {}; order = []; errs = []; }
function brief(u) { var x = url.parse(String(u)); return (x.hostname || '') + '/' + String(x.pathname || '').split('/').pop().slice(-28); }
function trace() {
  var now = Date.now(), wait = [], bad = [], l = order.map(function (i) { return nets[i]; }).filter(Boolean);
  l.forEach(function (q) {
    if (q.bad || q.s >= 400) bad.push(brief(q.u) + ' ' + (q.bad || q.s));
    else if (!q.ok && now - q.t > 2500) wait.push(brief(q.u) + ' ' + Math.round((now - q.t) / 1000) + ' sn' + (q.s ? ', iniyor' : ', yanıt yok'));
  });
  return ['İSTEK ' + l.length + (free ? ', engelsiz deneme' : '')].concat(wait.length ? 'BEKLEYEN ' + wait.slice(-6).join(' | ') : 'BEKLEYEN yok', bad.length ? 'OLMAYAN ' + bad.slice(-8).join(' | ') : [], errs.length ? 'BETİK HATASI ' + errs.slice(0, 3).join(' | ') : [], 'SON ' + l.slice(-5).map(function (q) { return brief(q.u); }).join(' | '));
}
// Sayfadaki betikten gelenler
var said = {
  ready: function (m) {
    view.w = m.w || view.w; view.h = m.h || view.h;
    if (st.text) return;
    if (st.shown && st.url !== HOME) call('show', []);
    if (finding && st.url !== HOME) { var t = finding; finding = ''; setTimeout(function () { find(t); }, 1500); }
    st.title = String(m.title || '').slice(0, 200);
    if (st.url !== HOME) {
      remember(); pull();
      // Liste sayfasında yükleme uzarsa kes: gerekli olan bağlantılar, geri kalanı reklam ve görsel.
      clearTimeout(cutT); cutT = setTimeout(function () { if (st.loading && !st.stage && !st.shown && !going && st.list && phones.length && !isRaw(st.url) && !playPage()) cdp('Page.stopLoading'); }, 12000);
    }
    push();
  },
  stage: function (m) { st.stage = !!m.v; push(); },
  ad: function (m) { st.ad = !!m.v; push(); },
  popup: function () {},
  focus: function (m) { if (st.typing !== m.v) { st.typing = m.v; push(); } },
  arrow: function (m) {
    if (st.stage && !st.shown) { if (m.x) media(m.x > 0 ? '10' : '-10'); return; }
    if (!isRaw(st.url) && st.url !== HOME && !st.shown) return showPage(true);
    move(m.x * m.n, m.y * m.n, true);
  },
  ok: function () { if (st.text) return; if (st.stage && !st.shown) media('toggle'); else click(); },
  back: function () { if (st.url === HOME) return call('exit', []); back(); },
  home: function () { go(HOME); },
  pair: function () { pair(); },
  media: function (m) { media(m.a); },
  v: function (m, ctx) {
    var fresh = !st.v || !st.v.d;
    st.ctx = ctx; st.vAt = Date.now();
    if (!m.w || !st.v || !st.v.w) st.waitAt = Date.now();
    st.v = { c: Number(m.c) || 0, d: Number(m.d) || 0, p: !!m.p, w: !!m.w, r: Number(m.r) || 1, a: Number(m.a) || 0, h: Number(m.h) || 0, drop: Number(m.drop) || 0, e: Number(m.e) || 0, subs: (m.subs || []).map(String), on: m.on, lv: (m.lv || []).slice(0, 10), fill: Number(m.fill) || 0, slow: String(m.slow || '') };
    if (resume && resume.u === st.url && Math.abs(resume.d - st.v.d) < 5) { if (Date.now() - resume.t < 180000 && st.v.c < resume.c - 5) inFilm('media("@' + resume.c + '")'); resume = null; }
    // Oynatıcı hazır ama duruyorsa bir kez başlat.
    if (fresh && st.v.p && st.v.c < 1 && !st.auto) { st.auto = true; setTimeout(function () { if (st.v && st.v.p) inFilm('media("play")'); }, 800); }
    if (free && st.v.c > 5 && cfg.free.indexOf(free) < 0) { cfg.free.push(free); save(); }
    clearTimeout(netT); if (!st.v.p && !st.v.w && st.v.c > 1) netT = setTimeout(function () { net(false); }, 5000);
    push();
  }
};

// ---------- Metin olarak gezinme ----------
// TV sitenin boş bir adresinde bekler; sayfalar oradan düz metin olarak alınır, bağlantılar telefona gider.
// Yalnızca oynatıcısı olan ya da bu yolla okunamayan sayfalar TV'de gerçekten açılır.
var base = '', trail = [], heavy = {}, finding = '', formUrl = '';
function direct(u) { var h = hostOf(u); return u === HOME || !phones.length || isRaw(u) || heavy[h] || /(^|\.)(google\.[a-z.]+|youtube\.com|youtu\.be)$/.test(h); }
function origin(u) { return (/^https?:\/\/[^\/?#]+/i.exec(u) || [''])[0].toLowerCase(); }
function step(o) { var t = trail[trail.length - 1]; if (t && t.u === o.u) trail.pop(); trail.push(o); if (trail.length > 30) trail.shift(); }
function browse(u, o) {
  o = o || {};
  if (direct(u)) { step({ u: u }); return full(u); }
  var id = { u: u, t: Date.now(), read: true, from: st.text && origin(st.url) === origin(u) ? st.url : '', term: o.term, cache: o.cache };
  if (base && base === origin(u)) { going = id; meant = Date.now(); push(); return o.cache ? shelve(o.cache) : fetchList(id); }
  full(origin(u) + '/robots.txt', id);
}
// Boş adrese varıldı
function landed(f) {
  mainFrame = f.id; base = origin(f.url); clearTimeout(goT); clearTimeout(cutT);
  st.text = true; st.stage = false; st.ad = false; st.v = null; st.typing = false; st.shown = false; st.why = '';
  var id = going;
  if (!id || !id.read) { var t = trail[trail.length - 1]; if (t && t.list) return shelve(t); return go(HOME); }
  if (base !== origin(id.u)) id.u = base + id.u.slice(origin(id.u).length); // site yeni adresine yönlendirdi
  if (id.cache) return shelve(id.cache);
  fetchList(id);
}
function fetchList(id) {
  clearTimeout(goT);
  goT = setTimeout(function () { fail(); }, 18000);
  function fail(play) { if (going !== id) return; clearTimeout(goT); step({ u: id.u, play: !!play }); full(id.u); }
  cdp('Runtime.evaluate', { expression: 'window.' + K + '.read(' + JSON.stringify(id.u) + ',' + JSON.stringify(id.from || '') + ')', returnByValue: true, awaitPromise: true }, function (e, r) {
    if (going !== id) return;
    var o = null;
    try { o = JSON.parse(r.result.value); } catch (x) {}
    if (!o || !o.list) { if (o && (o.code === 403 || o.code === 503)) heavy[hostOf(id.u)] = 1; if (id.term) return deepFind(id.term); return fail(); }
    id.u = o.u;
    if (id.term) {
      var w = low(id.term).split(/\s+/).filter(function (x) { return x.length > 1; });
      if (!o.list.items.some(function (i) { return w.some(function (x) { return low(i.t).indexOf(x) >= 0; }); })) return deepFind(id.term);
    }
    if (o.play) return fail(true);
    if (o.list.items.length < 6 && !id.term) return fail();
    var t = { u: o.u, title: o.title, form: o.form, list: JSON.stringify(o.list) };
    step(t); shelve(t);
  });
}
function low(s) { return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/ı/g, 'i'); }
function shelve(t) {
  clearTimeout(goT); going = null; st.text = true; st.loading = false;
  st.url = t.u; st.title = String(t.title || '').slice(0, 200); st.list = t.list; formUrl = t.form || '';
  remember(); call('card', [st.title || hostOf(st.url)]);
  send({ list: JSON.parse(t.list), u: t.u }); push();
}
// Araması betikle çalışan siteler: sayfa TV'de perde arkasında açılıp oradaki kutuya yazılır.
// Oynatıcı başlamadıysa aynı sayfa hiçbir adres engellenmeden ve kalite listesi değiştirilmeden açılır.
// Film böyle başlarsa site hatırlanır, sonraki bölümler doğrudan bu yolla açılır.
function setFree(u, on) {
  var h = u === HOME ? '' : root(hostOf(u)), f = h && (on || cfg.free.indexOf(h) >= 0) ? h : '';
  if (f === free) return false;
  free = f; return true;
}
function deepFind(t) { var u = st.text ? st.url : base + '/'; finding = t; trail.push({ u: u, play: true }); full(u); }
function find(t) {
  meant = Date.now(); st.shown = false;
  if (st.text) { if (formUrl) browse(formUrl + encodeURIComponent(t), { term: t }); else deepFind(t); return; }
  var before = st.list, at = st.url;
  setTimeout(function () { if (st.url === at && st.list === before && !going) send({ nores: t }); }, 6500);
  page('window.' + K + '&&' + K + '.find(' + JSON.stringify(t) + ')', function () { [1500, 4000].forEach(function (n) { setTimeout(pull, n); }); });
}
var cutT = null, meant = 0, resume = null, listT = null;
function pull() {
  if (st.text) return;
  clearTimeout(listT);
  listT = setTimeout(function () {
    var u = st.url;
    page('window.' + K + '&&' + K + '.list&&' + K + '.list()', function (e, r) {
      var s = !e && r.result && r.result.value;
      if (!s || going || u !== st.url || s === st.list) return;
      st.list = s; send({ list: JSON.parse(s), u: u });
    });
  }, 300);
}
function remember() {
  if (!/^https?:/.test(st.url) || !st.title) return;
  cfg.recent = cfg.recent.filter(function (r) { return r.u !== st.url && r.t !== st.title; });
  cfg.recent.unshift({ t: st.title.slice(0, 120), u: st.url }); cfg.recent = cfg.recent.slice(0, 12);
  clearTimeout(saveT); saveT = setTimeout(save, 3000);
}
var saveT = null;
function paired() { if (st.url === HOME) page("document.body.className='" + (phones.length ? 'on' : '') + "'"); }

// ---------- TV kumandası: ses ve kapatma ----------
var rcState = '';
var rc = remote({
  ip: lanIp, token: function () { return cfg.tvKey; }, save: function (t) { cfg.tvKey = t; save(); },
  status: function (s) {
    rcState = s; push();
    if (s === 'bekle') send({ toast: 'TV izin soruyor, kumandayla İzin ver deyin' });
    else if (s === 'izin' || s === 'yok') send({ toast: 'TV izin vermedi, ses düğmeleri videonun sesini değiştirir' });
  }
});

// ---------- Komutlar ----------
function inFilm(x, cb) { if (contexts[st.ctx]) cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.' + x, contextId: st.ctx, userGesture: true, returnByValue: true }, cb); else if (cb) cb(new Error('yok')); }
function media(a) {
  a = String(a);
  var ids = Object.keys(contexts).map(Number);
  if (contexts[st.ctx]) ids = [st.ctx].concat(ids.filter(function (i) { return i !== st.ctx; }));
  (function next() {
    var id = ids.shift();
    // Video öğesi henüz yoksa oynatıcının ortasına dokunmak çoğu sitede onu başlatır.
    if (!id) { if (/^(play|toggle)$/.test(a) && st.stage) { pos.x = view.w / 2; pos.y = view.h / 2; press(); } else send({ toast: 'Video bulunamadı' }); return; }
    cdp('Runtime.evaluate', { expression: '!!window.' + K + '&&' + K + '.media(' + JSON.stringify(a) + ')', contextId: id, userGesture: true, returnByValue: true }, function (e, r) { if (e || !r.result || r.result.value !== true) next(); });
  })();
}
function showPage(on) {
  if (st.text) { if (on) { full(st.url); st.shown = true; } return; }
  st.shown = on; call(on ? 'show' : 'simple', []); push(); }
function norm(s) {
  s = String(s || '').trim().slice(0, 4000);
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = /^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) ? 'https://' + s : 'https://www.google.com/search?q=' + encodeURIComponent(s);
  return s;
}
function go(s) {
  s = norm(s);
  if (!s) return;
  finding = '';
  if (s === HOME) { trail = []; return full(HOME); }
  browse(s);
}
// Sayfayı TV'de gerçekten aç. want verilirse asıl istenen odur, s yalnızca uğranan boş adrestir.
function full(s, want) {
  forget();
  var turned = setFree(s, force); force = false;
  meant = Date.now(); st.shown = false; net(true); blockFor(s);
  // Sayfanın betiğinden değil tarayıcıdan açılır: ağır sayfa hâlâ yüklenirken meşgul olsa da beklenmez.
  // Aynı sitede geldiği yer de bildirilir; bazı siteler bunu denetliyor.
  var from = st.url !== HOME && hostOf(s) === hostOf(st.url) ? st.url : undefined, id = going = want || { u: s, t: Date.now() };
  function open() {
    if (going !== id) return;
    clearTimeout(goT);
    cdp('Page.stopLoading');
    cdp('Page.navigate', { url: s, referrer: from }, function (e, r) {
      if (going !== id) return;
      if (want && r && r.errorText) { going = null; heavy[hostOf(want.u)] = 1; step({ u: want.u }); return full(want.u); }
      if (e || r && r.errorText && r.errorText !== 'net::ERR_ABORTED') { going = null; send({ toast: 'Sayfa açılamadı' }); push(); }
    });
    goT = setTimeout(function () {
      if (going !== id) return;
      if (want) { going = null; step({ u: want.u }); return full(want.u); }
      going = null; send({ toast: 'TV sayfayı açamadı, yeniden deneyin' }); st.list = null; pull(); push();
    }, 25000);
  }
  // Kilitli sayfada aynı siteye geçiş hiç başlamıyor. Önce çalışan betik durdurulur ve sayfa yoklanır;
  // yanıt gelmezse araya ana sayfa konur, tarayıcı böylece temiz bir süreç başlatır.
  cdp('Runtime.terminateExecution');
  var asked = true;
  page('1', function () { if (asked) { asked = false; if (turned) install(open); else open(); } });
  clearTimeout(goT);
  goT = setTimeout(function () {
    if (!asked || going !== id) return;
    asked = false; send({ toast: 'Site TV\'yi kilitledi, temiz pencerede açılıyor' });
    id.next = function () { if (id.next) { id.next = null; if (turned) install(open); else open(); } };
    cdp('Page.navigate', { url: HOME });
    goT = setTimeout(function () { if (id.next) id.next(); }, 12000);
  }, 3000);
  push();
}
var going = null, goT = null, force = false;
function back() {
  finding = '';
  var top = trail[trail.length - 1];
  // Kendi açtığımız sayfalar: oynatıcıdan bir önceki listeye, listeden bir öncekine
  if (top && (top.u === st.url || top.play || st.text)) {
    trail.pop();
    while (trail.length && trail[trail.length - 1].play) trail.pop();
    var t = trail[trail.length - 1];
    if (!t) return full(HOME);
    return t.list && !direct(t.u) ? browse(t.u, { cache: t }) : full(t.u);
  }
  meant = Date.now(); st.shown = false; net(true); cdp('Runtime.terminateExecution'); page('1', function () {});
  cdp('Page.getNavigationHistory', {}, function (e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex - 1];
    if (!n || /:8081\/module\//.test(n.url)) return cdp('Page.navigate', { url: HOME });
    cdp('Page.navigateToHistoryEntry', { entryId: n.id });
  });
}
function reload(keep) {
  if (st.text) return browse(st.url);
  meant = Date.now(); net(true);
  if (keep && st.v && st.v.d && st.v.c > 5) resume = { u: st.url, c: vidNow().c, d: st.v.d, t: Date.now() };
  cdp('Runtime.terminateExecution'); page('1', function () {});
  forget(); cdp('Page.reload');
}
// İmleç her harekette kayar; sayfaya fare olayı en çok 150 ms'de bir gider.
var moving = false, dirty = false, hoverAt = 0, hoverT = null;
function hover() { clearTimeout(hoverT); hoverT = null; hoverAt = Date.now(); cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(pos.x), y: Math.round(pos.y) }); }
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && (ny >= view.h - 2 && dy > 0 || ny <= 0 && dy < 0)) call('scroll', [pos.x, pos.y, dy * 5]);
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx)); pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true; flush();
}
function flush() {
  if (moving || !dirty || !conn) return;
  moving = true; dirty = false;
  var over = false, t = setTimeout(done, 400);
  function done() { if (over) return; over = true; clearTimeout(t); moving = false; flush(); }
  page('window.' + K + '&&' + K + '.cursor(' + Math.round(pos.x) + ',' + Math.round(pos.y) + ')', done);
  if (Date.now() - hoverAt >= 150) hover(); else if (!hoverT) hoverT = setTimeout(hover, 150);
}
function press() {
  hover();
  ['mousePressed', 'mouseReleased'].forEach(function (t) { cdp('Input.dispatchMouseEvent', { type: t, x: Math.round(pos.x), y: Math.round(pos.y), button: 'left', clickCount: 1 }); });
}
function click() { meant = Date.now(); call('cursor', [Math.round(pos.x), Math.round(pos.y)]); press(); setTimeout(pull, 1500); }
var KEYS = { Enter: 13, Backspace: 8, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === 'Enter') { o.text = '\r'; meant = Date.now(); }
  cdp('Input.dispatchKeyEvent', o);
  cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function num(v, lim) { v = Number(v) || 0; return Math.max(-lim, Math.min(lim, v)); }
function why() {
  var ids = Object.keys(contexts), out = [], left = ids.length, done = false;
  function fin() {
    if (done) return;
    done = true;
    st.why = ['Sürüm ' + VER + ', ' + Math.round(process.uptime() / 60) + ' dk açık, ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB, en çok ' + cfg.cap + 'p'].concat(st.v ? 'Film: ' + st.v.h + 'p, ' + st.v.a + ' sn hazır, %' + st.v.drop + ' kare atlandı' : [], out, playPage() ? trace() : []).join('\n').slice(0, 3500);
    push();
  }
  if (!left) return fin();
  setTimeout(fin, 6000);
  ids.forEach(function (id) {
    cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.why()', contextId: Number(id), returnByValue: true, awaitPromise: true }, function (e, r) {
      var v = !e && r.result && r.result.value;
      if (v) out.push(String(v).slice(0, 500));
      if (--left === 0) fin();
    });
  });
}

function run(m) {
  if (st.text && /^(move|tap|scroll|text|key)$/.test(m.c)) { showPage(true); return; }
  switch (m.c) {
    case 'go': go(m.u); break;
    case 'back': back(); break;
    case 'home': go(HOME); break;
    case 'reload': reload(true); break;
    case 'list': if (st.text) { if (st.list) send({ list: JSON.parse(st.list), u: st.url }); break; } st.list = null; pull(); break;
    case 'find': find(String(m.t || '').slice(0, 200)); break;
    case 'other':
      if (!playPage()) break;
      if (free) cfg.free = cfg.free.filter(function (h) { return h !== free; }); else force = true;
      save(); full(st.url); break;
    case 'watch': if (st.url === HOME) break; trail.push({ u: st.url, play: true }); full(st.url); break;
    case 'next': meant = Date.now(); net(true); call('next', []); break;
    case 'media': if (/^(toggle|play|pause|mute|-?\d{1,5}|x[\d.]{1,4}|@\d{1,6}(\.\d+)?)$/.test(m.a)) media(m.a); break;
    case 'cap':
      if ([1080, 720, 480, 360].indexOf(m.v) < 0 || m.v === cfg.cap) break;
      cfg.cap = m.v; save(); install(function () { if (st.url !== HOME && (st.v || st.stage)) reload(true); }); push(); break;
    case 'sub':
      if (m.size) { cfg.subSize = Math.max(50, Math.min(300, Math.round(num(m.size, 300)))); save(); install(); }
      inFilm('sub(' + JSON.stringify({ size: cfg.subSize, on: m.on === undefined ? undefined : Math.round(num(m.on, 50)) }) + ')'); push(); break;
    case 'show': showPage(m.on === true); break;
    case 'raw':
      var h = hostOf(st.url), i = cfg.raw.indexOf(h);
      if (!h || st.url === HOME) break;
      if (i < 0) cfg.raw.push(h); else cfg.raw.splice(i, 1);
      st.shown = false; save(); blockFor(st.url); install(function () { reload(false); }); push(); break;
    case 'move': move(num(m.x, 2000), num(m.y, 2000)); break;
    case 'tap': click(); break;
    case 'scroll': call('scroll', [Math.round(pos.x), Math.round(pos.y), num(m.y, 5000)]); break;
    case 'text':
      Array.from(String(m.s || '').slice(0, 2000)).forEach(function (ch) { cdp('Input.dispatchKeyEvent', { type: 'char', text: ch }); });
      if (m.enter) key('Enter');
      break;
    case 'key': key(m.k); break;
    case 'tv':
      if (!/^(up|down|mute|off)$/.test(m.k)) break;
      if (m.k !== 'off' && (rcState === 'izin' || rcState === 'yok')) media(m.k === 'mute' ? 'mute' : m.k === 'up' ? 'v+' : 'v-'); else rc.key(m.k);
      break;
    case 'fav':
      if (!/^https?:/.test(st.url) || st.url === HOME) break;
      if (!cfg.favs.some(function (f) { return f.u === st.url; })) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      if (cfg.favs.length > 40) cfg.favs.shift();
      save(); push(); send({ toast: 'Favorilere eklendi' }); break;
    case 'unfav': cfg.favs = cfg.favs.filter(function (f) { return f.u !== m.u; }); save(); push(); break;
    case 'clear': cfg.recent = []; save(); push(); break;
    case 'why': why(); break;
    case 'update': look(true); break;
  }
}

// ---------- Telefon sunucusu ----------
var phones = [], pushT = null;
function send(o) { var s = JSON.stringify(o); phones.forEach(function (p) { p.send(s); }); }
function vidNow() {
  var v = st.v;
  if (!v) return null;
  var o = {}; Object.keys(v).forEach(function (k) { o[k] = v[k]; });
  if (!v.p && !v.w) { o.c = Math.round((v.c + (Date.now() - st.vAt) / 1000 * v.r) * 10) / 10; if (v.d) o.c = Math.min(o.c, v.d); }
  o.wait = v.w ? Math.round((Date.now() - st.waitAt) / 1000) : 0;
  return o;
}
function state() {
  return { state: { going: going ? Math.round((Date.now() - going.t) / 1000) + 1 : 0, on: !!conn, home: st.url === HOME || !st.url, url: st.url === HOME ? '' : st.url, title: st.title, loading: st.loading, text: !!st.text, free: !!free, play: playPage(), since: going ? 0 : Math.round((Date.now() - (st.at || Date.now())) / 1000), typing: st.typing, stage: st.stage, shown: !!st.shown, raw: isRaw(st.url), ad: st.ad, v: vidNow(),
    cap: cfg.cap, sub: cfg.subSize, favs: cfg.favs, recent: cfg.recent, why: st.why || '', ver: VER, upd: upd ? upd.ver : '' } };
}
function push() { if (!pushT) pushT = setTimeout(function () { pushT = null; send(state()); }, 120); }

function lanIp() {
  var n = os.networkInterfaces(), out = [];
  Object.keys(n).forEach(function (k) { n[k].forEach(function (a) { if ((a.family === 'IPv4' || a.family === 4) && !a.internal) out.push(a.address); }); });
  return out.filter(function (a) { return /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(a); })[0] || out[0] || '127.0.0.1';
}
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function hue(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
function qr() {
  var base = 'http://' + lanIp() + ':' + PORT + '/', q = qrcode(0, 'M');
  q.addData(base + '#' + cfg.code); q.make();
  return { addr: base.replace(/^http:\/\/|\/$/g, ''), svg: q.createSvgTag({ cellSize: 8, margin: 16, scalable: true }) };
}
var pairAt = 0, pairIds = [];
function pair() {
  if (!conn || st.url === HOME) return;
  pairAt = Date.now();
  var q = qr(), x = '(' + pairScript.toString() + ')(' + [q.addr, cfg.code, q.svg].map(function (v) { return JSON.stringify(v); }).join(',') + ')';
  pairIds = [];
  Object.keys(contexts).forEach(function (id) {
    cdp('Page.createIsolatedWorld', { frameId: contexts[id], worldName: 'tvkod' }, function (e, r) {
      if (e) return;
      pairIds.push(r.executionContextId);
      cdp('Runtime.evaluate', { expression: x, contextId: r.executionContextId });
    });
  });
}
function unpair() {
  if (!pairAt) return;
  pairAt = 0;
  pairIds.forEach(function (id) { cdp('Runtime.evaluate', { expression: 'window.kapat&&kapat()', contextId: id }); });
}
function home() {
  var q = qr();
  var tiles = cfg.favs.slice(0, 12).map(function (f) {
    return '<a href="' + esc(f.u) + '"><b style="background:hsl(' + hue(hostOf(f.u)) + ',42%,38%)">' + esc((f.t || '?').charAt(0).toUpperCase()) + '</b><span>' + esc(f.t) + '</span></a>';
  }).join('');
  var map = { CLS: phones.length ? 'on' : '', QR: q.svg, ADDR: q.addr, CODE: cfg.code, TILES: tiles };
  return homeHtml.replace(/%%([A-Z]+)%%/g, function (a, k) { return map[k]; });
}
function okHost(req) { return /^(\d{1,3}(\.\d{1,3}){3}|localhost)(:\d+)?$/.test(req.headers.host || ''); }
function local(req) { return /^(::ffff:)?127\.|^::1$/.test(req.socket.remoteAddress || '') ; }

var server = http.createServer(function (req, res) {
  function out(code, type, body) {
    res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' });
    res.end(body);
  }
  if (!okHost(req)) return out(403, 'text/plain', '');
  var p = url.parse(req.url).pathname;
  if (p === '/') return out(200, 'text/html', phoneHtml);
  if (p === '/home' && local(req)) return out(200, 'text/html', home());
  if (p === '/hello' && local(req) && /^http:\/\/(127\.0\.0\.1|localhost):8081$/.test(req.headers.origin || '')) {
    active = true; attach();
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    return out(200, 'application/json', JSON.stringify({ on: !!conn, error: lastError }));
  }
  out(404, 'text/plain', 'Bulunamadı');
});
var fails = {}, timers = [], socks = [], upd = null, gone = false;
server.on('upgrade', function (req, sock, head) {
  sock.on('error', function () {});
  var ip = req.socket.remoteAddress, now = Date.now(), f = fails[ip];
  if (f && now - f.t > 60000) f = fails[ip] = null;
  if (!okHost(req) || (f && f.n >= 8)) return sock.destroy();
  var c = ws.serve(req, sock, head), ok = false;
  if (!c) return;
  c.onmessage = function (s) {
    var m;
    try { m = JSON.parse(s); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (!ok && m.hello) { if (Date.now() - pairAt > 20000) pair(); return; }
    if (!ok) {
      if (m.code !== cfg.code) {
        fails[ip] = fails[ip] || { n: 0, t: now }; fails[ip].n++;
        c.send('{"denied":1}'); return setTimeout(c.close, 200);
      }
      ok = true; phones.push(c); if (phones.length === 1) install(); c.send(JSON.stringify(state())); if (st.list) c.send(JSON.stringify({ list: JSON.parse(st.list), u: st.url })); paired(); unpair(); return;
    }
    run(m, c);
  };
  c.onclose = function () { phones = phones.filter(function (p) { return p !== c; }); if (ok) setTimeout(function () { paired(); if (!phones.length && !gone) install(); }, 4000); };
});
server.on('error', function (e) {
  console.log('Sunucu hatası: ' + e.message);
  if (e.code === 'EADDRINUSE' && !gone) setTimeout(function () { if (!gone) server.listen(PORT, '0.0.0.0'); }, 700);
});

// ---------- Güncelleme ----------
function look(asked) {
  if (upd) { if (asked) swap(); return; }
  update.check(REPO, VER, function (e, u) {
    if (gone) return;
    if (e) { console.log('Güncelleme: ' + e.message); if (asked) send({ toast: 'Güncelleme denetlenemedi' }); return; }
    if (!u) { if (asked) send({ toast: 'En güncel sürümü kullanıyorsunuz' }); return; }
    upd = u; push();
    if (asked) swap(); else swapIfIdle();
  });
}
// Kullanımı bölmemek için yalnızca ana sayfadayken veya tarayıcı kapalıyken geçilir.
function swapIfIdle() { if (upd && (!conn || (st.url === HOME && !st.typing))) swap(); }
function swap() {
  if (gone || !upd) return;
  if (conn && st.url !== HOME) { cdp('Page.navigate', { url: HOME }); return setTimeout(swap, 1500); }
  var u = upd, on = !!conn;
  gone = true;
  save();
  timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
  clearTimeout(saveT); clearTimeout(netT); clearTimeout(cutT); clearTimeout(goT); rc.close();
  if (conn) {
    // Eski sürümün betiği ve engel listesi sayfada kalmasın.
    if (scriptId) cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
    cdp('Network.setBlockedURLs', { urls: [] });
    var w = conn; conn = null; w.onclose = function () {}; setTimeout(function () { w.close(); }, 200);
  }
  server.close();
  socks.slice().forEach(function (s) { s.destroy(); });
  setTimeout(function () {
    try { new Function('require', 'module', 'tvDevir', u.src)(require, { exports: {} }, on); console.log('Güncellendi: ' + u.ver); }
    catch (e) {
      // Yeni sürüm açılmadıysa eskisiyle sürdür.
      console.log('Yeni sürüm açılamadı: ' + e.message);
      gone = false; upd = null; active = on; server.listen(PORT, '0.0.0.0');
      if (on) setTimeout(attach, 500);
    }
  }, 400);
}
server.on('connection', function (s) { socks.push(s); s.on('close', function () { socks.splice(socks.indexOf(s), 1); }); });
server.listen(PORT, '0.0.0.0');
timers.push(setInterval(function () { phones.forEach(function (p) { p.ping(); }); }, 20000));

// Güncellemeden sonra açık olan ana sayfaya kendiliğinden yeniden bağlan.
if (typeof tvDevir !== 'undefined' && tvDevir) {
  tvDevir = null; active = true;
  var tries = 0, re = setInterval(function () { if (conn || ++tries > 15) return clearInterval(re); active = true; attach(); }, 700);
}
timers.push(setTimeout(function () { look(false); }, 4000));
timers.push(setInterval(function () { look(false); }, 6 * 3600 * 1000));
timers.push(setInterval(swapIfIdle, 5000));

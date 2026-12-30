// TV Tarayıcı servisi: TV'nin içinde çalışır. Telefona kumanda sayfasını sunar,
// gelen komutları tarayıcı penceresine iletir ve reklam adreslerini engeller.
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
var cfg = {
  code: newCode(), ad: true, hide: {}, allow: [], block: [], recent: [], altClick: false, q: 'auto', tvKey: '', sleepOff: false, way: 0, easy: {}, fine: [], sub: { size: 100, bg: 'auto' },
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
var view = { w: 1920, h: 1080 }, pos = { x: 960, y: 540 };
var st = { url: '', title: '', blocked: 0, zoom: 1, loading: false, typing: false };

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
  conn = w; lastError = ''; contexts = {}; waits = {}; scriptId = null; putting = null; easy = 0; easyTry = null; mainFrame = null;
  w.onmessage = function (s) {
    // Video parçalarının indirme bildirimleri çok sık gelir; çözümlemeden atla.
    if (s.lastIndexOf('{"method":"Network.dataReceived"', 0) === 0) {
      lastData = Date.now();
      var got = /"requestId":"([^"]+)"/.exec(s), len = /"dataLength":(\d+)/.exec(s);
      if (got && len && pend[got[1]]) pend[got[1]].n += Number(len[1]);
      return;
    }
    var m;
    try { m = JSON.parse(s); } catch (e) { return; }
    if (m.id) { var f = waits[m.id]; delete waits[m.id]; if (f) f(m.error ? new Error(m.error.message) : null, m.result); return; }
    if (events[m.method]) events[m.method](m.params);
  };
  w.onclose = function () {
    if (conn !== w) return;
    conn = null; active = false; moving = dirty = false; stopCast();
    push();
  };
  cdp('Page.enable');
  cdp('Runtime.enable');
  cdp('Network.enable', { maxTotalBufferSize: 1, maxResourceBufferSize: 1 });
  netOn = true;
  page('navigator.userAgent', function (e, r) {
    engine = r && r.result ? String(r.result.value) : '';
    // TV kimliği yerine masaüstü kimliği: siteler "TV sürümü" yerine normal sayfayı versin.
    // Samsung bazı TV'lerde Chrome sürümünü kimliğe yazmıyor; o zaman Tizen sürümünden bulunur ve yalnızca ikinci denemede kullanılır.
    var v = /Chrome\/([\d.]+)/.exec(engine), tz = !v && /Tizen (\d+\.\d+)/.exec(engine);
    plain = !!v;
    if (tz) v = [0, { '3.0': '47.0.2526.69', '4.0': '56.0.2924.0', '5.0': '63.0.3239.84', '5.5': '69.0.3497.106', '6.0': '76.0.3809.146', '6.5': '85.0.4183.93', '7.0': '94.0.4606.31', '8.0': '108.0.5359.1', '9.0': '120.0.6099.5' }[tz[1]] || '69.0.3497.106'];
    ua = v ? 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/' + v[1] + ' Safari/537.36' : '';
    setUa();
    applyBlock(''); guardOn();
    installScript(function () { cdp('Page.navigate', { url: HOME }); });
    checkCast();
  });
}
// Uyumlu mod: bazı sitelerin oynatıcısı araya girilmesini kaldırmıyor. Video açılmazsa sayfa bir kez videoya hiç
// dokunmadan (1), yine olmazsa ayrıca öbür tarayıcı kimliğiyle (2: TV yerine masaüstü ya da tersi) yenilenir. İşe yarayan yol o site için hatırlanır.
var easy = 0, easyTry = null, errs = [], reqs = {}, reqN = 0, pend = {}, speeds = [];
function easyOf(u) { var h = hostOf(u); return easyTry && easyTry.h === h ? easyTry.v : cfg.easy[h] || 0; }
function setEasy(v, cb) { if (easy === v) return cb && cb(); easy = v; setUa(); installScript(cb); }
function fail(s) { if (errs.indexOf(s) < 0) { errs.push(s); if (errs.length > 8) errs.shift(); } }
function shortUrl(u) { return hostOf(u) + (url.parse(u).pathname || '').replace(/^.*\//, '/').slice(-30); }
// Ağdan veri gelmeye devam ediyorsa video yavaştır, bozuk değil: sayfayı yenilemek indirmeyi ve reklamları baştan başlatır.
var lastData = 0, waited = 0;
function stuck(m) {
  if (!m.e && Date.now() - lastData < 5000 && waited < 6) { waited++; everywhere('wait()'); return; }
  var h = hostOf(st.url);
  if (!h || st.url === HOME) return;
  var why = (m.e ? 'video hatası ' + m.e : m.s ? 'video verisi gelmiyor' : 'oynatıcı videoyu yükleyemedi') + ' (' + m.r + '/' + m.n + ')' + (errs.length ? '; ' + errs.join('; ') : '');
  st.bad = why.slice(0, 500);
  // Daha önce videosu açılan sitede yavaşlık yüzünden kip değiştirme.
  var v = easyOf(st.url), auto = cfg.fine.indexOf(h) < 0 || v > 0 && easyTry;
  if (auto && v < 2 && !(easyTry && easyTry.h !== h)) return tryEasy(h, v + 1);
  easyTry = null;
  if (!cfg.easy[h]) setEasy(0);
  push(); send({ toast: 'Video açılamadı. Nedeni: Diğer > Sorun giderme' });
}
function tryEasy(h, v) {
  easyTry = { h: h, v: v };
  send({ toast: v === 1 ? 'Video açılmadı, uyumlu modda yeniden deneniyor' : 'Son bir yol daha deneniyor' });
  net(true); setEasy(v, function () { cdp('Page.reload'); });
  push();
}
function worked() {
  var h = hostOf(st.url), ch = false;
  if (!h || st.url === HOME) return;
  st.bad = '';
  if (easyTry && easyTry.h === h) { cfg.easy[h] = easyTry.v; easyTry = null; ch = true; }
  if (cfg.fine.indexOf(h) < 0) { cfg.fine.push(h); cfg.fine = cfg.fine.slice(-60); ch = true; }
  if (ch) { save(); push(); }
}
// Betik değişimi sıraya girer: üst üste gelen iki değişiklik eski betiği tarayıcıda bırakıyordu,
// eski betik de önce çalıştığı için engelleme "kapalı" görünürken açık kalabiliyordu.
var putting = null, putAgain = false;
function installScript(cb) {
  if (putting) { putAgain = true; if (cb) putting.push(cb); return; }
  var mine = putting = cb ? [cb] : [];
  (function put() {
    putAgain = false;
    if (scriptId) cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
    scriptId = null;
    var src = '(' + pageScript.toString() + ')(' + JSON.stringify(K) + ',' + JSON.stringify(SECRET) + ',' + JSON.stringify({ ad: cfg.ad, allow: cfg.allow, hide: cfg.hide, q: cfg.q, sub: cfg.sub, easy: easy, desk: easy === 2 && !plain }) + ')';
    cdp('Page.addScriptToEvaluateOnNewDocument', { source: src }, function (e, r) {
      if (putting !== mine) return;
      if (e) lastError = 'Betik eklenemedi: ' + e.message;
      scriptId = r && r.identifier;
      if (putAgain) return put();
      putting = null;
      mine.forEach(function (f) { f(); });
    });
  })();
}

// ---------- Reklam engelleme ----------
function hostOf(u) { return (url.parse(u || '').hostname || '').replace(/^www\./, ''); }
function allowed(u) { return cfg.allow.indexOf(hostOf(u)) >= 0; }
function inList(u) {
  var h = hostOf(u), all = HOSTS.concat(cfg.block);
  return all.some(function (d) { return h === d || h.slice(-d.length - 1) === '.' + d; });
}
var applied = null;
function applyBlock(u, force) {
  var on = cfg.ad && !allowed(u);
  if (!conn || (!force && applied === on + seqStart())) return;
  applied = on + seqStart();
  var list = [];
  if (on) HOSTS.concat(cfg.block).forEach(function (d) { list.push('*://' + d + '/*', '*://*.' + d + '/*'); });
  cdp('Network.setBlockedURLs', { urls: list });
}
function seqStart() { return conn ? (conn.uid = conn.uid || Math.random()) : 0; }

var events = {
  'Runtime.executionContextCreated': function (p) {
    var a = p.context.auxData || {};
    if (a.isDefault !== false && a.frameId) contexts[p.context.id] = a.frameId;
  },
  'Runtime.executionContextDestroyed': function (p) { delete contexts[p.executionContextId]; },
  'Runtime.executionContextsCleared': function () { contexts = {}; },
  'Runtime.consoleAPICalled': function (p) {
    if (p.args.length !== 2 || p.args[0].value !== SECRET) return;
    var m;
    try { m = JSON.parse(p.args[1].value); } catch (e) { return; }
    if (/^(move|click|back|home|media)$/.test(m.t)) keepOn();
    if (m.t === 'move') move(m.x, m.y, true);
    else if (m.t === 'click') click();
    else if (m.t === 'back') back(true);
    else if (m.t === 'home') run({ c: 'home' });
    else if (m.t === 'ad') run({ c: 'ad' });
    else if (m.t === 'media') media(m.a);
    else if (m.t === 'alert') send({ toast: 'Site uyarısı: ' + String(m.s).slice(0, 200) });
    else if (m.t === 'playing') {
      if (m.v && quiet > Date.now()) { everywhere('media("pause")'); return; }
      if (m.v && !playing) lookNext();
      setPlaying(!!m.v); if (m.v && m.m) measured(m.m, p.executionContextId); }
    else if (m.t === 'needplay') send({ toast: '720p hazır, kaldığı yerden sürmesi için videoyu başlatın' });
    else if (m.t === 'ended') { if (sleep && sleep.v === 'end') doSleep(); }
    else if (m.t === 'pair') pair();
    else if (m.t === 'hidden') { st.blocked += Number(m.n) || 0; push(); }
    else if (m.t === 'pos') {
      st.vid = { c: Number(m.c) || 0, d: Number(m.d) || 0, p: !!m.p, r: Number(m.r) || 1, subs: (m.subs || []).map(String), on: m.on };
      st.vidCtx = p.executionContextId; st.vidAt = Date.now(); push();
    }
    else if (m.t === 'skip') tapAt = Date.now();
    else if (m.t === 'stuck') stuck(m);
    else if (m.t === 'warm') warm();
    else if (m.t === 'mend') {
      st.bad = 'TV görüntüyü çözemedi (hata 3)'; push();
      send({ toast: m.v ? 'TV görüntüyü çözemedi, 720p ile deneniyor' : 'TV bu videoyu çözemiyor' });
      if (m.v === 'yenile') { net(true); cdp('Page.reload'); }
    }
    else if (m.t === 'moved') worked();
    else if (m.t === 'vinfo') { st.vinfo = String(m.s).slice(0, 400); push(); }
    else if (m.t === 'popup') { st.blocked++; push(); }
    else if (m.t === 'focus') { if (st.typing !== m.v) { st.typing = m.v; push(); } }
    else if (m.t === 'ready') {
      view.w = m.w || view.w; view.h = m.h || view.h;
      pos.x = Math.min(pos.x, view.w - 1); pos.y = Math.min(pos.y, view.h - 1);
      st.title = String(m.title || '').slice(0, 200); st.art = /^https?:\/\//.test(m.art) ? String(m.art).slice(0, 1000) : '';
      if (st.zoom !== 1) call('zoom', [st.zoom]);
      // Sayfa eski kiple açıldıysa bir kez yenile.
      if (st.url !== HOME && m.z !== undefined && m.z !== easyOf(st.url) && st.fixed !== st.url) { st.fixed = st.url; return setEasy(easyOf(st.url), function () { cdp('Page.reload'); }); }
      remember(); lookNext();
      push();
    }
  },
  'Page.frameNavigated': function (p) {
    if (p.frame.parentId) return;
    mainFrame = p.frame.id;
    var bad = p.frame.unreachableUrl;
    if (bad || /^chrome-error:/.test(p.frame.url)) {
      // Sayfa bir reklam adresine yönlendirildiyse önceki sayfaya dön.
      if (cfg.ad && inList(bad || st.want)) { st.blocked++; back(false); }
      return;
    }
    setPlaying(false);
    waited = 0; warmTill = 0; errs = []; reqs = {}; reqN = 0; pend = {}; speeds = []; st.bad = ''; st.vinfo = '';
    if (easyTry && easyTry.h !== hostOf(p.frame.url)) easyTry = null;
    setEasy(easyOf(p.frame.url));
    copyRev = 0; st.vid = null; st.art = ''; st.delay = 0; st.film = false; st.levels = []; st.next = false; st.url = p.frame.url; st.title = ''; st.blocked = 0; st.typing = false;
    st.diag = ''; applyBlock(st.url);
    if (unguarded() !== guardOff) guardOn();
    push();
  },
  'Network.requestIntercepted': function (p) {
    var o = { interceptionId: p.interceptionId };
    if (p.isNavigationRequest !== false && hijack(p)) { o.errorReason = 'Aborted'; st.blocked++; push(); }
    var go = function () { cdp('Network.continueInterceptedRequest', o); };
    // Site için gereken kip, sayfa açılmadan önce hazır olsun.
    if (!o.errorReason && p.frameId === mainFrame && p.isNavigationRequest !== false && easyOf(p.request.url) !== easy) setEasy(easyOf(p.request.url));
    go();
  },
  'Page.navigatedWithinDocument': function (p) { if (p.frameId === mainFrame) { st.url = p.url; push(); lookNext(); } },
  'Page.frameStartedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = true; push(); } },
  'Page.frameStoppedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = false; push(); } },
  'Network.requestWillBeSent': function (p) { if (reqN < 400 && /^(XHR|Fetch|Media|Script|Other)$/.test(p.type)) { reqN++; reqs[p.requestId] = p.request.url; }
    if (/^(Document|Script|Stylesheet|XHR|Fetch)$/.test(p.type) && p.frameId !== mainFrame) pend[p.requestId] = { u: p.request.url, y: p.type, t: Date.now(), n: 0 };
    if (p.type === 'Document' && p.frameId === mainFrame) st.want = p.request.url; },
  'Network.loadingFinished': function (p) {
    var q = pend[p.requestId];
    // Son inen büyük parçaların hızı: yavaşlığın ağdan gelip gelmediğini gösterir
    if (q && q.n > 1e5) { speeds.push(Math.round(q.n / 1024) + ' KB ' + ((Date.now() - q.t) / 1000).toFixed(1) + ' sn'); speeds = speeds.slice(-5); }
    delete pend[p.requestId];
  },
  'Network.loadingFailed': function (p) {
    delete pend[p.requestId];
    if (p.blockedReason === 'inspector') { st.blocked++; push(); if (p.type === 'Script' && reqs[p.requestId]) fail('engellenen betik ' + shortUrl(reqs[p.requestId])); }
    else if (!p.canceled && reqs[p.requestId]) fail((p.blockedReason || p.errorText || 'hata').replace('net::', '') + ' ' + shortUrl(reqs[p.requestId]));
  },
  'Network.responseReceived': function (p) { if (p.response.status >= 400 && /^(XHR|Fetch|Media|Script)$/.test(p.type)) fail(p.response.status + ' ' + shortUrl(p.response.url)); },
  'Runtime.exceptionThrown': function (p) {
    var d = p.exceptionDetails || {}, t = d.exception && d.exception.description || d.text || '';
    fail(t.split('\n')[0].slice(0, 90) + ' ' + (d.url ? shortUrl(d.url) : 'gömülü') + ':' + ((d.lineNumber || 0) + 1));
  },
  'Page.screencastFrame': function (p) {
    if (!cast) { cdp('Page.screencastFrameAck', { sessionId: p.sessionId }); return; }
    cast.got = true;
    // Saniyede en çok 8 kare: hareketli sayfalarda TV'yi yormasın.
    var c = cast, wait = Math.max(0, 120 - (Date.now() - (c.last || 0)));
    frame(p.data, function () { setTimeout(function () { c.last = Date.now(); cdp('Page.screencastFrameAck', { sessionId: p.sessionId }); }, wait); });
  },
  'Page.javascriptDialogOpening': function (p) {
    // Onay soruları telefona sorulur; yanıt yoksa "Hayır" sayılır.
    if (p.type === 'confirm' && phones.length) {
      send({ ask: String(p.message || 'Onaylıyor musunuz?').slice(0, 500), site: hostOf(st.url) });
      askT = setTimeout(function () { answer(false); }, 30000);
    } else { askT = 1; setTimeout(function () { answer(p.type === 'beforeunload' || p.type === 'alert'); }, 30); }
  },
  'Page.javascriptDialogClosed': function () { clearTimeout(askT); askT = null; send({ ask: '' }); }
};

var saveT = null;
function remember() {
  if (!/^https?:/.test(st.url) || st.url === HOME || !st.title) return;
  var h = hostOf(st.url);
  cfg.recent = cfg.recent.filter(function (r) { return r.u !== st.url && !(hostOf(r.u) === h && r.t === st.title); });
  cfg.recent.unshift({ t: st.title.slice(0, 120), u: st.url, i: st.art || '' });
  cfg.recent = cfg.recent.slice(0, 10);
  clearTimeout(saveT); saveT = setTimeout(save, 3000);
}
function paired() { if (st.url === HOME) page("document.body.className='" + (phones.length ? 'on' : '') + "'"); }

// ---------- TV kumandası: ses ve kapatma ----------
var rcState = '', rcWhy = '';
var rc = remote({
  ip: lanIp,
  token: function () { return cfg.tvKey; },
  save: function (t) { cfg.tvKey = t; save(); },
  status: function (s, why) {
    var was = rcState;
    rcState = s; rcWhy = why; push();
    if (s === 'bekle') { send({ toast: 'TV izin soruyor, kumandayla İzin ver deyin' }); }
    else if (s === 'ok' && was === 'bekle') send({ toast: 'TV izin verdi, ses ve kapatma hazır' });
    else if (s === 'izin' || s === 'yok') send({ toast: 'TV kumanda izni vermedi, düğmeler artık videonun sesini değiştirir' });
  }
});
var offT = null;
function powerIn(ms) { clearTimeout(offT); offT = setTimeout(function () { offT = null; rc.key('off'); }, ms); }
function keepOn() { if (offT) { clearTimeout(offT); offT = null; send({ toast: 'TV kapatma iptal edildi' }); } }

// ---------- Uyku zamanlayıcısı ----------
var sleep = null, sleepT = null, quiet = 0;
function everywhere(expr) { Object.keys(contexts).forEach(function (id) { cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.' + expr, contextId: Number(id) }); }); }
function setSleep(v) {
  clearInterval(sleepT); quiet = 0;
  sleep = v === 'end' ? { v: v } : v ? { v: v, at: Date.now() + v * 60000, warned: false } : null;
  if (sleep && sleep.at) sleepT = setInterval(tickSleep, 5000);
  push();
}
function tickSleep() {
  var left = sleep.at - Date.now();
  if (left <= 0) return doSleep();
  if (left <= 60000 && !sleep.warned) { sleep.warned = true; everywhere('note("Uyku zamanlayıcısı: 1 dakika sonra ' + (cfg.sleepOff ? 'TV kapanacak' : 'duracak') + '")'); send({ toast: cfg.sleepOff ? 'TV 1 dakika sonra kapanacak' : 'Video 1 dakika sonra duracak' }); push(); }
}
function doSleep() {
  var end = sleep && sleep.v === 'end';
  setSleep(null);
  quiet = Date.now() + 60000; // kendiliğinden başlayan sonraki bölümü de durdur
  everywhere('media("pause")'); if (cfg.sleepOff) {
    var s = end ? 'Video bitti, TV 30 saniye sonra kapanacak. Vazgeçmek için bir tuşa basın' : 'TV kapanıyor';
    everywhere('note(' + JSON.stringify(s) + ')'); send({ toast: s });
    return powerIn(end ? 30000 : 3000);
  }
  everywhere('note("Uyku zamanlayıcısı videoyu durdurdu")');
  send({ toast: 'Uyku zamanlayıcısı videoyu durdurdu' });
}
// Videonun neden açılmadığını bütün çerçevelerden toplar.
function why() {
  var ids = Object.keys(contexts), out = [], left = ids.length, done = false;
  function fin() {
    if (done) return;
    done = true;
    st.diag = ['Sürüm ' + VER + (!cfg.ad ? ', reklam engelleyici KAPALI' : allowed(st.url) ? ', bu sitede engelleme kapalı' : '') + ', kip ' + easy + ', ' + Math.round(process.uptime() / 60) + ' dk açık, bellek ' + Math.round(process.memoryUsage().rss / 1048576) + ' MB'].concat(out, errs.length ? ['HATALAR ' + errs.join('; ')] : []).join('\n').slice(0, 3000);
    push();
  }
  if (!left) return fin();
  Object.keys(pend).slice(0, 8).forEach(function (id) { var q = pend[id], s = Math.round((Date.now() - q.t) / 1000); if (s >= 3) out.push('BEKLEYEN ' + q.y + ' ' + s + ' sn ' + Math.round(q.n / 1024) + ' KB ' + shortUrl(q.u)); });
  if (speeds.length) out.push('İNEN ' + speeds.join(', '));
  setTimeout(fin, 6000);
  ids.forEach(function (id) {
    cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.why()', contextId: Number(id), returnByValue: true, awaitPromise: true }, function (e, r) {
      var v = !e && r.result && r.result.value;
      if (v) out.push(String(v).slice(0, 900));
      if (--left === 0) fin();
    });
  });
}
var nextT = null;
function lookNext() {
  clearTimeout(nextT);
  nextT = setTimeout(function () {
    page('!!(window.' + K + '&&' + K + '.hasNext())', function (e, r) {
      var v = !e && !!r.result && r.result.value === true && st.url !== HOME;
      if (v !== st.next) { st.next = v; push(); }
    });
  }, 600);
}

// ---------- Komutlar ----------
// ---------- Ekran yansıtma ----------
var cast = null, frameDone = null, frameT = null;
function viewers() { return phones.filter(function (p) { return p.wants; }); }
function frame(data, next) {
  // Telefon kareyi aldığını bildirmeden yenisi istenmez; yavaş ağda birikme olmaz.
  viewers().forEach(function (p) { p.send('{"img":"' + data + '"}'); });
  clearTimeout(frameT);
  frameDone = function () { clearTimeout(frameT); frameDone = null; next(); };
  frameT = setTimeout(function () { if (frameDone) frameDone(); }, 1500);
}
var playing = false, playT = null, snapT = null;
// Video sürerken ağ izleme kapatılır: her video parçası için bildirim üretmek TV'yi yoruyor.
var netOn = true, lightT = null, engine = '', m10 = [];
function net(on) {
  if (!conn || netOn === on) return;
  netOn = on;
  if (on) { cdp('Network.enable', { maxTotalBufferSize: 1, maxResourceBufferSize: 1 }); setUa(); applyBlock(st.url, true); guardOn(); }
  else cdp('Network.disable');
}
function lighten() { clearTimeout(lightT); lightT = setTimeout(function () { if (playing) net(false); }, 15000); }

// ---------- Kaçırma koruması ----------
// Filme dokununca başka siteye yönlendirme: sayfa açılmadan durdurulur, film kesilmez.
var guardOff = false, tapAt = 0, meantAt = 0, held = { h: '', t: 0 };
function unguarded() { return !cfg.ad || allowed(st.url); }
function guardOn() { guardOff = unguarded(); cdp('Network.setRequestInterception', { patterns: guardOff ? [] : [{ urlPattern: '*', resourceType: 'Document' }] }); }
function touched() { tapAt = Date.now(); if (playing) { net(true); lighten(); } }
function root2(h) { return h.split('.').slice(/\.(com|net|org|gov|edu|co|gen|bel|web|info|tv)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.'); }
function hijack(p) {
  if (!cfg.ad || allowed(st.url) || p.frameId !== mainFrame || st.url === HOME) return false;
  var to = hostOf(p.request.url), now = Date.now();
  if (!to || root2(to) === root2(hostOf(st.url)) || now - meantAt < 8000) return false;
  if (inList(p.request.url)) return true;
  if (!st.film || now - tapAt > 6000) return false;
  if (held.h === to && now - held.t < 20000) return false; // ısrar ediliyorsa izin ver
  held = { h: to, t: now };
  send({ toast: to + ' sitesine yönlendirme durduruldu. Gitmek istiyorsanız yeniden dokunun' });
  return true;
}
var ua = '', plain = true;
function setUa() { if (ua) cdp('Network.setUserAgentOverride', { userAgent: plain === (easy !== 2) ? ua : engine }); }
function measured(m, ctx) {
  st.levels = (m.lv || []).slice(0, 10); st.vctx = ctx;
  m10.push(m); if (m10.length > 6) m10.shift();
  var s = 0, d = 0, low = 0;
  m10.forEach(function (x) { s += x.s; d += x.d; if (x.a < 3 && !x.live) low++; });
  d = Math.round(d / m10.length);
  st.health = { h: m.h, a: m.a, d: d, s: s, live: m.live, can: m.can, why: s || low > 2 ? 'net' : d >= 10 ? 'tv' : 'ok' };
  // Son 30 saniyede belirgin donma varsa 720p'ye in.
  if (cfg.q === 'auto' && m.can && m.h > 720 && (s >= 3 || (m10.length >= 4 && d >= 15))) {
    m10 = [];
    cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.lower()', contextId: ctx, returnByValue: true }, function (e, r) {
      var v = !e && r.result && r.result.value;
      if (!v) return;
      send({ toast: 'Donma sürdüğü için 720p\'ye geçiliyor' });
      if (v === 'yenile') { net(true); cdp('Page.reload'); }
    });
  }
  push();
}
function setPlaying(on) {
  clearTimeout(playT);
  if (on) playT = setTimeout(function () { setPlaying(false); }, 13000);
  if (on === playing) return;
  playing = on; checkCast(); clearTimeout(lightT);
  if (on) { m10 = []; st.health = null; st.film = true; lighten(); } else { st.health = null; net(true); }
  push();
  Object.keys(contexts).forEach(function (id) {
    cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.calm(' + on + ')', contextId: Number(id) });
  });
}
// Video oynarken canlı görüntü durur; yalnızca bir işlem yapılınca tek kare yollanır.
function snap(ms) {
  if (!playing || !viewers().length) return;
  clearTimeout(snapT);
  snapT = setTimeout(function () {
    if (!playing) return;
    if (cfg.way) { askCopy(function (o) { if (o) sendCopy(o, function () {}); }); return; }
    cdp('Page.captureScreenshot', { format: 'jpeg', quality: 40 }, function (e, r) {
      if (!e && r && r.data) viewers().forEach(function (p) { p.send('{"img":"' + r.data + '"}'); });
    });
  }, ms);
}
// Film yüklenirken sayfa kopyası ve hareketli öğeler 20 saniye durur.
var warmTill = 0;
function warm() {
  if (playing) return;
  warmTill = Date.now() + 20000; checkCast(); everywhere('calm(true)');
  setTimeout(function () { if (warmTill && Date.now() >= warmTill - 100) { warmTill = 0; if (!playing) everywhere('calm(false)'); checkCast(); } }, 20000);
}
function checkCast() {
  if (conn && !playing && Date.now() >= warmTill && viewers().length) { if (!cast) startCast(); } else stopCast();
}
// İki yöntem var: 0 = canlı görüntü, 1 = sayfanın kopyası. TV görüntü vermezse ikinciye geçilir ve hatırlanır.
function darker() {
  if (!cast || playing || cfg.way) return;
  useCopy('siyah');
}
function useCopy(why) { castWhy = why; stopCast(); cfg.way = 1; save(); checkCast(); push(); }
var castWhy = '';
function startCast() {
  var c = cast = { got: false };
  if (cfg.way) return copy(c);
  cdp('Page.startScreencast', { format: 'jpeg', quality: 50, maxWidth: 1280, maxHeight: 720, everyNthFrame: 2 }, function (e) {
    if (e && cast === c && !c.got) useCopy(e.message);
  });
  c.t = setTimeout(function () { if (cast === c && !c.got) useCopy('görüntü gelmedi'); }, 3000);
}
function stopCast() {
  if (!cast) return;
  clearTimeout(cast.t); cast = null;
  if (frameDone) frameDone();
  if (!cfg.way) cdp('Page.stopScreencast');
}
var copyRev = 0, copyCtx = '';
function askCopy(cb) {
  var done = false, t = setTimeout(function () { fin(null); }, 6000);
  function fin(v) { if (!done) { done = true; clearTimeout(t); cb(v); } }
  page('window.' + K + '&&' + K + '.dom(' + copyRev + ')', function (e, r) {
    var o = null;
    try { o = JSON.parse(r.result.value); } catch (x) {}
    fin(o);
  });
}
function sendCopy(o, next) {
  copyRev = o.r;
  var s = JSON.stringify({ dom: o });
  viewers().forEach(function (p) { p.send(s); });
  clearTimeout(frameT);
  frameDone = function () { clearTimeout(frameT); frameDone = null; next(); };
  frameT = setTimeout(function () { if (frameDone) frameDone(); }, 4000);
}
function copy(c) {
  if (cast !== c) return;
  var asked = Date.now();
  askCopy(function (o) {
    if (cast !== c) return;
    function again(ms) { if (cast === c) { clearTimeout(c.t); c.t = setTimeout(function () { copy(c); }, ms); } }
    if (!o) return again(1200);
    var same = c.last === o.r + ':' + o.x + ':' + o.y;
    c.last = o.r + ':' + o.x + ':' + o.y;
    if (same) return again(c.hurry > Date.now() ? 250 : 600);
    // Kopyalama ve yollama TV'yi ne kadar uğraştırdıysa o kadar uzun ara ver.
    if (o.html) c.full = Date.now() + (o.ms || 0) * 10;
    sendCopy(o, function () { again(o.html ? Math.min(15000, Math.max(c.hurry > Date.now() ? 800 : 2000, (o.ms || 0) * 20, (Date.now() - asked) * 5)) : 120); });
  });
}
function hurry() {
  if (!cast || !cfg.way) return;
  var c = cast;
  c.hurry = Date.now() + 2500;
  // Az önce kopya alındıysa sıradakini öne çekme: kaydırma her dokunuşta tam kopya başlatmasın.
  if (!frameDone && Date.now() - (c.full || 0) > 1500) { clearTimeout(c.t); c.t = setTimeout(function () { copy(c); }, 200); }
}
function at(m) {
  pos.x = Math.max(0, Math.min(1, Number(m.x) || 0)) * (view.w - 1);
  pos.y = Math.max(0, Math.min(1, Number(m.y) || 0)) * (view.h - 1);
}
function pick() {
  page('window.' + K + '&&' + K + '.pick(' + Math.round(pos.x) + ',' + Math.round(pos.y) + ')', function (e, r) {
    var o;
    try { o = JSON.parse(r.result.value); } catch (x) { return send({ toast: 'Burada gizlenecek bir öğe bulunamadı' }); }
    var l = cfg.hide[o.h] = cfg.hide[o.h] || [];
    if (l.indexOf(o.q) < 0) l.push(o.q);
    if (l.length > 100) l.shift();
    save(); installScript(); push(); send({ toast: 'Gizlendi, bu sitede bir daha görünmeyecek' });
  });
}

var askT = null;
function answer(yes) {
  if (!askT) return;
  clearTimeout(askT); askT = null;
  cdp('Page.handleJavaScriptDialog', { accept: !!yes });
}
var moving = false, dirty = false;
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && ny >= view.h - 2 && dy > 0) call('scroll', [pos.x, pos.y, dy * 5]);
  if (edge && ny <= 0 && dy < 0) call('scroll', [pos.x, pos.y, dy * 5]);
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx));
  pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true; flush();
}
// İmleç her harekette, sayfaya fare olayı ise en çok 150 ms'de bir gider: her olay sitede
// "üzerine gelme" hesabı başlatıyor ve zayıf TV'de imleci geciktiriyor. Durunca son konum mutlaka yollanır.
var hoverAt = 0, hoverT = null;
function hover() {
  clearTimeout(hoverT); hoverT = null; hoverAt = Date.now();
  cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(pos.x), y: Math.round(pos.y) });
}
function flush() {
  if (moving || !dirty || !conn) return;
  moving = true; dirty = false;
  var over = false, t = setTimeout(done, 400);
  function done() { if (over) return; over = true; clearTimeout(t); moving = false; flush(); }
  page('window.' + K + '&&' + K + '.cursor(' + Math.round(pos.x) + ',' + Math.round(pos.y) + ')', done);
  if (Date.now() - hoverAt >= 150) hover();
  else if (!hoverT) hoverT = setTimeout(hover, 150);
}
function click() {
  touched();
  clearTimeout(hoverT); hoverT = null;
  var x = Math.round(pos.x), y = Math.round(pos.y);
  call('cursor', [x, y]);
  if (cfg.altClick) return call('click', [x, y]);
  cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x, y: y });
  cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: x, y: y, button: 'left', clickCount: 1 });
  cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x, y: y, button: 'left', clickCount: 1 });
}
function hist(d, none) {
  cdp('Page.getNavigationHistory', {}, function (e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex + d];
    if (!n || /:8081\/module\//.test(n.url)) return none && none();
    cdp('Page.navigateToHistoryEntry', { entryId: n.id });
  });
}
function back(fromRemote) {
  meantAt = Date.now();
  if (fromRemote && st.url === HOME) return call('exit', []);
  hist(-1, function () { cdp('Page.navigate', { url: HOME }); });
}
function media(a) {
  // Video çoğu sitede ayrı bir çerçevede; bulunana kadar sırayla dene.
  var ids = Object.keys(contexts);
  (function next() {
    var id = ids.shift();
    if (!id) return send({ toast: 'Bu sayfada video bulunamadı' });
    cdp('Runtime.evaluate', { expression: '!!window.' + K + '&&' + K + '.media(' + JSON.stringify(String(a)) + ')', contextId: Number(id), userGesture: true, returnByValue: true }, function (e, r) {
      if (e || !r.result || r.result.value !== true) next();
    });
  })();
}
function go(s) {
  s = String(s || '').trim().slice(0, 4000);
  if (!s) return;
  var guess = false;
  if (!/^https?:\/\//i.test(s)) {
    if (/^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) && !/^[a-z]+:/i.test(s)) { s = 'https://' + s; guess = true; }
    else s = 'https://www.google.com/search?q=' + encodeURIComponent(s);
  }
  net(true); applyBlock(s);
  cdp('Page.navigate', { url: s }, function (e, r) {
    if (r && r.errorText && r.errorText !== 'net::ERR_ABORTED') {
      if (guess) cdp('Page.navigate', { url: s.replace(/^https/, 'http') }, function (e, r2) { if (r2 && r2.errorText) send({ toast: 'Sayfa açılamadı' }); });
      else send({ toast: 'Sayfa açılamadı' });
    }
  });
}
var KEYS = { Enter: 13, Backspace: 8, Tab: 9, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === 'Enter') o.text = '\r';
  cdp('Input.dispatchKeyEvent', o);
  cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function domain(h) {
  h = String(h || '').trim().toLowerCase();
  if (/^https?:/.test(h)) h = url.parse(h).hostname || '';
  h = h.replace(/^www\./, '').replace(/\/.*$/, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) ? h : '';
}
function toggle(list, v) { var i = list.indexOf(v); if (i < 0) list.push(v); else list.splice(i, 1); }
function adChanged(msg) {
  save(); applyBlock(st.url, true); guardOn();
  installScript(function () { if (st.url !== HOME) cdp('Page.reload'); });
  call('toast', [msg]); push();
}
function num(v, lim) { v = Number(v) || 0; return Math.max(-lim, Math.min(lim, v)); }

function run(m, who) {
  if (/^(tap|tapat|media|go|next|move|back|home|scroll|scrollat|key|text)$/.test(m.c)) { if (/^(tap|tapat|media|go|next)$/.test(m.c)) quiet = 0; keepOn(); }
  if (/^(go|home|back|fwd|reload|next|text|key)$/.test(m.c)) meantAt = Date.now();
  if (/^(tapat|pick)$/.test(m.c)) snap(700);
  if (/^(tap|tapat|pick|scroll|scrollat|text|key|zoom)$/.test(m.c)) hurry();
  switch (m.c) {
    case 'cast': who.wants = m.on === true; copyRev = 0; if (cast) cast.last = ''; checkCast(); hurry(); if (who.wants) snap(100); break;
    case 'tv':
      if (!/^(up|down|mute|off)$/.test(m.k)) break;
      // Kumanda kanalı yoksa ses düğmeleri videonun kendi sesini değiştirir.
      if (m.k !== 'off' && (rcState === 'izin' || rcState === 'yok')) media(m.k === 'mute' ? 'mute' : m.k === 'up' ? 'v+' : 'v-');
      else rc.key(m.k);
      break;
    case 'sub':
      var o = {};
      if (m.size !== undefined) { cfg.sub.size = o.size = Math.max(50, Math.min(300, Math.round(num(m.size, 300)))); }
      if (/^(auto|yok|koyu)$/.test(m.bg)) cfg.sub.bg = o.bg = m.bg;
      if (m.delay !== undefined) st.delay = o.delay = Math.round(num(m.delay, 60) * 2) / 2;
      if (m.on !== undefined) o.on = Math.round(num(m.on, 50));
      if (o.size || o.bg) { save(); installScript(); everywhere('sub(' + JSON.stringify({ size: o.size, bg: o.bg }) + ')'); }
      if ((o.delay !== undefined || o.on !== undefined) && contexts[st.vidCtx]) cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.sub(' + JSON.stringify({ delay: o.delay, on: o.on }) + ')', contextId: st.vidCtx });
      push(); break;
    case 'rcpair': rc.pair(); break;
    case 'sleepoff': cfg.sleepOff = !cfg.sleepOff; save(); push(); if (cfg.sleepOff) rc.pair(); break;
    case 'sleep': setSleep(m.v === 'end' ? 'end' : [30, 60, 90].indexOf(m.v) >= 0 ? m.v : null); break;
    case 'next':
      net(true);
      page('!!(window.' + K + '&&' + K + '.next())', function (e, r) { if (e || !r.result || r.result.value !== true) send({ toast: 'Sonraki bölüm bulunamadı' }); });
      break;
    case 'update': look(true); break;
    case 'dark': darker(); break;
    case 'why': why(); break;
    case 'easy': (function () { var h = hostOf(st.url); if (!h || st.url === HOME) return; easyTry = null; if (cfg.easy[h]) delete cfg.easy[h]; else cfg.easy[h] = 1; save(); net(true); setEasy(cfg.easy[h] || 0, function () { cdp('Page.reload'); }); push(); })(); break;
    case 'q':
      if (!/^(auto|\d{3,4})$/.test(m.v)) break;
      cfg.q = String(m.v); save(); push();
      installScript(function () {
        if (!contexts[st.vctx]) return;
        cdp('Runtime.evaluate', { expression: 'window.' + K + '&&' + K + '.quality(' + JSON.stringify(cfg.q) + ')', contextId: st.vctx, returnByValue: true }, function (e, r) {
          var v = !e && r.result && r.result.value;
          if (v === 'ok') send({ toast: 'Kalite değişti, birkaç saniye içinde görünür' });
          else if (v === 'yenile') { net(true); send({ toast: 'Sayfa yenileniyor, film kaldığı yerden sürecek' }); cdp('Page.reload'); }
          else send({ toast: 'Bu sitede kalite buradan değişmiyor, oynatıcının kendi dişlisini kullanın' });
        });
      });
      break;
    case 'snap': snap(0); break;
    case 'got': if (frameDone) frameDone(); break;
    case 'tapat': at(m); click(); break;
    case 'scrollat': at(m); call('scroll', [Math.round(pos.x), Math.round(pos.y), num(m.d, 5000)]); break;
    case 'pick': at(m); pick(); break;
    case 'unhide': delete cfg.hide[url.parse(st.url).hostname]; save(); installScript(function () { cdp('Page.reload'); }); push(); break;
    case 'move': move(num(m.x, 2000), num(m.y, 2000)); break;
    case 'tap': click(); break;
    case 'scroll': call('scroll', [Math.round(pos.x), Math.round(pos.y), num(m.y, 5000)]); break;
    case 'go': go(m.u); break;
    case 'back': back(false); break;
    case 'answer': answer(m.yes === true); break;
    case 'fwd': hist(1); break;
    case 'reload': cdp('Page.reload'); break;
    case 'home': cdp('Page.navigate', { url: HOME }); break;
    case 'text':
      Array.from(String(m.s || '').slice(0, 2000)).forEach(function (ch) { cdp('Input.dispatchKeyEvent', { type: 'char', text: ch }); });
      if (m.enter) key('Enter');
      break;
    case 'key': key(m.k); break;
    case 'media': if (/^(toggle|play|pause|mute|full|-?\d+|x[\d.]{1,4}|@\d{1,6}(\.\d+)?)$/.test(m.a)) media(m.a); break;
    case 'zoom':
      st.zoom = Math.max(0.5, Math.min(3, Math.round((st.zoom + num(m.d, 1)) * 100) / 100));
      call('zoom', [st.zoom]); push(); break;
    case 'ad': cfg.ad = !cfg.ad; adChanged(cfg.ad ? 'Reklam engelleyici açık' : 'Reklam engelleyici kapalı'); break;
    case 'site':
      var h = hostOf(st.url);
      if (!h || st.url === HOME) break;
      toggle(cfg.allow, h); adChanged(allowed(st.url) ? h + ' için reklam engelleme kapalı' : h + ' için reklam engelleme açık'); break;
    case 'block': var d = domain(m.h); if (d) { toggle(cfg.block, d); adChanged('Engel listesi güncellendi'); } else send({ toast: 'Geçerli bir alan adı yazın' }); break;
    case 'alt': cfg.altClick = !cfg.altClick; save(); push(); break;
    case 'fav':
      if (!/^https?:/.test(st.url) || st.url === HOME) { send({ toast: 'Önce bir site açın' }); break; }
      if (!cfg.favs.some(function (f) { return f.u === st.url; })) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      if (cfg.favs.length > 40) cfg.favs.shift();
      save(); push(); break;
    case 'clear': cfg.recent = []; save(); push(); break;
    case 'unfav': cfg.favs = cfg.favs.filter(function (f) { return f.u !== m.u; }); save(); push(); if (st.url === HOME) cdp('Page.reload'); break;
  }
}

// ---------- Telefon sunucusu ----------
var phones = [], pushT = null;
function send(o) { var s = JSON.stringify(o); phones.forEach(function (p) { p.send(s); }); }
function vidNow() {
  var v = st.vid;
  if (!v) return null;
  var c = v.c + (v.p ? 0 : (Date.now() - st.vidAt) / 1000 * v.r);
  return { c: Math.round((v.d ? Math.min(c, v.d) : c) * 10) / 10, d: v.d, p: v.p, r: v.r, subs: v.subs, on: v.on };
}
function state() {
  return { state: {
    diag: st.diag || '', easy: easy, bad: st.bad || '', vinfo: st.vinfo ? st.vinfo + (errs.length ? '; ' + errs.join('; ') : '') : '',
    on: !!conn, url: st.url === HOME ? '' : st.url, home: st.url === HOME, title: st.title, art: st.art || '', blocked: st.blocked, zoom: st.zoom, playing: playing, loading: st.loading, typing: st.typing,
    ad: cfg.ad, siteOff: allowed(st.url), favs: cfg.favs, recent: cfg.recent, block: cfg.block, alt: cfg.altClick, rc: rcState || (cfg.tvKey ? 'ok' : ''), rcWhy: rcWhy, vid: vidNow(), sub: { size: cfg.sub.size, bg: cfg.sub.bg, delay: st.delay || 0 }, sleepOff: cfg.sleepOff, sleep: sleep ? { v: sleep.v, m: sleep.at ? Math.max(1, Math.ceil((sleep.at - Date.now()) / 60000)) : 0 } : null, next: !!st.next, q: cfg.q, levels: st.levels || [], health: st.health || null, ver: VER, upd: upd ? upd.ver : '', engine: (/Chrome\/[\d.]+/.exec(engine) || ['TV kimliği'])[0] + ' ' + ((/Tizen [\d.]+/.exec(engine) || [''])[0]), way: cfg.way ? 'sayfa kopyası' + (castWhy ? ' (' + castWhy + ')' : '') : 'canlı', net: netOn, hidden: (cfg.hide[url.parse(st.url).hostname] || []).length
  } };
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
  var map = { CLS: phones.length ? 'on' : '', QR: q.svg, ADDR: q.addr, CODE: cfg.code, TILES: tiles, AD: cfg.ad ? 'Reklam engelleyici açık' : 'Reklam engelleyici kapalı' };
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
      ok = true; phones.push(c); c.send(JSON.stringify(state())); paired(); unpair(); return;
    }
    run(m, c);
  };
  c.onclose = function () { phones = phones.filter(function (p) { return p !== c; }); checkCast(); if (ok) setTimeout(paired, 4000); };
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
  stopCast(); setPlaying(false); save();
  timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
  clearTimeout(saveT); clearInterval(sleepT); clearTimeout(offT); rc.close();
  if (conn) {
    // Eski sürümün betiği ve engel listesi sayfada kalmasın.
    if (scriptId) cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
    cdp('Network.setBlockedURLs', { urls: [] }); cdp('Network.setRequestInterception', { patterns: [] });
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

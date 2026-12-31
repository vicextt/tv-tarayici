// TV Tarayıcı servisi: TV'nin içinde çalışır. Telefona kumanda sayfasını sunar ve TV'deki pencereyi yönetir.
// Sitelere karışmaz: reklam engelleme, kalite ayarı ve sayfa taraması yoktur. İmleç, kaydırma ve klavye taşır, o kadar.
var http = require('http');
var fs = require('fs');
var os = require('os');
var url = require('url');
var crypto = require('crypto');
var qrcode = require('qrcode-generator');
var ws = require('./ws.js');
var update = require('./update.js');
var VER = require('../package.json').version;
var REPO = 'vicextt/tv-tarayici';
var pageScript = require('./page.js');
var pairScript = require('./pair.js');
var phoneHtml = require('./phone.html');
var homeHtml = require('./home.html');
var tombala = require('./tombala.js');
var gameTvHtml = require('./tombala-tv.html');
var gameHtml = require('./tombala.html');

var PORT = 8790;
var HOME = 'http://127.0.0.1:' + PORT + '/home';
var GAME = 'http://127.0.0.1:' + PORT + '/tombala';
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
  code: newCode(), recent: [], favs: [{ t: 'Google', u: 'https://www.google.com/' }, { t: 'Vikipedi', u: 'https://tr.wikipedia.org/' }]
};
try {
  var saved = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  Object.keys(cfg).forEach(function (k) { if (typeof saved[k] === typeof cfg[k]) cfg[k] = saved[k]; });
} catch (e) {}
function save() { try { fs.writeFileSync(FILE, JSON.stringify(cfg)); } catch (e) { console.log('Ayar kaydedilemedi: ' + e.message); } }
save();

// ---------- Tarayıcı bağlantısı (CDP) ----------
var active = false, conn = null, busy = false, lastError = '', seq = 0, waits = {}, contexts = {}, scriptId = null, mainFrame = null;
var view = { w: 1920, h: 1080 }, pos = { x: 960, y: 540 }, saveT = null;
var st = { url: '', title: '', loading: false, typing: false };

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
  conn = w; lastError = ''; contexts = {}; waits = {}; scriptId = null; mainFrame = null; moving = dirty = false;
  w.onmessage = function (s) {
    var m;
    try { m = JSON.parse(s); } catch (e) { return; }
    if (m.id) { var f = waits[m.id]; delete waits[m.id]; if (f) f(m.error ? new Error(m.error.message) : null, m.result); return; }
    if (events[m.method]) events[m.method](m.params);
  };
  w.onclose = function () { if (conn !== w) return; conn = null; active = false; moving = dirty = false; push(); };
  // Ağ alanı bilerek hiç açılmaz: hiçbir istek izlenmez, engellenmez, yavaşlatılmaz.
  cdp('Page.enable'); cdp('Runtime.enable');
  cdp('Page.addScriptToEvaluateOnNewDocument', { source: '(' + pageScript.toString() + ')(' + JSON.stringify(K) + ',' + JSON.stringify(SECRET) + ')' }, function (e, r) {
    if (conn !== w) return;
    if (e) lastError = 'Betik eklenemedi: ' + e.message;
    scriptId = r && r.identifier;
    cdp('Page.navigate', { url: HOME });
    // Servis uygulama kapanınca da çalışır; her açılışta yeni sürüme bakılır.
    setTimeout(function () { look(false); }, 1500);
  });
}
function hostOf(u) { return (url.parse(u || '').hostname || '').replace(/^www\./, ''); }

var events = {
  'Runtime.executionContextCreated': function (p) { var a = p.context.auxData || {}; if (a.isDefault !== false && a.frameId) contexts[p.context.id] = a.frameId; },
  'Runtime.executionContextDestroyed': function (p) { delete contexts[p.executionContextId]; },
  'Runtime.executionContextsCleared': function () { contexts = {}; },
  'Runtime.consoleAPICalled': function (p) {
    if (p.args.length !== 2 || p.args[0].value !== SECRET) return;
    var m;
    try { m = JSON.parse(p.args[1].value); } catch (e) { return; }
    if (said[m.t]) said[m.t](m);
  },
  'Page.frameNavigated': function (p) {
    if (p.frame.parentId) return;
    mainFrame = p.frame.id; st.typing = false; st.title = '';
    if (p.frame.unreachableUrl || /^chrome-error:/.test(p.frame.url)) send({ toast: 'Sayfa açılamadı' });
    st.url = p.frame.unreachableUrl || p.frame.url; push();
  },
  'Page.navigatedWithinDocument': function (p) { if (p.frameId === mainFrame) { st.url = p.url; push(); } },
  'Page.frameStartedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = true; push(); } },
  'Page.frameStoppedLoading': function (p) { if (p.frameId === mainFrame) { st.loading = false; push(); } },
  'Page.javascriptDialogOpening': function (p) { cdp('Page.handleJavaScriptDialog', { accept: p.type !== 'confirm' && p.type !== 'prompt' }); if (p.type === 'alert') send({ toast: 'Site: ' + String(p.message).slice(0, 200) }); }
};
// Sayfadaki betikten gelenler
var said = {
  ready: function (m) {
    view.w = m.w || view.w; view.h = m.h || view.h; st.title = String(m.title || '').slice(0, 200);
    if (/^https?:/.test(st.url) && st.url !== HOME && st.url !== GAME) {
      cfg.recent = cfg.recent.filter(function (r) { return r.u !== st.url; });
      cfg.recent.unshift({ t: (st.title || hostOf(st.url)).slice(0, 120), u: st.url }); cfg.recent = cfg.recent.slice(0, 10);
      clearTimeout(saveT); saveT = setTimeout(save, 3000);
    }
    push();
  },
  focus: function (m) { if (st.typing !== m.v) { st.typing = m.v; push(); } },
  popup: function (m) { send({ popup: String(m.u).slice(0, 2000) }); },
  arrow: function (m) { move(m.x, m.y, true); },
  ok: function () { if (st.url === GAME) game.toggle(); else click(); },
  back: function () { if (st.url === HOME) return call('exit', []); back(); },
  home: function () { go(HOME); },
  pair: function () { pair(); },
  media: function (m) { media(m.a); }
};

// ---------- Komutlar ----------
// Site betiği TV'yi kilitlediyse yeni sayfa hiç açılmaz: ayrılırken çalışan betik durdurulur, sayfa yanıt verince geçilir.
function leave(cb) {
  var over = false, t = setTimeout(done, 2500);
  function done() { if (over) return; over = true; clearTimeout(t); cb(); }
  cdp('Runtime.terminateExecution'); page('1', done);
}
function go(s) {
  s = String(s || '').trim().slice(0, 4000);
  if (!s) return;
  if (!/^https?:\/\//i.test(s)) s = /^[^\s\/]+\.[^\s\/.]{2,}(:\d+)?(\/\S*)?$/.test(s) ? 'https://' + s : 'https://www.google.com/search?q=' + encodeURIComponent(s);
  leave(function () { cdp('Page.navigate', { url: s }, function (e, r) { if (e || r && r.errorText && r.errorText !== 'net::ERR_ABORTED') send({ toast: 'Sayfa açılamadı' }); }); });
}
function back() {
  cdp('Page.getNavigationHistory', {}, function (e, r) {
    if (e) return;
    var n = r.entries[r.currentIndex - 1];
    if (!n || /:8081\/module\//.test(n.url)) return go(HOME);
    leave(function () { cdp('Page.navigateToHistoryEntry', { entryId: n.id }); });
  });
}
function media(a) {
  var ids = Object.keys(contexts).map(Number);
  (function next() {
    var id = ids.shift();
    if (!id) return send({ toast: 'Oynatılabilir video bulunamadı' });
    cdp('Runtime.evaluate', { expression: '!!window.' + K + '&&' + K + '.media(' + JSON.stringify(a) + ')', contextId: id, userGesture: true, returnByValue: true }, function (e, r) { if (e || !r.result || r.result.value !== true) next(); });
  })();
}
// TV önceki hareketi bitirmeden yenisi gönderilmez, aradakiler birleşir: yavaş sayfada bile imleç geriden gelmez.
// Fare olayı yalnızca imleç durunca gider; her adımda sayfaya iş çıkarmaz.
var moving = false, dirty = false, stepAt = 0, stepT = null, rolled = 0, hoverT = null;
function hover() { clearTimeout(hoverT); hoverT = null; cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: Math.round(pos.x), y: Math.round(pos.y) }); }
function move(dx, dy, edge) {
  var ny = pos.y + dy;
  if (edge && (ny >= view.h - 2 && dy > 0 || ny <= 0 && dy < 0)) rolled += dy * 5;
  pos.x = Math.max(0, Math.min(view.w - 2, pos.x + dx)); pos.y = Math.max(0, Math.min(view.h - 2, ny));
  dirty = true; clearTimeout(hoverT); hoverT = setTimeout(hover, 120); flush();
}
function flush() {
  if (moving || stepT || !(dirty || rolled) || !conn) return;
  var rest = 60 - (Date.now() - stepAt);
  if (rest > 0) { stepT = setTimeout(function () { stepT = null; flush(); }, rest); return; }
  stepAt = Date.now();
  var x = Math.round(pos.x), y = Math.round(pos.y), o = 'window.' + K, s = '';
  if (dirty) s += K + '.cursor(' + x + ',' + y + ');';
  if (rolled) s += K + '.scroll(' + x + ',' + y + ',' + Math.round(rolled) + ');';
  moving = true; dirty = false; rolled = 0;
  var over = false, t = setTimeout(done, 1500);
  function done() { if (over) return; over = true; clearTimeout(t); moving = false; flush(); }
  page('if(' + o + '){' + s + '}', done);
}
function click() {
  hover(); call('cursor', [Math.round(pos.x), Math.round(pos.y)]);
  ['mousePressed', 'mouseReleased'].forEach(function (t) { cdp('Input.dispatchMouseEvent', { type: t, x: Math.round(pos.x), y: Math.round(pos.y), button: 'left', clickCount: 1 }); });
}
var KEYS = { Enter: 13, Backspace: 8, Escape: 27 };
function key(k) {
  var c = KEYS[k];
  if (!c) return;
  var o = { type: k === 'Enter' ? 'keyDown' : 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c };
  if (k === 'Enter') { o.text = '\r'; }
  cdp('Input.dispatchKeyEvent', o);
  cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: c, nativeVirtualKeyCode: c });
}
function num(v, lim) { v = Number(v) || 0; return Math.max(-lim, Math.min(lim, v)); }
function run(m) {
  switch (m.c) {
    case 'move': move(num(m.x, 2000), num(m.y, 2000)); break;
    case 'scroll': rolled += num(m.y, 5000); flush(); break;
    case 'tap': click(); break;
    case 'text': Array.from(String(m.s || '').slice(0, 2000)).forEach(function (ch) { cdp('Input.dispatchKeyEvent', { type: 'char', text: ch }); }); break;
    case 'key': for (var i = 0, n = Math.max(1, Math.min(200, num(m.n, 200))); i < n; i++) key(m.k); break;
    case 'media': if (/^(toggle|-?10)$/.test(m.a)) media(m.a); break;
    case 'go': go(m.u); break;
    case 'back': back(); break;
    case 'home': go(HOME); break;
    case 'reload': leave(function () { cdp('Page.reload'); }); break;
    case 'game': go(GAME); break;
    case 'fav':
      if (!/^https?:/.test(st.url) || st.url === HOME || st.url === GAME) break;
      var had = cfg.favs.length;
      cfg.favs = cfg.favs.filter(function (f) { return f.u !== st.url; });
      if (cfg.favs.length === had) cfg.favs.push({ t: (st.title || hostOf(st.url)).slice(0, 60), u: st.url });
      cfg.favs = cfg.favs.slice(-40); save(); push(); break;
    case 'clear': cfg.recent = []; save(); push(); break;
    case 'update': look(true); break;
  }
}

// ---------- Telefon ----------
var phones = [], pushT = null;
function send(o) { var s = JSON.stringify(o); phones.forEach(function (p) { p.send(s); }); }
function state() {
  var h = st.url === HOME || !st.url;
  return { state: { on: !!conn, home: h, url: h ? '' : st.url, title: st.title, loading: st.loading, typing: st.typing, fav: cfg.favs.some(function (f) { return f.u === st.url; }), favs: cfg.favs, recent: cfg.recent, ver: VER, upd: upd ? upd.ver : '' } };
}
function push() { if (!pushT) pushT = setTimeout(function () { pushT = null; send(state()); }, 120); }
function paired() { if (st.url === HOME) page("document.body.className='" + (phones.length ? 'on' : '') + "'"); }

function lanIp() {
  var n = os.networkInterfaces(), out = [];
  Object.keys(n).forEach(function (k) { n[k].forEach(function (a) { if ((a.family === 'IPv4' || a.family === 4) && !a.internal) out.push(a.address); }); });
  return out.filter(function (a) { return /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(a); })[0] || out[0] || '127.0.0.1';
}
var game = tombala(function () {
  var base = 'http://' + lanIp() + ':' + PORT + '/t', q = qrcode(0, 'M');
  q.addData(base); q.make();
  return { addr: base.slice(7), svg: q.createSvgTag({ cellSize: 8, margin: 8, scalable: true }) };
});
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
  var tiles = '<a href="/tombala"><b style="background:#c8302b">90</b><span>Tombala</span></a>' + cfg.favs.slice(0, 11).map(function (f) {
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
  if (p === '/t') return out(200, 'text/html', gameHtml);
  if (p === '/tombala' && local(req)) return out(200, 'text/html', gameTvHtml);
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
    // Tombala oyuncuları TV'yi yönetemez: bu bağlantı artık yalnızca oyuna gider
    if (!ok && m.oyun) { if (m.oyun === 'tv') { if (local(req)) game.tv(c); } else game.join(c, m); return; }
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
  c.onclose = function () { phones = phones.filter(function (p) { return p !== c; }); if (ok) setTimeout(paired, 4000); };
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
  game.stop(); clearTimeout(saveT); clearTimeout(hoverT); clearTimeout(stepT);
  if (conn) {
    // Eski sürümün betiği sayfada kalmasın.
    if (scriptId) cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: scriptId });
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
timers.push(setInterval(function () { phones.forEach(function (p) { p.ping(); }); game.ping(); }, 20000));

// Güncellemeden sonra açık olan ana sayfaya kendiliğinden yeniden bağlan.
if (typeof tvDevir !== 'undefined' && tvDevir) {
  tvDevir = null; active = true;
  var tries = 0, re = setInterval(function () { if (conn || ++tries > 15) return clearInterval(re); active = true; attach(); }, 700);
}
timers.push(setTimeout(function () { look(false); }, 4000));
timers.push(setInterval(function () { look(false); }, 6 * 3600 * 1000));
timers.push(setInterval(swapIfIdle, 5000));

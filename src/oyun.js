// Oyun salonu: oyuncular bir kez katılır, kurucu oyunu seçer. TV ortak ekranı, telefonlar kişiye özel bilgiyi gösterir.
// Her oyun: phase, need(), start(), view() herkese, mine(p) yalnızca o kişiye, tag(p) oyuncu listesine, msg(p, m) değiştiyse true
var crypto = require('crypto');
var GAMES = { tabu: require('./tabu.js'), bilgi: require('./bilgi.js'), ciz: require('./ciz.js'), casus: require('./casus.js'), tombala: require('./tombala.js'), yakin: require('./yakin.js'), yalan: require('./yalan.js'), kim: require('./kim.js'), isim: require('./isim.js') };

// Duraklatılabilen sayaç
function Clock() {
  var t = null, end = 0, rest = 0, fn = null, me = this;
  this.run = function (ms, f) { clearTimeout(t); fn = f; end = Date.now() + ms; t = setTimeout(function () { t = null; rest = 0; f(); }, ms); };
  this.left = function () { return t ? Math.max(0, end - Date.now()) : rest; };
  this.stop = function () { clearTimeout(t); t = null; rest = 0; fn = null; };
  this.pause = function () { if (!t) return; var l = Math.max(500, me.left()); clearTimeout(t); t = null; rest = l; };
  this.resume = function () { if (!t && rest && fn) me.run(rest, fn); };
}

module.exports = function (qr) {
  var hub = { players: [] }, tvs = [], cur = '', G = null, pushT = null, no = 0, api = {};

  hub.rnd = function (n) { return crypto.randomBytes(4).readUInt32BE(0) % n; };
  hub.shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = hub.rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  hub.on = function (p) { return p.socks.length > 0; };
  hub.online = function () { return hub.players.filter(hub.on); };
  hub.raw = function (o, p) { var s = JSON.stringify(o); (p ? p.socks : tvs).forEach(function (c) { c.send(s); }); };
  hub.Clock = Clock;
  function host() { return hub.online()[0] || null; }
  function idle() { return !G || G.phase === 'lobi' || G.phase === 'bitti'; }
  function purge() { hub.players = hub.online(); }

  function send() {
    pushT = null;
    var h = host(), g = { game: cur, phase: 'menu' }, v = G ? G.view() : {}, k;
    for (k in v) g[k] = v[k];
    if (G) { g.phase = G.phase; g.need = G.need(); g.opts = G.phase === 'lobi' ? G.opts : null; }
    g.players = [];
    hub.players.forEach(function (p) {
      var t = G && G.tag(p) || {}, o = { n: p.name, no: p.no, on: hub.on(p), host: p === h }, k;
      if (!o.on && !t.play) return;
      for (k in t) o[k] = t[k];
      g.players.push(o);
    });
    hub.raw({ g: g });
    hub.online().forEach(function (p) {
      var m = G ? G.mine(p) : {};
      m.name = p.name; m.no = p.no; m.host = p === h;
      hub.raw({ g: g, me: m }, p);
    });
  }
  hub.push = function () { if (!pushT) pushT = setTimeout(send, 30); };
  function pick(n) {
    if (n && !Object.prototype.hasOwnProperty.call(GAMES, n)) return;
    if (G) G.clock.stop();
    cur = n || ''; purge(); G = n ? GAMES[n](hub) : null;
    if (G) hub.players.forEach(G.enter);
    hub.push();
  }
  function reset() { G.clock.stop(); purge(); G.phase = 'lobi'; G.reset(); }
  function pause() { if (!idle() && G.phase !== 'ara' && G.clock.left()) { G.clock.pause(); G.prev = G.phase; G.phase = 'ara'; } }

  // Kumandanın Tamam tuşu ve kurucunun düğmesi
  api.toggle = function () {
    if (!G) return;
    if (G.phase === 'lobi') { if (!G.need()) { purge(); G.start(); } }
    else if (G.phase === 'bitti') reset();
    else if (G.phase === 'ara') { G.phase = G.prev; G.clock.resume(); }
    else if (!G.ok || !G.ok()) pause();
    hub.push();
  };
  api.playing = function () { return !!G; };
  api.tv = function (c) {
    tvs.push(c); var q = qr(); c.send(JSON.stringify({ qr: q.svg, addr: q.addr }));
    if (G && G.tv) c.send(JSON.stringify(G.tv()));
    hub.push();
    c.onmessage = function (s) { var m; try { m = JSON.parse(s); } catch (e) { return; } if (m && m.c === 'pick' && !G) pick(String(m.n)); };
    // Oyun ekranından çıkılırsa oyun beklemeye geçer
    c.onclose = function () { tvs = tvs.filter(function (x) { return x !== c; }); if (!tvs.length) { pause(); hub.push(); } };
  };
  api.join = function (c, m) {
    var id = String(m.id || ''), name = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 14), p;
    if (!/^[a-z0-9]{16,40}$/.test(id) || !name) return c.close();
    p = hub.players.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      if (hub.players.length >= 40) { c.send('{"full":1}'); return setTimeout(c.close, 200); }
      p = { id: id, no: ++no, name: name, socks: [] }; hub.players.push(p); p.socks.push(c); if (G) G.enter(p);
    } else p.socks.push(c);
    p.name = name;
    if (G && G.back) G.back(p);
    hub.push();
    c.onmessage = function (s) {
      var m, boss = p === host(), o;
      try { m = JSON.parse(s); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      if (m.c === 'pick') { if (!boss) return; pick(String(m.n || '')); }
      else if (!G) return;
      else if (m.c === 'toggle') { if (boss) api.toggle(); return; }
      else if (m.c === 'new') { if (!boss) return; reset(); }
      else if (m.c === 'skip') { if (!boss || !G.skip || G.phase === 'ara') return; G.skip(); }
      else if (m.c === 'opt') {
        o = G.opts.filter(function (x) { return x.k === m.k; })[0];
        if (!boss || G.phase !== 'lobi' || !o || o.l.indexOf(m.n) < 0) return;
        o.v = m.n;
      }
      else if (G.phase === 'ara' || !G.msg(p, m)) return;
      hub.push();
    };
    c.onclose = function () {
      p.socks = p.socks.filter(function (x) { return x !== c; });
      // Oyun sürmüyorken bağlantısı kopan oyuncu bir dakika sonra düşer; oyunda yeri durur
      setTimeout(function () { if (!hub.on(p) && idle()) { hub.players = hub.players.filter(function (x) { return x !== p; }); hub.push(); } }, 60000);
      hub.push();
    };
  };
  api.ping = function () { tvs.forEach(function (c) { c.ping(); }); hub.players.forEach(function (p) { p.socks.forEach(function (c) { c.ping(); }); }); };
  api.stop = function () { if (G) G.clock.stop(); clearTimeout(pushT); };
  return api;
};

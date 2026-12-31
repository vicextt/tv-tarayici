// Tabu: TV süreyi ve skoru gösterir, kart yalnızca anlatanın ve rakip takımın telefonuna gider.
// qr: katılma adresinin karekodu ve yazısı ({ addr, svg })
var crypto = require('crypto');
var CARDS = require('./kartlar.txt').split('\n').filter(Boolean).map(function (l) { var i = l.indexOf(':'); return { w: l.slice(0, i), no: l.slice(i + 1).split(',') }; });
var TIMES = [45, 60, 90], ROUNDS = [3, 5, 8], PASS = 3;

function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = crypto.randomBytes(4).readUInt32BE(0) % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

module.exports = function (qr) {
  // phase: lobi, sira (anlatan hazırlanıyor), tur, ara, bitti
  var players = [], tvs = [], phase = 'lobi', deck = [], card = null, cardNo = 0, score = [0, 0], turns = [0, 0], team = 0, who = null, last = [null, null], pass = 0, log = [], secs = 60, rounds = 5, timer = null, endAt = 0, rest = 0, pushT = null, api = {};

  function on(p) { return p.socks.length > 0; }
  function host() { return players.filter(on)[0] || null; }
  function members(t) { return players.filter(function (p) { return p.team === t && on(p); }); }
  function enough() { return members(0).length > 1 && members(1).length > 1; }
  function smaller() { return members(0).length <= members(1).length ? 0 : 1; }

  function view() {
    var h = host();
    return { phase: phase, score: score, turns: turns, rounds: rounds, secs: secs, team: team, who: who && who.name, pass: pass, log: log, ok: enough(),
      left: phase === 'tur' ? Math.max(0, endAt - Date.now()) : phase === 'ara' ? rest : secs * 1000,
      players: players.filter(on).map(function (p) { return { n: p.name, t: p.team, host: p === h }; }) };
  }
  function push() {
    if (pushT) return;
    pushT = setTimeout(function () {
      pushT = null;
      var v = view(), h = host();
      tvs.forEach(function (c) { c.send(JSON.stringify({ g: v })); });
      players.filter(on).forEach(function (p) {
        var role = !who || phase === 'lobi' || phase === 'bitti' ? '' : p === who ? 'anlatan' : p.team === team ? 'tahmin' : 'rakip';
        // Tahmin edenlere kart hiç gönderilmez
        var s = JSON.stringify({ g: v, me: { name: p.name, team: p.team, host: p === h, role: role, no: cardNo, card: phase === 'tur' && role !== 'tahmin' && role ? card : null } });
        p.socks.forEach(function (c) { c.send(s); });
      });
    }, 30);
  }
  function halt() { clearTimeout(timer); timer = null; }
  function run(ms) { halt(); phase = 'tur'; endAt = Date.now() + ms; timer = setTimeout(function () { endTurn(); push(); }, ms); }
  function deal() { if (!deck.length) deck = shuffle(CARDS.slice()); card = deck.pop(); cardNo++; }
  // Takımda son anlatandan sonraki bağlı oyuncu
  function next() {
    var all = players.filter(function (p) { return p.team === team; }), i = all.indexOf(last[team]), k, p;
    for (k = 1; k <= all.length; k++) { p = all[(i + k) % all.length]; if (on(p)) { last[team] = p; return p; } }
    return null;
  }
  function ready() { halt(); phase = 'sira'; card = null; who = next(); }
  function endTurn() {
    halt(); if (card) log.push({ w: card.w, r: 'sure' }); card = null;
    turns[team]++;
    // İki takım da turlarını bitirince oyun biter, eşitlikte birer tur daha oynanır
    if (turns[0] === turns[1] && turns[0] >= rounds && score[0] !== score[1]) { phase = 'bitti'; who = null; return; }
    team = 1 - team; ready();
  }
  function start() { if (!enough()) return; score = [0, 0]; turns = [0, 0]; log = []; last = [null, null]; team = crypto.randomBytes(1)[0] & 1; ready(); }
  function begin() { log = []; pass = PASS; deal(); run(secs * 1000); }
  function pause() { if (phase === 'tur') { rest = Math.max(1000, endAt - Date.now()); halt(); phase = 'ara'; } }
  function fresh() { halt(); phase = 'lobi'; who = null; card = null; log = []; score = [0, 0]; turns = [0, 0]; }
  function judge(r) {
    if (r === 'pas') { if (!pass) return; pass--; } else score[team] += r === 'dogru' ? 1 : -1;
    log.push({ w: card.w, r: r }); deal();
  }

  // Kumandanın Tamam tuşu ve kurucunun düğmesi
  api.toggle = function () { if (phase === 'lobi') start(); else if (phase === 'sira') { if (who && on(who)) begin(); else ready(); } else if (phase === 'tur') pause(); else if (phase === 'ara') run(rest); else fresh(); push(); };
  api.tv = function (c) {
    tvs.push(c); var q = qr(); c.send(JSON.stringify({ qr: q.svg, addr: q.addr })); push();
    // Tabu ekranından çıkılırsa oyun beklemeye geçer
    c.onclose = function () { tvs = tvs.filter(function (x) { return x !== c; }); if (!tvs.length) { pause(); push(); } };
  };
  api.join = function (c, m) {
    var id = String(m.id || ''), name = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 14), p;
    if (!/^[a-z0-9]{16,40}$/.test(id) || !name) return c.close();
    p = players.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      if (players.length >= 40) { c.send('{"full":1}'); return setTimeout(c.close, 200); }
      p = { id: id, name: name, socks: [], team: smaller() }; players.push(p);
    }
    p.name = name; p.socks.push(c); push();
    c.onmessage = function (s) {
      var m, boss = p === host();
      try { m = JSON.parse(s); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      // Kart numarası, iki kişi aynı anda basınca sonraki kartın yanmasını önler
      var live = phase === 'tur' && m.no === cardNo;
      if (m.c === 'team' && phase !== 'tur' && phase !== 'ara' && p !== who) p.team = m.t === 1 ? 1 : 0;
      else if (m.c === 'go' && phase === 'sira' && p === who) begin();
      else if ((m.c === 'dogru' || m.c === 'pas') && live && p === who) judge(m.c);
      else if (m.c === 'tabu' && live && p.team !== team) judge('tabu');
      else if (m.c === 'toggle' && boss) api.toggle();
      else if (m.c === 'skip' && boss && phase === 'sira') ready();
      else if (m.c === 'new' && boss) fresh();
      else if (m.c === 'secs' && boss && phase === 'lobi' && TIMES.indexOf(m.n) >= 0) secs = m.n;
      else if (m.c === 'rounds' && boss && phase === 'lobi' && ROUNDS.indexOf(m.n) >= 0) rounds = m.n;
      else return;
      push();
    };
    c.onclose = function () {
      p.socks = p.socks.filter(function (x) { return x !== c; });
      // Lobide bağlantısı kopan oyuncu bir dakika sonra düşer; oyunda yeri durur
      setTimeout(function () { if (!on(p) && phase === 'lobi') { players = players.filter(function (x) { return x !== p; }); push(); } }, 60000);
      push();
    };
  };
  api.ping = function () { tvs.forEach(function (c) { c.ping(); }); players.forEach(function (p) { p.socks.forEach(function (c) { c.ping(); }); }); };
  api.stop = function () { halt(); clearTimeout(pushT); };
  return api;
};

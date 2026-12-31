// Tombala: TV sayı çeker, oyuncular kağıtlarını telefonda görür. Tarayıcı kısmından bağımsızdır.
// qr: katılma adresinin karekodu ve yazısı ({ addr, svg })
var crypto = require('crypto');
var SPEEDS = [4, 6, 8, 11], NAMES = ['1. çinko', '2. çinko', 'Tombala'];

function rnd(n) { return crypto.randomBytes(4).readUInt32BE(0) % n; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function range(a, b) { var o = []; for (; a <= b; a++) o.push(a); return o; }
// 3 satır, 9 sütun; her satırda 5 sayı, her sütunda en az 1 sayı. İlk sütun 1-9, son sütun 80-90.
function makeCard() {
  for (;;) {
    var rows = [0, 1, 2].map(function () { return shuffle(range(0, 8)).slice(0, 5); }), cols = range(0, 8).map(function (c) { return [0, 1, 2].filter(function (r) { return rows[r].indexOf(c) >= 0; }); });
    if (cols.some(function (c) { return !c.length; })) continue;
    var card = [[], [], []];
    cols.forEach(function (rs, c) {
      var nums = shuffle(range(c ? c * 10 : 1, c === 8 ? 90 : c * 10 + 9)).slice(0, rs.length).sort(function (a, b) { return a - b; });
      [0, 1, 2].forEach(function (r) { card[r][c] = 0; });
      rs.forEach(function (r, i) { card[r][c] = nums[i]; });
    });
    return card;
  }
}

module.exports = function (qr) {
  var players = [], tvs = [], phase = 'lobi', bag = [], drawn = [], won = [null, null, null], speed = 6, timer = null, nextAt = 0, pushT = null, api = {}, round = 0;

  function find(id) { return players.filter(function (p) { return p.id === id; })[0]; }
  function on(p) { return p.socks.length > 0; }
  function host() { return players.filter(on)[0] || null; }
  function deal(p) { p.cards = range(1, p.count).map(makeCard); p.marks = {}; }
  // Kağıtta en iyi durumdaki sıra sayısı (işaretlenenlere göre)
  function rowsDone(p) { return Math.max.apply(null, p.cards.map(function (c) { return c.filter(function (r) { return r.every(function (n) { return !n || p.marks[n]; }); }).length; })); }
  function left(p) { return Math.min.apply(null, p.cards.map(function (c) { return c.reduce(function (s, r) { return s + r.filter(function (n) { return n && drawn.indexOf(n) < 0; }).length; }, 0); })); }

  function view() {
    var h = host();
    return { phase: phase, drawn: drawn, speed: speed, round: round, next: timer ? Math.max(0, nextAt - Date.now()) : 0, won: won.map(function (w) { return w && w.names; }), fresh: won.map(function (w) { return !!w && w.at === drawn.length; }),
      players: players.filter(function (p) { return on(p) || p.play; }).map(function (p) { return { n: p.name, on: on(p), play: p.play, left: p.play && phase !== 'lobi' ? left(p) : 15, host: p === h }; }) };
  }
  function push() {
    if (pushT) return;
    pushT = setTimeout(function () {
      pushT = null;
      var v = view(), h = host();
      tvs.forEach(function (c) { c.send(JSON.stringify({ g: v })); });
      players.forEach(function (p) { if (on(p)) { var s = JSON.stringify({ g: v, me: { name: p.name, cards: p.cards, marks: Object.keys(p.marks).map(Number), auto: p.auto, count: p.count, play: p.play, host: p === h } }); p.socks.forEach(function (c) { c.send(s); }); } });
    }, 30);
  }
  function plan(ms) { clearTimeout(timer); nextAt = Date.now() + ms; timer = setTimeout(draw, ms); }
  function halt() { clearTimeout(timer); timer = null; }
  function draw() {
    timer = null;
    if (phase !== 'oyun') return;
    if (won[2] || !bag.length) { phase = 'bitti'; return push(); }
    var n = bag.pop();
    drawn.push(n); plan(speed * 1000);
    players.forEach(function (p) { if (p.play && p.auto) mark(p, n); });
    push();
  }
  // Bir sırayı ilk tamamlayan kazanır; aynı sayıda tamamlayanlar paylaşır.
  function mark(p, n) {
    if (phase !== 'oyun' && phase !== 'ara' || !p.play || drawn.indexOf(n) < 0 || p.marks[n]) return;
    if (!p.cards.some(function (c) { return c.some(function (r) { return r.indexOf(n) >= 0; }); })) return;
    p.marks[n] = 1;
    var done = rowsDone(p);
    for (var i = 0; i < done; i++) {
      if (won[i] && won[i].at !== drawn.length) continue;
      if (!won[i]) won[i] = { at: drawn.length, ids: [], names: [] };
      if (won[i].ids.indexOf(p.id) < 0) { won[i].ids.push(p.id); won[i].names.push(p.name); if (phase === 'oyun') plan(8000); }
    }
  }
  function start() {
    var ready = players.filter(on);
    if (!ready.length) return;
    players = ready; round++;
    players.forEach(function (p) { p.play = true; p.marks = {}; });
    bag = shuffle(range(1, 90)); drawn = []; won = [null, null, null]; phase = 'oyun'; plan(4000);
  }
  function fresh() { halt(); phase = 'lobi'; drawn = []; won = [null, null, null]; players = players.filter(on); players.forEach(function (p) { p.play = false; deal(p); }); }
  function pause() { if (phase === 'oyun') { halt(); phase = 'ara'; } }

  // Başlat / duraklat / sürdür / yeni oyun: kumandanın Tamam tuşu ve kurucunun düğmesi
  api.toggle = function () { if (phase === 'lobi') start(); else if (phase === 'oyun') pause(); else if (phase === 'ara') { phase = 'oyun'; plan(2000); } else fresh(); push(); };
  api.tv = function (c) {
    tvs.push(c); var q = qr(); c.send(JSON.stringify({ qr: q.svg, addr: q.addr })); push();
    c.onmessage = function (s) { if (s.indexOf('"toggle"') > 0) api.toggle(); };
    // Tombala ekranından çıkılırsa oyun beklemeye geçer
    c.onclose = function () { tvs = tvs.filter(function (x) { return x !== c; }); if (!tvs.length) { pause(); push(); } };
  };
  api.join = function (c, m) {
    var id = String(m.id || ''), name = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 14), p;
    if (!/^[a-z0-9]{16,40}$/.test(id) || !name) return c.close();
    p = find(id);
    if (!p) {
      if (players.length >= 60) { c.send('{"full":1}'); return setTimeout(c.close, 200); }
      p = { id: id, name: name, socks: [], count: 1, auto: false, play: false, marks: {}, cards: [] }; deal(p); players.push(p);
    }
    p.name = name; p.socks.push(c); push();
    c.onmessage = function (s) {
      var m;
      try { m = JSON.parse(s); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      var boss = p === host();
      if (m.c === 'mark') mark(p, Number(m.n));
      else if (m.c === 'auto') { p.auto = m.on === true; if (p.auto) drawn.forEach(function (n) { mark(p, n); }); }
      else if (m.c === 'cards' && !(p.play && phase !== 'bitti')) { p.count = Math.max(1, Math.min(3, Math.round(Number(m.n)) || 1)); if (phase !== 'bitti') deal(p); }
      else if (m.c === 'toggle' && boss) api.toggle();
      else if (m.c === 'new' && boss) fresh();
      else if (m.c === 'speed' && boss && SPEEDS.indexOf(m.n) >= 0) speed = m.n;
      else return;
      push();
    };
    c.onclose = function () {
      p.socks = p.socks.filter(function (x) { return x !== c; });
      // Oyunda olmayan, bağlantısı kopan oyuncu bir dakika sonra listeden düşer
      setTimeout(function () { if (!on(p) && !p.play) { players = players.filter(function (x) { return x !== p; }); push(); } }, 60000);
      push();
    };
  };
  api.ping = function () { tvs.forEach(function (c) { c.ping(); }); players.forEach(function (p) { p.socks.forEach(function (c) { c.ping(); }); }); };
  api.stop = function () { halt(); clearTimeout(pushT); };
  api.card = makeCard;
  return api;
};

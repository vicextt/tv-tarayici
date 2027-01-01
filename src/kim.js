// Kim yapar?: herkes gizlice birini seçer. Kimin kime oy verdiği hiçbir ekranda gösterilmez.
var QS = require('./metin.js').lines(require('./kim.txt'));
var deck = [];

module.exports = function (hub) {
  // phase: lobi, soru, cevap, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, count = { k: 'count', t: 'Soru sayısı', u: '', l: [8, 12, 20], v: 12 }, idx, q, votes, rows, gain, pts;
  G.opts = [count];
  function shown() { return G.phase === 'cevap' || G.phase === 'ara' && G.prev === 'cevap'; }
  function next() {
    idx++;
    if (idx >= count.v) { G.phase = 'bitti'; q = ''; return hub.push(); }
    if (!deck.length) deck = hub.shuffle(QS.slice());
    q = deck.pop(); votes = {}; rows = []; gain = {}; G.phase = 'soru'; G.clock.run(25000, reveal); hub.push();
  }
  function reveal() {
    var n = {}, top = 0;
    Object.keys(votes).forEach(function (id) { var v = votes[id]; n[v] = (n[v] || 0) + 1; top = Math.max(top, n[v]); });
    rows = hub.players.filter(function (p) { return n[p.no]; }).map(function (p) { return { n: p.name, c: n[p.no], top: n[p.no] === top }; }).sort(function (a, b) { return b.c - a.c; });
    // Çoğunlukla aynı kişiyi seçen puan alır
    Object.keys(votes).forEach(function (id) { if (top > 1 && n[votes[id]] === top) { gain[id] = 10; pts[id] = (pts[id] || 0) + 10; } });
    G.phase = 'cevap'; G.clock.run(8000, next); hub.push();
  }
  G.reset = function () { idx = -1; q = ''; votes = {}; rows = []; gain = {}; pts = {}; };
  G.enter = function () {};
  G.need = function () { return hub.online().length > 2 ? '' : 'En az 3 kişi gerekir, 4 ve üstü daha iyi'; };
  G.start = function () { G.reset(); next(); };
  G.skip = function () { if (G.phase === 'soru') reveal(); else if (G.phase === 'cevap') next(); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === 'soru' && !!votes[p.id] }; };
  G.view = function () { return { idx: idx, count: count.v, left: G.clock.left(), q: q, rows: rows, skip: G.phase === 'soru' ? 'Sonucu göster' : G.phase === 'cevap' ? 'Sonraki soru' : '' }; };
  G.mine = function (p) { return { vote: votes[p.id] || 0, gain: shown() ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 }; };
  G.msg = function (p, m) {
    if (m.c !== 'kim' || G.phase !== 'soru' || m.q !== idx || !hub.online().some(function (x) { return x.no === m.n; })) return false;
    votes[p.id] = m.n;
    if (hub.online().every(function (x) { return votes[x.id]; })) reveal();
    return true;
  };
  G.reset();
  return G;
};

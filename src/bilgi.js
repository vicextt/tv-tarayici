// Bilgi yarışması: soru TV'de, şıklar telefonda. Doğru cevap süre bitmeden hiçbir ekrana gönderilmez.
var QS = require('./sorular.txt').split('\n').filter(Boolean).map(function (l) { return l.split('|'); });
var deck = [], TIME = 20000;

module.exports = function (hub) {
  // phase: lobi, soru, cevap, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, count = { k: 'count', t: 'Soru sayısı', u: '', l: [10, 15, 20], v: 10 }, idx, q, ans, pts;
  G.opts = [count];
  function shown() { return G.phase === 'cevap' || G.phase === 'ara' && G.prev === 'cevap'; }
  function next() {
    idx++;
    if (idx >= count.v) { G.phase = 'bitti'; q = null; return hub.push(); }
    if (!deck.length) deck = hub.shuffle(QS.slice());
    var r = deck.pop(), a = hub.shuffle(r.slice(1));
    q = { s: r[0], a: a, ok: a.indexOf(r[1]) }; ans = {}; G.phase = 'soru'; G.clock.run(TIME, reveal); hub.push();
  }
  function reveal() {
    G.phase = 'cevap';
    Object.keys(ans).forEach(function (id) { if (ans[id].i === q.ok) pts[id] = (pts[id] || 0) + ans[id].w; });
    G.clock.run(7000, next); hub.push();
  }
  G.reset = function () { idx = -1; q = null; ans = {}; pts = {}; };
  G.enter = function () {};
  G.need = function () { return hub.online().length ? '' : 'En az 1 kişi gerekir'; };
  G.start = function () { G.reset(); next(); };
  G.skip = function () { if (G.phase === 'soru') reveal(); else if (G.phase === 'cevap') next(); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === 'soru' && !!ans[p.id] }; };
  G.view = function () {
    var n = [0, 0, 0, 0];
    if (shown()) Object.keys(ans).forEach(function (k) { n[ans[k].i]++; });
    return { idx: idx, count: count.v, left: G.clock.left(), q: q && q.s, a: q && q.a, right: shown() ? q.ok : -1, votes: shown() ? n : null, skip: G.phase === 'soru' ? 'Cevabı göster' : G.phase === 'cevap' ? 'Sonraki soru' : '' };
  };
  G.mine = function (p) { var a = ans[p.id]; return { pick: a ? a.i : -1, gain: shown() && a && a.i === q.ok ? a.w : 0, s: pts[p.id] || 0 }; };
  G.msg = function (p, m) {
    if (m.c !== 'cevap' || G.phase !== 'soru' || m.q !== idx || ans[p.id] || [0, 1, 2, 3].indexOf(m.n) < 0) return false;
    ans[p.id] = { i: m.n, w: 500 + Math.round(500 * G.clock.left() / TIME) };
    if (hub.online().every(function (x) { return ans[x.id]; })) reveal();
    return true;
  };
  G.reset();
  return G;
};

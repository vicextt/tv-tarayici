// Yakını bul: cevabı sayı olan sorularda en yakın tahmin kazanır.
var QS = require('./metin.js').lines(require('./yakin.txt')).map(function (l) { return l.split('|'); });
var deck = [], GAIN = [100, 60, 30];

module.exports = function (hub) {
  // phase: lobi, soru, cevap, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, count = { k: 'count', t: 'Soru sayısı', u: '', l: [5, 8, 12], v: 8 }, idx, q, ans, gain, pts;
  G.opts = [count];
  function shown() { return G.phase === 'cevap' || G.phase === 'ara' && G.prev === 'cevap'; }
  function next() {
    idx++;
    if (idx >= count.v) { G.phase = 'bitti'; q = null; return hub.push(); }
    if (!deck.length) deck = hub.shuffle(QS.slice());
    q = deck.pop(); ans = {}; gain = {}; G.phase = 'soru'; G.clock.run(30000, reveal); hub.push();
  }
  function off(id) { return Math.abs(ans[id] - Number(q[1])); }
  function reveal() {
    G.phase = 'cevap';
    var ids = Object.keys(ans);
    // Aynı uzaklıktakiler aynı puanı alır; tam bilen 50 puan daha alır
    ids.forEach(function (id) { var r = ids.filter(function (x) { return off(x) < off(id); }).length; gain[id] = (GAIN[r] || 0) + (off(id) ? 0 : 50); pts[id] = (pts[id] || 0) + gain[id]; });
    G.clock.run(9000, next); hub.push();
  }
  G.reset = function () { idx = -1; q = null; ans = {}; gain = {}; pts = {}; };
  G.enter = function () {};
  G.need = function () { return hub.online().length > 1 ? '' : 'En az 2 kişi gerekir'; };
  G.start = function () { G.reset(); next(); };
  G.skip = function () { if (G.phase === 'soru') reveal(); else if (G.phase === 'cevap') next(); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === 'soru' && ans[p.id] !== undefined }; };
  G.view = function () {
    var rows = !shown() ? [] : hub.players.filter(function (p) { return ans[p.id] !== undefined; }).sort(function (a, b) { return off(a.id) - off(b.id); }).map(function (p) { return { n: p.name, v: ans[p.id], w: gain[p.id] }; });
    return { idx: idx, count: count.v, left: G.clock.left(), q: q && q[0], unit: q && q[2], right: shown() ? Number(q[1]) : null, rows: rows, skip: G.phase === 'soru' ? 'Cevabı göster' : G.phase === 'cevap' ? 'Sonraki soru' : '' };
  };
  G.mine = function (p) { var v = ans[p.id]; return { val: v === undefined ? null : v, gain: shown() ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 }; };
  G.msg = function (p, m) {
    if (m.c !== 'sayi' || G.phase !== 'soru' || m.q !== idx || ans[p.id] !== undefined) return false;
    // 1.453 ve 1 453 binlik ayırmadır; virgülden sonrası atılır
    var t = String(m.t || '').split(',')[0].replace(/\D/g, '').slice(0, 12);
    if (!t) return false;
    ans[p.id] = Number(t);
    if (hub.online().every(function (x) { return ans[x.id] !== undefined; })) reveal();
    return true;
  };
  G.reset();
  return G;
};

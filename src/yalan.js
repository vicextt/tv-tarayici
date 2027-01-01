// Yalanı bul: herkes uydurma cevap yazar, sonra doğruyu seçmeye çalışır. Kimin yazdığı ve doğru cevap sonuçta gösterilir.
var metin = require('./metin.js');
var QS = metin.lines(require('./yalan.txt')).map(function (l) { return l.split('|'); });
var deck = [];

module.exports = function (hub) {
  // phase: lobi, yaz, sec, cevap, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, count = { k: 'count', t: 'Soru sayısı', u: '', l: [4, 6, 10], v: 6 }, idx, q, lies, warn, list, picks, gain, pts;
  G.opts = [count];
  function is(ph) { return G.phase === ph || G.phase === 'ara' && G.prev === ph; }
  function next() {
    idx++;
    if (idx >= count.v) { G.phase = 'bitti'; q = null; return hub.push(); }
    if (!deck.length) deck = hub.shuffle(QS.slice());
    q = deck.pop(); lies = {}; warn = {}; list = []; picks = {}; gain = {}; G.phase = 'yaz'; G.clock.run(60000, choose); hub.push();
  }
  // Aynı yalanı yazanlar tek şıkta toplanır; şık azsa hazır yalanlarla dörde tamamlanır
  function add(t, id) {
    var k = metin.norm(t), o = list.filter(function (x) { return x.k === k; })[0];
    if (!o) { o = { k: k, t: metin.upper(t), by: [], ok: false }; list.push(o); }
    if (id) o.by.push(id);
    return o;
  }
  function choose() {
    add(q[1]).ok = true;
    Object.keys(lies).forEach(function (id) { add(lies[id], id); });
    for (var i = 2; i < q.length && list.length < 4; i++) add(q[i]);
    hub.shuffle(list); G.phase = 'sec'; G.clock.run(40000, reveal); hub.push();
  }
  function reveal() {
    G.phase = 'cevap';
    function give(id, n) { gain[id] = (gain[id] || 0) + n; pts[id] = (pts[id] || 0) + n; }
    Object.keys(picks).forEach(function (id) { var o = list[picks[id]]; if (o.ok) give(id, 100); else o.by.forEach(function (x) { give(x, 50); }); });
    G.clock.run(12000, next); hub.push();
  }
  function names(ids) { return hub.players.filter(function (p) { return ids.indexOf(p.id) >= 0; }).map(function (p) { return p.name; }); }
  G.reset = function () { idx = -1; q = null; lies = {}; warn = {}; list = []; picks = {}; gain = {}; pts = {}; };
  G.enter = function () {};
  G.need = function () { return hub.online().length > 1 ? '' : 'En az 2 kişi gerekir, 3 ve üstü daha iyi'; };
  G.start = function () { G.reset(); next(); };
  G.skip = function () { if (G.phase === 'yaz') choose(); else if (G.phase === 'sec') reveal(); else if (G.phase === 'cevap') next(); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: !!pts[p.id], done: G.phase === 'yaz' && !!lies[p.id] || G.phase === 'sec' && picks[p.id] !== undefined }; };
  G.view = function () {
    var end = is('cevap');
    return { idx: idx, count: count.v, left: G.clock.left(), q: q && q[0], skip: G.phase === 'yaz' ? 'Yazmayı bitir' : G.phase === 'sec' ? 'Cevabı göster' : G.phase === 'cevap' ? 'Sonraki soru' : '',
      list: list.map(function (o, i) { return end ? { t: o.t, ok: o.ok, by: names(o.by), who: names(Object.keys(picks).filter(function (id) { return picks[id] === i; })) } : { t: o.t }; }) };
  };
  G.mine = function (p) {
    var own = -1; list.forEach(function (o, i) { if (o.by.indexOf(p.id) >= 0) own = i; });
    return { lie: lies[p.id] || '', warn: warn[p.id] || '', own: own, pick: picks[p.id] === undefined ? -1 : picks[p.id], gain: is('cevap') ? gain[p.id] || 0 : 0, s: pts[p.id] || 0 };
  };
  G.msg = function (p, m) {
    var t, o;
    if (m.q !== idx) return false;
    if (m.c === 'yalan' && G.phase === 'yaz') {
      t = metin.clean(m.t, 40); if (!metin.norm(t)) return false;
      if (metin.near(metin.norm(t), metin.norm(q[1]))) { warn[p.id] = t; return true; }
      warn[p.id] = ''; lies[p.id] = t;
      if (hub.online().every(function (x) { return lies[x.id]; })) choose();
      return true;
    }
    if (m.c === 'sec' && G.phase === 'sec' && picks[p.id] === undefined) {
      o = list[m.n]; if (!o || o.by.indexOf(p.id) >= 0) return false;
      picks[p.id] = m.n;
      if (hub.online().every(function (x) { return picks[x.id] !== undefined; })) reveal();
      return true;
    }
    return false;
  };
  G.reset();
  return G;
};

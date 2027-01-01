// İsim şehir: TV harfi çeker, herkes telefondan doldurur. Cevaplara itirazı oyuncular oylar.
var metin = require('./metin.js');
var CATS = ['İsim', 'Şehir', 'Hayvan', 'Bitki', 'Eşya'], LETTERS = 'ABCÇDEFGHİKLMNOPRSŞTUYZ'.split('');

module.exports = function (hub) {
  // phase: lobi, harf, yaz, kontrol, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, rounds = { k: 'rounds', t: 'Tur sayısı', u: '', l: [3, 5, 8], v: 5 }, secs = { k: 'secs', t: 'Yazma süresi', u: ' sn', l: [60, 90, 120], v: 90 }, idx, letter, bag, ans, ended, cat, bad, seen, pts;
  G.opts = [rounds, secs];
  function first(t) { var c = metin.upper(t.charAt(0)); return c === letter || letter === 'İ' && c === 'I'; }
  function next() {
    idx++;
    if (idx >= rounds.v) { G.phase = 'bitti'; return hub.push(); }
    if (!bag.length) bag = hub.shuffle(LETTERS.slice());
    letter = bag.pop(); ans = {}; ended = ''; cat = -1; G.phase = 'harf';
    G.clock.run(4000, function () { G.phase = 'yaz'; G.clock.run(secs.v * 1000, check); hub.push(); }); hub.push();
  }
  // Sıradaki sütun; biten sütunun puanı toplanır
  function check() {
    if (cat >= 0) rows().forEach(function (r) { pts[r.id] = (pts[r.id] || 0) + r.w; });
    cat++; bad = {}; seen = {};
    if (cat >= CATS.length) return next();
    G.phase = 'kontrol'; G.clock.run(25000, check); hub.push();
  }
  // Tek bulan 20, farklı yazan 10, aynısını yazan 5 puan
  function rows() {
    var voters = hub.online(), l = hub.players.filter(function (p) { return ans[p.id] && ans[p.id][cat]; }).map(function (p) {
      var t = ans[p.id][cat], b = Object.keys(bad[p.no] || {}).length, n = voters.filter(function (x) { return x !== p; }).length;
      return { id: p.id, no: p.no, n: p.name, t: t, x: b, k: metin.norm(t), ok: first(t) && metin.norm(t).length > 1 && !(b && b * 2 > n), w: 0 };
    }), good = l.filter(function (r) { return r.ok; });
    good.forEach(function (r) { r.w = good.length === 1 ? 20 : good.filter(function (x) { return x.k === r.k; }).length > 1 ? 5 : 10; });
    return l;
  }
  G.reset = function () { idx = -1; letter = ''; bag = []; ans = {}; ended = ''; cat = -1; bad = {}; seen = {}; pts = {}; };
  G.enter = function () {};
  G.need = function () { return hub.online().length > 1 ? '' : 'En az 2 kişi gerekir'; };
  G.start = function () { G.reset(); next(); };
  G.skip = function () { if (G.phase === 'yaz' || G.phase === 'kontrol') check(); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: G.phase !== 'lobi' && G.phase !== 'bitti' && !!ans[p.id] || !!pts[p.id], done: G.phase === 'kontrol' && !!seen[p.id] }; };
  G.view = function () {
    return { idx: idx, count: rounds.v, left: G.clock.left(), letter: letter, cats: CATS, cat: cat, ended: ended, skip: G.phase === 'yaz' ? 'Yazmayı bitir' : G.phase === 'kontrol' ? 'Devam' : '',
      rows: cat >= 0 && cat < CATS.length ? rows().map(function (r) { return { no: r.no, n: r.n, t: r.t, x: r.x, w: r.w }; }) : [] };
  };
  G.mine = function (p) { return { ans: ans[p.id] || [], seen: !!seen[p.id], bad: Object.keys(bad).filter(function (k) { return bad[k][p.id]; }).map(Number), s: pts[p.id] || 0 }; };
  G.msg = function (p, m) {
    var a, l;
    if (m.c === 'yaz' && G.phase === 'yaz' && m.q === idx && Array.isArray(m.a)) {
      a = ans[p.id] = CATS.map(function (c, i) { return metin.clean(m.a[i], 24); });
      // İlk bitiren, diğerlerine 10 saniye bırakır
      if (m.end === true && !ended && a.every(function (t) { return t && first(t); })) { ended = p.name; if (G.clock.left() > 10000) G.clock.run(10000, check); return true; }
      return false;
    }
    if (G.phase !== 'kontrol' || m.k !== cat) return false;
    if (m.c === 'itiraz' && m.n !== p.no && rows().some(function (r) { return r.no === m.n; })) { l = bad[m.n] = bad[m.n] || {}; if (l[p.id]) delete l[p.id]; else l[p.id] = 1; return true; }
    if (m.c === 'tamam') { seen[p.id] = 1; if (hub.online().every(function (x) { return seen[x.id]; })) check(); return true; }
    return false;
  };
  G.reset();
  return G;
};

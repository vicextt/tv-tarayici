// Çiz ve tahmin et: kelime yalnızca çizene gider, çizim TV'ye akar, tahminler telefondan yazılır.
var WORDS = require('./cizim.txt').split('\n').filter(Boolean);
var deck = [], MAP = { 'ı': 'i', 'ç': 'c', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'â': 'a', 'î': 'i', 'û': 'u' };
function norm(s) { return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[ıçşğüöâîû]/g, function (c) { return MAP[c]; }).replace(/[^a-z0-9]/g, ''); }
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = a.length, k = b.length;
  while (i < j && i < k && a[i] === b[i]) i++;
  while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; }
  return j - i < 2 && k - i < 2;
}

module.exports = function (hub) {
  // phase: lobi, sec (çizen kelime seçiyor), ciz, son, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, turnsO = { k: 'turns', t: 'Kişi başı çizim', u: '', l: [1, 2, 3], v: 1 }, secs = { k: 'secs', t: 'Çizim süresi', u: ' sn', l: [60, 80, 100], v: 80 };
  var queue, who, word, choice, known, hint, step, pts, log, close, ink, size;
  G.opts = [turnsO, secs];
  function unit() { return secs.v * 250; }
  // Sürenin yarısında ve dörtte üçünde birer harf açılır
  function left() { return G.clock.left() + (G.phase === 'ciz' || G.phase === 'ara' && G.prev === 'ciz' ? (step === 0 ? 2 : step === 1 ? 1 : 0) * unit() : 0); }
  function wipe() { ink = []; size = 0; hub.raw(G.tv()); }
  function next() {
    do { who = queue.shift(); } while (who && !hub.on(who));
    known = {}; hint = []; log = []; close = {}; word = ''; wipe();
    if (!who) { G.phase = 'bitti'; return hub.push(); }
    choice = []; while (choice.length < 3) { if (!deck.length) deck = hub.shuffle(WORDS.slice()); var w = deck.pop(); if (choice.indexOf(w) < 0) choice.push(w); }
    G.phase = 'sec'; G.clock.run(15000, function () { begin(0); }); hub.push();
  }
  function begin(i) { word = choice[i]; G.phase = 'ciz'; step = 0; G.clock.run(unit() * 2, tip); hub.push(); }
  function tip() {
    step++;
    if (step > 2) return end();
    var free = word.split('').map(function (c, i) { return i; }).filter(function (i) { return word[i] !== ' ' && hint.indexOf(i) < 0; });
    if (free.length > 2) hint.push(free[hub.rnd(free.length)]);
    G.clock.run(unit(), tip); hub.push();
  }
  function end() { G.phase = 'son'; G.clock.run(6000, next); hub.push(); }
  function mask() { return word.split('').map(function (c, i) { return c === ' ' ? ' ' : hint.indexOf(i) >= 0 ? c : '_'; }).join(''); }
  function show() { return G.phase === 'son' || G.phase === 'ara' && G.prev === 'son'; }

  G.reset = function () { queue = []; who = null; word = ''; choice = []; known = {}; hint = []; step = 0; pts = {}; log = []; close = {}; ink = []; size = 0; };
  G.enter = function (p) { if (G.phase !== 'lobi' && G.phase !== 'bitti') queue.push(p); };
  G.need = function () { return hub.online().length > 1 ? '' : 'En az 2 kişi gerekir, 3 ve üstü daha iyi'; };
  G.start = function () { G.reset(); var o = hub.shuffle(hub.online()), i; for (i = 0; i < turnsO.v; i++) queue = queue.concat(o); next(); };
  G.skip = function () { if (G.phase === 'sec') next(); else if (G.phase === 'ciz') end(); else if (G.phase === 'son') next(); };
  G.tv = function () { return { ink: ink }; };
  G.back = function (p) { if (p === who) hub.raw({ ink: ink }, p); };
  G.tag = function (p) { return { s: pts[p.id] || 0, play: !!pts[p.id], done: !!known[p.id] }; };
  G.view = function () { return { who: who && who.name, left: left(), word: show() ? word : word && mask(), log: log.slice(-9), remain: queue.filter(hub.on).length, skip: G.phase === 'sec' ? 'Bu çizeni atla' : G.phase === 'ciz' ? 'Bu turu bitir' : '' }; };
  G.mine = function (p) { return { draw: p === who, word: p === who ? word : '', choice: p === who && G.phase === 'sec' ? choice : null, knew: !!known[p.id], close: close[p.id] || '', s: pts[p.id] || 0 }; };
  G.msg = function (p, m) {
    var t, a, b, ok;
    if (m.c === 'sec' && G.phase === 'sec' && p === who && [0, 1, 2].indexOf(m.n) >= 0) { begin(m.n); return true; }
    if (G.phase !== 'ciz') return false;
    if (p === who) {
      if (m.c === 'ink' && Array.isArray(m.s) && m.s.length > 3 && m.s.length < 400 && size < 30000 && m.s.every(function (x) { return typeof x === 'number' && x >= 0 && x <= 1000; })) {
        // s: renk, kalınlık, x, y, x, y...; k: aynı çizginin devamı
        a = m.s.map(Math.round); size += a.length;
        if (m.k && ink.length) ink[ink.length - 1] = ink[ink.length - 1].concat(a.slice(2)); else ink.push(a);
        hub.raw({ line: a, k: !!m.k });
      } else if (m.c === 'undo') { a = ink.pop(); if (a) size -= a.length; hub.raw(G.tv()); hub.raw(G.tv(), p); }
      else if (m.c === 'wipe') { wipe(); hub.raw(G.tv(), p); }
      return false;
    }
    if (m.c !== 'tahmin' || known[p.id]) return false;
    t = String(m.t || '').replace(/\s+/g, ' ').trim().slice(0, 30); a = norm(t); b = norm(word);
    if (!a) return false;
    close[p.id] = '';
    if (a === b) {
      ok = known[p.id] = 50 + Math.round(50 * left() / (secs.v * 1000));
      pts[p.id] = (pts[p.id] || 0) + ok; pts[who.id] = (pts[who.id] || 0) + 25; log.push({ n: p.name, ok: ok });
      if (hub.online().every(function (x) { return x === who || known[x.id]; })) end();
    } else if (b.length > 2 && (near(a, b) || a.indexOf(b) >= 0)) close[p.id] = t;
    else log.push({ n: p.name, t: t });
    return true;
  };
  G.reset();
  return G;
};

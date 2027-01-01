// Tombala: TV sayı çeker, oyuncular kağıtlarını telefonda işaretler.
function range(a, b) { var o = []; for (; a <= b; a++) o.push(a); return o; }

module.exports = function (hub) {
  var shuffle = hub.shuffle;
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
  // phase: lobi, oyun, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, speed = { k: 'speed', t: 'Kaç saniyede bir sayı çekilsin?', u: ' sn', l: [4, 6, 8, 11], v: 6 }, bag, drawn, won;
  G.opts = [speed];
  function deal(p) { var t = p.tom; t.cards = range(1, t.count).map(makeCard); t.marks = {}; }
  function rowsDone(t) { return Math.max.apply(null, t.cards.map(function (c) { return c.filter(function (r) { return r.every(function (n) { return !n || t.marks[n]; }); }).length; })); }
  function left(t) { return Math.min.apply(null, t.cards.map(function (c) { return c.reduce(function (s, r) { return s + r.filter(function (n) { return n && drawn.indexOf(n) < 0; }).length; }, 0); })); }
  function draw() {
    if (won[2] || !bag.length) { G.phase = 'bitti'; return hub.push(); }
    var n = bag.pop(); drawn.push(n); G.clock.run(speed.v * 1000, draw);
    hub.players.forEach(function (p) { if (p.tom.play && p.tom.auto) mark(p, n); });
    hub.push();
  }
  // Bir sırayı ilk tamamlayan kazanır; aynı sayıda tamamlayanlar paylaşır.
  function mark(p, n) {
    var t = p.tom, done, i;
    if (G.phase !== 'oyun' || !t.play || drawn.indexOf(n) < 0 || t.marks[n]) return;
    if (!t.cards.some(function (c) { return c.some(function (r) { return r.indexOf(n) >= 0; }); })) return;
    t.marks[n] = 1; done = rowsDone(t);
    for (i = 0; i < done; i++) {
      if (won[i] && won[i].at !== drawn.length) continue;
      if (!won[i]) won[i] = { at: drawn.length, ids: [], names: [] };
      if (won[i].ids.indexOf(p.id) < 0) { won[i].ids.push(p.id); won[i].names.push(p.name); G.clock.run(8000, draw); }
    }
  }
  G.reset = function () { drawn = []; won = [null, null, null]; bag = []; hub.players.forEach(function (p) { if (p.tom) { p.tom.play = false; deal(p); } }); };
  G.enter = function (p) { if (!p.tom) p.tom = { count: 1, auto: false }; p.tom.play = false; deal(p); };
  G.need = function () { return hub.online().length ? '' : 'En az 1 kişi gerekir'; };
  G.start = function () { drawn = []; won = [null, null, null]; bag = shuffle(range(1, 90)); hub.players.forEach(function (p) { p.tom.play = true; p.tom.marks = {}; }); G.phase = 'oyun'; G.clock.run(4000, draw); };
  G.tag = function (p) { return { play: p.tom.play, kal: p.tom.play && G.phase !== 'lobi' ? left(p.tom) : 15 }; };
  G.view = function () { return { drawn: drawn, left: G.clock.left(), won: won.map(function (w) { return w && w.names; }), fresh: won.map(function (w) { return !!w && w.at === drawn.length; }) }; };
  G.mine = function (p) { var t = p.tom; return { cards: t.cards, marks: Object.keys(t.marks).map(Number), auto: t.auto, count: t.count, play: t.play }; };
  G.msg = function (p, m) {
    var t = p.tom;
    if (m.c === 'mark') mark(p, Number(m.n));
    else if (m.c === 'auto') { t.auto = m.on === true; if (t.auto) drawn.forEach(function (n) { mark(p, n); }); }
    else if (m.c === 'cards' && !t.play) { t.count = Math.max(1, Math.min(3, Math.round(Number(m.n)) || 1)); deal(p); }
    else return false;
    return true;
  };
  G.card = makeCard;
  G.reset();
  return G;
};

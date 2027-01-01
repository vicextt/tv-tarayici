// Tabu: kart yalnızca anlatanın ve rakip takımın telefonuna gider.
var CARDS = require('./kartlar.txt').split('\n').filter(Boolean).map(function (l) { var i = l.indexOf(':'); return { w: l.slice(0, i), no: l.slice(i + 1).split(',') }; });
var deck = [];

module.exports = function (hub) {
  // phase: lobi, sira (anlatan hazırlanıyor), tur, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, card = null, cardNo = 0, score, turns, team = 0, who = null, last, pass = 0, log;
  var secs = { k: 'secs', t: 'Tur süresi', u: ' sn', l: [45, 60, 90], v: 60 }, rounds = { k: 'rounds', t: 'Takım başına tur', u: '', l: [3, 5, 8], v: 5 };
  G.opts = [secs, rounds];

  function members(t) { return hub.online().filter(function (p) { return p.team === t; }); }
  function deal() { if (!deck.length) deck = hub.shuffle(CARDS.slice()); card = deck.pop(); cardNo++; }
  // Takımda son anlatandan sonraki bağlı oyuncu
  function next() {
    var all = hub.players.filter(function (p) { return p.team === team; }), i = all.indexOf(last[team]), k, p;
    for (k = 1; k <= all.length; k++) { p = all[(i + k) % all.length]; if (hub.on(p)) { last[team] = p; return p; } }
    return null;
  }
  function ready() { G.clock.stop(); G.phase = 'sira'; card = null; who = next(); }
  function endTurn() {
    if (card) log.push({ w: card.w, r: 'sure' }); card = null;
    turns[team]++;
    // İki takım da turlarını bitirince oyun biter, eşitlikte birer tur daha oynanır
    if (turns[0] === turns[1] && turns[0] >= rounds.v && score[0] !== score[1]) { G.phase = 'bitti'; who = null; } else { team = 1 - team; ready(); }
    hub.push();
  }
  function begin() { log = []; pass = 3; deal(); G.phase = 'tur'; G.clock.run(secs.v * 1000, endTurn); }
  function judge(r) {
    if (r === 'pas') { if (!pass) return; pass--; } else score[team] += r === 'dogru' ? 1 : -1;
    log.push({ w: card.w, r: r }); deal();
  }
  function role(p) { return !who || G.phase === 'lobi' || G.phase === 'bitti' ? '' : p === who ? 'anlatan' : p.team === team ? 'tahmin' : 'rakip'; }

  G.reset = function () { who = null; card = null; log = []; score = [0, 0]; turns = [0, 0]; last = [null, null]; };
  G.enter = function (p) { p.team = -1; p.team = members(0).length <= members(1).length ? 0 : 1; };
  G.need = function () { return members(0).length > 1 && members(1).length > 1 ? '' : 'Her takımda en az 2 kişi olmalı'; };
  G.start = function () { G.reset(); team = hub.rnd(2); ready(); };
  G.ok = function () { if (G.phase !== 'sira') return false; if (who && hub.on(who)) begin(); else ready(); return true; };
  G.skip = function () { if (G.phase === 'sira') ready(); };
  G.tag = function (p) { return { t: p.team, play: G.phase !== 'lobi' && G.phase !== 'bitti' && hub.on(p) }; };
  G.view = function () { return { score: score, turns: turns, rounds: rounds.v, team: team, who: who && who.name, pass: pass, log: log, left: G.clock.left(), skip: G.phase === 'sira' ? 'Bu oyuncuyu atla' : '' }; };
  // Tahmin edenlere kart hiç gönderilmez
  G.mine = function (p) { var r = role(p); return { team: p.team, role: r, card: G.phase === 'tur' && r && r !== 'tahmin' ? card : null, cn: cardNo }; };
  G.msg = function (p, m) {
    // Kart numarası, iki kişi aynı anda basınca sonraki kartın yanmasını önler
    var live = G.phase === 'tur' && m.no === cardNo;
    if (m.c === 'team' && G.phase !== 'tur' && p !== who) p.team = m.t === 1 ? 1 : 0;
    else if (m.c === 'go' && G.phase === 'sira' && p === who) begin();
    else if ((m.c === 'dogru' || m.c === 'pas') && live && p === who) judge(m.c);
    else if (m.c === 'tabu' && live && p.team !== team) judge('tabu');
    else return false;
    return true;
  };
  G.reset();
  return G;
};

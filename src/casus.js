// Casus kim?: herkes yeri bilir, casus bilmez. Yer ve casus yalnızca kişinin kendi telefonuna gider.
var PLACES = require('./yerler.txt').split('\n').filter(Boolean);
var deck = [];

module.exports = function (hub) {
  // phase: lobi, oyun, oy, ara, bitti
  var G = { phase: 'lobi', clock: new hub.Clock() }, mins = { k: 'mins', t: 'Süre', u: ' dk', l: [4, 6, 8], v: 6 }, team, spy, place, first, votes, pts = {}, res;
  G.opts = [mins];
  function here() { return team.filter(hub.on); }
  function vote() { G.phase = 'oy'; votes = {}; G.clock.run(60000, count); hub.push(); }
  function finish(win, why) {
    G.clock.stop(); G.phase = 'bitti';
    if (win) pts[spy.id] = (pts[spy.id] || 0) + 2; else team.forEach(function (p) { if (p !== spy) pts[p.id] = (pts[p.id] || 0) + 1; });
    res = { spy: spy.name, place: place, win: win, why: why }; hub.push();
  }
  // En çok oyu tek başına casus alırsa yakalanır
  function count() {
    var n = {}, top = 0, best;
    Object.keys(votes).forEach(function (k) { n[votes[k]] = (n[votes[k]] || 0) + 1; top = Math.max(top, n[votes[k]]); });
    best = Object.keys(n).filter(function (k) { return n[k] === top; });
    if (best.length === 1 && Number(best[0]) === spy.no) finish(false, 'Casus oylamada yakalandı');
    else finish(true, best.length === 1 ? 'Yanlış kişi seçildi' : 'Oylar tek kişide toplanmadı');
  }
  G.reset = function () { team = []; spy = null; place = ''; votes = {}; res = null; first = null; };
  G.enter = function () {};
  G.need = function () { return hub.online().length > 2 ? '' : 'En az 3 kişi gerekir, 4 ve üstü daha iyi'; };
  G.start = function () {
    G.reset(); team = hub.online(); spy = team[hub.rnd(team.length)]; first = team[hub.rnd(team.length)];
    if (!deck.length) deck = hub.shuffle(PLACES.slice()); place = deck.pop();
    G.phase = 'oyun'; G.clock.run(mins.v * 60000, vote);
  };
  G.skip = function () { if (G.phase === 'oyun') vote(); else if (G.phase === 'oy') count(); };
  G.tag = function (p) { var inn = team.indexOf(p) >= 0; return { s: pts[p.id] || 0, in: inn, play: inn && G.phase !== 'bitti', done: G.phase === 'oy' && !!votes[p.id] }; };
  G.view = function () { return { left: G.clock.left(), places: PLACES, first: first && first.name, res: res, skip: G.phase === 'oyun' ? 'Oylamaya geç' : G.phase === 'oy' ? 'Oylamayı bitir' : '' }; };
  G.mine = function (p) {
    var inn = team.indexOf(p) >= 0 && G.phase !== 'bitti';
    return { in: inn, spy: inn && p === spy, place: inn && p !== spy ? place : '', vote: votes[p.id] || 0 };
  };
  G.msg = function (p, m) {
    if (m.c === 'yer' && p === spy && (G.phase === 'oyun' || G.phase === 'oy') && PLACES[m.n]) { finish(PLACES[m.n] === place, PLACES[m.n] === place ? 'Casus yeri bildi' : 'Casus yeri yanlış bildi: ' + PLACES[m.n]); return true; }
    if (m.c === 'oy' && G.phase === 'oy' && team.indexOf(p) >= 0 && m.n !== p.no && team.some(function (x) { return x.no === m.n; })) {
      votes[p.id] = m.n; if (here().every(function (x) { return votes[x.id]; })) count();
      return true;
    }
    return false;
  };
  G.reset();
  return G;
};

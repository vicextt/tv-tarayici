// Samsung TV'nin ağ kumandası: ses ve kapatma tuşlarını TV'nin kendi kanalından yollar.
// İlk kullanımda TV izin sorar, verilen anahtar saklanır ve bir daha sorulmaz.
var ws = require('./ws.js');
var KEYS = { up: 'KEY_VOLUP', down: 'KEY_VOLDOWN', mute: 'KEY_MUTE', off: 'KEY_POWER' };
var NAME = ws.buf('TV Tarayici', 'utf8').toString('base64');

// o: { ip(), token(), save(token), status(durum, ayrinti) }
module.exports = function (o) {
  var tried = [], sock = null, ready = false, busy = false, queue = [], idle = null, dead = false;

  function done(state, why) {
    busy = false;
    if (state !== 'ok') queue = [];
    o.status(state, why || '');
  }
  function rest() {
    clearTimeout(idle);
    idle = setTimeout(function () { if (sock) { var s = sock; sock = null; ready = false; s.close(); } }, 60000);
  }
  function flush() {
    var now = Date.now();
    queue.splice(0).forEach(function (q) {
      if (now - q.t > 45000 || !KEYS[q.k]) return;
      sock.send(JSON.stringify({ method: 'ms.remote.control', params: { Cmd: 'Click', DataOfCmd: KEYS[q.k], Option: 'false', TypeOfRemote: 'SendRemoteKey' } }));
    });
    rest();
  }
  function open() {
    if (busy || dead) return;
    busy = true; tried = [];
    var list = [[o.ip(), 8002], ['127.0.0.1', 8002], [o.ip(), 8001], ['127.0.0.1', 8001]], why = '', refused = false;
    (function next() {
      var c = list.shift();
      if (!c) return done(refused ? 'izin' : 'yok', tried.join(', ') || why || 'bağlanılamadı');
      var t = o.token(), secure = c[1] === 8002;
      ws.connect((secure ? 'wss' : 'ws') + '://' + c[0] + ':' + c[1] + '/api/v2/channels/samsung.remote.control?name=' + encodeURIComponent(NAME) + (t && secure ? '&token=' + encodeURIComponent(t) : ''), function (e, w) {
        var where = (c[0] === '127.0.0.1' ? 'iç ' : 'ağ ') + c[1], t0 = Date.now();
        if (e) { tried.push(where + ' ' + (e.code || e.message)); return next(); }
        var over = false;
        function end(state, d) { if (over) return; over = true; clearTimeout(limit); if (state !== 'ok') w.close(); done(state, d); }
        var ask = setTimeout(function () { if (!over) o.status('bekle', ''); }, 700);
        var limit = setTimeout(function () { tried.push(where + ' yanıtsız'); end('izin', tried.join(', ')); }, 45000);
        w.onmessage = function (s) {
          var m;
          try { m = JSON.parse(s); } catch (x) { return; }
          clearTimeout(ask);
          if (m.event === 'ms.channel.connect') {
            var k = m.data && m.data.token;
            if (k) o.save(String(k));
            sock = w; ready = true; end('ok'); flush();
          } else if (m.event === 'ms.channel.unauthorized' || m.event === 'ms.channel.timeOut') {
            if (t) o.save('');
            var ms = Date.now() - t0;
            tried.push(where + ' ' + m.event.slice(11) + ' ' + (ms / 1000).toFixed(1) + ' sn');
            refused = true;
            // Hemen gelen ret, kullanıcıya sorulmadığı anlamına gelir: öbür adresi de dene.
            if (ms > 3000) return end('izin', tried.join(', '));
            over = true; clearTimeout(limit); w.close(); next();
          }
        };
        w.onclose = function () {
          clearTimeout(ask);
          if (sock === w) { sock = null; ready = false; }
          if (!over) { over = true; clearTimeout(limit); tried.push(where + ' kapandı'); next(); }
        };
      });
    })();
  }
  return {
    key: function (k) { queue.push({ k: k, t: Date.now() }); if (queue.length > 5) queue.shift(); if (ready && sock) flush(); else open(); },
    pair: function () { if (ready) o.status('ok', ''); else open(); },
    close: function () { dead = true; clearTimeout(idle); if (sock) sock.close(); }
  };
};

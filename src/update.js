// Kendi kendini güncelleme: GitHub'daki son sürümü bulur, indirir, uygun anda yerine geçirir.
var http = require('http');
var https = require('https');
var url = require('url');
var env = process.env;
var API = env.TVT_API || 'https://api.github.com/repos/';
var CDN = env.TVT_CDN || 'https://cdn.jsdelivr.net/gh/';
var PURGE = env.TVT_PURGE || 'https://purge.jsdelivr.net/gh/';

function get(address, cb) {
  var o = url.parse(address), done = false;
  function fin(e, s) { if (!done) { done = true; cb(e, s); } }
  o.headers = { 'User-Agent': 'tv-tarayici', Accept: 'application/json, */*' };
  o.agent = false;
  var rq = (o.protocol === 'http:' ? http : https).get(o, function (res) {
    var parts = [], n = 0;
    res.on('data', function (d) { n += d.length; if (n > 3e6) { rq.abort(); return fin(new Error('çok büyük')); } parts.push(d); });
    res.on('end', function () { if (res.statusCode !== 200) return fin(new Error('HTTP ' + res.statusCode)); fin(null, Buffer.concat(parts).toString('utf8')); });
  });
  rq.on('error', fin);
  rq.setTimeout(15000, function () { rq.abort(); fin(new Error('zaman aşımı')); });
}
function newer(a, b) {
  a = String(a).split('.').map(Number); b = b.split('.').map(Number);
  for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); }
  return false;
}
function purge(repo, cb) {
  var left = 2;
  ['package.json', 'service.js'].forEach(function (f) { get(PURGE + repo + '/' + f, function () { if (!--left && cb) cb(); }); });
}
// cb(hata, { ver, src }) ; yeni sürüm yoksa cb(null, null)
exports.check = function (repo, current, cb) {
  function look(base, fresh) {
    get(base + '/package.json', function (e, s) {
      if (e) return cb(e);
      var v;
      try { v = JSON.parse(s).version; } catch (x) { return cb(x); }
      if (!/^\d+\.\d+\.\d+$/.test(v)) return cb(new Error('sürüm okunamadı'));
      if (!newer(v, current)) return cb(null, null);
      get(base + '/service.js', function (e, src) {
        if (e) return cb(e);
        // Yarım veya eski dosyaya geçme.
        if (src.length < 50000 || src.indexOf('version: "' + v + '"') < 0) return cb(new Error('dosya henüz hazır değil'));
        try { new Function(src); } catch (x) { return cb(x); }
        if (!fresh) purge(repo);
        cb(null, { ver: v, src: src });
      });
    });
  }
  get(API + repo + '/commits/main', function (e, s) {
    var sha;
    try { sha = JSON.parse(s).sha; } catch (x) {}
    if (!e && /^[0-9a-f]{40}$/.test(sha)) return look(CDN + repo + '@' + sha);
    // GitHub'a ulaşılamazsa dağıtım önbelleğini temizleyip oradan bak.
    purge(repo, function () { setTimeout(function () { look(CDN + repo, true); }, 3000); });
  });
};

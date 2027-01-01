// Türkçe yazıları karşılaştırmak için ortak işler
var MAP = { 'ı': 'i', 'ç': 'c', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'â': 'a', 'î': 'i', 'û': 'u' };
exports.norm = function (s) { return s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[ıçşğüöâîû]/g, function (c) { return MAP[c]; }).replace(/[^a-z0-9]/g, ''); };
exports.upper = function (s) { return s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase(); };
exports.clean = function (s, n) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); };
// En çok bir harf farkı
exports.near = function (a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = a.length, k = b.length;
  while (i < j && i < k && a[i] === b[i]) i++;
  while (j > i && k > i && a[j - 1] === b[k - 1]) { j--; k--; }
  return j - i < 2 && k - i < 2;
};
exports.lines = function (s) { return s.split('\n').filter(Boolean); };

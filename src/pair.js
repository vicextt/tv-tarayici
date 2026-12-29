// Eşleşme kodunu filmin üstünde gösterir. Sitenin kodundan yalıtılmış ortamda ve kapalı gölge
// kökte çalışır; açık olan site ne kutunun içini ne de kodu okuyabilir.
module.exports = function (addr, code, svg) {
  var f = document.fullscreenElement || document.webkitFullscreenElement;
  if ((f && f.tagName === 'IFRAME') || (window.top !== window && !f)) return;
  var h = f && f.tagName !== 'VIDEO' ? f : document.documentElement, box = document.createElement('div');
  box.style.cssText = 'all:initial;position:fixed;right:3%;top:5%;z-index:2147483647;pointer-events:none;width:300px';
  var r = box.attachShadow({ mode: 'closed' }), c = document.createElement('div');
  c.style.cssText = 'background:#eef5f1;color:#0d1615;font:600 24px sans-serif;padding:24px;border-radius:24px;text-align:center';
  var q = document.importNode(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, true);
  q.style.cssText = 'width:252px;height:252px;display:block;margin:0 auto 14px';
  c.appendChild(q);
  [addr, 'Kod: ' + code].forEach(function (t) { var d = document.createElement('div'); d.textContent = t; d.style.marginTop = '4px'; c.appendChild(d); });
  r.appendChild(c); h.appendChild(box);
  window.kapat = function () { box.remove(); };
  setTimeout(window.kapat, 25000);
};

// Sayfaya yerleştirilen tek şey: imleç, kaydırma ve TV kumandası tuşları. Siteye, videoya ve reklamlara dokunmaz.
// Hiçbir sürekli çalışan iş yoktur; yalnızca telefondan ya da kumandadan komut gelince çalışır.
module.exports = function (K, S) {
  if (window[K]) return;
  var log = console.debug.bind(console), api = {}, top = false;
  try { top = window.top === window; } catch (e) {}
  function tell(m) { try { log(S, JSON.stringify(m)); } catch (e) {} }
  Object.defineProperty(window, K, { value: api, enumerable: false });

  // ---------- İmleç ----------
  var cur = null, hideT = null;
  api.cursor = function (x, y) {
    if (!cur) {
      cur = document.createElement('div');
      cur.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;will-change:transform;contain:strict;' +
        'background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
    }
    var f = document.fullscreenElement || document.webkitFullscreenElement, h = f && !/^(IFRAME|VIDEO)$/.test(f.tagName) ? f : document.documentElement;
    if (cur.parentNode !== h) h.appendChild(cur);
    cur.style.transform = 'translate3d(' + (x - 3) + 'px,' + (y - 2) + 'px,0)';
    cur.style.opacity = 1;
    clearTimeout(hideT); hideT = setTimeout(function () { cur.style.opacity = 0; }, 4000);
  };

  // ---------- Kaydırma: kayan öğe hareket boyunca bir kez aranır ----------
  var box = null, boxAt = 0;
  api.scroll = function (x, y, dy) {
    var now = Date.now();
    if (now - boxAt > 500 || box && !box.isConnected) {
      box = null;
      for (var e = document.elementFromPoint(x, y); e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
        if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { box = e; break; }
      }
    }
    boxAt = now;
    if (box) { var b = box.scrollTop; box.scrollTop += dy; if (box.scrollTop !== b) return; }
    window.scrollBy(0, dy);
  };

  // ---------- Oynatıcı düğmeleri (yalnızca dokununca) ----------
  api.media = function (a) {
    var best = null, size = 0;
    [].forEach.call(document.querySelectorAll('video'), function (v) {
      var r = v.getBoundingClientRect(), s = r.width * r.height + (v.duration > 125 ? 1e7 : 0);
      if (r.width >= 200 && s > size) { size = s; best = v; }
    });
    if (!best || !best.readyState && !best.currentSrc) return false;
    if (a === 'toggle') a = best.paused ? 'play' : 'pause';
    if (a === 'play') { var p = best.play(); if (p && p.catch) p.catch(function () {}); }
    else if (a === 'pause') best.pause();
    else best.currentTime = Math.max(0, best.currentTime + Number(a));
    return true;
  };

  // ---------- Yazı kutusu ----------
  function typing(e) { return !!e && (e.isContentEditable || e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|image|reset|file|range|color)$/.test(e.type)); }
  window.addEventListener('focusin', function (e) { tell({ t: 'focus', v: typing(e.target) }); }, true);
  window.addEventListener('focusout', function () { tell({ t: 'focus', v: false }); }, true);

  // ---------- TV'de tek pencere var: yeni sekmede açılan bağlantı aynı pencerede açılır ----------
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[target]');
    if (a && e.isTrusted && !/^_(self|top|parent)$/i.test(a.target)) a.target = '_top';
  }, true);
  window.open = function (u) { try { u = new URL(u, document.baseURI).href; } catch (e) { return null; } if (/^https?:/.test(u)) tell({ t: 'popup', u: u }); return null; };

  // ---------- TV kumandası ----------
  var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }, keys = { 415: 'play', 19: 'pause', 10252: 'toggle', 413: 'pause', 412: '-10', 417: '10' }, run = 0;
  window.addEventListener('keydown', function (ev) {
    var k = ev.keyCode, t = typing(document.activeElement), stop = true;
    if (!ev.isTrusted) return;
    if (arrows[k] && !(t && (k === 37 || k === 39))) {
      if (t) document.activeElement.blur();
      run = ev.repeat ? Math.min(run + 1, 14) : 0;
      tell({ t: 'arrow', x: arrows[k][0] * (14 + run * 5), y: arrows[k][1] * (14 + run * 5) });
    } else if (k === 13 && !t) { if (!ev.repeat) tell({ t: 'ok' }); }
    else if (k === 10009) tell({ t: 'back' });
    else if (k === 404) tell({ t: 'home' });
    else if (k === 405) tell({ t: 'pair' });
    else if (keys[k]) tell({ t: 'media', a: keys[k] });
    else stop = false;
    if (stop) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);
  api.exit = function () { try { tizen.application.getCurrentApplication().exit(); } catch (e) {} };

  if (top) document.addEventListener('DOMContentLoaded', function () { tell({ t: 'ready', title: document.title, w: innerWidth, h: innerHeight }); });
};

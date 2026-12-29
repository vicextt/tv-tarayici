// Her sayfaya ve çerçeveye, sayfanın kendi kodundan önce yerleştirilen betik.
// Metne çevrilip gönderilir; bu yüzden dışarıdan hiçbir şeye erişemez.
module.exports = function (K, cfg) {
  if (window[K]) return;
  var log = console.debug.bind(console), str = JSON.stringify, top = false;
  try { top = window.top === window; } catch (e) {}
  function tell(m) { try { log(K, str(m)); } catch (e) {} }
  function root() { return document.documentElement; }
  function off() { return !cfg.ad || (top && cfg.allow.indexOf(location.hostname.replace(/^www\./, '')) >= 0); }

  var api = {}, cur = null, zoom = 1, hideT, toastEl, toastT;
  Object.defineProperty(window, K, { value: api, enumerable: false });

  function host() {
    var f = document.fullscreenElement || document.webkitFullscreenElement;
    return f && f.tagName !== 'VIDEO' && f.tagName !== 'IFRAME' ? f : root();
  }
  api.cursor = function (x, y) {
    if (!root()) return;
    if (!cur) {
      cur = document.createElement('div');
      cur.style.cssText = 'all:initial;position:fixed!important;z-index:2147483647!important;pointer-events:none!important;width:34px;height:34px;transition:opacity .3s;' +
        'background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
    }
    var h = host();
    if (cur.parentNode !== h) h.appendChild(cur);
    cur.style.left = (x - 3) / zoom + 'px';
    cur.style.top = (y - 2) / zoom + 'px';
    cur.style.opacity = 1;
    clearTimeout(hideT);
    hideT = setTimeout(function () { cur.style.opacity = 0; }, 4000);
  };
  api.zoom = function (z) {
    zoom = z;
    if (root()) root().style.zoom = z === 1 ? '' : z;
  };
  api.scroll = function (x, y, dy) {
    var e = document.elementFromPoint(x, y);
    while (e && e !== document.body && e !== root()) {
      if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) {
        var b = e.scrollTop; e.scrollTop += dy;
        if (e.scrollTop !== b) return;
      }
      e = e.parentElement;
    }
    window.scrollBy(0, dy);
  };
  api.click = function (x, y) {
    var e = document.elementFromPoint(x, y);
    if (!e) return;
    ['mousedown', 'mouseup'].forEach(function (t) {
      e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y }));
    });
    if (e.focus) e.focus();
    e.click();
  };
  api.toast = function (t) {
    if (!root()) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'all:initial;position:fixed;left:50%;bottom:6%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:#10201d;color:#fff;font:600 26px sans-serif;padding:16px 28px;border-radius:14px';
    }
    host().appendChild(toastEl);
    toastEl.textContent = t;
    toastEl.style.display = 'block';
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.style.display = 'none'; }, 2200);
  };
  // Eşleşme kodunu, tam ekran film dahil, sayfanın üstünde gösterir.
  var pairEl = null, pairT;
  api.pair = function (addr, code, svg) {
    var f = document.fullscreenElement || document.webkitFullscreenElement;
    if ((f && f.tagName === 'IFRAME') || (!top && !f)) return;
    if (pairEl) pairEl.remove();
    pairEl = document.createElement('div');
    pairEl.style.cssText = 'all:initial;position:fixed;right:3%;top:5%;z-index:2147483647;pointer-events:none;background:#eef5f1;color:#0d1615;font:24px sans-serif;padding:24px;border-radius:24px;width:300px;text-align:center';
    var q = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    q.style.cssText = 'width:252px;height:252px;display:block;margin:0 auto 14px';
    pairEl.appendChild(document.importNode(q, true));
    [addr, 'Kod: ' + code].forEach(function (t) { var d = document.createElement('div'); d.textContent = t; d.style.cssText = 'font:600 24px sans-serif;color:#0d1615;margin-top:4px'; pairEl.appendChild(d); });
    host().appendChild(pairEl);
    clearTimeout(pairT);
    pairT = setTimeout(api.unpair, 25000);
  };
  api.unpair = function () { clearTimeout(pairT); if (pairEl) { pairEl.remove(); pairEl = null; } };
  api.note = function (t) {
    var f = document.fullscreenElement || document.webkitFullscreenElement;
    if ((f && f.tagName === 'IFRAME') || (!top && !f)) return;
    api.toast(t);
  };
  // Sonraki bölüm: önce adresteki bölüm numarasının bir fazlası, sonra "sonraki bölüm" bağlantısı aranır.
  function findNext() {
    var links = [].slice.call(document.querySelectorAll('a[href]')), here = location.href.split('#')[0], want = '';
    var m = /^(.*(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode|ep)[-_\/=]?)(\d+)(.*)$/i.exec(here) || /^(.*\d+[-_.](?:sezon|season)[-_\/])(\d+)([-_.](?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
    if (!m) m = /^(.*[-_\/])(\d+)([-_.]?(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
    if (m) {
      var n = String(+m[2] + 1); while (n.length < m[2].length) n = '0' + n;
      want = (m[1] + n + m[3]).replace(/\/$/, '');
      var hit = links.filter(function (a) { return a.href.split('#')[0].replace(/\/$/, '') === want; })[0];
      if (hit) return hit;
    }
    var ok = function (e) {
      var t = [e.textContent, e.title, e.getAttribute('aria-label')].join(' ').replace(/\s+/g, ' ').trim();
      return t.length < 90 && /sonraki\s*b[öo]l[üu]m|next\s*episode/i.test(t);
    };
    var l = links.filter(function (a) { return /^https?:$/.test(a.protocol) && a.hostname === location.hostname && a.href.split('#')[0] !== here && (ok(a) || a.rel === 'next' && m); })[0];
    return l || [].filter.call(document.querySelectorAll('button,[role=button]'), function (b) { return ok(b) && !b.disabled; })[0] || null;
  }
  api.hasNext = function () { return !!findNext(); };
  api.next = function () {
    var e = findNext();
    if (!e) return false;
    if (e.tagName === 'A') location.href = e.href; else e.click();
    return true;
  };
  // Çerçevedeki en büyük videoyu bulup komutu uygular.
  api.media = function (a) {
    var best = null, size = 0;
    [].forEach.call(document.querySelectorAll('video'), function (v) {
      var r = v.getBoundingClientRect(), s = r.width * r.height * (v.paused ? 1 : 4);
      if (s > size) { size = s; best = v; }
    });
    if (!best) return false;
    var v = best, p;
    if (a === 'toggle') a = v.paused ? 'play' : 'pause';
    if (a === 'play') { p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else if (a === 'pause') v.pause();
    else if (a[0] === 'x') v.playbackRate = Number(a.slice(1));
    else if (a === 'mute') v.muted = !v.muted;
    else if (a === 'full') {
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { p = (v.requestFullscreen || v.webkitRequestFullscreen).call(v); if (p && p.catch) p.catch(function () {}); }
    } else v.currentTime = Math.max(0, v.currentTime + Number(a));
    return true;
  };

  // --- Kumanda tuşları ---
  function typing(e) {
    return e && (e.isContentEditable || e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|image|reset|file|range|color)$/.test(e.type)));
  }
  var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] };
  var keys = { 415: 'play', 19: 'pause', 10252: 'toggle', 413: 'pause', 412: '-10', 417: '10', 406: 'full' };
  var run = 0;
  window.addEventListener('keydown', function (ev) {
    var k = ev.keyCode, t = typing(document.activeElement), stop = true;
    if (arrows[k] && !(t && (k === 37 || k === 39))) {
      if (t) document.activeElement.blur();
      run = ev.repeat ? Math.min(run + 1, 14) : 0;
      tell({ t: 'move', x: arrows[k][0] * (14 + run * 5), y: arrows[k][1] * (14 + run * 5) });
    } else if (k === 13 && !t) { if (!ev.repeat) tell({ t: 'click' }); }
    else if (k === 10009) tell({ t: 'back' });
    else if (k === 404) tell({ t: 'home' });
    else if (k === 405) tell({ t: 'pair' });
    else if (k === 403) tell({ t: 'ad' });
    else if (keys[k]) tell({ t: 'media', a: keys[k] });
    else stop = false;
    if (stop) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);
  window.addEventListener('focusin', function (e) { tell({ t: 'focus', v: !!typing(e.target) }); }, true);
  window.addEventListener('focusout', function () { tell({ t: 'focus', v: false }); }, true);
  if (top) {
    api.exit = function () { try { tizen.application.getCurrentApplication().exit(); } catch (e) {} };
    var ready = function () { tell({ t: 'ready', w: innerWidth, h: innerHeight, title: document.title }); };
    document.addEventListener('DOMContentLoaded', ready);
    window.addEventListener('load', ready);
    window.addEventListener('resize', ready);
  }

  window.alert = function (s) { api.toast(String(s)); tell({ t: 'alert', s: String(s) }); };

  // --- Video oynarken hafif mod ---
  var busy = false, calmEl = null, beat = null;
  api.calm = function (on) {
    busy = on;
    if (on && !calmEl && root()) {
      calmEl = document.createElement('style');
      calmEl.textContent = '*,*::before,*::after{animation-play-state:paused!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
      root().appendChild(calmEl);
    } else if (!on && calmEl) { calmEl.remove(); calmEl = null; }
  };
  // Oynatma ölçümü: donmanın kaynağını ayırt etmek için.
  var last = null, stalls = 0;
  document.addEventListener('waiting', function (e) { if (e.target.tagName === 'VIDEO' && !e.target.seeking && e.target.currentTime > 1) stalls++; }, true);
  function measure(v) {
    var q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : { totalVideoFrames: v.webkitDecodedFrameCount || 0, droppedVideoFrames: v.webkitDroppedFrameCount || 0 };
    var ahead = 0;
    for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) > v.currentTime) ahead = v.buffered.end(i) - v.currentTime;
    var n = { f: q.totalVideoFrames, d: q.droppedVideoFrames, s: stalls, c: v.currentTime, t: Date.now(), v: v }, o = last && last.v === v ? last : null;
    last = n;
    return { h: v.videoHeight, a: Math.round(ahead), d: o && n.f > o.f ? Math.round(100 * (n.d - o.d) / (n.f - o.f)) : 0, s: o ? n.s - o.s : 0, live: v.duration === Infinity, can: choice && !low, lv: levels };
  }
  var said = false;
  var check = function () {
    var cur = [].filter.call(document.querySelectorAll('video'), function (v) {
      return !v.paused && !v.ended && v.getBoundingClientRect().width >= 300 && !(v.duration < 20) && !(v.loop && v.muted);
    })[0], on = !!cur;
    if (on || said) tell({ t: 'playing', v: on, m: on ? measure(cur) : null });
    said = on;
    clearInterval(beat); beat = on ? setInterval(check, 5000) : null;
  };
  document.addEventListener('ended', function (e) { if (e.target.tagName === 'VIDEO' && e.target.duration > 300) tell({ t: 'ended' }); }, true);
  ['playing', 'pause', 'ended', 'emptied'].forEach(function (n) {
    document.addEventListener(n, function (e) { if (e.target && e.target.tagName === 'VIDEO') setTimeout(check, 100); }, true);
  });

  // --- Kalite: otomatikte 1080p ile başlar, donma sürerse 720p'ye iner ---
  var store = null, low = false, choice = false;
  try { store = window.sessionStorage; low = store.getItem('tv720') === '1'; } catch (e) {}
  // Elle seçilince yalnızca o kalite bırakılır.
  var levels = [], auto = cfg.q === 'auto';
  if (cfg.q) {
    var limit = auto ? (low ? 720 : 1080) : Number(cfg.q), exact = !auto;
    var trim = function (s) {
      if (typeof s !== 'string' || s.slice(0, 7) !== '#EXTM3U' || s.indexOf('#EXT-X-STREAM-INF') < 0) return s;
      var L = s.split('\n'), keep = [], cut = 0, ok = 0, hi = 0, lo = 0, hs = [];
      s.replace(/#EXT-X-STREAM-INF[^\n]*RESOLUTION=\d+x(\d+)/g, function (a, h) { if (hs.indexOf(+h) < 0) hs.push(+h); return a; });
      hs.sort(function (a, b) { return b - a; });
      if (hs.length > 1) levels = hs;
      var best = hs.filter(function (h) { return h <= limit; })[0] || hs[hs.length - 1];
      for (var i = 0; i < L.length; i++) {
        var inf = L[i].indexOf('#EXT-X-STREAM-INF') === 0, m = inf && /RESOLUTION=\d+x(\d+)/.exec(L[i]);
        if (m) { if (Number(m[1]) > 720) hi++; else lo++; }
        if (m && (exact ? Number(m[1]) !== best : Number(m[1]) > limit)) { cut++; i++; while (i < L.length && (!L[i].trim() || L[i][0] === '#')) i++; continue; }
        if (inf) ok++;
        keep.push(L[i]);
      }
      if (hi && lo) choice = true;
      return cut && ok ? keep.join('\n') : s;
    };
    ['response', 'responseText'].forEach(function (n) {
      var d = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, n);
      if (d && d.get) Object.defineProperty(XMLHttpRequest.prototype, n, { configurable: true, enumerable: true, get: function () { return trim(d.get.call(this)); } });
    });
    var rt = window.Response && Response.prototype.text;
    if (rt) Response.prototype.text = function () { return rt.call(this).then(trim); };
  }

  // 720p'ye geçiş: videonun olduğu çerçeve yenilenir, kaldığı yerden sürer.
  api.lower = function () { return !low && choice && swap(true); };
  api.quality = function () { return levels.length > 1 && swap(false); };
  function swap(down) {
    if (!last || !last.v || !store) return false;
    try {
      if (down) store.setItem('tv720', '1'); else store.removeItem('tv720');
      if (last.v.duration !== Infinity) store.setItem('tvyer', JSON.stringify({ c: last.v.currentTime, d: last.v.duration, u: location.href }));
    } catch (e) { return false; }
    setTimeout(function () { location.reload(); }, 50);
    return true;
  }
  var back = null;
  try { back = JSON.parse(store.getItem('tvyer')); store.removeItem('tvyer'); } catch (e) {}
  if (back && back.u === location.href) {
    var resume = function (e) {
      var v = e.target;
      if (!back || v.tagName !== 'VIDEO' || Math.abs(v.duration - back.d) > 5) return;
      if (v.currentTime < back.c - 5) v.currentTime = Math.max(0, back.c - 2);
      back = null;
      var p = v.play(); if (p && p.catch) p.catch(function () { tell({ t: 'needplay' }); });
    };
    ['loadedmetadata', 'durationchange', 'playing'].forEach(function (n) { document.addEventListener(n, resume, true); });
    setTimeout(function () { if (back) tell({ t: 'needplay' }); }, 8000);
  }

  // --- Yeni pencere: TV'de tek pencere var; reklam pencerelerini engelle ---
  function site(h) { return h.split('.').slice(/\.(com|net|org|gov|edu|co|gen|bel)\.[a-z]{2}$/.test(h) ? -3 : -2).join('.'); }
  var realOpen = window.open;
  window.open = function (u) {
    var a = document.createElement('a');
    a.href = u || 'about:blank';
    if (/^https?:$/.test(a.protocol) && (off() || site(a.hostname) === site(location.hostname))) {
      try { window.top.location.href = a.href; } catch (e) { location.href = a.href; }
      return window;
    }
    if (/^https?:$/.test(a.protocol) || !u) tell({ t: 'popup' });
    return null;
  };
  try { window.open.toString = function () { return Function.prototype.toString.call(realOpen); }; } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target;
    while (a && a.tagName !== 'A') a = a.parentNode;
    if (a && a.target && a.target !== '_self' && a.target !== '_top' && a.target !== '_parent') a.target = '_top';
  }, true);

  // --- Boş kalan reklam alanlarını gizle ---
  if (!off()) {
    var css = 'ins.adsbygoogle,[id^="div-gpt-ad"],[id^="google_ads_iframe"],[id^="taboola-"],.taboola,.OUTBRAIN,[data-ad-slot],' +
      'iframe[src*="doubleclick.net"],iframe[src*="googlesyndication"],.adsbox,.ad-banner,.ad-container,.ad-wrapper,.ad-slot,.advertisement,' +
      '#reklam,.reklam,.reklam-alani,.reklamalani,.reklam-alan{display:none!important}';
    var put = function () {
      var s = document.createElement('style');
      s.textContent = css;
      (document.head || root()).appendChild(s);
    };
    if (root()) put(); else document.addEventListener('DOMContentLoaded', put);

    // Sitenin kendi sunucusundan gelen afişler: adres listesine takılmaz, biçiminden ve hedefinden tanınır.
    var bad = /bahis|casino|kumar|rulet|deneme.?bonus|(^|[^a-z])(?!alphabet|tibet)[a-z]*bet([^a-z]|$)/i;
    var jump = /\/(go|out|git|reklam|ads?|banner|click|redirect|yonlendir)(\/|\?|$)|[?&](url|redirect|to)=http/i;
    var count = 0, timer = null;
    var kill = function (e) {
      e.style.setProperty('display', 'none', 'important');
      e.setAttribute('data-tvgizli', ''); count++;
    };
    var scan = function () {
      timer = null;
      var before = count;
      [].forEach.call(document.querySelectorAll('a[href]:not([data-tvgizli])'), function (a) {
        var m = a.querySelector('img,video,picture,iframe'), bg = !m && /url\(/.test(getComputedStyle(a).backgroundImage);
        if ((!m && !bg) || !/^https?:$/.test(a.protocol)) return;
        var r = (m || a).getBoundingClientRect();
        if (r.width < 160 || r.height < 24) return;
        var away = site(a.hostname) !== site(location.hostname);
        var words = a.href + ' ' + a.title + ' ' + (m ? (m.currentSrc || m.src || '') + ' ' + (m.alt || '') : '');
        var wide = r.width / r.height >= 3, spam = bad.test(words.replace(location.hostname, ''));
        if ((wide && (away || spam || jump.test(a.href))) || (away && spam)) kill(a);
      });
      [].forEach.call(document.querySelectorAll('img:not([data-tvgizli])'), function (i) {
        var r = i.getBoundingClientRect();
        if (r.width >= 160 && r.height >= 24 && r.width / r.height >= 3 && bad.test(i.src.replace(location.hostname, '') + ' ' + i.alt)) kill(i);
      });
      if (count > before) tell({ t: 'hidden', n: count - before });
    };
    var later = function () {
      if (timer || (busy && (document.fullscreenElement || document.webkitFullscreenElement))) return;
      timer = setTimeout(function () { if (window.requestIdleCallback) requestIdleCallback(scan, { timeout: 1500 }); else scan(); }, busy ? 4000 : 400);
    };
    document.addEventListener('DOMContentLoaded', function () {
      later();
      new MutationObserver(later).observe(root(), { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href'] });
    });
    document.addEventListener('load', later, true);
  }

  // --- Elle gizlenen öğeler ---
  var hide = (cfg.hide || {})[location.hostname] || [];
  if (cfg.ad && hide.length) {
    var hs = function () {
      hide.forEach(function (q) {
        var s = document.createElement('style');
        s.textContent = q + '{display:none!important}';
        root().appendChild(s);
      });
    };
    if (root()) hs(); else document.addEventListener('DOMContentLoaded', hs);
  }
  api.pick = function (x, y) {
    var e = document.elementFromPoint(x, y), a, q;
    if (!e || e === document.body || e === root()) return '';
    a = e.closest('a[href],iframe,ins');
    if (a) e = a;
    var r = e.getBoundingClientRect();
    if (r.width * r.height > innerWidth * innerHeight * 0.7 && e.tagName !== 'IFRAME' && getComputedStyle(e).position !== 'fixed') return '';
    var one = function (s) { try { return document.querySelectorAll(s).length === 1; } catch (x) { return false; } };
    if (e.tagName === 'A' && /^https?:$/.test(e.protocol) && e.hostname !== location.hostname) q = 'a[href*="//' + e.hostname + '"]';
    else if (e.id && one('#' + CSS.escape(e.id))) q = '#' + CSS.escape(e.id);
    else {
      var parts = [], n = e;
      while (n && n !== root()) {
        if (n.id && one('#' + CSS.escape(n.id))) { parts.unshift('#' + CSS.escape(n.id)); break; }
        var i = 1, p = n;
        while ((p = p.previousElementSibling)) if (p.tagName === n.tagName) i++;
        parts.unshift(n.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
        n = n.parentElement;
      }
      q = parts.join('>');
    }
    [].forEach.call(document.querySelectorAll(q), function (n) { n.style.setProperty('display', 'none', 'important'); });
    return str({ h: location.hostname, q: q });
  };
};

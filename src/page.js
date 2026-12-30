// Her sayfaya ve çerçeveye, sayfanın kendi kodundan önce yerleştirilen betik.
// K: sayfadaki nesnenin adı, S: servise iletinin gizli anahtarı (sayfa göremez).
// Metne çevrilip gönderilir; bu yüzden dışarıdan hiçbir şeye erişemez.
module.exports = function (K, S, cfg) {
  if (window[K]) return;
  var log = console.debug.bind(console), str = JSON.stringify, top = false;
  try { top = window.top === window; } catch (e) {}
  function tell(m) { try { log(S, str(m)); } catch (e) {} }
  function root() { return document.documentElement; }
  // Çerçevede de asıl sitenin ayarı geçerlidir; yoksa engelleme kapatılınca oynatıcıda açık kalıyor.
  var siteHost = location.hostname;
  if (!top) try { var up = location.ancestorOrigins; if (up && up.length) siteHost = up[up.length - 1].replace(/^\w+:\/\/|:\d+$/g, ''); } catch (e) {}
  function off() { return !cfg.ad || cfg.allow.indexOf(siteHost.replace(/^www\./, '')) >= 0; }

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
      cur.style.cssText = 'all:initial;position:fixed!important;left:0;top:0;will-change:transform;contain:strict;z-index:2147483647!important;pointer-events:none!important;width:34px;height:34px;transition:opacity .3s;' +
        'background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
    }
    var h = host();
    if (cur.parentNode !== h) h.appendChild(cur);
    // transform sayfayı yeniden dizdirmez, yalnızca imleç katmanı kayar
    cur.style.transform = 'translate3d(' + (x - 3) / zoom + 'px,' + (y - 2) / zoom + 'px,0)';
    if (cur.style.opacity !== '1') cur.style.opacity = 1;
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
    else if (a[0] === '@') v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 0.5, Number(a.slice(1))));
    else if (a === 'v+' || a === 'v-') { v.muted = false; v.volume = Math.max(0, Math.min(1, Math.round((v.volume + (a === 'v+' ? 0.1 : -0.1)) * 10) / 10)); api.note('Video sesi %' + Math.round(v.volume * 100)); }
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
    // Sayfanın paylaşım görseli: kumandada film afişi olarak gösterilir
    var poster = function () {
      var m = document.querySelector('meta[property="og:image"],meta[name="og:image"],meta[name="twitter:image"],link[rel="image_src"],[itemprop="image"]');
      var u = m && (m.content || m.href || m.src), v = document.querySelector('video[poster]');
      if (!u && v) u = v.poster;
      if (!u) return '';
      var a = document.createElement('a'); a.href = u;
      return /^https?:$/.test(a.protocol) && a.href.length < 1000 ? a.href : '';
    };
    var ready = function () { tell({ t: 'ready', w: innerWidth, h: innerHeight, title: document.title, art: poster(), z: cfg.easy || 0 }); };
    document.addEventListener('DOMContentLoaded', ready);
    window.addEventListener('load', ready);
    window.addEventListener('resize', ready);
  }

  window.alert = function (s) { api.toast(String(s)); tell({ t: 'alert', s: String(s) }); };

  // --- Oynatma çubuğu ve altyazı ---
  var main = null, posT = null, subStyle = null, sub = cfg.sub || { size: 100, bg: 'auto' }, delay = 0;
  function big() {
    var best = null, size = 0;
    [].forEach.call(document.querySelectorAll('video'), function (v) {
      var r = v.getBoundingClientRect(), s = r.width * r.height;
      if (s > size && r.width >= 300 && !v.hasAttribute('data-tvreklam')) { size = s; best = v; }
    });
    return best;
  }
  function jw() { try { var p = window.jwplayer && window.jwplayer(); return p && p.getCaptionsList && p.getCaptionsList().length > 1 ? p : null; } catch (e) { return null; } }
  function tracks(v) {
    var out = [];
    for (var i = 0; i < v.textTracks.length; i++) { var t = v.textTracks[i]; if (/subtitles|captions/.test(t.kind)) out.push(t); }
    return out;
  }
  function pos() {
    clearTimeout(posT);
    var v = main && main.isConnected ? main : big();
    if (!v) return;
    // Kısa videolar da yönetilsin; ama reklam olmadığı anlaşılana dek birkaç saniye bekle.
    if (!(v.duration > 125 || v.duration === Infinity)) {
      if (!(v.duration > 20) || v.hasAttribute('data-tvreklam')) return;
      if (v.currentTime < 3 && main !== v) { if (!v.paused) posT = setTimeout(pos, 1500); return; }
    }
    main = v;
    var p = jw(), list, on = -1;
    if (p) { list = p.getCaptionsList().slice(1).map(function (c) { return c.label || 'Altyazı'; }); on = p.getCurrentCaptions() - 1; }
    else list = tracks(v).map(function (t, i) { if (t.mode === 'showing') on = i; return t.label || t.language || 'Altyazı ' + (i + 1); });
    tell({ t: 'pos', c: Math.round(v.currentTime * 10) / 10, d: v.duration === Infinity ? 0 : Math.round(v.duration), p: v.paused, r: v.playbackRate, subs: list.slice(0, 30), on: on });
    if (!v.paused) posT = setTimeout(pos, 10000);
  }
  ['play', 'playing', 'pause', 'seeked', 'ratechange', 'durationchange'].forEach(function (n) {
    document.addEventListener(n, function (e) { if (e.target.tagName === 'VIDEO') { clearTimeout(posT); posT = setTimeout(pos, 150); } }, true);
  });
  // Altyazı parçaları sonradan da yüklenir; her satır yalnızca bir kez, istenen süre kadar kaydırılır.
  function shift(v) {
    tracks(v).forEach(function (t) {
      if (!t.cues) return;
      for (var i = 0; i < t.cues.length; i++) {
        var c = t.cues[i], had = c.tvKay || 0;
        if (had === delay) continue;
        c.startTime += delay - had; c.endTime += delay - had; c.tvKay = delay;
      }
    });
  }
  function dress() {
    if (!root()) return;
    if (!subStyle) subStyle = document.createElement('style');
    if (subStyle.parentNode !== root()) root().appendChild(subStyle);
    var k = sub.size / 100, bg = sub.bg === 'yok' ? 'transparent' : sub.bg === 'koyu' ? 'rgba(0,0,0,.8)' : '', css = '';
    var shade = sub.bg === 'yok' ? 'text-shadow:0 0 6px #000,0 2px 4px #000,0 0 2px #000!important;' : '';
    var box = '.jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle,.art-subtitle p,.shaka-text-container span,.fp-captions p';
    if (sub.size !== 100) {
      css += '::cue{font-size:' + sub.size + '%!important}';
      // zoom, oynatıcının kendi hesapladığı boyutu bozmadan büyütür
      css += '.jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle,.shaka-text-container span,.fp-captions p{zoom:' + k + '!important}';
    }
    if (bg) css += '::cue{background:' + bg + '!important;' + shade + '}' + box + '{background:' + bg + '!important;' + shade + '}';
    subStyle.textContent = css;
  }
  if (sub.size !== 100 || sub.bg !== 'auto') document.addEventListener('playing', dress, true);
  setInterval(function () { if (delay && main) shift(main); }, 3000);
  api.sub = function (o) {
    if (o.size) sub.size = o.size;
    if (o.bg) sub.bg = o.bg;
    if (o.size || o.bg) dress();
    var v = main && main.isConnected ? main : big();
    if (!v) return false;
    if (o.delay !== undefined) { delay = o.delay; shift(v); }
    if (o.on !== undefined) {
      var p = jw();
      if (p) p.setCurrentCaptions(o.on + 1);
      else tracks(v).forEach(function (t, i) { t.mode = i === o.on ? 'showing' : 'disabled'; });
      setTimeout(pos, 200);
    }
    return true;
  };

  // --- Video oynarken hafif mod ---
  var busy = false, calmEl = null, beat = null;
  api.calm = function (on) {
    busy = on;
    // Engelleme kapalıysa sayfadaki hiçbir reklama ve harekete dokunma.
    if (off()) return;
    // Dönüp duran sessiz afiş videoları filmle aynı anda oynamasın.
    if (on) [].forEach.call(document.querySelectorAll('video'), function (v) { if (v.loop && v.muted && !v.controls && !v.paused && !(v.duration > 125)) {
      // Durdurmak yetmez: TV'nin video çözücüsü ancak kaynak bırakılınca boşalır.
      try { v.pause(); [].forEach.call(v.querySelectorAll('source'), function (s) { s.parentNode.removeChild(s); }); v.removeAttribute('src'); v.load(); } catch (e) {}
    } });
    if (cfg.easy) return;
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
    return { h: v.videoHeight, a: Math.round(ahead), d: o && n.f > o.f ? Math.round(100 * (n.d - o.d) / (n.f - o.f)) : 0, s: o ? n.s - o.s : 0, live: v.duration === Infinity, can: choice && !low, lv: levels.length > 1 ? levels : heightsNow() };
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

  // --- Film öncesi reklam ---
  // 1) Oynatıcının istediği reklam listesi (VAST) boş gösterilir. 2) Kısa reklam videosu sonuna sarılır, "Reklamı geç"e basılır.
  var tube = /(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(location.hostname), skipAds = !off() && !tube, noAds = skipAds && !cfg.easy;
  var adMark = function () { return null; };
  var EMPTY = '<VAST version="3.0"></VAST>';
  function isVast(s) { return typeof s === 'string' && s.length < 2e6 && /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)?<(VAST|vmap:VMAP|VMAP)[\s>]/i.test(s.slice(0, 2000)); }
  if (skipAds) {
    var rx = noAds && Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseXML');
    if (rx && rx.get) Object.defineProperty(XMLHttpRequest.prototype, 'responseXML', { configurable: true, enumerable: true, get: function () {
      var d = rx.get.call(this), n = d && d.documentElement && d.documentElement.nodeName;
      return n && /^(vmap:)?(VAST|VMAP)$/i.test(n) ? new DOMParser().parseFromString(EMPTY, 'text/xml') : d;
    } });
    var small = function (e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.width < 700 && r.height < 200; };
    var near = function (v) {
      var b = v, i = 0;
      // Oynatıcının dışına taşma: sayfadaki "reklam" yazısı kısa bir videoyu reklam saydırmasın.
      var r = v.getBoundingClientRect(), most = r.width * r.height * 1.6;
      while (b.parentElement && b.parentElement !== document.body && b.parentElement !== root() && i++ < 5) {
        var q = b.parentElement.getBoundingClientRect();
        if (most && q.width * q.height > most) break;
        b = b.parentElement;
      }
      return b;
    };
    var adSay = /reklam|\badvert|\bad\s*(\d|will|ends)|sponsor/i, skipSay = /reklam[ıi]?\s*(geç|atla|kapat)|skip\s*(this\s*)?ad|^\s*(geç|atla|skip)\s*[»>›]*\s*$/i;
    var adNow = function (v) { return v.duration > 3 && v.duration <= 125 ? adMark(v) : null; };
    // Süresi henüz bilinmeyen (yüklenmemiş) reklamı da tanır.
    adMark = function (v) {
      if (v.duration > 125 || v.loop) return null;
      var b = near(v), hit = /(jw-flag-ads|vjs-ad-(playing|loading)|ima-ad|fluid_.*ad|plyr--ads|ad-(playing|active|showing))/.test(b.className + ' ' + (v.parentElement ? v.parentElement.className : ''));
      var skip = null;
      [].forEach.call(b.querySelectorAll('button,a,div,span,p'), function (e) {
        if (e.children.length > 3) return;
        var t = (e.textContent || '').trim();
        if (!t || t.length > 70 || !small(e)) return;
        if (skipSay.test(t)) { skip = e; hit = true; } else if (adSay.test(t)) hit = true;
      });
      return hit ? { skip: skip } : null;
    };
    var adSeen = null, jumped = { src: '', n: 0 };
    // Bazı siteler sonuna sarılan reklamı izlenmemiş sayıp yenisini açar. Aynı reklam geri gelirse ya da üçüncü
    // reklam başlarsa sarmak bırakılır: reklam sessiz oynar, "Reklamı geç" çıkınca basılır. Uyumlu modda hep böyledir.
    var fresh = true, adList = [], soft = !!cfg.easy;
    // Reklam bitince eski sesine döndür; tarayıcı sesi açınca durdurursa sessiz sürdür.
    var calmBack = function (v) {
      var loud = v.getAttribute('data-tvreklam') === 'sesli', was = !v.paused;
      v.removeAttribute('data-tvreklam'); v.playbackRate = 1; v.muted = !loud;
      if (loud) setTimeout(function () { if (v.paused && was) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); } }, 300);
    };
    var chase = function (v) {
      // Takip videoya özeldir: aynı sayfadaki afiş videoları asıl reklamın takibini kesmesin.
      if (v.loop) return;
      clearInterval(v[K]);
      var n = 0, idleN = 0, adT;
      adT = setInterval(function () {
        if (++n > 120 || !v.isConnected || v.paused && n > 20) return clearInterval(adT);
        var a = adNow(v);
        if (!a) { if (n > 12) clearInterval(adT); return; }
        // Sona sarılan reklamı izlenmemiş sayıp siyah ekranda bekleyen site: reklam baştan, normal hızda oynatılır.
        if (v.ended) {
          if (!soft && ++idleN > 5) { soft = true; n = 0; v.playbackRate = 1; v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          return;
        }
        if (fresh) {
          fresh = false;
          if (adList.indexOf(v.currentSrc) >= 0 || adList.length >= 2) soft = true;
          adList.push(v.currentSrc);
        }
        if (adSeen !== v.currentSrc) { adSeen = v.currentSrc; tell({ t: 'hidden', n: 1 }); }
        if (!v.hasAttribute('data-tvreklam')) v.setAttribute('data-tvreklam', v.muted ? 'sessiz' : 'sesli');
        v.muted = true;
        if (soft) { if (v.playbackRate !== 1) v.playbackRate = 1; }
        else {
        // Site sarmaya izin vermezse (iki deneme) 16 kat hızla geçir.
        if (jumped.src !== v.currentSrc) jumped = { src: v.currentSrc, n: 0 };
        try { v.playbackRate = 16; if (!v.seeking && jumped.n < 2 && v.duration - v.currentTime > 1) { jumped.n++; v.currentTime = v.duration - 0.4; } } catch (e) {}
        }
        if (a.skip && !a.skip.disabled) { tell({ t: 'skip' }); a.skip.click(); }
      }, 400);
      Object.defineProperty(v, K, { value: adT, configurable: true, writable: true, enumerable: false });
    };
    ['loadedmetadata', 'playing'].forEach(function (n) {
      document.addEventListener(n, function (e) {
        var v = e.target;
        if (v.tagName !== 'VIDEO') return;
        if (n === 'loadedmetadata' && !v.loop) fresh = true;
        if (v.duration > 125 && v.hasAttribute('data-tvreklam') || v.hasAttribute('data-tvreklam') && v.currentSrc !== jumped.src && !adNow(v)) calmBack(v);
        if (v.duration > 3 && v.duration <= 125) chase(v);
      }, true);
    });
  }

  // --- Kalite: otomatikte 1080p ile başlar, donma sürerse 720p'ye iner ---
  // Kalite önce oynatıcının kendi komutuyla değişir. Oynatıcı buna izin vermiyorsa liste kırpılır ve SAYFANIN TAMAMI yenilenir
  // (yalnız çerçeveyi yenilemek sitenin alan adı denetimini bozuyor).
  function cut1() { try { return localStorage.getItem('tvkirp') === '1'; } catch (e) { return false; } }
  var store = null, low = false, choice = false;
  try { store = window.sessionStorage; low = store.getItem('tv720') === '1'; } catch (e) {}
  // Elle seçilince yalnızca o kalite bırakılır.
  var levels = [], auto = cfg.q === 'auto';
  // Kalite sınırı reklam engellemeden bağımsızdır: TV 1080p üstünü çözemeyebilir.
  if (cfg.q && !cfg.easy) {
    var limit = auto ? (low ? 720 : 1080) : Number(cfg.q), exact = !auto && cut1();
    var trim = function (s) {
      if (noAds && isVast(s)) { tell({ t: 'hidden', n: 1 }); return EMPTY; }
      if (typeof s !== 'string' || s.slice(0, 7) !== '#EXTM3U' || s.indexOf('#EXT-X-STREAM-INF') < 0) return s;
      var L = s.split('\n'), keep = [], cut = 0, ok = 0, hi = 0, lo = 0, hs = [];
      s.replace(/#EXT-X-STREAM-INF[^\n]*RESOLUTION=\d+x(\d+)/g, function (a, h) { if (hs.indexOf(+h) < 0) hs.push(+h); return a; });
      hs.sort(function (a, b) { return b - a; });
      if (hs.length > 1) levels = hs;
      var best = hs.filter(function (h) { return h <= limit; })[0] || hs[hs.length - 1];
      for (var i = 0; i < L.length; i++) {
        var inf = L[i].indexOf('#EXT-X-STREAM-INF') === 0, m = inf && /RESOLUTION=\d+x(\d+)/.exec(L[i]);
        if (m) { if (Number(m[1]) > 720) hi++; else lo++; }
        if (m && (exact ? Number(m[1]) !== best : auto && Number(m[1]) > limit)) { cut++; i++; while (i < L.length && (!L[i].trim() || L[i][0] === '#')) i++; continue; }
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
  // Oynatıcının denetim nesnesi: jwplayer, hls.js veya videojs
  function engine() {
    try { var p = window.jwplayer && window.jwplayer(); if (p && p.getQualityLevels && p.getQualityLevels().length > 1) return { jw: p }; } catch (e) {}
    var isHls = function (o) { try { return o && typeof o === 'object' && Array.isArray(o.levels) && o.levels.length > 1 && 'currentLevel' in o && 'autoLevelCapping' in o; } catch (e) { return false; } };
    var v = main || (last && last.v), pool = [window, v, v && v.parentElement, window.player, window.art, window.dp, window.plyr], i, k;
    try { if (window.videojs && window.videojs.getAllPlayers) window.videojs.getAllPlayers().forEach(function (p) { pool.push(p); var t = p.tech && p.tech(true); if (t) pool.push(t); if (p.qualityLevels) { var q = p.qualityLevels(); if (q && q.length > 1) pool.vjs = q; } }); } catch (e) {}
    for (i = 0; i < pool.length; i++) {
      var o = pool[i];
      if (!o) continue;
      if (isHls(o)) return { hls: o };
      try { k = Object.keys(o); } catch (e) { continue; }
      for (var n = 0; n < k.length && n < 2000; n++) {
        var x; try { x = o[k[n]]; } catch (e) { continue; }
        if (isHls(x)) return { hls: x };
        try { if (x && typeof x === 'object' && x !== window && (x.plugins && isHls(x.plugins.hls) || isHls(x.hls))) return { hls: isHls(x.hls) ? x.hls : x.plugins.hls }; } catch (e) {}
      }
    }
    return pool.vjs ? { vjs: pool.vjs } : null;
  }
  function heightsNow() {
    var g = engine();
    return g ? heights(g).filter(function (h, i, a) { return h && a.indexOf(h) === i; }).sort(function (a, b) { return b - a; }) : [];
  }
  function heights(g) {
    if (g.hls) return g.hls.levels.map(function (l) { return l.height || 0; });
    if (g.vjs) return [].map.call(g.vjs, function (l) { return l.height || 0; });
    return g.jw.getQualityLevels().map(function (l) { return Number((/(\d{3,4})\s*p?/i.exec(l.label || '') || [])[1]) || 0; });
  }
  // h: 0 = otomatik (en çok 'top'), yoksa o kalite. Başarılıysa true.
  function steer(h, top) {
    var g = engine();
    if (!g) return false;
    var hs = heights(g), want = h || top, best = -1, i;
    for (i = 0; i < hs.length; i++) if (hs[i] && hs[i] <= want && (best < 0 || hs[i] > hs[best])) best = i;
    if (best < 0) return false;
    // İstenen kalite listede hiç yoksa (önceden kırpılmış olabilir) sayfa yenilensin.
    if (h && hs[best] !== h && levels.indexOf(h) >= 0) return false;
    try {
      if (g.hls) { g.hls.autoLevelCapping = h ? -1 : best; if (h) g.hls.nextLevel = best; else g.hls.nextLevel = -1; }
      else if (g.vjs) for (i = 0; i < hs.length; i++) g.vjs[i].enabled = h ? i === best : hs[i] <= hs[best];
      else g.jw.setCurrentQuality(h || top < 1080 ? best : 0);
    } catch (e) { return false; }
    return true;
  }
  api.lower = function () {
    if (low || !choice) return false;
    if (steer(0, 720)) { low = true; try { store.setItem('tv720', '1'); } catch (e) {} return 'ok'; }
    return keep(true);
  };
  // TV videoyu çözemedi (hata 3): önce 720p sınırıyla oynatıcı toparlanır, olmazsa sayfa 720p ile kaldığı yerden açılır.
  var mends = 0;
  function mend(v) {
    if (!v.error || v.error.code !== 3 || !v.isConnected || mends > 1) return;
    mends++;
    var g = engine(), at = v.currentTime, first = !low;
    if (mends === 1 && g && g.hls && g.hls.recoverMediaError) {
      if (steer(0, 720)) { low = true; try { store.setItem('tv720', '1'); } catch (e) {} }
      tell({ t: 'mend', v: 'ok' });
      try { g.hls.recoverMediaError(); } catch (e) {}
      setTimeout(function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); }, 500);
      setTimeout(function () { mend(v); }, 8000);
      return;
    }
    last = { v: v, c: at };
    tell({ t: 'mend', v: (first || mends > 1) && choice && keep(true) || '' });
  }
  document.addEventListener('error', function (e) {
    var v = e.target;
    // Çoğu oynatıcı kendisi toparlar; ona birkaç saniye tanı.
    if (v.tagName === 'VIDEO' && v.duration > 125) setTimeout(function () { mend(v); }, 4000);
  }, true);
  api.quality = function (q) {
    var h = q === 'auto' ? 0 : Number(q);
    low = false; try { store.removeItem('tv720'); } catch (e) {}
    if (steer(h, 1080)) return 'ok';
    return levels.length > 1 && keep(false);
  };
  function keep(down) {
    if (!last || !last.v || !store) return false;
    try {
      if (down) store.setItem('tv720', '1');
      localStorage.setItem('tvkirp', '1');
      if (last.v.duration !== Infinity) store.setItem('tvyer', JSON.stringify({ c: last.v.currentTime, d: last.v.duration, u: location.origin + location.pathname, t: Date.now() }));
    } catch (e) { return false; }
    return 'yenile';
  }
  // Yeni bölümde de seçili kalite uygulansın.
  document.addEventListener('playing', function (e) { if (e.target.tagName === 'VIDEO' && e.target.duration > 125 && (!auto || low)) setTimeout(function () { if (!auto || low) steer(auto ? 0 : Number(cfg.q), low ? 720 : 1080); }, 800); }, true);
  var back = null;
  try { back = JSON.parse(store.getItem('tvyer')); store.removeItem('tvyer'); } catch (e) {}
  if (back && back.u === location.origin + location.pathname && Date.now() - back.t < 180000) {
    var resume = function (e) {
      var v = e.target;
      if (!back || v.tagName !== 'VIDEO' || Math.abs(v.duration - back.d) > 5) return;
      if (v.currentTime < back.c - 5) v.currentTime = Math.max(0, back.c - 2);
      back = null;
      var p = v.play(); if (p && p.catch) p.catch(function () { tell({ t: 'needplay' }); });
    };
    ['loadedmetadata', 'durationchange', 'playing'].forEach(function (n) { document.addEventListener(n, resume, true); });
    setTimeout(function () { if (back) tell({ t: 'needplay' }); }, 9000);
  }

  // Masaüstü kimliği kullanılırken ayrıntılar da tutarlı olsun; yoksa oynatıcı kendini başka tarayıcıda sanıp yanlış yolu seçiyor.
  if (cfg.desk) {
    try { if (navigator.vendor !== 'Google Inc.') Object.defineProperty(Navigator.prototype, 'vendor', { configurable: true, get: function () { return 'Google Inc.'; } }); } catch (e) {}
    try { if (!window.chrome) window.chrome = {}; } catch (e) {}
  }

  // --- Açılmayan video ---
  // Oynatılmak istenen video 10 saniye hiç ilerlemezse servise nedeniyle bildirilir.
  var looks = 0, wish = null, wishAt = 0, saidStuck = false, moved = false;
  document.addEventListener('play', function (e) { if (e.target.tagName === 'VIDEO' && wish !== e.target) { wish = e.target; wishAt = Date.now(); } }, true);
  document.addEventListener('timeupdate', function (e) { if (!moved && e.target.tagName === 'VIDEO' && e.target.currentTime > 1 && !(e.target.loop && e.target.muted) && e.target.getBoundingClientRect().width >= 300 && !adMark(e.target)) { moved = true; tell({ t: 'moved' }); } }, true);
  document.addEventListener('error', function (e) { if (e.target.tagName === 'VIDEO') setTimeout(stuckNow, 1500); }, true);
  function spins(v) {
    var b = v;
    for (var i = 0; i < 4 && b.parentElement && b.parentElement !== document.body; i++) b = b.parentElement;
    return [].some.call(b.querySelectorAll('[class*="load"],[class*="spin"],[class*="buffer"]'), function (e) {
      var r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return r.width >= 16 && r.width <= 400 && r.height >= 8 && c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.1;
    });
  }
  function stuckNow() {
    if (saidStuck || moved) return;
    // Oynatıcı videoyu hazır olana dek gizleyebilir; o zaman kutusunun boyutuna bakılır.
    var v = [].filter.call(document.querySelectorAll('video:not([data-tvgizli])'), function (x) {
      if (x.loop && x.muted) return false;
      for (var i = 0, b = x; b && b !== document.body && i < 4; i++, b = b.parentElement) { var r = b.getBoundingClientRect(); if (r.width >= 300 && r.height >= 150) return true; }
      return false;
    })[0];
    if (v && ++looks % 4 === 0) {
      var M = window.MediaSource, yes = function (f) { try { return f() ? '+' : '-'; } catch (e) { return '-'; } };
      tell({ t: 'vinfo', s: 'video ' + v.readyState + '/' + v.networkState + (v.paused ? ' duruyor' : ' bekliyor') + (v.error ? ' hata ' + v.error.code + ' ' + (v.error.message || '').slice(0, 100) : '') + ', kaynak ' + ((v.currentSrc || v.src).split('?')[0].replace(/^(blob:|https?:\/\/)([^\/]*).*?([^\/]{0,24})$/, '$1$2 $3').slice(0, 80) || 'yok') +
        ', mse' + yes(function () { return M.isTypeSupported('video/mp4;codecs="avc1.4d401f,mp4a.40.2"'); }) + ' hls' + yes(function () { return v.canPlayType('application/vnd.apple.mpegurl'); }) + ' krom' + (/Chrome\//.test(navigator.userAgent) ? '+' : '-') });
    }
    if (!v) { wishAt = 0; return; }
    var wants = !v.paused || v.autoplay || wish === v || v.error || spins(v);
    if (!wants || v.currentTime > 1 || v.readyState > 2 && !v.error) { wishAt = 0; return; }
    if (!wishAt) wishAt = Date.now();
    // Reklam yavaş açılıyorsa sayfayı yenileme: her yenileme reklamları baştan başlatır.
    var ad = adMark(v);
    // Süre belliyse oynatıcı çalışıyor, ilk parça iniyordur: uzun bekle.
    if ((ad || !v.error) && Date.now() - wishAt < (ad ? 30000 : v.duration > 0 ? 45000 : 20000)) return;
    saidStuck = true;
    tell({ t: 'stuck', r: v.readyState, n: v.networkState, e: v.error ? v.error.code + ' ' + (v.error.message || '').slice(0, 120) : '', s: (v.currentSrc || v.src || '').slice(0, 5) });
  }
  setInterval(stuckNow, 2000);
  // Servis verinin hâlâ indiğini görürse beklemeyi sürdürür.
  api.wait = function () { saidStuck = false; wishAt = Date.now() - 35000; };
  // Film yüklenmeye başlayınca servise haber ver: TV'yi yoran işler o sırada dursun.
  var warmed = null;
  ['play', 'durationchange'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      var v = e.target;
      if (v.tagName === 'VIDEO' && !v.paused && v.duration > 125 && !v.loop && warmed !== v.src) { warmed = v.src; tell({ t: 'warm' }); }
    }, true);
  });
  // Teşhis: bu çerçevede ne var, video neden bekliyor
  var scanMs = 0, scans = 0;
  api.why = function () {
    var box = function (e) { var r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); };
    var addr = function (u) { var m = /^(blob:)?https?:\/\/([^\/?]*)[^?]*?([^\/?]{0,16})(\?|$)/.exec(u || ''); return m ? (m[1] || '') + m[2] + ' ' + m[3] : u ? String(u).slice(0, 12) : 'yok'; };
    var o = [(top ? 'SAYFA ' : 'ÇERÇEVE ') + location.hostname + ' ' + innerWidth + 'x' + innerHeight + ' ' + document.readyState];
    [].slice.call(document.querySelectorAll('video'), 0, 6).forEach(function (v) {
      o.push('video ' + box(v) + ' ' + v.readyState + '/' + v.networkState + (v.paused ? ' duruyor' : ' oynuyor') + ' ' + Math.round(v.currentTime) + '/' + Math.round(v.duration || 0) + (v.error ? ' HATA ' + v.error.code + ' ' + (v.error.message || '').slice(0, 80) : '') + (v.hasAttribute('data-tvgizli') ? ' gizli' : '') + ' ' + addr(v.currentSrc || v.src));
    });
    [].slice.call(document.querySelectorAll('iframe'), 0, 6).forEach(function (f) { o.push('iframe ' + box(f) + (f.closest('[data-tvgizli]') ? ' gizli' : '') + ' ' + addr(f.src)); });
    var t = document.body ? document.body.innerText.replace(/\s+/g, ' ').trim() : '';
    if (!top && t) o.push('yazı: ' + t.slice(0, 120));
    // Oynatıcı yarıda kaldıysa nerede kaldığı: son betik ve belgenin sonu
    if (!top && !document.querySelector('video')) {
      var sc = document.querySelectorAll('script'), end = sc[sc.length - 1], html = root() ? root().outerHTML : '';
      o.push(Math.round(performance.now() / 1000) + ' sn, ' + html.length + ' harf, ' + sc.length + ' betik, son: ' + (end ? end.src ? addr(end.src) : 'gömülü ' + end.textContent.trim().slice(0, 60) : 'yok'));
      o.push('sonu: ' + html.replace(/\?[^"'\s]*/g, '?').replace(/\s+/g, ' ').slice(-160));
    }
    if (!top || !window.Promise) return o.join(' | ');
    // Kasma ölçümü: 1,5 saniyede kaç kare çizildi, en uzun takılma, kimin yükü
    var olds = Object.getOwnPropertyNames(window).filter(function (k) { return /^_[0-9a-f]{16}$/.test(k); }).length;
    return new Promise(function (done) {
      var a = performance.now(), prev = a, n = 0, worst = 0;
      (function step() {
        var t = performance.now(); worst = Math.max(worst, t - prev); prev = t; n++;
        if (t - a < 1500) return requestAnimationFrame(step);
        o.push('HIZ ' + Math.round(n / (t - a) * 1000) + ' kare/sn, en uzun takılma ' + Math.round(worst) + ' ms, tarama ' + scans + ' kez, son ' + scanMs + ' ms, öğe ' + document.getElementsByTagName('*').length + ', betiğimiz ' + olds + ', engelleme ' + (off() ? 'kapalı' : 'açık') + ', gizlenen ' + document.querySelectorAll('[data-tvgizli]').length);
        done(o.join(' | '));
      })();
      setTimeout(function () { done(o.join(' | ') + ' | HIZ ölçülemedi, ' + n + ' kare'); }, 4000);
    });
  };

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
      // Gizli reklam videosu TV'nin tek video çözücüsünü meşgul etmesin.
      [].forEach.call(e.tagName === 'VIDEO' ? [e] : e.querySelectorAll('video'), function (v) {
        try { v.pause(); v.setAttribute('data-tvgizli', ''); v.removeAttribute('src'); [].forEach.call(v.querySelectorAll('source'), function (s) { s.parentNode.removeChild(s); }); v.load(); } catch (x) {}
      });
    };
    // Afiş gibi kullanılan video: denetimi yok, sessiz ya da sürekli dönüyor.
    var idle = function (v) { return !v.controls && (v.loop || v.muted || v.hasAttribute('muted')); };
    // Afişin "Kapat" düğmesini de içeren kutusu
    var outer = function (e) {
      var r = e.getBoundingClientRect(), p;
      while ((p = e.parentElement) && p !== document.body && p !== root()) {
        var q = p.getBoundingClientRect(), k = q.width * q.height;
        if (!k || k > r.width * r.height * 1.6 || p.querySelector('input,nav,ul,h1') || p.innerText.replace(/\s+/g, '').length > 40) break;
        e = p;
      }
      return e;
    };
    // Kenarlara ve alta yapışık görüntüler: bağlantıları olmasa da, video ya da çerçeve olsalar da.
    var edges = function () {
      [].forEach.call(document.querySelectorAll('img,video,iframe,canvas,object,embed'), function (e) {
        if (e.closest('[data-tvgizli],header,nav') || ours(e) || e.tagName === 'VIDEO' && !idle(e)) return;
        var r = e.getBoundingClientRect();
        if (r.width < 100 || r.height < 40) return;
        var side = r.height / r.width >= 1.7 && r.height > innerHeight * 0.4 && (r.left < innerWidth * 0.05 || r.right > innerWidth * 0.95);
        var strip = r.width / r.height >= 3 && r.width >= 300 && r.bottom > innerHeight * 0.85 && r.top < innerHeight;
        if ((side || strip) && stuck(e)) kill(outer(e));
      });
    };
    // Yazıyla verilen bahis reklamı ("1000₺ deneme bonusu ...")
    var offer = /(deneme|ho[şs]\s?geldin|yat[ıi]r[ıi]m|kay[ıi]p|slot|freebet)\s*bonus/i;
    var read = new WeakSet(), plainA = new WeakMap();
    var texts = function () {
      [].forEach.call(document.querySelectorAll('a[href]:not([data-tvgizli])'), function (a) {
        if (read.has(a)) return;
        var t = a.textContent;
        if (t) read.add(a);
        if (t.length < 160 && offer.test(t.replace(/İ/g, 'i'))) kill(a);
      });
    };
    var stuck = function (e) {
      for (var i = 0; e && e !== document.body && i < 5; i++, e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true;
      return false;
    };
    // Bağlantısı olmayan (koda bağlı) yapışık afişler
    var loose = function () {
      [].forEach.call(document.querySelectorAll('div,aside,section'), function (d) {
        if (d.hasAttribute('data-tvgizli')) return;
        var c = getComputedStyle(d);
        if (c.position !== 'fixed' && c.position !== 'sticky') return;
        var r = d.getBoundingClientRect(), area = r.width * r.height / (innerWidth * innerHeight);
        if (r.width < 100 || r.height < 60 || area > 0.4 || d.querySelector('video,input,nav,button[aria-label],ul') || d.closest('header,nav')) return;
        var pic = d.querySelector('img,iframe') || /url\(/.test(c.backgroundImage);
        if (!pic || d.innerText.replace(/\s+/g, '').length > 40) return;
        var side = r.height / r.width >= 1.7 && (r.left < innerWidth * 0.05 || r.right > innerWidth * 0.95);
        if (side || bad.test(d.innerHTML.replace(location.hostname, '').slice(0, 5000))) kill(d);
      });
    };
    // Tarama ne kadar sürdüyse o kadar seyrek yapılır; kaydırırken hiç yapılmaz.
    var rest = 400, scrolled = 0;
    window.addEventListener('scroll', function () { scrolled = Date.now(); }, { passive: true, capture: true });
    var scan = function () {
      timer = null;
      if (Date.now() - scrolled < 500) return later();
      var began = Date.now();
      var before = count;
      [].forEach.call(document.querySelectorAll('a[href]:not([data-tvgizli])'), function (a) {
        // Görselsiz bağlantıya birkaç kez bakmak yeter.
        var looked = plainA.get(a) || 0;
        if (looked > 2) return;
        var m = a.querySelector('img,video,picture,iframe');
        if (!m) plainA.set(a, looked + 1);
        var bg = !m && /url\(/.test(getComputedStyle(a).backgroundImage);
        if ((!m && !bg) || !/^https?:$/.test(a.protocol)) return;
        var r = (m || a).getBoundingClientRect();
        if (r.width < 160 || r.height < 24) return;
        var away = /^https?:$/.test(a.protocol) && site(a.hostname) !== site(location.hostname);
        var film = m && m.tagName === 'VIDEO' && idle(m);
        var words = a.href + ' ' + a.title + ' ' + (m ? (m.currentSrc || m.src || '') + ' ' + (m.alt || '') : '');
        var wide = r.width / r.height >= 3, tall = r.height / r.width >= 1.7, spam = bad.test(words.replace(location.hostname, ''));
        // Kenara yapışık duran, kaydırınca kalan resimli bağlantı: yan sütun veya alt şerit reklamı.
        var pinned = (away || spam || jump.test(a.href) || tall || wide) && stuck(a) && !a.closest('header,nav');
        if (((wide || tall) && (away || spam || jump.test(a.href))) || (away && (spam || film)) || pinned) kill(a);
      });
      [].forEach.call(document.querySelectorAll('img:not([data-tvgizli])'), function (i) {
        var r = i.getBoundingClientRect();
        if (r.width >= 160 && r.height >= 24 && r.width / r.height >= 3 && bad.test(i.src.replace(location.hostname, '') + ' ' + i.alt)) kill(i);
      });
      loose(); edges(); texts();
      scans++; scanMs = Date.now() - began;
      rest = Math.min(8000, Math.max(400, scanMs * 40));
      if (count > before) tell({ t: 'hidden', n: count - before });
    };
    // Sürekli izleme yok: sayfa açılınca birkaç kez, sonra yalnızca tıklamadan sonra bir kez taranır.
    // Oynatıcı çerçevelerinde hiç taranmaz.
    var later = function () {
      if (timer) return;
      timer = setTimeout(function () {
        if (busy) { timer = null; return; }
        if (window.requestIdleCallback) requestIdleCallback(scan, { timeout: 1500 }); else scan();
      }, rest);
    };
    if (top) {
      document.addEventListener('DOMContentLoaded', function () {
        [0, 1500, 4000, 9000, 18000].forEach(function (ms) { setTimeout(later, ms); });
      });
      document.addEventListener('click', function () { setTimeout(later, 1000); }, true);
    }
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
  // --- Telefona sayfanın kendisini yollama ---
  // Bazı TV'ler ekran görüntüsü vermiyor. O zaman sayfanın sade bir kopyası yollanır, telefon çizer.
  var rev = 1, watching = false;
  function ours(n) { return n === cur || n === toastEl; }
  function bump(l) {
    for (var i = 0; i < l.length; i++) {
      var m = l[i];
      if (ours(m.target)) continue;
      if (m.type === 'childList') {
        var all = [].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes));
        if (all.length && all.every(ours)) continue;
      }
      rev++; return;
    }
  }
  api.dom = function (have) {
    if (!root() || !document.body) return null;
    if (!watching) {
      watching = true;
      new MutationObserver(bump).observe(root(), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'src', 'hidden', 'open', 'value'] });
      document.addEventListener('input', function () { rev++; }, true);
      document.addEventListener('load', function (e) { if (e.target.tagName === 'LINK') rev++; }, true);
    }
    var o = { r: rev, w: innerWidth, h: innerHeight, x: Math.round(window.pageXOffset), y: Math.round(window.pageYOffset) };
    if (have === rev) return str(o);
    var t = Date.now(), copy = root().cloneNode(true), A = root().querySelectorAll('*'), B = copy.querySelectorAll('*'), drop = [];
    for (var i = 0; i < A.length; i++) {
      var a = A[i], b = B[i], n = a.tagName;
      if (/^(SCRIPT|NOSCRIPT|TEMPLATE|BASE|META)$/.test(n) || ours(a) || a.hasAttribute('data-tvgizli') || (n === 'LINK' && a.rel !== 'stylesheet')) { drop.push(b); continue; }
      if (n === 'STYLE') {
        // Kodla eklenen kurallar metinde görünmez.
        try { if (a.sheet && !a.textContent.trim() && a.sheet.cssRules.length) b.textContent = [].map.call(a.sheet.cssRules, function (r) { return r.cssText; }).join('\n'); } catch (e) {}
      } else if (n === 'IMG') {
        b.removeAttribute('srcset'); b.removeAttribute('loading'); b.setAttribute('src', a.currentSrc || a.src);
      } else if (n === 'SOURCE') drop.push(b);
      else if (n === 'INPUT' && a.type !== 'password' && a.type !== 'file') { b.setAttribute('value', a.value); if (a.checked) b.setAttribute('checked', ''); }
      else if (n === 'INPUT') b.setAttribute('value', a.type === 'password' ? a.value.replace(/./g, '•') : '');
      else if (n === 'TEXTAREA') b.textContent = a.value;
      else if (/^(IFRAME|VIDEO|CANVAS|OBJECT|EMBED)$/.test(n)) {
        var r = a.getBoundingClientRect(), d = document.createElement('div'), c = getComputedStyle(a);
        if (r.width < 2 || r.height < 2) { drop.push(b); continue; }
        d.style.cssText = 'width:' + r.width + 'px;height:' + r.height + 'px;position:' + c.position + ';left:' + c.left + ';top:' + c.top + ';right:' + c.right + ';bottom:' + c.bottom + ';margin:' + c.margin + ';z-index:' + c.zIndex + ';float:' + c.cssFloat + ';display:' + (c.display === 'inline' ? 'inline-block' : c.display);
        d.className = b.className;
        if (r.width >= 100 && r.height >= 40 && n !== 'CANVAS') { d.setAttribute('data-tvvideo', ''); if (a.poster) d.style.backgroundImage = 'url("' + a.poster.replace(/"/g, '%22') + '")'; }
        b.parentNode.replaceChild(d, b);
      }
      if (a.scrollTop > 0 && n !== 'BODY') b.setAttribute('data-tvkay', Math.round(a.scrollTop));
    }
    drop.forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    [].forEach.call(copy.querySelectorAll('*'), function (e) {
      for (var i = e.attributes.length - 1; i >= 0; i--) if (/^on/i.test(e.attributes[i].name)) e.removeAttribute(e.attributes[i].name);
    });
    var hd = copy.querySelector('head') || copy.insertBefore(document.createElement('head'), copy.firstChild), bs = document.createElement('base');
    bs.setAttribute('href', document.baseURI); hd.insertBefore(bs, hd.firstChild);
    o.html = (document.compatMode === 'CSS1Compat' ? '<!DOCTYPE html>' : '') + copy.outerHTML;
    o.ms = Date.now() - t;
    if (o.html.length > 3e6) return null;
    return str(o);
  };
  Object.freeze(api);
};

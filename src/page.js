// Her sayfaya ve çerçeveye yerleştirilen küçük betik. Metne çevrilip gönderilir, dışarıdan hiçbir şeye erişemez.
// İlke: sürekli çalışan tarama yok. Sayfada oynatıcı varsa yalnızca o çizilir, yoksa sayfa perdelenir ve bağlantıları telefona gider.
// K: nesnenin adı, S: servise iletinin gizli anahtarı, cfg: { raw: sade görünümü kapalı siteler, q: en yüksek kalite, sub: altyazı boyu }
module.exports = function (K, S, cfg) {
  if (window[K]) return;
  var log = console.debug.bind(console), str = JSON.stringify, top = false, api = {};
  try { top = window.top === window; } catch (e) {}
  function tell(m) { try { log(S, str(m)); } catch (e) {} }
  function each(l, f) { [].forEach.call(l, f); }
  function all(q, r) { return (r || document).querySelectorAll(q); }
  Object.defineProperty(window, K, { value: api, enumerable: false });
  var siteHost = location.hostname, isHome = top && location.host === '127.0.0.1:8790';
  if (!top) try { var up = location.ancestorOrigins; if (up && up.length) siteHost = up[up.length - 1].replace(/^\w+:\/\/|:\d+$/g, ''); } catch (e) {}
  var raw = isHome || cfg.raw.indexOf(siteHost.replace(/^www\./, '')) >= 0;
  var tube = /(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(location.hostname);

  // ---------- İmleç (yalnızca sayfa olduğu gibi gösterilirken) ----------
  var cur = null, hideT;
  api.cursor = function (x, y) {
    if (!cur) {
      cur = document.createElement('div');
      cur.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;visibility:visible;will-change:transform;contain:strict;' +
        'background:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path d="M3 2v25l7-6 4 10 5-2-4-10h9z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>') + '") no-repeat';
    }
    if (cur.parentNode !== document.documentElement) document.documentElement.appendChild(cur);
    cur.style.transform = 'translate3d(' + (x - 3) + 'px,' + (y - 2) + 'px,0)';
    cur.style.opacity = 1; clearTimeout(hideT); hideT = setTimeout(function () { cur.style.opacity = 0; }, 4000);
  };
  api.scroll = function (x, y, dy) {
    var e = document.elementFromPoint(x, y);
    while (e && e !== document.body && e !== document.documentElement) {
      if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { var b = e.scrollTop; e.scrollTop += dy; if (e.scrollTop !== b) return; }
      e = e.parentElement;
    }
    window.scrollBy(0, dy);
  };
  function typing(e) { return !!e && (e.isContentEditable || e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|image|reset|file|range|color)$/.test(e.type)); }
  window.addEventListener('focusin', function (e) { tell({ t: 'focus', v: typing(e.target) }); }, true);
  window.addEventListener('focusout', function () { tell({ t: 'focus', v: false }); }, true);

  // ---------- TV kumandası ----------
  var arrows = { 37: [-1, 0], 38: [0, -1], 39: [1, 0], 40: [0, 1] }, keys = { 415: 'play', 19: 'pause', 10252: 'toggle', 413: 'pause', 412: '-10', 417: '10' }, run = 0;
  window.addEventListener('keydown', function (ev) {
    var k = ev.keyCode, t = typing(document.activeElement), stop = true;
    if (arrows[k] && !(t && (k === 37 || k === 39))) {
      if (t) document.activeElement.blur();
      run = ev.repeat ? Math.min(run + 1, 14) : 0;
      tell({ t: 'arrow', x: arrows[k][0], y: arrows[k][1], n: 14 + run * 5 });
    } else if (k === 13 && !t) { if (!ev.repeat) tell({ t: 'ok' }); }
    else if (k === 10009) tell({ t: 'back' });
    else if (k === 404) tell({ t: 'home' });
    else if (k === 405) tell({ t: 'pair' });
    else if (keys[k]) tell({ t: 'media', a: keys[k] });
    else stop = false;
    if (stop) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);
  api.exit = function () { try { tizen.application.getCurrentApplication().exit(); } catch (e) {} };

  // ---------- Video ----------
  function film() {
    var best = null, size = 0;
    each(all('video'), function (v) {
      if (v.loop && v.muted) return;
      var r = v.getBoundingClientRect(), s = r.width * r.height + (v.duration > 125 ? 1e7 : 0);
      if (r.width >= 200 && s > size) { size = s; best = v; }
    });
    return best;
  }
  api.media = function (a) {
    var v = film(), p;
    // Kaynağı henüz olmayan video oynatılamaz; oynatıcının kendi düğmesine dokunmak gerekir.
    if (!v || !v.readyState && !v.currentSrc && !v.getAttribute('src')) return false;
    if (a === 'toggle') a = v.paused ? 'play' : 'pause';
    if (fillT) fillEnd(v, false);
    if (a === 'play') { p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else if (a === 'pause') v.pause();
    else if (a === 'mute') v.muted = !v.muted;
    else if (a[0] === '@') v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 1, Number(a.slice(1))));
    else if (a[0] === 'x') v.playbackRate = Number(a.slice(1));
    else if (a[0] === 'v') { v.muted = false; v.volume = Math.max(0, Math.min(1, v.volume + (a === 'v+' ? 0.1 : -0.1))); }
    else v.currentTime = Math.max(0, v.currentTime + Number(a));
    return true;
  };
  function jw() { try { var p = window.jwplayer && window.jwplayer(); return p && p.getCaptionsList && p.getCaptionsList().length > 1 ? p : null; } catch (e) { return null; } }
  function tracks(v) { return [].filter.call(v.textTracks, function (t) { return /subtitles|captions/.test(t.kind); }); }
  var sayT = null, beat = null, levels = [], lastF = null;
  function ahead(v) {
    for (var i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.5 && v.buffered.end(i) > v.currentTime) return v.buffered.end(i) - v.currentTime;
    return 0;
  }
  // ---------- Donma: dur-kalk yerine bir kez durup biriktir ----------
  // İkinci takılmada film durur; yeterince video inince ya da inme durunca kendiliğinden sürer. Oynat'a basmak beklemeyi keser.
  var stalls = [], want = 0, fillT = null, slow = '', goal = 25;
  function fillEnd(v, play) { clearInterval(fillT); fillT = null; want = 0; if (play) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
  function fill(v) {
    var best = ahead(v), still = 0, from = best, n = 0; want = goal; goal = Math.min(60, goal + 15);
    v.pause();
    fillT = setInterval(function () {
      if (!v.isConnected || v.error) return fillEnd(v, false);
      if (!v.paused) return fillEnd(v, false);
      var a = ahead(v), left = v.duration - v.currentTime;
      if (++n >= 10) slow = (a - from) / n < 0.9 ? 'yetmez' : 'net';
      if (a > best + 0.3) { best = a; still = 0; } else still++;
      if (a >= want || a >= left - 1 || a > 4 && still >= 12 || still >= 45) fillEnd(v, true);
      say();
    }, 1000);
  }
  document.addEventListener('waiting', function (e) {
    var v = e.target, now = Date.now();
    if (raw || tube || v.tagName !== 'VIDEO' || v !== film() || v.seeking || v.currentTime < 1 || !(v.duration > 125) || fillT) return;
    if (ahead(v) > 3) { slow = 'tv'; return; }
    stalls = stalls.filter(function (t) { return now - t < 120000; }); stalls.push(now);
    if (stalls.length < 2) return;
    slow = 'net'; stalls = []; fill(v);
  }, true);
  function say() {
    clearTimeout(sayT); sayT = null;
    var v = film();
    if (!v || !(v.duration > 125 || v.duration === Infinity || v.error)) return;
    var p = jw(), on = -1, subs, q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : { totalVideoFrames: v.webkitDecodedFrameCount || 0, droppedVideoFrames: v.webkitDroppedFrameCount || 0 };
    if (p) { subs = p.getCaptionsList().slice(1).map(function (c) { return c.label || 'Altyazı'; }); on = p.getCurrentCaptions() - 1; }
    else subs = tracks(v).map(function (t, i) { if (t.mode === 'showing') on = i; return t.label || t.language || 'Altyazı ' + (i + 1); });
    var f = { n: q.totalVideoFrames, d: q.droppedVideoFrames }, drop = lastF && f.n > lastF.n ? Math.round(100 * (f.d - lastF.d) / (f.n - lastF.n)) : 0; lastF = f;
    tell({ t: 'v', c: Math.round(v.currentTime * 10) / 10, d: v.duration === Infinity ? 0 : Math.round(v.duration || 0), p: v.paused, w: v.readyState < 3 && !v.paused, r: v.playbackRate, a: Math.round(ahead(v)), fill: want, slow: slow, h: v.videoHeight, drop: drop, e: v.error ? v.error.code : 0, subs: subs.slice(0, 30), on: on, lv: levels });
    clearTimeout(beat); if (!v.paused) beat = setTimeout(say, 5000);
  }
  ['play', 'playing', 'pause', 'waiting', 'seeked', 'durationchange', 'ratechange', 'error'].forEach(function (n) {
    document.addEventListener(n, function (e) { if (e.target.tagName === 'VIDEO' && !sayT) sayT = setTimeout(say, 250); }, true);
  });
  var subStyle = null;
  function dress() {
    if (cfg.sub === 100 && !subStyle || !document.documentElement) return;
    if (!subStyle) subStyle = document.createElement('style');
    if (!subStyle.parentNode) document.documentElement.appendChild(subStyle);
    subStyle.textContent = '::cue{font-size:' + cfg.sub + '%!important}.jw-text-track-cue,.vjs-text-track-cue>div,.plyr__caption,.art-subtitle{zoom:' + cfg.sub / 100 + '!important}';
  }
  document.addEventListener('playing', dress, true);
  api.sub = function (o) {
    if (o.size) { cfg.sub = o.size; dress(); }
    var v = film(), p = jw();
    if (v && o.on !== undefined) { if (p) p.setCurrentCaptions(o.on + 1); else tracks(v).forEach(function (t, i) { t.mode = i === o.on ? 'showing' : 'disabled'; }); setTimeout(say, 200); }
  };

  // ---------- Kalite: oynatıcının aldığı listeden seçilenin üstü çıkarılır ----------
  var cap = cfg.free ? 1e5 : Number(cfg.q) || 720;
  function trim(s) {
    if (typeof s !== 'string' || s.slice(0, 7) !== '#EXTM3U' || s.indexOf('#EXT-X-STREAM-INF') < 0) return s;
    var L = s.split('\n'), out = [], hs = [], i;
    s.replace(/#EXT-X-STREAM-INF[^\n]*RESOLUTION=\d+x(\d+)/g, function (a, h) { if (hs.indexOf(+h) < 0) hs.push(+h); return a; });
    if (hs.length < 2) return s;
    hs.sort(function (a, b) { return b - a; }); levels = hs;
    // Geniş ekran filmlerde 1080p, 1920x800 yazılabilir; sınır buna göre biraz esnek.
    var max = hs.filter(function (h) { return h <= cap; })[0] || hs[hs.length - 1];
    for (i = 0; i < L.length; i++) {
      var m = L[i].indexOf('#EXT-X-STREAM-INF') === 0 && /RESOLUTION=\d+x(\d+)/.exec(L[i]);
      if (m && Number(m[1]) > max) { i++; while (i < L.length && (!L[i].trim() || L[i][0] === '#')) i++; continue; }
      out.push(L[i]);
    }
    return out.join('\n');
  }
  if (!isHome && !tube) {
    ['response', 'responseText'].forEach(function (n) {
      var d = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, n);
      if (d && d.get) Object.defineProperty(XMLHttpRequest.prototype, n, { configurable: true, enumerable: true, get: function () { return trim(d.get.call(this)); } });
    });
    var rt = window.Response && Response.prototype.text;
    if (rt) Response.prototype.text = function () { return rt.call(this).then(trim); };
  }

  // ---------- Teşhis ----------
  api.why = function () {
    var o = [(top ? 'SAYFA ' : 'ÇERÇEVE ') + location.hostname + ' ' + document.readyState];
    each(all('video'), function (v) { if (o.length < 6) o.push('video ' + Math.round(v.getBoundingClientRect().width) + 'px ' + v.readyState + '/' + v.networkState + (v.paused ? ' duruyor ' : ' oynuyor ') + Math.round(v.currentTime) + '/' + Math.round(v.duration || 0) + (v.error ? ' HATA ' + v.error.code : '')); });
    // Son video parçalarının iniş süresi
    var seg = performance.getEntriesByType ? performance.getEntriesByType('resource').filter(function (r) { return /xmlhttprequest|fetch/.test(r.initiatorType) && r.duration > 50; }).slice(-6) : [];
    if (all('video').length && seg.length) o.push('PARÇA ' + seg.map(function (r) { return (r.duration / 1000).toFixed(1) + ' sn' + (r.transferSize ? '/' + Math.round(r.transferSize / 1024) + ' KB' : ''); }).join(', '));
    if (!top) return o.length > 1 ? o.join(' | ') : '';
    return new Promise(function (ok) {
      var a = performance.now(), prev = a, n = 0, worst = 0;
      (function step() {
        var t = performance.now(); worst = Math.max(worst, t - prev); prev = t; n++;
        if (t - a < 1500) return requestAnimationFrame(step);
        o.push('HIZ ' + Math.round(n / (t - a) * 1000) + ' kare/sn, takılma ' + Math.round(worst) + ' ms, öğe ' + all('*').length + (stage ? ', oynatıcı' : curtain ? ', perde' : ', sayfa')); ok(o.join(' | '));
      })();
      setTimeout(function () { ok(o.join(' | ') + ' | HIZ ölçülemedi'); }, 4000);
    });
  };

  // Bundan sonrası siteye müdahaledir; "olduğu gibi göster" seçiliyse hiçbiri yapılmaz.
  var stage = null, curtain = null;
  if (!raw) {
    // ---------- Reklam pencereleri ----------
    window.open = function () { tell({ t: 'popup' }); return null; };

    // ---------- Film öncesi reklam: sessiz oynar, "geç" düğmesi çıkınca basılır. Sarma ve hızlandırma yok. ----------
    var skipSay = /reklam[ıi]?\s*(geç|atla|kapat)|skip\s*(this\s*)?ad|^\s*(geç|atla|skip)\s*[»>›]*\s*$/i, adSay = /reklam|\badvert|\bad\s*(\d|will|ends)|sponsor/i, adT = null;
    var adOf = function (v) {
      if (!(v.duration > 3 && v.duration <= 125) || v.loop) return null;
      var b = v, i = 0, hit = false, skip = null, r = v.getBoundingClientRect();
      while (b.parentElement && b.parentElement !== document.body && i++ < 5) { var q = b.parentElement.getBoundingClientRect(); if (q.width * q.height > r.width * r.height * 1.6) break; b = b.parentElement; }
      each(all('button,a,div,span,p', b), function (e) {
        if (e.children.length > 3) return;
        var t = e.textContent.trim();
        if (!t || t.length > 70 || !e.offsetWidth || e.offsetHeight > 200) return;
        if (skipSay.test(t)) { skip = e; hit = true; } else if (adSay.test(t)) hit = true;
      });
      return hit ? { skip: skip } : null;
    };
    if (!tube) document.addEventListener('playing', function (e) {
      var v = e.target, loud, n = 0;
      if (v.tagName !== 'VIDEO' || adT || !adOf(v)) return;
      loud = !v.muted; v.muted = true; tell({ t: 'ad', v: true });
      adT = setInterval(function () {
        var a = v.isConnected && !v.ended && adOf(v);
        if (a && ++n < 260) { if (a.skip && !a.skip.disabled) a.skip.click(); return; }
        clearInterval(adT); adT = null; if (loud) v.muted = false; tell({ t: 'ad', v: false });
      }, 500);
    }, true);
  }
  if (!top || isHome) { if (isHome) document.addEventListener('DOMContentLoaded', function () { tell({ t: 'ready', title: '', w: innerWidth, h: innerHeight }); }); return; }

  // ---------- Bağlantı listesi (telefonda gösterilir) ----------
  var spam = /bahis|casino|kumar|rulet|(deneme|ho[şs]\s?geldin|yat[ıi]r[ıi]m|kay[ıi]p)\s*bonus|(^|[^a-z])(?!alphabet|tibet)[a-z]{2,}bet([^a-z]|$)/i;
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function abs(u) { try { var x = new URL(u, document.baseURI); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }
  function picOf(i) {
    if (!i) return '';
    var u = i.getAttribute('data-src') || i.getAttribute('data-original') || i.getAttribute('data-lazy-src') || i.currentSrc || i.getAttribute('src') || (i.getAttribute('srcset') || i.getAttribute('data-srcset') || '').trim().split(/\s/)[0];
    return u && u.slice(0, 5) !== 'data:' ? abs(u) : '';
  }
  function words(a) {
    var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null, false), out = [], n;
    while (out.length < 6 && (n = w.nextNode())) { var t = clean(n.nodeValue); if (t && !/^(STYLE|SCRIPT|NOSCRIPT)$/.test(n.parentNode.tagName) && out.indexOf(t) < 0) out.push(t); }
    return out;
  }
  // D: bağlantıları okunan belge, HERE: adresi. Yalnızca metin olarak alınan sayfalarda ekrandakinden farklıdır.
  var D = document, HERE = '';
  function at() { return HERE || location.href.split('#')[0]; }
  function list() {
    var by = {}, items = [], head = '', here = at(), own = location.hostname;
    each(all('h1,h2,h3,a[href]', D), function (a) {
      if (a.tagName !== 'A') { if (!a.closest('a') && !a.querySelector('a')) head = clean(a.textContent).slice(0, 60); return; }
      if (items.length >= 500 || !/^https?:$/.test(a.protocol)) return;
      var u = a.href.split('#')[0], i = a.querySelector('img'), p = a, n = 0, card = a;
      if (u === here || u.length > 1500) return;
      while (n++ < 2 && (p = p.parentElement) && p !== D.body) {
        if ([].some.call(all('a[href]', p), function (x) { return x.href.split('#')[0] !== u; })) break;
        card = p; i = i || p.querySelector('img');
      }
      var w = words(card), t = clean(a.getAttribute('title')) || clean(i && i.alt) || w[0] || '', sub = w.filter(function (x) { return t.toLowerCase().indexOf(x.toLowerCase()) < 0 && !/^\d{1,2}$|^(detay|izle|hemen izle|devam)$/i.test(x); }).join(' · ');
      if (spam.test((a.href + ' ' + t + ' ' + sub).replace(own, '').replace(/İ/g, 'i')) && a.hostname !== own || /(deneme|ho[şs]\s?geldin)\s*bonus/i.test(t + sub)) return;
      var pic = picOf(i), o = by[u];
      if (o) { if (!o.i) o.i = pic; if (!o.t) o.t = t.slice(0, 120); if (!o.s && sub) o.s = sub.slice(0, 100); return; }
      o = by[u] = { u: u, t: t.slice(0, 120), s: sub.slice(0, 100), i: pic, h: head }; items.push(o);
    });
    items = items.filter(function (o) { return o.t; });
    return { items: items, find: !!box(), next: !!nextEl() };
  }
  api.list = function () { return str(list()); };
  function box() {
    return [].filter.call(all('input', D), function (i) { return /^(search|text)$/.test(i.type) && (i.type === 'search' || /^(q|s|search|query|ara|arama|kelime|keyword)$/i.test(i.name || i.id) || /\bara\b|arama|search/i.test(i.placeholder)); })[0] || null;
  }
  api.find = function (t) {
    var i = box();
    if (!i) return false;
    var set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    i.focus(); set.call(i, t);
    i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true }));
    ['keydown', 'keyup'].forEach(function (n) { var e = new KeyboardEvent(n, { key: 'Enter', bubbles: true, cancelable: true }); try { Object.defineProperty(e, 'keyCode', { value: 13 }); } catch (x) {} i.dispatchEvent(e); });
    var f = i.form, b = f && f.querySelector('button:not([type=button]),input[type=submit]');
    if (b) b.click(); else if (f) f.submit();
    return true;
  };
  function nextEl() {
    var here = at(), links = [].slice.call(all('a[href]', D)), hit = null, m = /^(.*(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode|ep)[-_\/=]?)(\d+)(.*)$/i.exec(here) || /^(.*[-_\/])(\d+)([-_.]?(?:b(?:o|ö|%C3%B6)l(?:u|ü|%C3%BC)m|episode).*)$/i.exec(here);
    if (m) { var n = String(+m[2] + 1); while (n.length < m[2].length) n = '0' + n; var want = (m[1] + n + m[3]).replace(/\/$/, ''); hit = links.filter(function (a) { return a.href.split('#')[0].replace(/\/$/, '') === want; })[0]; }
    return hit || links.filter(function (a) { var t = clean(a.textContent + ' ' + a.title); return a.hostname === location.hostname && t.length < 90 && a.href.split('#')[0] !== here && /sonraki\s*b[öo]l[üu]m|next\s*episode/i.test(t); })[0] || null;
  }
  api.next = function () { var e = nextEl(); if (e) location.href = e.href; return !!e; };


  // ---------- Metin olarak okuma: sayfa açılmaz, resmi, reklamı ve betiği hiç yüklenmez ----------
  function playable() {
    if (/^https?:\/\/[^\/]+\/?$/.test(HERE)) return false;
    var box = '[id*="player" i],[class*="player" i],[id*="oynat" i],[class*="oynat" i],[class*="embed" i],[id*="embed" i]';
    return [].some.call(all('video,iframe', D), function (e) {
      if (e.tagName === 'VIDEO') return !e.hasAttribute('loop');
      var u = e.getAttribute('src') || e.getAttribute('data-src') || e.getAttribute('data-lazy-src') || '';
      return !/youtu|google|facebook|disqus|twitter/i.test(u) && !spam.test(u) && (e.hasAttribute('allowfullscreen') || /player|embed|oynat|video|play/i.test(u) || !!e.closest(box));
    }) || /b(o|ö|%C3%B6)l(u|ü|%C3%BC)m|episode|film|movie|watch/i.test(HERE.replace(/^https?:\/\/[^\/]+/, '')) && [].some.call(all(box, D), function (e) { return !/^(A|BUTTON|I|SPAN|SVG|LI|LINK|SCRIPT)$/i.test(e.tagName) && !e.querySelector('a[href] img'); });
  }
  function form() {
    var i = box(), f = i && i.form;
    if (!f || !i.name || (f.getAttribute('method') || 'get').toLowerCase() !== 'get') return null;
    var a = f.getAttribute('action'), q = [];
    if (/^\s*(#|javascript:)/i.test(a || '')) return null;
    each(all('input[type=hidden][name]', f), function (h) { q.push(encodeURIComponent(h.name) + '=' + encodeURIComponent(h.value)); });
    q.push(encodeURIComponent(i.name) + '=');
    return new URL(a || HERE, HERE).href.replace(/[?#].*$/, '') + '?' + q.join('&');
  }
  api.read = function (u, from) {
    var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, 15000), end, code;
    var opt = { credentials: 'include', headers: { Accept: 'text/html,application/xhtml+xml' } };
    if (stop) opt.signal = stop.signal;
    if (from) opt.referrer = from;
    return fetch(u, opt).then(function (r) {
      end = r.url || u; code = r.status;
      if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) throw new Error('durum ' + code);
      var c = /charset=["']?([\w-]+)/i.exec(r.headers.get('content-type')) || [0, 'utf-8'];
      return r.arrayBuffer().then(function (b) { return new TextDecoder(c[1]).decode(b); });
    }).then(function (s) {
      clearTimeout(t);
      var d = new DOMParser().parseFromString(s, 'text/html');
      if (!d.querySelector('base[href]')) { var b = d.createElement('base'); b.href = end; d.head.insertBefore(b, d.head.firstChild); }
      D = d; HERE = end.split('#')[0];
      try { return str({ u: HERE, title: clean(d.title), play: playable(), form: form(), list: list() }); } finally { D = document; HERE = ''; }
    }).catch(function (e) { clearTimeout(t); return str({ code: code || 0, err: String(e && e.message).slice(0, 100) }); });
  };
  // Bekleme ekranı. Yükleme gövde oluşunca kesilir; daha erken kesilirse tarayıcı sayfayı hiç çizmiyor.
  if (location.pathname === '/robots.txt' && !raw) {
    var name = '', still = false, wait = [], read = api.read, eye = new MutationObserver(function () { if (document.body) { eye.disconnect(); window.stop(); still = true; api.card(name); wait.splice(0).forEach(function (f) { f(); }); } });
    // Durdurma, süren okumayı da keseceği için okuma ondan sonra başlar
    api.read = function (u, from) { return new Promise(function (ok) { if (still) ok(); else wait.push(ok); }).then(function () { return read(u, from); }); };
    api.card = function (t) {
      name = t;
      if (!still) return;
      document.body.textContent = ''; document.body.style.cssText = 'margin:0;background:#0b0b0d'; document.body.appendChild(draw(t));
    };
    eye.observe(document, { childList: true, subtree: true });
    return;
  }
  function ready() { tell({ t: 'ready', title: document.title, w: innerWidth, h: innerHeight }); }
  document.addEventListener('DOMContentLoaded', function () { ready(); setTimeout(ready, 2500); });
  window.addEventListener('load', ready);
  if (raw) return;

  // ---------- Sahne: sayfada yalnızca oynatıcı kalır ----------
  var css = document.createElement('style');
  // Kural çocuk seçicisiyle çalışır: sonradan eklenen reklamlar da hiçbir tarama olmadan çizilmez.
  css.textContent = '[data-tva]>:not([data-tva]):not([data-tvs]){display:none!important}' +
    'html[data-tvf],[data-tva]{overflow:hidden!important;background:#000!important;transform:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important;opacity:1!important;animation:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;visibility:visible!important}' +
    '[data-tvs]{position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;min-width:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;transform:none!important;z-index:2147483000!important;background:#000!important;display:block!important}' +
    '[data-tvp]{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;transform:none!important}' +
    // Perde: sayfa yerinde durur ama hiçbir şeyi çizilmez
    'html[data-tvc] body,html[data-tvc] body *{visibility:hidden!important;animation:none!important;transition:none!important}html[data-tvc]{background:#000!important;overflow:hidden!important}';
  function big(e, w) { var r = e.getBoundingClientRect(); return r.width >= (w || 400) && r.height >= 200 && r.width / r.height > 1.1 && r.width / r.height < 2.9 ? r.width * r.height : 0; }
  function media(r) {
    var best = null, size = 0;
    each(all('video,iframe', r), function (e) {
      if (e.tagName === 'VIDEO' && e.loop && e.muted && !e.controls) return;
      if (e.tagName === 'IFRAME' && spam.test(e.src.replace(location.hostname, ''))) return;
      var s = big(e, 300); if (s > size) { size = s; best = e; }
    });
    return best;
  }
  function mark(name, on) { each(all('[' + name + ']'), function (e) { if (on.indexOf(e) < 0) e.removeAttribute(name); }); on.forEach(function (e) { if (!e.hasAttribute(name)) e.setAttribute(name, ''); }); }
  // Yalnızca dönen afiş videoları durdurulur; çerçevelere dokunulmaz, film reklamdan sonra onlardan birinde açılabilir.
  function quiet(e) {
    if (e.tagName === 'IFRAME' || cfg.free || !(e.loop || e.muted && e.autoplay)) return;
    try { e.pause(); each(all('source', e), function (s) { s.parentNode.removeChild(s); }); e.removeAttribute('src'); e.load(); } catch (x) {}
  }
  function inner() {
    // Sahnedeki asıl görüntüyü (önce reklam videosu, sonra film çerçevesi) tüm ekrana yay
    var m = media(stage), path = [];
    if (!m || m === stage) return;
    while (m && m !== stage) { path.push(m); m = m.parentElement; }
    mark('data-tvp', path);
  }
  function setStage() {
    var m = media(document), box = null, size = 0;
    if (m && !big(m)) m = null;
    if (!m) each(all('[id*="player" i],[class*="player" i],[id*="oynat" i]'), function (e) { var s = big(e); if (s > size && !e.querySelector('a[href] img')) { size = s; box = e; } });
    var e = m || box;
    if (!e) return false;
    var a = e.getBoundingClientRect(), p, up = [];
    while (e.parentElement && e.parentElement !== document.body) { var r = e.parentElement.getBoundingClientRect(); if (r.width * r.height > a.width * a.height * 1.35) break; e = e.parentElement; }
    for (p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) up.push(p);
    if (!up.length) return false;
    drop(); stage = e;
    mark('data-tva', up); mark('data-tvs', [e]); document.documentElement.setAttribute('data-tvf', '');
    each(all('video,iframe'), function (x) { if (!e.contains(x)) quiet(x); });
    inner(); tell({ t: 'stage', v: true });
    return true;
  }
  function drop() { ['data-tva', 'data-tvs', 'data-tvp'].forEach(function (n) { mark(n, []); }); document.documentElement.removeAttribute('data-tvf'); stage = null; api.bare(); }
  function draw(name) {
    var n = document.createElement('div'), t = document.createElement('div'), s = document.createElement('div');
    n.style.cssText = 'all:initial;position:fixed;left:0;top:0;width:100vw;height:100vh;background:#0b0b0d;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:sans-serif;color:#fff;visibility:visible';
    t.style.cssText = 'font-size:44px;font-weight:700;margin:0 80px 18px;text-align:center'; s.style.cssText = 'font-size:26px;color:#a9a9b2';
    t.textContent = (name === undefined ? document.title : name).slice(0, 80); s.textContent = 'Telefondan seçin. Sayfayı görmek için kumandada bir ok tuşuna basın.';
    n.appendChild(t); n.appendChild(s); return n;
  }
  // Sayfanın kendisini göster
  api.bare = function () { document.documentElement.removeAttribute('data-tvc'); if (curtain) { curtain.remove(); curtain = null; } };
  api.show = function () { shown = true; if (stage) drop(); api.bare(); tell({ t: 'stage', v: false }); };
  api.simple = function () { shown = false; tries = 0; look(); };
  var shown = false, tries = 0, lookT = null, empty = 0;
  function look() {
    clearTimeout(lookT);
    if (shown) return;
    if (stage) {
      if (!stage.isConnected) { drop(); tries = 0; tell({ t: 'stage', v: false }); }
      else {
        inner();
        // Sahnede görüntü kalmadıysa film sayfanın başka yerinde açılmış olabilir: gizlemeyi kaldırıp yeniden ara.
        if (media(stage)) empty = 0;
        else if (++empty >= 3 && empty % 3 === 0 && empty < 60 && [].some.call(all('video,iframe'), function (x) { return !stage.contains(x) && !(x.loop && x.muted); })) { var old = stage; drop(); if (!setStage()) tell({ t: 'stage', v: false }); else if (stage !== old) empty = 0; }
      }
    } else if (!setStage() && !curtain && cfg.phone && all('a[href] img').length >= 6) {
      document.documentElement.setAttribute('data-tvc', ''); curtain = draw(); document.documentElement.appendChild(curtain);
      each(all('video'), quiet);
    }
    // Yalnız başlangıçta sık bakılır; sahne kurulunca birkaç kez daha yerleşim düzeltilir, sonra seyrek.
    tries++;
    if (stage || tries < 25) lookT = setTimeout(look, tries < 25 || empty && empty < 60 ? 1000 : 4000);
  }
  document.addEventListener('DOMContentLoaded', function () { document.head.appendChild(css); look(); });
};

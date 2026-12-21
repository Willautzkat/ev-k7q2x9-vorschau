/* 04 Wahrnehmung: der Weg bis zur Entscheidung, als Szene.
   Ein Kunde (matte Kapsel) geht in fünf Stationen auf eq-valent (Glas-Kapsel) zu. Die Szene ist in
   Blender gerendert (werkstatt-blender-figuren.md, szene.py): 41 Bilder, alle 10 Bilder eine Station.
   Beim Scrollen bleibt die Platte stehen und dieses Skript blättert die Bilder durch. Zwischen zwei
   Bildern wird weich überblendet. Der Satz der Station steht als Sprechblase über dem Kopf des
   Kunden (Kopflage je Bild aus szene.json), die Erklärung steht darunter.

   Regeln der Seite: Die Bilder laden erst kurz vor dem Abschnitt, Maße werden nur bei Größenänderung
   gemessen, gezeichnet wird nur, solange der Abschnitt sichtbar ist und sich etwas ändert. Bewegung
   der Sprechblase nur über transform und opacity. Bei „weniger Bewegung" und ohne JavaScript steht
   das Schlussbild mit der Liste der fünf Stationen da. */
(function () {
  'use strict';
  var sec = document.getElementById('wahrnehmung'),
      track = document.getElementById('pertrack'),
      stage = document.getElementById('perstage'),
      scene = document.getElementById('perscene'),
      cv = document.getElementById('percv');
  if (!sec || !track || !stage || !cv || !cv.getContext) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var bub = document.getElementById('perbub'), bn = bub.querySelector('.per__bn'), bq = bub.querySelector('.per__bq'),
      ux = document.getElementById('perux'), stepsBox = document.getElementById('persteps'),
      poster = stage.querySelector('.per__poster'),
      items = [].slice.call(sec.querySelectorAll('.per__it'));
  var S = items.map(function (li, i) {
    return { n: ('0' + (i + 1)), t: li.getAttribute('data-t'), q: li.getAttribute('data-q'),
             x: li.querySelector('.per__x').textContent };
  });

  var MQ = matchMedia('(max-width:40rem)'), MOB = MQ.matches;   /* Handy: Sprechblase unter dem Bild */
  var BASE = 'assets/szene/' + (MOB ? 'm' : 'd') + '/';
  var N = 41, STEP = 10, IW = 1400, IH = 760;

  sec.classList.add('per--live');
  poster.src = BASE + 'f000.webp';
  var steps = S.map(function (s) {
    var d = document.createElement('span'); d.className = 'per__step';
    d.innerHTML = s.n + '<i>' + s.t + '</i>'; stepsBox.appendChild(d); return d;
  });

  var ctx = cv.getContext('2d'), imgs = new Array(N), loaded = 0, meta = null, started = false;
  var cw = 0, ch = 0, dpr = 1, dw = 0, dh = 0, dx = 0, dy = 0;
  var tTop = 0, tLen = 1, vh = innerHeight, bw = 0, bh = 0;

  function load() {
    if (started) return; started = true;
    fetch('assets/szene/szene.json').then(function (r) { return r.json(); }).then(function (j) { meta = j; dirty = true; }).catch(function () {});
    for (var i = 0; i < N; i++) (function (i) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () {
        imgs[i] = im; loaded++;
        if (i === 0 || loaded === N) { dirty = true; kick(); }
      };
      im.src = BASE + 'f' + ('00' + i).slice(-3) + '.webp';
    })(i);
  }

  function measure() {
    var r = stage.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.round(r.width); ch = Math.round(r.height);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    var sc = Math.max(cw / IW, ch / IH);
    dw = IW * sc; dh = IH * sc; dx = (cw - dw) / 2; dy = (ch - dh) / 2;
    var tr = track.getBoundingClientRect();
    tTop = tr.top + window.scrollY; vh = innerHeight; tLen = Math.max(1, tr.height - vh);
    bw = bub.offsetWidth; bh = bub.offsetHeight;
    dirty = true;
  }

  function img(i) { return imgs[Math.max(0, Math.min(N - 1, i))]; }
  function nearest(i) { // nächstes schon geladenes Bild, damit beim Laden nichts leer bleibt
    for (var k = 0; k < N; k++) { if (img(i - k)) return img(i - k); if (img(i + k)) return img(i + k); }
    return null;
  }

  var cur = 0, shown = -1, station = -1, dirty = true, on = false, raf = 0;
  function draw() {
    var i = Math.floor(cur), a = cur - i, A = img(i) || nearest(i);
    if (!A) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.drawImage(A, dx, dy, dw, dh);
    var B = img(i + 1);
    if (a > 0.02 && B) { ctx.globalAlpha = a; ctx.drawImage(B, dx, dy, dw, dh); ctx.globalAlpha = 1; }
    if (!stage.classList.contains('is-live')) stage.classList.add('is-live');
    return true;
  }

  function bubble() {
    var s = Math.max(0, Math.min(S.length - 1, Math.round(cur / STEP))),
        dist = Math.abs(cur - s * STEP),
        op = Math.max(0, Math.min(1, 1 - (dist - 1.2) / 2.4));
    if (s !== station && op < 0.05 || station < 0) {
      station = s;
      bn.textContent = S[s].n + ' · ' + S[s].t; bq.textContent = S[s].q; ux.textContent = S[s].x;
      bw = bub.offsetWidth; bh = bub.offsetHeight;
    }
    var o = s === station ? op : 0;
    if (meta && meta.kunde && !MQ.matches) {
      var f = Math.max(0, Math.min(N - 1, Math.round(cur))), k = meta.kunde[f];
      var px = dx + k[0] * dw, py = dy + k[1] * dh;
      /* Ab der Bildmitte steht der Kunde nah bei eq-valent: dann sitzt die Blase links von seinem Kopf,
         damit nie der Eindruck entsteht, eq-valent würde den Satz sagen. */
      var left = px > cw * 0.5;
      bub.classList.toggle('is-left', left);
      var x = left ? px - bw - 4 : px + 4;
      x = Math.max(12, Math.min(cw - bw - 12, x));
      var y = Math.max(12, py - bh - 18);
      bub.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    bub.style.opacity = o.toFixed(3);
    ux.style.opacity = o.toFixed(3);
    var lit = Math.floor((cur + 2) / STEP);
    steps.forEach(function (d, k) { d.classList.toggle('is-on', k <= lit); });
  }

  function tick() {
    raf = 0;
    if (!on) return;
    var p = (window.scrollY - tTop) / tLen; p = p < 0 ? 0 : p > 1 ? 1 : p;
    var target = p * (N - 1), d = target - cur;
    cur = Math.abs(d) < 0.01 ? target : cur + d * 0.2;
    if (dirty || Math.abs(cur - shown) > 0.004) {
      if (draw()) { shown = cur; dirty = false; }
      bubble();
    }
    if (Math.abs(target - cur) > 0.004 || dirty) kick();
  }
  function kick() { if (on && !raf) raf = requestAnimationFrame(tick); }

  if (window.ResizeObserver) new ResizeObserver(function () { measure(); kick(); }).observe(stage);
  addEventListener('resize', function () { measure(); kick(); });
  addEventListener('scroll', kick, { passive: true });
  addEventListener('load', function () { measure(); kick(); });

  new IntersectionObserver(function (es) { if (es[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(track);
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
    if (on) { measure(); kick(); }
  }).observe(track);
  measure();
  bubble();
})();

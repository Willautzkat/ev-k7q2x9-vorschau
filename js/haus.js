/* Haus in Ebenen auf der Startseite (Abschnitt 04 Leistungen, Sonntags-Version).
   Je Bauzustand ein scharfes gerendertes Bild, je Bauteil ein freigestellter Ausschnitt, der sich per transform absenkt.
   Am Desktop bleibt die Bühne stehen und folgt der Zeile in der Bildmitte, auf schmalen Geräten baut sich das Haus
   einmal ganz auf, sobald es im Bild ist. Dieselbe Technik wie früher auf der Unterseite Leistungen (js/sub.js). */
(function () {
  'use strict';
  var el = document.getElementById('haus');
  if (!el || !('IntersectionObserver' in window)) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var g = JSON.parse(el.getAttribute('data-geo')), n = g.parts.length;
  var f = el.querySelectorAll('.bau__f'), p = el.querySelectorAll('.bau__p');
  var fa = f[0].firstChild, fb = f[1], fbi = f[1].firstChild, pa = p[0], pb = p[1];
  var cur = 0, target = 0, speed = 1.5, kNow = -1, run = false, last = 0;
  function frame(img, k) { img.style.transform = 'translate(' + (-(k % 4) * 25) + '%,' + (-Math.floor(k / 4) * 50) + '%)'; }
  function part(box, e) {
    if (e < 0 || e >= n) { box.style.visibility = 'hidden'; return; }
    var a = g.parts[e], s = box.style, i = box.firstChild.style;
    s.visibility = ''; s.left = a[0] * 100 + '%'; s.top = a[1] * 100 + '%'; s.width = a[2] * 100 + '%'; s.height = a[3] * 100 + '%';
    i.width = 100 / a[2] * g.sw + '%'; i.height = 100 / a[3] * g.sh + '%'; i.transform = 'translateX(' + (-a[4] * 100) + '%)';
  }
  function draw() {
    var k = Math.floor(cur + 1e-4), t = cur - k;
    if (k >= n) { k = n; t = 0; }
    if (t < 0.004) t = 0;
    if (k !== kNow) {
      kNow = k;
      frame(fa, k); part(pa, k - 1);
      frame(fbi, Math.min(n, k + 1)); part(pb, k);
    }
    /* Höhe über dem Platz läuft weich aus (sanftes Aufsetzen). Der Schatten erscheint erst, wenn das Teil nah ist. */
    var z = (1 - t) * (1 - t), sh = t ? 1 - z / 0.3 : 0;
    sh = sh < 0 ? 0 : sh * sh;
    fb.style.opacity = sh.toFixed(3);
    if (k < n) {
      pb.style.opacity = t ? Math.min(1, t / 0.2).toFixed(3) : 0;
      pb.style.transform = 'translate3d(0,' + (-z * g.fly / g.parts[k][3] * 100).toFixed(3) + '%,0)';
    }
  }
  function tick(now) {
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016)), d = target - cur, step = speed * dt;   /* nie rückwärts: der Zeitstempel des ersten Bildes kann vor dem Start liegen */
    last = now;
    if (Math.abs(d) <= step) { cur = target; run = false; } else { cur += d > 0 ? step : -step; requestAnimationFrame(tick); }
    draw();
  }
  function to(v, slow) {
    if (target === v) return;
    target = v;
    /* ein Teil braucht rund 0,7 s; weite Sprünge laufen schneller, das ganze Haus am Stück in rund 3,5 s */
    speed = slow ? 2 : Math.max(1.45, Math.abs(v - cur) / 1.1);
    if (reduce) { cur = v; draw(); return; }
    if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); }
  }
  draw();

  var wide = window.matchMedia('(min-width:64.0625rem)');
  var chs = Array.prototype.slice.call(document.querySelectorAll('.haus__ch')), tops = [], vh = 0, cur0 = -2, queued = false, inView = false;
  /* Lage der Zeilen einmal messen (nach dem Laden und bei Größenänderung), beim Scrollen wird nur gerechnet */
  function measure() {
    var y = window.scrollY || window.pageYOffset;
    tops = chs.map(function (c) { return c.getBoundingClientRect().top + y; });
    vh = window.innerHeight; cur0 = -2; active();
  }
  function active() {
    queued = false;
    /* aktiv ist die unterste Zeile, deren Oberkante die Bildmitte schon erreicht hat */
    var mid = (window.scrollY || window.pageYOffset) + vh * 0.5, best = -1;
    for (var i = 0; i < tops.length; i++) if (tops[i] <= mid) best = i;
    if (best === cur0) return;
    cur0 = best;
    chs.forEach(function (c, i) { c.classList.toggle('is-on', i === best); });
    if (wide.matches) to(best + 1);
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(active); } }, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
  /* schmale Geräte: einmal ganz aufbauen, sobald die Bühne gut im Bild ist */
  new IntersectionObserver(function (es) {
    inView = es[0].isIntersecting;
    if (!wide.matches) { if (inView) to(n, true); else if (es[0].boundingClientRect.top > 0) to(0); }
  }, { threshold: 0.6 }).observe(el);
})();

/* eq-valent · Icons unter Glas
   Die Icons der Leistungen sind als 3D-Körper unter einer flachen Glasscheibe gerendert, in 13 Kippwinkeln (Bildstreifen).
   Beim Scrollen kippen sie leicht in Scrollrichtung und richten sich danach wieder auf.
   Zwei Ebenen zeigen zwei benachbarte Winkel und blenden ineinander. Bewegt werden nur transform und opacity. */
(function () {
  'use strict';
  var els = Array.prototype.slice.call(document.querySelectorAll('.gicon'));
  if (!els.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S = els.map(function (el) {
    var n = parseInt(el.getAttribute('data-spin'), 10) || 1;
    return { el: el, n: n, cur: (n - 1) / 2, k: -1, o: -1, on: false };
  });
  function draw(s) {
    var k = Math.floor(s.cur), o = s.cur - k;
    if (k >= s.n - 1) { k = s.n - 1; o = 0; }
    if (k !== s.k) { s.k = k; s.el.style.setProperty('--k', k); s.el.style.setProperty('--k2', Math.min(k + 1, s.n - 1)); }
    o = Math.round(o * 30) / 30;
    if (o !== s.o) { s.o = o; s.el.style.setProperty('--o', o); }
  }
  S.forEach(draw);
  if (reduce || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { S.forEach(function (s) { if (s.el === e.target) s.on = e.isIntersecting; }); });
  }, { rootMargin: '80px 0px' });
  S.forEach(function (s) { io.observe(s.el); });

  var target = 0, lastY = window.scrollY, lastT = 0, run = false, idle = 0;
  function tick() {
    var busy = false;
    for (var i = 0; i < S.length; i++) {
      var s = S[i];
      if (!s.on) continue;
      var tg = (s.n - 1) / 2 * (1 + target), d = tg - s.cur;
      if (Math.abs(d) < 0.01) s.cur = tg; else { s.cur += d * 0.12; busy = true; }
      draw(s);
    }
    if (busy || target !== 0) requestAnimationFrame(tick); else run = false;
  }
  function kick() { if (!run) { run = true; requestAnimationFrame(tick); } }
  window.addEventListener('scroll', function () {
    var y = window.scrollY, t = performance.now(), dt = Math.max(8, t - lastT);
    var v = (y - lastY) / dt;            /* Pixel je Millisekunde */
    lastY = y; lastT = t;
    target = Math.max(-1, Math.min(1, v / 1.4));
    clearTimeout(idle);
    idle = setTimeout(function () { target = 0; kick(); }, 90);
    kick();
  }, { passive: true });
})();

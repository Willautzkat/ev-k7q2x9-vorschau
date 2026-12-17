/* eq-valent · Icons mit eigener Bewegung (Brand-Check)
   Jedes Icon ist ein gerenderter Bildstreifen mit 14 Bildern: Haken zeichnet sich, Figur dreht sich, Tilde läuft als Welle.
   Gespielt wird beim Erscheinen und unter dem Zeiger. Bewegt wird nur transform (über --k) und opacity. */
(function () {
  'use strict';
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-aicon]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(el, hold) {
    if (el._run) return;
    var n = +el.getAttribute('data-n'), rest = +el.getAttribute('data-rest'), loop = el.hasAttribute('data-loop');
    if (reduce) { if (hold) el.classList.add('is-play'); return; }
    var t0 = 0, total = n * (loop ? 2 : 1);
    el._run = true; el.classList.add('is-play');
    function step(t) {
      if (!t0) t0 = t;
      var f = Math.floor((t - t0) / 62);
      if (f >= total - (loop ? 0 : 1) && !(loop && el._over && f < n * 12)) {
        el.style.setProperty('--k', loop ? 0 : n - 1); el._run = false;
        if (!hold) setTimeout(function () { if (!el._run) { el.classList.remove('is-play'); if (!loop) el.style.setProperty('--k', rest === n - 1 ? n - 1 : 0); } }, 420);
        return;
      }
      el.style.setProperty('--k', f % n); requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  window.evIcon = play;
  if (!els.length) return;
  els.forEach(function (el) {
    var host = el.closest('[data-aicon-host]') || el;
    host.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; el._over = true; play(el, el.hasAttribute('data-hold')); });
    host.addEventListener('pointerleave', function () { el._over = false; });
    if (el.hasAttribute('data-intro')) setTimeout(function () { play(el); }, 1100 + 320 * +el.getAttribute('data-intro'));
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); setTimeout(function () { play(e.target); }, 350 + 260 * (+e.target.getAttribute('data-view') || 0)); } });
    }, { threshold: 0.9 });
    els.forEach(function (el) { if (el.hasAttribute('data-view')) io.observe(el); });
  }
})();

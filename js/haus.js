/* Haus in Ebenen auf der Startseite (Abschnitt 04 Leistungen, Sonntags-Version).
   Je Bauzustand ein scharfes gerendertes Bild, je Bauteil ein freigestellter Ausschnitt, der sich per transform absenkt.
   Am Desktop bleibt die Bühne stehen, jedes Bauteil senkt sich genau so weit ab, wie seine Zeile gescrollt ist.
   Auf schmalen Geräten wächst das Haus, während die Bühne durchs Bild wandert. Dieselbe Technik wie früher auf der Unterseite Leistungen (js/sub.js). */
(function () {
  'use strict';
  var el = document.getElementById('haus');
  if (!el || !('IntersectionObserver' in window)) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var g = JSON.parse(el.getAttribute('data-geo')), n = g.parts.length;
  var f = el.querySelectorAll('.bau__f'), p = el.querySelectorAll('.bau__p');
  var fa = f[0].firstChild, fb = f[1], fbi = f[1].firstChild, pa = p[0], pb = p[1];
  /* Handy und Tablet: die halb so großen Bilder reichen (rund ein Drittel der Datenmenge, ein Viertel des Bildspeichers).
     Die Bilder laden ohnehin erst, wenn der Abschnitt näher kommt, hier wird nur vorher die Adresse getauscht. */
  if (window.matchMedia('(max-width:64rem)').matches) Array.prototype.forEach.call(el.querySelectorAll('img'), function (i) {
    var u = i.getAttribute('src'); if (u.indexOf('-klein') < 0) i.setAttribute('src', u.replace('.webp', '-klein.webp'));
  });
  var cur = 0, target = 0, kNow = -1, run = false, last = 0;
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
  /* Das Haus hängt direkt am Scrollen: Aus der Scroll-Lage ergibt sich, wie weit es gebaut ist (target, auch Bruchteile).
     cur folgt target fast sofort (rund ein Zwanzigstel Sekunde Nachlauf, damit einzelne Mausrad-Schritte nicht hart springen).
     Es läuft nichts mehr nach der Uhr ab: Wer schnell scrollt, sieht das Haus genauso schnell wachsen, wer zurückscrollt, sieht es abbauen. */
  function tick(now) {
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016)), d = target - cur;
    last = now;
    /* weite Sprünge (Menü, Scrollleiste) holen sofort auf, nur das letzte Stück gleitet */
    if (Math.abs(d) > 1.2) { cur = target - (d > 0 ? 1.2 : -1.2); d = target - cur; }
    if (Math.abs(d) < 0.002) { cur = target; run = false; } else { cur += d * (1 - Math.exp(-dt / 0.045)); requestAnimationFrame(tick); }
    draw();
  }
  function to(v) {
    if (target === v) return;
    target = v;
    if (reduce) { cur = v; draw(); return; }
    if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); }
  }
  draw();

  var wide = window.matchMedia('(min-width:64.0625rem)');
  var chs = Array.prototype.slice.call(document.querySelectorAll('.haus__ch')), tops = [], hs = [], stTop = 0, stH = 0, vh = 0, on = -2, queued = false;
  var LINE = 0.7, SPAN = 0.55;   /* Ein Teil startet, wenn die Oberkante seiner Zeile 70 % der Fensterhöhe erreicht, und sitzt nach 55 % der Zeilenhöhe */
  /* Lage der Zeilen und der Bühne einmal messen (nach dem Laden und bei Größenänderung), beim Scrollen wird nur gerechnet */
  function measure() {
    var y = window.scrollY || window.pageYOffset, r;
    tops = []; hs = [];
    chs.forEach(function (c) { r = c.getBoundingClientRect(); tops.push(r.top + y); hs.push(r.height || 1); });
    r = el.getBoundingClientRect(); stTop = r.top + y; stH = r.height || 1;
    vh = window.innerHeight; on = -2; yNow = y; sync();
  }
  var yNow = 0;   /* Scroll-Stand wird im Scroll-Ereignis gemerkt. Im Bild-Takt gelesen, zwingt er den Browser mitten im Bild zum Neuvermessen. */
  function sync() {
    queued = false;
    var y = yNow, v = 0, best = -1, i, p;
    if (wide.matches) {
      /* Desktop: jedes Bauteil gehört zu seiner Zeile */
      var line = y + vh * LINE;
      for (i = 0; i < tops.length; i++) {
        p = (line - tops[i]) / (hs[i] * SPAN);
        if (p <= 0) break;
        best = i; v = i + (p < 1 ? p : 1);
      }
    } else {
      /* Handy und Tablet: Die Bühne steht über den Zeilen. Das Haus wächst, während sie von unten bis über die Bildmitte wandert. */
      p = (y + vh * 0.92 - (stTop + stH * 0.35)) / (vh * 0.5);
      v = n * (p < 0 ? 0 : p > 1 ? 1 : p);
    }
    to(v);
    if (best !== on) { on = best; chs.forEach(function (c, k) { c.classList.toggle('is-on', k === best); }); }
  }
  window.addEventListener('scroll', function () { yNow = window.scrollY || window.pageYOffset; if (!queued) { queued = true; requestAnimationFrame(sync); } }, { passive: true });
  /* Die großen Haus-Bilder schon entpacken, wenn der Abschnitt noch anderthalb Fensterhöhen entfernt ist. Sonst ruckt es einmal beim Hineinscrollen. */
  var pre = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    pre.disconnect();
    Array.prototype.forEach.call(el.querySelectorAll('img'), function (i) { i.loading = 'eager'; if (i.decode) i.decode().catch(function () {}); });
  }, { rootMargin: '150% 0px' });
  pre.observe(el);
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

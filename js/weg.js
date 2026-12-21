/* 04 Wahrnehmung: der Weg bis zur Entscheidung.
   Eine helle Platte mit einer gefrästen Rille und fünf Mulden. Eine Glaskugel fährt
   einmal durch, sobald die Platte ins Bild kommt, hält an jeder Station kurz, und
   dahinter bleibt eine Spur in der Akzentfarbe. Ein Klick auf eine Station fährt dorthin.

   Die Lage der Mulden kommt aus dem CSS: Jede Station trägt einen unsichtbaren
   Platzhalter .per__dot. Das Skript misst sie und zieht die Rille hindurch, am Desktop
   waagerecht, am Handy senkrecht. (Fassung B, Sids Wahl vom 21.12.2026.)

   Regeln der Seite: Bewegung nur über transform (die Kugel) und das Abtragen der Spur,
   Maße werden nur bei Größenänderung gemessen, und es läuft nur, solange die Platte
   sichtbar ist. Bei „weniger Bewegung" steht alles sofort am Ziel. */
(function () {
  'use strict';
  var box = document.getElementById('perbox');
  if (!box) return;
  var svg = document.getElementById('persvg'),
      ball = document.getElementById('perball'),
      items = [].slice.call(box.querySelectorAll('.per__item')),
      dots = items.map(function (b) { return b.querySelector('.per__dot'); });
  if (!svg || !ball || items.length < 2 || dots.indexOf(null) > -1) return;

  var NS = 'http://www.w3.org/2000/svg';
  var N = items.length, W = 0, H = 0, L = 0, track = null, stops = [0];
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(t, a) { var e = document.createElementNS(NS, t), k; for (k in a) e.setAttribute(k, a[k]); return e; }

  function build(force) {
    var r = box.getBoundingClientRect();
    if (!r.width) return;
    var w = Math.round(r.width), h = Math.round(r.height);
    if (!force && w === W && h === H) return;
    W = w; H = h;
    /* Lage relativ zur Platte; die Einblende-Verschiebung wirkt auf Platte und Punkte gleich */
    var pts = dots.map(function (d) {
      var q = d.getBoundingClientRect();
      return [q.left + q.width / 2 - r.left, q.top + q.height / 2 - r.top];
    });
    var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.textContent = '';
    function line(o) {
      var a = { d: d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, k;
      for (k in o) a[k] = o[k];
      svg.appendChild(el('path', a));
    }
    /* Rille, Licht von links oben: innen oben Schatten, innen unten Lichtkante */
    line({ stroke: 'rgba(255,255,255,.62)', 'stroke-width': 13, transform: 'translate(.5,2.2)' });
    line({ stroke: 'rgba(var(--c-shadow),.6)', 'stroke-width': 13, transform: 'translate(-.5,-1.8)' });
    line({ stroke: 'var(--c-surface-deep)', 'stroke-width': 10 });
    line({ stroke: 'rgba(var(--c-shadow),.34)', 'stroke-width': 6, transform: 'translate(0,-1.4)' });
    /* Fünf Mulden, in denen die Kugel einrastet */
    pts.forEach(function (p) {
      svg.appendChild(el('circle', { cx: p[0], cy: p[1] + 1.4, r: 9, fill: 'rgba(255,255,255,.8)' }));
      svg.appendChild(el('circle', { cx: p[0], cy: p[1] - 1, r: 9, fill: 'rgba(var(--c-shadow),.6)' }));
      svg.appendChild(el('circle', { cx: p[0], cy: p[1], r: 7.6, fill: 'var(--c-surface-deep)' }));
    });
    /* Spur: schmaler als die Mulden, damit deren Rand sichtbar bleibt */
    track = el('path', { d: d, fill: 'none', stroke: 'var(--c-accent-deep)', 'stroke-width': 5,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '.8' });
    svg.appendChild(track);
    L = track.getTotalLength();
    track.style.strokeDasharray = L;
    /* Haltestellen als Anteil der Weglänge (am Handy sind die Abstände ungleich) */
    stops = [0];
    var acc = 0, i;
    for (i = 1; i < N; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); stops.push(L ? acc / L : i / (N - 1)); }
    if (dur === 0 && step >= 0) cur = stops[step];
    draw(cur);
  }

  function draw(t) {
    if (!track || !L) return;
    var p = track.getPointAtLength(L * t);
    ball.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
    track.style.strokeDashoffset = (L * (1 - t)).toFixed(1);
  }

  function mark(i) {
    items.forEach(function (b, k) {
      var yes = k <= i;
      b.classList.toggle('is-on', yes);
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
    });
  }

  var cur = 0, from = 0, to = 0, t0 = 0, dur = 0, hold = 0, step = 0, on = false, raf = 0, started = false;
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function go(i, ms) { from = cur; to = stops[i]; t0 = performance.now(); dur = ms; step = i; }

  function tick(now) {
    if (!on) { raf = 0; return; }
    if (dur > 0) {
      var k = Math.min(1, (now - t0) / dur);
      cur = from + (to - from) * ease(k);
      draw(cur);
      if (k >= 1) { dur = 0; hold = now; mark(step); }
    } else if (hold && now - hold > 650 && step < N - 1) {
      go(step + 1, 620); hold = 0;
    }
    raf = requestAnimationFrame(tick);
  }
  function run() { on = true; if (!raf) raf = requestAnimationFrame(tick); }

  items.forEach(function (b, i) {
    b.addEventListener('click', function () { started = true; go(i, 480); hold = 0; run(); });
  });

  if (window.ResizeObserver) new ResizeObserver(function () { build(false); }).observe(box);
  else window.addEventListener('resize', function () { build(false); });
  build(true);

  if (CALM || !window.IntersectionObserver) { step = N - 1; cur = 1; draw(1); mark(N - 1); return; }

  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        if (!started) { started = true; build(true); step = 0; cur = 0; draw(0); mark(0); dur = 0; hold = performance.now() - 350; }
        run();
      } else on = false;
    });
  }, { threshold: .3 }).observe(box);
})();

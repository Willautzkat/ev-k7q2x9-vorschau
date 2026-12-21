/* 04 Wahrnehmung: der Weg im Kopf.
   Eine Glaskugel liegt in einer gefrästen Rille und fährt einmal durch, wenn der
   Abschnitt ins Bild kommt. Der Weg ist gerade und hat fünf Mulden, in denen die
   Kugel einrastet. Dahinter bleibt eine Spur in der Akzentfarbe. Ein Klick auf
   eine Station fährt dorthin. (Sids Wahl vom 18.12.2026 aus vier Fassungen.)

   Regeln der Seite: Bewegung nur über transform (die Kugel) und das Abtragen der
   Spur, Maße werden einmal gemessen, und es läuft nur, solange der Abschnitt
   sichtbar ist. Bei „weniger Bewegung" steht alles sofort am Ziel. */
(function () {
  'use strict';
  var stage = document.getElementById('perstage');
  if (!stage) return;
  var svg = document.getElementById('persvg'),
      ball = document.getElementById('perball'),
      items = [].slice.call(document.querySelectorAll('.per__item'));
  if (!svg || !ball || items.length !== 5) return;

  var NS = 'http://www.w3.org/2000/svg';
  var N = 5, W = 0, H = 0, L = 0, track = null;
  var CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(t, a) { var e = document.createElementNS(NS, t), k; for (k in a) e.setAttribute(k, a[k]); return e; }

  function build() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h;
    var y = Math.round(H * 0.5), pts = [], i;
    for (i = 0; i < N; i++) pts.push([W * (i + .5) / N, y]);
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + y + ' L' + pts[N - 1][0].toFixed(1) + ' ' + y;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.textContent = '';
    /* Rille: Lichtkante unten, Schattenkante oben, Grund dazwischen (Licht von links oben) */
    svg.appendChild(el('path', { d: d, fill: 'none', stroke: 'rgba(255,255,255,.62)', 'stroke-width': 13, 'stroke-linecap': 'round', transform: 'translate(.5,2.2)' }));
    svg.appendChild(el('path', { d: d, fill: 'none', stroke: 'rgba(var(--c-shadow),.6)', 'stroke-width': 13, 'stroke-linecap': 'round', transform: 'translate(-.5,-1.8)' }));
    svg.appendChild(el('path', { d: d, fill: 'none', stroke: 'var(--c-surface-deep)', 'stroke-width': 10, 'stroke-linecap': 'round' }));
    svg.appendChild(el('path', { d: d, fill: 'none', stroke: 'rgba(var(--c-shadow),.34)', 'stroke-width': 6, 'stroke-linecap': 'round', transform: 'translate(0,-1.4)' }));
    /* Fünf Mulden, in denen die Kugel einrastet. Die Nummern stehen in den Karten
       darunter, im selben Fünfer-Raster — in der Grafik wären sie doppelt. */
    for (i = 0; i < N; i++) {
      svg.appendChild(el('circle', { cx: pts[i][0], cy: y + 1.4, r: 9, fill: 'rgba(255,255,255,.8)' }));
      svg.appendChild(el('circle', { cx: pts[i][0], cy: y - 1, r: 9, fill: 'rgba(var(--c-shadow),.6)' }));
      svg.appendChild(el('circle', { cx: pts[i][0], cy: y, r: 7.6, fill: 'var(--c-surface-deep)' }));
    }
    track = el('path', { d: d, fill: 'none', stroke: 'var(--c-accent-deep)', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '.8' });
    svg.appendChild(track);
    L = track.getTotalLength();
    track.style.strokeDasharray = L;
    draw(cur);
  }

  function draw(t) {
    if (!track || !L) return;
    var p = track.getPointAtLength(L * t);
    ball.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
    track.style.strokeDashoffset = (L * (1 - t)).toFixed(1);
  }

  var cur = 0, from = 0, target = 0, t0 = 0, dur = 0, hold = 0, step = 0, on = false, raf = 0;
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function frac(i) { return i / (N - 1); }
  function mark(i) {
    items.forEach(function (b, k) {
      var yes = k <= i;
      b.classList.toggle('is-on', yes);
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
    });
  }
  function go(i, ms) { from = cur; target = frac(i); t0 = performance.now(); dur = ms; }

  function tick(now) {
    if (!on) { raf = 0; return; }
    if (dur > 0) {
      var k = Math.min(1, (now - t0) / dur);
      cur = from + (target - from) * ease(k);
      draw(cur);
      if (k >= 1) { dur = 0; hold = now; mark(step); }
    } else if (hold && now - hold > 650 && step < N - 1) {
      step++; go(step, 620); hold = 0;
    }
    raf = requestAnimationFrame(tick);
  }

  function run() {
    if (on) return;
    on = true;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function halt() { on = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  function jump(i) {
    halt(); step = i; on = true; go(i, 480); hold = 0;
    if (!raf) raf = requestAnimationFrame(tick);
    setTimeout(function () { mark(i); }, 480);
  }
  items.forEach(function (b, i) { b.addEventListener('click', function () { jump(i); }); });

  if (window.ResizeObserver) new ResizeObserver(build).observe(stage);
  else window.addEventListener('resize', build);

  build();

  if (CALM) { cur = 1; draw(1); mark(N - 1); return; }

  var started = false;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (!started) { started = true; step = 0; cur = 0; draw(0); mark(-1); go(0, 1); hold = performance.now() + 220; }
          run();
        } else halt();
      });
    }, { threshold: .3 }).observe(stage);
  } else { cur = 1; draw(1); mark(N - 1); }
})();

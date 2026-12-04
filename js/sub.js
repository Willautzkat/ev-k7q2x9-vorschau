/* eq-valent · Unterseiten · Interaktionen ohne Abhängigkeiten
   Gleiche Regeln wie auf der Startseite: Positionen einmal messen, Bewegung nur über transform und opacity,
   Effekte laufen nur, solange ihr Bereich im Bild ist. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Einblenden beim Scrollen ---------- */
  var revealEls = $$('[data-reveal]');
  if (!hasIO || reduce) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('is-in');
        io.unobserve(el);
        $$('[data-count]', el).forEach(countUp);
        if (el.hasAttribute('data-count')) countUp(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Zahlen hochzählen ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || !target || target < 2 || el.__counted) return;
    el.__counted = true;
    var start = null, dur = 1100;
    el.textContent = '0';
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Überschriften: Wörter steigen auf (wie auf der Startseite) ---------- */
  if (!reduce) {
    $$('.h1[data-reveal],.h2[data-reveal],.h3[data-reveal]').forEach(function (h) {
      var n = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 1) { if (c.tagName !== 'BR') walk(c); return; }
          if (c.nodeType !== 3) return;
          var prev = c.previousSibling;
          var frag = document.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (part, idx) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'), inner = document.createElement('span');
            w.className = 'w'; inner.className = 'w__in';
            inner.style.setProperty('--w', n++);
            inner.textContent = part;
            w.appendChild(inner);
            if (idx === 0 && prev && prev.nodeType === 1 && prev.tagName !== 'BR') {
              var glue = document.createElement('span');
              glue.className = 'nw';
              node.insertBefore(glue, prev);
              glue.appendChild(prev);
              glue.appendChild(w);
            } else {
              frag.appendChild(w);
            }
          });
          node.replaceChild(frag, c);
        });
      })(h);
      h.classList.add('split');
    });
  }

  /* ---------- Wind: feine Teilchen in den dunklen Bereichen (läuft immer weiter, auch beim Scrollen) ---------- */
  var MAT_ACCENT = { moos: '#ACBE1D', gold: '#D6A23A', fell: '#72ADE4', chrom: '#A3ADBA' };
  var accent = MAT_ACCENT[doc.getAttribute('data-mat')] || '#ACBE1D';
  var fields = [], windRaf = 0, windLast = 0, windAcc = 0;
  function seed(f, anywhere) {
    var z = Math.random();
    return {
      x: anywhere ? Math.random() * f.w : -12, y: Math.random() * f.h,
      r: 0.5 + z * 1.15, v: 10 + z * 32, a: 0.1 + z * 0.44,
      ph: Math.random() * 6.283, fr: 0.35 + Math.random() * 0.8, amp: 5 + Math.random() * 18,
      green: Math.random() < 0.1
    };
  }
  function sizeField(f) {
    var w = f.host.offsetWidth, h = f.host.offsetHeight;
    if (w === f.w && h === f.h) return;
    f.w = w; f.h = h; f.c.width = w; f.c.height = h;
    var count = Math.max(14, Math.min(96, Math.round(w * h / 19000)));
    f.p = [];
    for (var i = 0; i < count; i++) f.p.push(seed(f, true));
  }
  function windFrame(t) {
    windRaf = 0;
    if (t - windAcc < 30) { windRaf = requestAnimationFrame(windFrame); return; }
    windAcc = t;
    var dt = Math.min(0.08, (t - windLast) / 1000 || 0.033);
    windLast = t;
    var gust = 1 + 0.45 * Math.sin(t * 0.00023) + 0.2 * Math.sin(t * 0.0011), any = false;
    for (var k = 0; k < fields.length; k++) {
      var f = fields[k];
      if (!f.on) continue;
      any = true;
      var ctx = f.ctx, i, p;
      for (i = 0; i < f.p.length; i++) { p = f.p[i]; if (p.dy !== undefined) ctx.clearRect(p.dx - 3, p.dy - 3, 6, 6); }
      for (i = 0; i < f.p.length; i++) {
        p = f.p[i];
        p.x += p.v * gust * dt;
        p.ph += p.fr * dt;
        if (p.x > f.w + 12) { f.p[i] = p = seed(f, false); }
        p.dx = p.x; p.dy = p.y + Math.sin(p.ph) * p.amp;
        ctx.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(p.ph * 1.7));
        ctx.fillStyle = p.green ? accent : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.dx, p.dy, p.r, 0, 6.283);
        ctx.fill();
      }
    }
    if (any && !document.hidden) windRaf = requestAnimationFrame(windFrame);
  }
  function windKick() { if (!windRaf) { windLast = performance.now(); windRaf = requestAnimationFrame(windFrame); } }
  if (!reduce && hasIO) {
    var windIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var f = e.target.__wind;
        f.on = e.isIntersecting;
        if (f.on) { sizeField(f); windKick(); }
      });
    }, { rootMargin: '400px 0px' });
    $$('.section--dark,.contact').forEach(function (host) {
      var c = document.createElement('canvas');
      c.className = 'wind';
      c.setAttribute('aria-hidden', 'true');
      host.insertBefore(c, host.firstChild);
      var f = { host: host, c: c, ctx: c.getContext('2d'), w: 0, h: 0, p: [], on: false };
      host.__wind = f;
      fields.push(f);
      windIO.observe(host);
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) windKick(); });
  }

  /* ---------- Messwerte: einmal lesen, beim Scrollen nur noch rechnen ---------- */
  var header = $('#header');
  var ctaBtn = $('.header__cta'), ctaRing = $('#cta-ring'), ctaLast = -1, CTA_LEN = 56.55;
  var darkSecs = $$('.section--dark');
  var digChs = $$('.dig__ch'), coreBtns = $$('.core__s'), digObjs = $$('.dig__obj');
  var flowSteps = $$('.flow__step'), flowNs = $$('.flow__n');
  /* Drehteller: Streifen aus gerenderten Winkeln. Beim Erscheinen dreht sich das Objekt vom Rand in seine Lage,
     danach folgt es dem Scrollen um ein paar Grad. Zwei Ebenen blenden zwischen benachbarten Winkeln. */
  var spins = $$('.spin').map(function (el) {
    var n = parseInt(el.getAttribute('data-spin'), 10) || 1;
    return { el: el, b: $('.spin__f--b', el), n: n, cur: 0, target: (n - 1) / 2, on: false, k: -1, o: -1 };
  });
  var spinRun = false, spinLast = 0;
  function spinDraw(s) {
    var k = Math.floor(s.cur), o = s.cur - k;
    if (k >= s.n - 1) { k = s.n - 1; o = 0; }
    if (k !== s.k) { s.k = k; s.el.style.setProperty('--k', k); s.el.style.setProperty('--k2', Math.min(k + 1, s.n - 1)); }
    o = Math.round(o * 40) / 40;
    if (o !== s.o) { s.o = o; s.el.style.setProperty('--o', o); }
  }
  function spinTick(t) {
    var dt = Math.min(0.05, (t - spinLast) / 1000 || 0.016), busy = false;
    spinLast = t;
    spins.forEach(function (s) {
      if (!s.on) return;
      var d = s.target - s.cur;
      if (Math.abs(d) < 0.01) { s.cur = s.target; } else { s.cur += d * (1 - Math.exp(-dt * 3.2)); busy = true; }
      spinDraw(s);
    });
    if (busy) requestAnimationFrame(spinTick); else spinRun = false;
  }
  function spinKick() { if (!spinRun && spins.length) { spinRun = true; spinLast = performance.now(); requestAnimationFrame(spinTick); } }
  if (reduce || !hasIO) {
    spins.forEach(function (s) { s.cur = s.target; spinDraw(s); });
  } else {
    var spinIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        spins.forEach(function (s) { if (s.el === e.target) { s.on = e.isIntersecting; } });
      });
      spinKick();
    }, { rootMargin: '60px 0px' });
    spins.forEach(function (s) { spinDraw(s); spinIO.observe(s.el); });
  }

  /* Bildfolgen: gerendertes Raster aus Einzelbildern. Die Bühne neben den Kapiteln läuft zum Bild des aktiven Kapitels (stops),
     die kleinen Fassungen je Kapitel (Handy, Tablet) spielen einmal von from nach to, sobald sie im Bild sind. */
  var seqs = $$('.seq').map(function (el) {
    var st = el.getAttribute('data-stops');
    return { el: el, n: parseInt(el.getAttribute('data-seq'), 10) || 1, cols: parseInt(el.getAttribute('data-cols'), 10) || 1,
      stops: st ? st.split(',').map(Number) : null, from: parseInt(el.getAttribute('data-from'), 10) || 0, to: parseInt(el.getAttribute('data-to'), 10) || 0,
      cur: 0, target: 0, speed: 12, k: -1, o: -1 };
  });
  var seqMain = seqs.filter(function (q) { return q.stops; })[0] || null, seqRun = false, seqLast = 0;
  function seqDraw(q) {
    var k = Math.floor(q.cur + 1e-4), o = q.cur - k;
    if (k >= q.n - 1) { k = q.n - 1; o = 0; }
    if (o < 0.02) o = 0;
    if (k !== q.k) {
      q.k = k;
      var k2 = Math.min(q.n - 1, k + 1), st = q.el.style;
      st.setProperty('--x', k % q.cols); st.setProperty('--y', Math.floor(k / q.cols));
      st.setProperty('--x2', k2 % q.cols); st.setProperty('--y2', Math.floor(k2 / q.cols));
    }
    if (o !== q.o) { q.o = o; q.el.style.setProperty('--o', o.toFixed(3)); }
  }
  function seqTick(t) {
    var dt = Math.min(0.05, (t - seqLast) / 1000 || 0.016), busy = false;
    seqLast = t;
    seqs.forEach(function (q) {
      var d = q.target - q.cur;
      if (!d) return;
      var step = q.speed * dt;
      if (Math.abs(d) <= step) q.cur = q.target; else { q.cur += d > 0 ? step : -step; busy = true; }
      seqDraw(q);
    });
    if (busy) requestAnimationFrame(seqTick); else seqRun = false;
  }
  function seqTo(q, f) {
    if (q.target === f) return;
    q.target = f;
    /* weite Sprünge (Klick im Menü, schnelles Scrollen) laufen schneller, damit die Bühne nie lange hinterherhinkt */
    q.speed = Math.max(12, Math.abs(f - q.cur) / 0.9);
    if (reduce) { q.cur = f; seqDraw(q); return; }
    if (!seqRun) { seqRun = true; seqLast = performance.now(); requestAnimationFrame(seqTick); }
  }
  function seqGo(n) { if (seqMain) seqTo(seqMain, n < 0 ? 0 : seqMain.stops[Math.min(n, seqMain.stops.length - 1)]); }
  seqs.forEach(function (q) { if (!q.stops) { q.cur = q.target = reduce ? q.to : q.from; } seqDraw(q); });
  if (!reduce && 'IntersectionObserver' in window) {
    var seqIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        seqs.forEach(function (q) {
          if (q.el !== e.target) return;
          if (e.isIntersecting) seqTo(q, q.to); else if (e.boundingClientRect.top > 0) seqTo(q, q.from);
        });
      });
    }, { threshold: 0.6 });
    seqs.forEach(function (q) { if (!q.stops) seqIO.observe(q.el); });
  }

  /* Haus in Ebenen (Leistungen): je Bauzustand ein scharfes gerendertes Bild, je Bauteil ein freigestellter Ausschnitt.
     Das Bauteil senkt sich per transform ab, sein Schatten (im nächsten Zustandsbild) blendet dabei ein. Dadurch läuft die
     Bewegung in voller Bildrate statt über wenige Einzelbilder. cur = Zahl der gesetzten Teile (0 bis n), auch Bruchteile. */
  var baus = $$('.bau').map(function (el) {
    var st = el.getAttribute('data-stops'), g = JSON.parse(el.getAttribute('data-geo'));
    var f = $$('.bau__f', el), p = $$('.bau__p', el);
    return { el: el, n: g.parts.length, g: g, fa: f[0].firstChild, fb: f[1], fbi: f[1].firstChild, pa: p[0], pb: p[1],
      stops: st ? st.split(',').map(Number) : null, from: parseFloat(el.getAttribute('data-from')) || 0, to: parseFloat(el.getAttribute('data-to')) || 0,
      cur: 0, target: 0, speed: 1.5, k: -1 };
  });
  var bauMain = baus.filter(function (q) { return q.stops; })[0] || null, bauRun = false, bauLast = 0;
  function bauFrame(img, k) { img.style.transform = 'translate(' + (-(k % 4) * 25) + '%,' + (-Math.floor(k / 4) * 50) + '%)'; }
  function bauPart(q, box, e) {
    if (e < 0 || e >= q.n) { box.style.visibility = 'hidden'; return; }
    var a = q.g.parts[e], s = box.style, i = box.firstChild.style;
    s.visibility = ''; s.left = a[0] * 100 + '%'; s.top = a[1] * 100 + '%'; s.width = a[2] * 100 + '%'; s.height = a[3] * 100 + '%';
    i.width = 100 / a[2] * q.g.sw + '%'; i.height = 100 / a[3] * q.g.sh + '%'; i.transform = 'translateX(' + (-a[4] * 100) + '%)';
  }
  function bauDraw(q) {
    var k = Math.floor(q.cur + 1e-4), t = q.cur - k;
    if (k >= q.n) { k = q.n; t = 0; }
    if (t < 0.004) t = 0;
    if (k !== q.k) {
      q.k = k;
      bauFrame(q.fa, k); bauPart(q, q.pa, k - 1);
      bauFrame(q.fbi, Math.min(q.n, k + 1)); bauPart(q, q.pb, k);
      q.pa.style.transform = 'none'; q.pa.style.opacity = 1;
    }
    /* Höhe über dem Platz: läuft weich aus (sanftes Aufsetzen). Der Schatten erscheint erst, wenn das Teil nah ist. */
    var z = (1 - t) * (1 - t), sh = t ? 1 - z / 0.3 : 0;
    sh = sh < 0 ? 0 : sh * sh;
    q.fb.style.opacity = sh.toFixed(3);
    if (k < q.n) {
      q.pb.style.opacity = t ? Math.min(1, t / 0.2).toFixed(3) : 0;
      q.pb.style.transform = 'translate3d(0,' + (-z * q.g.fly / q.g.parts[k][3] * 100).toFixed(3) + '%,0)';
    }
  }
  function bauTick(now) {
    var dt = Math.max(0, Math.min(0.05, (now - bauLast) / 1000 || 0.016)), busy = false;
    bauLast = now;
    baus.forEach(function (q) {
      var d = q.target - q.cur;
      if (!d) return;
      var step = q.speed * dt;
      if (Math.abs(d) <= step) q.cur = q.target; else { q.cur += d > 0 ? step : -step; busy = true; }
      bauDraw(q);
    });
    if (busy) requestAnimationFrame(bauTick); else bauRun = false;
  }
  function bauTo(q, f) {
    if (q.target === f) return;
    q.target = f;
    /* ein Teil braucht rund 0,7 s; weite Sprünge (Klick im Menü, schnelles Scrollen) laufen schneller */
    q.speed = Math.max(1.45, Math.abs(f - q.cur) / 1.1);
    if (reduce) { q.cur = f; bauDraw(q); return; }
    if (!bauRun) { bauRun = true; bauLast = performance.now(); requestAnimationFrame(bauTick); }
  }
  function bauGo(n) { if (bauMain) bauTo(bauMain, n < 0 ? 0 : bauMain.stops[Math.min(n, bauMain.stops.length - 1)]); }
  baus.forEach(function (q) { if (!q.stops) { q.cur = q.target = reduce ? q.to : q.from; } bauDraw(q); });
  if (!reduce && baus.length && 'IntersectionObserver' in window) {
    var bauIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        baus.forEach(function (q) {
          if (q.el !== e.target) return;
          if (e.isIntersecting) bauTo(q, q.to); else if (e.boundingClientRect.top > 0) bauTo(q, q.from);
        });
      });
    }, { threshold: 0.6 });
    baus.forEach(function (q) { if (!q.stops) bauIO.observe(q.el); });
  }

  var M = { ready: false };
  /* Tellerstapel neben den Kapiteln: gleitet zur aktiven Schicht (--p = abgetragene Schichten, wie auf der Startseite) */
  var digStack = $('#digstack'), dsCur = 0, dsTarget = 0, dsRun = false, dsLast = 0;
  function dsTick(t) {
    var dt = Math.min(0.05, (t - dsLast) / 1000 || 0.016), d = dsTarget - dsCur;
    dsLast = t;
    if (Math.abs(d) < 0.003) { dsCur = dsTarget; dsRun = false; } else dsCur += d * (1 - Math.exp(-dt * 5));
    digStack.style.setProperty('--p', dsCur.toFixed(3));
    if (dsRun) requestAnimationFrame(dsTick);
  }
  function dsGo(n) {
    if (!digStack) return;
    dsTarget = n < 0 ? 0 : n;
    digStack.setAttribute('data-n', String(dsTarget));
    if (reduce) { dsCur = dsTarget; digStack.style.setProperty('--p', String(dsCur)); return; }
    if (!dsRun) { dsRun = true; dsLast = performance.now(); requestAnimationFrame(dsTick); }
  }
  function absRect(el) { var r = el.getBoundingClientRect(); return { top: r.top + window.scrollY, h: r.height }; }
  function measure() {
    M.vh = window.innerHeight;
    M.max = Math.max(1, doc.scrollHeight - M.vh);
    var end = $('.contact') || $('.footer');
    M.ctaEnd = end ? Math.max(1, Math.min(M.max, end.getBoundingClientRect().top + window.scrollY - M.vh * 0.45)) : M.max;
    var hr = header.getBoundingClientRect();
    M.hy = hr.top + hr.height / 2;
    M.dark = darkSecs.map(absRect);
    M.dig = digChs.map(absRect);
    M.flow = flowSteps.map(absRect);
    M.spin = spins.map(function (s) { return absRect(s.el); });
    M.ready = true;
  }

  var ticking = false, wasDark = null, digCur = -2, flowCur = -2;
  function update() {
    ticking = false;
    if (!M.ready) measure();
    var y = window.scrollY || window.pageYOffset, vh = M.vh, i, m;
    header.classList.toggle('is-scrolled', y > 24);

    /* Fortschritts-Ring im Erstgespräch-Knopf, in 60 Schritten */
    if (ctaRing) {
      var p = Math.min(1, Math.max(0, y / M.ctaEnd)), q = p >= 1 ? 1 : Math.floor(p * 60) / 60;
      if (q !== ctaLast) {
        ctaLast = q;
        ctaRing.style.strokeDashoffset = (CTA_LEN * (1 - q)).toFixed(2);
        ctaBtn.classList.toggle('is-started', q > 0.004);
        ctaBtn.classList.toggle('is-full', q >= 1);
      }
    }

    /* Menübalken wird über dunklen Bereichen dunkel */
    var hyAbs = y + M.hy, onDark = false;
    for (i = 0; i < M.dark.length; i++) {
      m = M.dark[i];
      if (m.top <= hyAbs && m.top + m.h > hyAbs) { onDark = true; break; }
    }
    if (onDark !== wasDark) { wasDark = onDark; header.classList.toggle('on-dark', onDark); }

    /* Grabung: aktive Schicht im Bohrkern, Objekte heben sich leicht mit dem Scrollen */
    if (M.dig.length) {
      var probe = y + vh * 0.5, cur = -1;
      for (i = 0; i < M.dig.length; i++) {
        m = M.dig[i];
        if (m.top <= probe) cur = i;
        if (!reduce && digObjs[i] && m.top < y + vh && m.top + m.h > y) {
          var pp = (probe - (m.top + m.h / 2)) / vh;
          digObjs[i].style.setProperty('--pp', (pp < -1 ? -1 : pp > 1 ? 1 : pp).toFixed(3));
        }
      }
      if (cur !== digCur) {
        digCur = cur;
        dsGo(cur);
        seqGo(cur);
        bauGo(cur);
        coreBtns.forEach(function (b, idx) {
          var on = idx === cur;
          b.classList.toggle('is-on', on);
          if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
      }
    }

    /* Drehteller: Winkel folgt der Lage im Fenster (unten im Bild = ein Ende, oben = das andere) */
    if (!reduce && M.spin.length) {
      for (i = 0; i < M.spin.length; i++) {
        m = M.spin[i];
        var sp = 0.5 + ((m.top + m.h / 2) - (y + vh / 2)) / vh * 0.85;
        spins[i].target = (spins[i].n - 1) * (sp < 0 ? 0 : sp > 1 ? 1 : sp);
      }
      spinKick();
    }

    /* Ablauf: die große Nummer wechselt mit dem Schritt in der Bildmitte */
    if (M.flow.length && flowNs.length) {
      var fp = y + vh * 0.55, fc = 0;
      for (i = 0; i < M.flow.length; i++) if (M.flow[i].top <= fp) fc = i;
      if (fc !== flowCur) {
        flowCur = fc;
        flowNs.forEach(function (n, idx) {
          n.classList.toggle('is-on', idx === fc);
          n.classList.toggle('is-past', idx < fc);
        });
      }
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function remeasure() { M.ready = false; onScroll(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', remeasure, { passive: true });
  window.addEventListener('load', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
  update();

  /* Bohrkern: Klick springt zur Schicht */
  coreBtns.forEach(function (b, idx) {
    b.addEventListener('click', function () {
      var ch = digChs[idx];
      if (!ch) return;
      var top = ch.getBoundingClientRect().top + window.scrollY - (window.innerHeight - ch.offsetHeight) / 2;
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- Seitenkopf: die Tilde weicht dem Zeiger ein paar Pixel aus ---------- */
  var par = $('.phead__par'), head = $('.phead');
  if (par && head && finePointer && !reduce) {
    head.addEventListener('pointermove', function (e) {
      var r = head.getBoundingClientRect();
      par.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * -18 + 'px');
      par.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * -12 + 'px');
    }, { passive: true });
    head.addEventListener('pointerleave', function () {
      par.style.setProperty('--px', '0px');
      par.style.setProperty('--py', '0px');
    }, { passive: true });
  }

  /* ---------- Licht folgt dem Zeiger über Karten ---------- */
  if (finePointer) {
    $$('.card,.inset,.base,.value').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--lx', (e.clientX - r.left).toFixed(0) + 'px');
        el.style.setProperty('--ly', (e.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
    });
  }

  /* ---------- Vorher und Nachher ---------- */
  $$('.ba').forEach(function (ba) {
    var range = $('.ba__range', ba);
    if (!range) return;
    var set = function () { ba.style.setProperty('--x', range.value); };
    range.addEventListener('input', set);
    set();
    /* einmal sachte anstupsen, sobald der Schieber ins Bild kommt: zeigt, dass er sich bewegen lässt */
    if (hasIO && !reduce) {
      var once = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        once.disconnect();
        var t0 = null;
        (function nudge(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / 1500);
          if (range.matches(':active')) return;
          range.value = String(50 + Math.sin(p * Math.PI * 2) * 9 * (1 - p * 0.4));
          set();
          if (p < 1) requestAnimationFrame(nudge); else { range.value = '50'; set(); }
        })(performance.now());
      }, { threshold: 0.6 });
      once.observe(ba);
    }
  });

  /* ---------- Markencheck: fünf Fragen füllen fünf Ringe ---------- */
  var check = $('#check');
  if (check) {
    var qs = $$('.check__q[data-q]', check), result = $('.check__result', check);
    var rings = $$('.marble', check), bars = $$('.check__bar i', check);
    var resText = $('#check-text'), resTitle = $('#check-title'), live = $('#check-live');
    var score = 0, step = 0;
    var TEXTS = [
      ['Hier liegt noch viel unter der Oberfläche.', 'Das ist ein guter Ausgangspunkt: Wo noch wenig festgelegt ist, lässt sich am meisten gewinnen. Die leeren Mulden zeigen, wo wir zuerst hinschauen würden.'],
      ['Vieles ist da, einiges liegt noch verdeckt.', 'Die Kugeln zeigen, wo deine Marke schon trägt. Bei den leeren Mulden lohnt es sich, gemeinsam genauer hinzusehen.'],
      ['Dein Fundament steht.', 'Deine Marke weiß, wofür sie steht. Jetzt lohnt der Feinschliff, damit man es ihr an jeder Stelle ansieht.']
    ];
    var show = function (n) {
      qs.forEach(function (q, i) { q.classList.toggle('is-on', i === n); });
      result.classList.toggle('is-on', n >= qs.length);
      bars.forEach(function (b, i) { b.classList.toggle('is-done', i < n); });
    };
    check.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt[data-v]');
      if (opt) {
        var v = parseInt(opt.getAttribute('data-v'), 10);
        score += v;
        if (rings[step] && v) rings[step].classList.add(v === 2 ? 'is-full' : 'is-half');
        step++;
        show(step);
        if (step >= qs.length) {
          var t = TEXTS[score >= 8 ? 2 : score >= 4 ? 1 : 0];
          resTitle.textContent = t[0];
          resText.textContent = t[1];
          if (live) live.textContent = 'Ergebnis: ' + t[0];
        } else if (live) {
          live.textContent = 'Frage ' + (step + 1) + ' von ' + qs.length;
        }
        return;
      }
      if (e.target.closest('[data-again]')) {
        score = 0; step = 0;
        rings.forEach(function (r) { r.classList.remove('is-full', 'is-half'); });
        show(0);
      }
    });
    show(0);
  }

  /* ---------- Kontakt: die Angaben werden zu einer vorbereiteten E-Mail, gesendet wird über diese Seite nichts ---------- */
  var form = $('#mailform');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { var el = form.elements[n]; return el && el.value ? String(el.value).trim() : ''; };
      var lines = [];
      if (v('anliegen')) lines.push(v('anliegen'), '');
      if (v('name')) lines.push('Name: ' + v('name'));
      if (v('firma')) lines.push('Unternehmen: ' + v('firma'));
      if (v('weg')) lines.push('Am liebsten: ' + v('weg'));
      var href = 'mailto:info@eq-valent.de?subject=' + encodeURIComponent('Erstgespräch') + '&body=' + encodeURIComponent(lines.join('\n'));
      var note = $('#mailnote');
      if (note) note.textContent = 'Dein E-Mail-Programm öffnet sich mit dem vorbereiteten Text. Falls nicht: info@eq-valent.de';
      window.location.href = href;
    });
  }

  /* ---------- Buttons: sichtbarer Druck auch bei Touch und Tastatur ---------- */
  var PRESS = '.btn,.header__cta,.nav__link,.round,.card,.faq__q,.burger,.tag,.chip,.next,.linkpill,.opt,.case';
  var pressed = null, pressedAt = 0;
  function press(el) {
    if (!el) return;
    if (pressed && pressed !== el) pressed.classList.remove('is-pressed');
    pressed = el; pressedAt = Date.now();
    el.classList.add('is-pressed');
  }
  function release() {
    if (!pressed) return;
    var el = pressed, wait = Math.max(0, 140 - (Date.now() - pressedAt));
    pressed = null;
    setTimeout(function () { el.classList.remove('is-pressed'); }, wait);
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    press(e.target.closest(PRESS));
  }, { passive: true });
  ['pointerup', 'pointercancel', 'dragstart', 'blur'].forEach(function (ev) {
    window.addEventListener(ev, release, { passive: true });
  });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) press(document.activeElement && document.activeElement.closest(PRESS));
  });
  document.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') release(); });

  /* ---------- FAQ ---------- */
  $$('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var open = btn.getAttribute('aria-expanded') === 'true';
      $$('.faq__item.is-open').forEach(function (other) {
        if (other === item) return;
        other.classList.remove('is-open');
        $('.faq__q', other).setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- Mobiles Menü ---------- */
  var burger = $('.burger'), nav = $('#nav');
  function closeNav() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Menü öffnen');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !e.target.closest('.header__bar')) closeNav();
    });
  }
})();

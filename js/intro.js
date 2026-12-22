/* eq-valent · Hero mit dem Tilde-Film (Variante A „Überschrift wächst mit“, 22.12.2026)
   Der Film läuft groß im Hero, mit dem Hintergrund der Seite und ohne Rahmen. Mit jedem Material wechselt das letzte Wort
   der Überschrift. Am Ende liegt die Chrom-Tilde im Film genau auf der Tilde der Seite, der Film blendet aus und das Licht
   läuft einmal um die Tilde (die „Lichtrunde“ vom 16.12.2026).
   Der Film läuft bei jedem Öffnen der Seite von selbst (Klasse "intro" am html, gesetzt im head; so von Sid am 22.12.2026 gewünscht,
   die frühere Pause von 30 Minuten ist entfallen). Nicht von selbst bei „Bewegung reduzieren“, „Daten sparen“ oder langsamer
   Verbindung: dann gibt es den Knopf „Film ansehen“. Nach dem Film heißt der Knopf „Film noch einmal“.
   Bewegt wird nur über transform und opacity. Das Licht auf der Chrom-Tilde führt window.evLight = [x, y]
   (Anteile der Bildbreite/-höhe, y von unten), main.js liest den Wert in seiner Zeichenschleife. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var OUT = 'cubic-bezier(.22,.8,.24,1)';
  window.evIntroOn = true;

  function $(s) { return document.querySelector(s); }
  var hero = $('#top'), art = $('#hero-art'), band = $('#hero-band'), again = $('#hero-again'), wordEl = $('#hero-word');
  if (!hero || !art || !band || !wordEl || !hero.classList.contains('hero--film')) { doc.classList.remove('intro'); return; }

  /* Die beiden Dateien: w und h sind ihre Bildpunkte. tw ist der Anteil des Tilden-Kastens (#hero-art) an der Filmbreite,
     cx und cy seine Mitte im Film. Gemessen am letzten Filmbild gegen die Tilde der Seite.
     Die Handy-Datei ist derselbe Film, nur seitlich auf die Mitte beschnitten (mehr sieht man am Handy ohnehin nicht). */
  var FILMS = {
    gross: { src: 'assets/video/tilde-film-hd.mp4', w: 1920, h: 1080, tw: 0.4576, cx: 0.4997, cy: 0.5001 },
    handy: { src: 'assets/video/tilde-film-handy.mp4', w: 1120, h: 1080, tw: 0.7845, cx: 0.4986, cy: 0.5001 }
  };
  /* ab welcher Sekunde welches Material zu sehen ist */
  var CUES = [[0, 'Idee'], [3.65, 'Substanz'], [6.9, 'Leben'], [9.7, 'Feuer'], [12.25, 'Haltung']];
  var EDGE = [0.06, 0.94, 0.05, 0.91];   /* weiche Ränder des Films, wie in der CSS-Maske von .hero__film */

  var small = window.matchMedia('(max-width:40rem)');
  var reduced = false, blendOK = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { blendOK = window.CSS && CSS.supports('mix-blend-mode', 'screen') && CSS.supports('mix-blend-mode', 'multiply'); } catch (e) {}

  var anims = [], film = null, F = null, geo = null, raf = 0, lraf = 0, running = false, wasSmall = small.matches;
  var flip = null, K = null, kx = null, words = [wordEl], shown = 'Haltung', bg = [236, 239, 244];
  (function () {
    var m = /^#?([0-9a-f]{6})$/i.exec(getComputedStyle(doc).getPropertyValue('--c-bg').trim());
    if (m) bg = [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)];
  })();

  function anim(el, frames, opt) { if (!el || !el.animate) return null; opt.fill = 'both'; var a = el.animate(frames, opt); anims.push(a); return a; }
  function rise(el, delay, dy) { anim(el, [{ opacity: 0, transform: 'translateY(' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { delay: delay, duration: 850, easing: OUT }); }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  /* Lichtrunde: das Licht läuft einmal im Uhrzeigersinn um die Tilde, Start und Ende links oben (dort steht das Licht der ganzen Seite) */
  function circle(p) { var w = (135 - 360 * ease(p)) * Math.PI / 180; return [0.5 + 0.62 * Math.cos(w), 0.5 + 1.02 * Math.sin(w)]; }
  function light(delay, dur) {
    var t0 = performance.now() + delay;
    window.evLight = circle(0);
    cancelAnimationFrame(lraf);
    (function step(now) {
      var p = (now - t0) / dur;
      if (p >= 1) { window.evLight = null; return; }
      window.evLight = circle(p < 0 ? 0 : p);
      lraf = requestAnimationFrame(step);
    })(performance.now());
  }

  /* Menü und Text steigen herein. Danach gibt die Start-Animation an die normalen Regeln der Seite ab. */
  function release() {
    if (!doc.classList.contains('intro')) return;
    /* erst die Übergänge sperren, dann die Animationen lösen: so springt beim Übergeben nichts */
    doc.classList.add('intro-hold'); doc.classList.remove('intro');
    anims.forEach(function (a) { try { a.cancel(); } catch (err) {} }); anims = [];
    requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.remove('intro-hold'); }); });
  }
  function content() {
    rise($('#header'), 0, -14); rise($('#top .hero__copy'), 90, 26); rise($('#top .hero__side'), 240, 20);
    setTimeout(release, 240 + 850 + 80);
  }

  /* ---------- Wort der Überschrift ---------- */
  function wordHTML(w) { return '<em class="serif">' + w + '</em>.'; }
  function setWord(w, instant) {
    if (w === shown) return; shown = w;
    function set() { words.forEach(function (el) { el.innerHTML = wordHTML(w); }); }
    if (instant || reduced) { set(); return; }
    words.forEach(function (el) { el.classList.add('is-out'); });
    setTimeout(function () {
      set();
      words.forEach(function (el) { el.classList.remove('is-out'); el.classList.add('is-pre'); });
      void wordEl.offsetWidth;
      words.forEach(function (el) { el.classList.remove('is-pre'); });
    }, 170);
  }
  function cue(t) { var w = CUES[0][1]; for (var i = 0; i < CUES.length; i++) if (t >= CUES[i][0]) w = CUES[i][1]; return w; }

  /* ---------- Knopf „Film ansehen“ ---------- */
  function showAgain(text, delay) {
    if (!again) return;
    setTimeout(function () {
      if (running || film) return;
      label(text); again.disabled = false; again.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { again.classList.add('is-on'); }); });
    }, delay || 0);
  }
  function label(text) { var s = again.querySelector('span'); if (s) s.textContent = text; else again.textContent = text; }
  function hideAgain() { if (!again) return; again.classList.remove('is-on'); setTimeout(function () { if (!again.classList.contains('is-on')) again.hidden = true; }, 450); }

  /* ---------- Film an seinen Platz: die Tilde im letzten Filmbild liegt genau auf der Tilde der Seite ---------- */
  function offset(el) { var x = 0, y = 0; while (el && el !== hero) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; }
  function place() {
    if (!film) return;
    var o = offset(art), aw = art.offsetWidth, ah = art.offsetHeight;
    var W = aw / F.tw, H = W * F.h / F.w, left = o[0] + aw / 2 - F.cx * W, top = o[1] + ah / 2 - F.cy * H;
    film.style.width = W.toFixed(1) + 'px'; film.style.height = H.toFixed(1) + 'px';
    film.style.left = left.toFixed(1) + 'px'; film.style.top = top.toFixed(1) + 'px';
    geo = { left: left, top: top, W: W, H: H };
    if (small.matches) {
      /* Handy: der Film läuft knapp über dem Text weich aus, dort liegt nie etwas hinter der Schrift */
      var b = Math.min(H, band.offsetTop - top - 2), a = Math.min(b - 8, Math.max(o[1] + ah - top + 8, b - 70));
      var m = 'linear-gradient(to right,transparent,#000 6%,#000 94%,transparent),linear-gradient(to bottom,transparent 0,#000 5%,#000 ' + a.toFixed(0) + 'px,transparent ' + b.toFixed(0) + 'px)';
      film.style.webkitMaskImage = m; film.style.maskImage = m;
    } else { film.style.webkitMaskImage = ''; film.style.maskImage = ''; }
    if (flip) { flip.style.top = band.offsetTop + 'px'; flip.style.height = band.offsetHeight + 'px'; luma(); }
  }

  /* ---------- Helle Schrift, wo der Film hinter dem Text dunkel ist (nur große Bildschirme) ---------- */
  function buildFlip() {
    if (small.matches || !blendOK || reduced) return;
    flip = document.createElement('div'); flip.className = 'hero__flip'; flip.setAttribute('aria-hidden', 'true');
    try { flip.inert = true; } catch (e) {}
    K = document.createElement('canvas'); K.width = K.height = 8; kx = K.getContext('2d');
    var t = document.createElement('div'); t.className = 'hero__flip-t';
    /* der Text noch einmal, ohne ids und ohne die Einblend-Marken */
    t.innerHTML = band.innerHTML.replace(/ id="[^"]*"/g, '').replace(/ data-reveal(="[^"]*")?/g, '').replace(/ style="[^"]*"/g, '').replace(/ href="[^"]*"/g, '');
    flip.appendChild(K); flip.appendChild(t); hero.appendChild(flip);
    var w2 = t.querySelector('.hero__word'); words = w2 ? [wordEl, w2] : [wordEl];
    if (w2) w2.innerHTML = wordEl.innerHTML;
  }
  function dropFlip() { if (flip && flip.parentNode) flip.parentNode.removeChild(flip); flip = K = kx = null; words = [wordEl]; }
  /* Filmausschnitt hinter dem Text klein auf die Zeichenfläche bringen, mit denselben weichen Rändern wie der Film selbst */
  function luma() {
    if (!flip || !geo || !film) return;
    var S = 0.25, vw = hero.clientWidth, th = flip.offsetHeight, y0 = flip.offsetTop, cw = Math.ceil(vw * S), ch = Math.max(1, Math.ceil(th * S));
    if (K.width !== cw || K.height !== ch) { K.width = cw; K.height = ch; }
    var c = bg.join(',');
    kx.fillStyle = 'rgb(' + c + ')'; kx.fillRect(0, 0, cw, ch);
    if (film.readyState < 2) return;
    var x = geo.left * S, y = (geo.top - y0) * S, w = geo.W * S, h = geo.H * S;
    try { kx.drawImage(film, x, y, w, h); } catch (e) { return; }
    [[0, EDGE[0], 1, 0, 1], [EDGE[1], 1, 0, 1, 1], [0, EDGE[2], 1, 0, 0], [EDGE[3], 1, 0, 1, 0]].forEach(function (q) {
      var hor = q[4] === 1, gr = hor ? kx.createLinearGradient(x + q[0] * w, 0, x + q[1] * w, 0) : kx.createLinearGradient(0, y + q[0] * h, 0, y + q[1] * h);
      gr.addColorStop(0, 'rgba(' + c + ',' + q[2] + ')'); gr.addColorStop(1, 'rgba(' + c + ',' + q[3] + ')');
      kx.fillStyle = gr;
      if (hor) kx.fillRect(x + q[0] * w, y, (q[1] - q[0]) * w, h); else kx.fillRect(x, y + q[0] * h, w, (q[1] - q[0]) * h);
    });
  }

  /* ---------- Film ---------- */
  function dropFilm(v) {
    v = v || film; if (!v) return;
    try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    if (v.parentNode) v.parentNode.removeChild(v);
    if (v === film) { film = null; geo = null; }
  }
  function tick() {
    if (!running || !film) return;
    setWord(cue(film.currentTime)); luma();
    if (film.ended) { hand(); return; }
    raf = requestAnimationFrame(tick);
  }
  /* Ende des Films: die Tilde der Seite liegt schon darunter, der Film blendet aus, das Licht läuft einmal herum */
  function hand() {
    if (!running) return; running = false; cancelAnimationFrame(raf);
    setWord('Haltung'); dropFlip();
    hero.classList.remove('is-wait'); hero.classList.remove('is-film');
    var v = film;
    if (v && v.animate) { var a = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'both' }); a.onfinish = function () { dropFilm(v); }; } else dropFilm(v);
    if (!reduced) light(350, 1500);
    setTimeout(function () { showAgain('Film noch einmal'); }, 1100);
  }
  /* sofort ans Ende (Hero aus dem Bild gescrollt, Fenster stark verändert) */
  function finish() {
    if (!film) return;
    running = false; cancelAnimationFrame(raf); dropFlip(); dropFilm();
    hero.classList.remove('is-wait'); hero.classList.remove('is-film');
    setWord('Haltung', true); showAgain('Film noch einmal');
  }
  /* Ersatz, wenn der Film nicht von selbst laufen kann oder soll: die Tilde erscheint, das Licht läuft einmal herum */
  function lichtrunde() {
    hero.classList.remove('is-wait');
    var a = anim(art, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: OUT });
    /* ist die Start-Animation schon abgegeben, räumt sich diese Bewegung selbst weg */
    if (a) a.onfinish = function () { if (!doc.classList.contains('intro')) { try { a.cancel(); } catch (err) {} } };
    light(350, 2000);
    showAgain('Film ansehen', 2400);
  }
  function startFilm(auto) {
    if (film || running) return;
    F = small.matches ? FILMS.handy : FILMS.gross;
    var v = document.createElement('video'), started = false, timer = 0;
    v.className = 'hero__film';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    v.style.opacity = '0';
    hero.insertBefore(v, band); film = v; place();
    function fail() {
      if (started || film !== v) return;
      clearTimeout(timer); dropFilm(v); setWord('Haltung', true);
      if (auto) lichtrunde(); else showAgain('Film ansehen');
    }
    function go() {
      if (started || film !== v) return; started = true; clearTimeout(timer);
      running = true; hero.classList.add('is-film'); place();
      shown = ''; setWord('Idee', true);
      buildFlip(); place();
      if (v.animate) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out', fill: 'both' }); else v.style.opacity = '1';
      setTimeout(function () { hero.classList.remove('is-wait'); }, 450);
      var p = v.play(); if (p && p.catch) p.catch(function () { started = false; running = false; cancelAnimationFrame(raf); dropFlip(); hero.classList.remove('is-film'); setWord('Haltung', true); fail(); });
      raf = requestAnimationFrame(tick);
    }
    v.addEventListener('canplay', go);
    v.addEventListener('ended', hand);
    v.addEventListener('error', fail);
    timer = setTimeout(fail, 4500);
    v.src = F.src; v.load();
  }

  if (again) again.addEventListener('click', function () {
    if (film || running) return;
    label('Film lädt'); again.disabled = true;
    startFilm(false);
    /* sobald der Film läuft, verschwindet der Knopf */
    (function wait() { if (running) { hideAgain(); return; } if (!film) return; setTimeout(wait, 120); })();
  });
  window.addEventListener('resize', function () {
    if (film && small.matches !== wasSmall) finish();
    wasSmall = small.matches; place();
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (film && e.intersectionRatio < 0.2) finish(); }); }, { threshold: [0, 0.2, 0.4] }).observe(hero);
  }
  window.evIntro = { film: function () { startFilm(false); } };

  /* Kein Start von selbst: Bewegung ist abgeschaltet. Dann nur der Knopf. */
  if (!doc.classList.contains('intro')) { showAgain('Film ansehen', 900); return; }

  var went = false, img = $('.hero__moss');
  function go() {
    if (went) return; went = true;
    hero.classList.add('is-wait');
    content();
    /* Wer im Browser „Daten sparen“ eingeschaltet hat oder eine langsame Verbindung meldet, bekommt den Film (8 bis 16 MB) nicht von selbst */
    var cn = navigator.connection, slow = cn && (cn.saveData || /(^|-)(2g|3g)$/.test(cn.effectiveType || ''));
    /* steht der Hero beim Laden nicht im Bild (Seite weiter unten neu geladen), lohnt der Film nicht */
    var r = hero.getBoundingClientRect(), seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (slow || !art.animate || seen < r.height * 0.5) lichtrunde(); else { setWord('Idee', true); startFilm(true); }
  }
  /* kurz warten, bis Bild und Schrift da sind, damit nichts nachspringt (höchstens 0,9 Sekunden) */
  var need = 2, ok = function () { if (--need <= 0) go(); };
  if (img && !img.complete) { img.addEventListener('load', ok); img.addEventListener('error', ok); } else ok();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok); else ok();
  setTimeout(go, 900);
})();

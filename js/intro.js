/* eq-valent · Hero mit dem Tilde-Film (Variante A „Überschrift wächst mit“, 22.12.2026)
   Der Film läuft groß im Hero, mit dem Hintergrund der Seite und ohne Rahmen. Mit jedem Material wechselt das letzte Wort
   der Überschrift. Am Ende liegt die Chrom-Tilde im Film genau auf der Tilde der Seite, der Film blendet aus und das Licht
   läuft einmal um die Tilde (die „Lichtrunde“ vom 16.12.2026).
   Der Film läuft bei jedem Öffnen der Seite von selbst (Klasse "intro" am html, gesetzt im head; so von Sid am 22.12.2026 gewünscht,
   die frühere Pause von 30 Minuten ist entfallen). Nicht von selbst bei „Bewegung reduzieren“, „Daten sparen“ oder langsamer
   Verbindung: dann gibt es den Knopf „Film ansehen“. Während der Film läuft, heißt dieselbe Zeile „Film anhalten“ bzw. „Film fortsetzen“,
   nach dem Film „Film noch einmal“.
   Laden (seit 22.12.2026, Runde „Schwachstellen“): Bei gemeldeter langsamer Leitung kommt gleich die leichte Datei. Der Film startet erst,
   wenn so viel geladen ist, dass er bis zum Ende ohne Stocken durchläuft; lädt es zu langsam, wechselt er einmal auf die leichte Datei,
   und reicht auch das nicht, gibt es statt des Films die Lichtrunde.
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
    gross: { src: 'assets/video/tilde-film-hd.mp4', leicht: 'assets/video/tilde-film-hd-leicht.mp4', mbit: 5,
             rate: [3.9, 5.6, 4.8, 11.0, 15.5, 18.1, 10.2, 17.4, 14.2, 11.4, 4.2, 7.0, 2.8, 1.2, 0.1],
             rateL: [1.6, 2.3, 1.8, 5.0, 8.5, 10.4, 4.9, 10.2, 8.6, 5.9, 1.6, 3.5, 1.2, 0.5, 0.1], w: 1920, h: 1080, tw: 0.4576, cx: 0.4997, cy: 0.5001 },
    handy: { src: 'assets/video/tilde-film-handy.mp4', leicht: 'assets/video/tilde-film-handy-leicht.mp4', mbit: 3,
             rate: [1.2, 2.1, 1.6, 4.6, 7.4, 7.7, 5.2, 11.8, 10.2, 5.8, 1.3, 3.0, 0.7, 0.4, 0.1],
             rateL: [0.7, 1.2, 0.8, 2.8, 4.6, 4.7, 2.9, 7.2, 6.0, 3.3, 0.7, 1.9, 0.4, 0.3, 0.1], w: 1120, h: 1080, tw: 0.7845, cx: 0.4986, cy: 0.5001 }
  };
  /* mbit: unter dieser gemeldeten Leitung (Megabit pro Sekunde) gleich die leichte Datei (Ø 4,5 bzw. 2,5 statt 8,7 bzw. 4,3 Mbit/s).
     Das ist nur ein Hinweis (Chrome meldet höchstens 10 und schätzt oft zu niedrig); ob es wirklich reicht, misst check() beim Laden.
     rate / rateL: Datenmenge je Filmsekunde in Megabit (volle / leichte Datei). Der Anfang (Gel) ist leicht, Erde und Gras sind schwer,
     deshalb rechnet check() mit dieser Tabelle statt mit dem Durchschnitt. */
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
  var RISE = 600;
  function rise(el, delay, dy) { anim(el, [{ opacity: 0, transform: 'translateY(' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { delay: delay, duration: RISE, easing: OUT }); }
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

  /* Der Text steigt herein (das Menü steht von Anfang an da). Danach gibt die Start-Animation an die normalen Regeln der Seite ab. */
  function release() {
    if (!doc.classList.contains('intro')) return;
    /* erst die Übergänge sperren, dann die Animationen lösen: so springt beim Übergeben nichts */
    doc.classList.add('intro-hold'); doc.classList.remove('intro');
    anims.forEach(function (a) { try { a.cancel(); } catch (err) {} }); anims = [];
    requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.remove('intro-hold'); }); });
  }
  function content() {
    rise($('#top .hero__copy'), 0, 22); rise($('#top .hero__side'), 120, 16);
    setTimeout(release, 120 + RISE + 80);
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

  /* ---------- Textzeile links oben: „Film ansehen“ / „Film anhalten“ / „Film fortsetzen“ / „Film noch einmal“ ---------- */
  function mode(m) { if (again) again.setAttribute('data-mode', m); }
  function onAgain() { again.disabled = false; again.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { again.classList.add('is-on'); }); }); }
  /* während des Films: anhalten können (Bewegung, die länger als fünf Sekunden läuft, muss sich anhalten lassen) */
  function pauseCtl() { if (!again) return; mode('pause'); label('Film anhalten'); onAgain(); }
  function showAgain(text, delay) {
    if (!again) return;
    setTimeout(function () {
      if (running || film) return;
      mode('play'); label(text); again.disabled = false; again.hidden = false;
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
    if (film.paused && !film.ended) return;   /* angehalten: die Schleife ruht, bis „Film fortsetzen“ sie neu startet */
    setWord(cue(film.currentTime)); luma();
    if (film.ended) { hand(); return; }
    raf = requestAnimationFrame(tick);
  }
  /* Ende des Films: die Tilde der Seite liegt schon darunter, der Film blendet aus, das Licht läuft einmal herum */
  function hand() {
    if (!running) return; running = false; cancelAnimationFrame(raf); clearTimeout(stall);
    setWord('Haltung'); dropFlip(); hideAgain();
    hero.classList.remove('is-wait'); hero.classList.remove('is-film');
    var v = film;
    if (v && v.animate) { var a = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'both' }); a.onfinish = function () { dropFilm(v); }; } else dropFilm(v);
    if (!reduced) light(350, 1500);
    setTimeout(function () { showAgain('Film noch einmal'); }, 1100);
  }
  /* sofort ans Ende (Hero aus dem Bild gescrollt, Fenster stark verändert) */
  function finish() {
    if (!film) return;
    running = false; cancelAnimationFrame(raf); clearTimeout(stall); dropFlip(); dropFilm();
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
  var stall = 0;
  function startFilm(auto) {
    if (film || running) return;
    F = small.matches ? FILMS.handy : FILMS.gross;
    var cn = navigator.connection, lite = !!(cn && cn.downlink && cn.downlink < F.mbit);
    var v = document.createElement('video'), started = false, poll = 0, t0 = performance.now(), tStart = t0;
    v.className = 'hero__film';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    v.style.opacity = '0';
    hero.insertBefore(v, band); film = v; place();
    function fail() {
      if (started || film !== v) return;
      clearTimeout(poll); dropFilm(v); setWord('Haltung', true);
      if (auto) lichtrunde(); else showAgain('Film ansehen');
    }
    /* Reicht das Geladene, damit der Film ohne Stocken durchläuft? Aus dem bisher Geladenen ergibt sich die Ladegeschwindigkeit;
       für jeden späteren Moment des Films muss dann bis dahin (mit 0,6 s Vorlauf) genug angekommen sein. 10 % Reserve (die Messung selbst ist schon vorsichtig, weil sie die Wartezeit bis zum ersten Byte mitzählt). */
    function cum(tab, t) { var x = 0, i = 0; for (; i < Math.floor(t) && i < tab.length; i++) x += tab[i]; if (i < tab.length) x += tab[i] * (t - i); return x; }
    function fits(tab, have, R, wait, T) { for (var t = 0; t <= T; t += 0.5) if (cum(tab, Math.min(T, t + 0.6)) > have + R * (wait + t)) return false; return true; }
    function check() {
      if (started || film !== v) return;
      var el = Math.max(0.3, (performance.now() - t0) / 1000), T = v.duration || 14.6, b = 0, tab = lite ? F.rateL : F.rate;
      try { if (v.buffered.length) b = v.buffered.end(v.buffered.length - 1); } catch (e) {}
      if (v.readyState >= 3) {
        var have = cum(tab, b), R = have / el * 0.9;
        /* fertig geladen, oder genug Vorrat, oder der Browser lädt von sich aus nicht weiter (dann hält er den Vorrat für ausreichend) */
        if (b >= T - 0.1 || (b >= 1.5 && fits(tab, have, R, 0, T)) || (v.networkState === 1 && b >= 3)) { go(); return; }
        /* die volle Datei wäre auch nach weiteren 3,5 s Warten zu schwer: einmal auf die leichte wechseln */
        if (!lite && el > 2 && !fits(F.rate, have, R, 3.5, T)) { lite = true; t0 = performance.now(); v.src = F.leicht; v.load(); }
      }
      if (performance.now() - tStart > (lite ? 6500 : 4500)) { fail(); return; }
      poll = setTimeout(check, 150);
    }
    function go() {
      if (started || film !== v) return; started = true; clearTimeout(poll);
      running = true; hero.classList.add('is-film'); place();
      shown = ''; setWord('Idee', true);
      buildFlip(); place();
      if (v.animate) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out', fill: 'both' }); else v.style.opacity = '1';
      setTimeout(function () { hero.classList.remove('is-wait'); }, 450);
      pauseCtl();
      var p = v.play(); if (p && p.catch) p.catch(function () { started = false; running = false; cancelAnimationFrame(raf); dropFlip(); hero.classList.remove('is-film'); setWord('Haltung', true); hideAgain(); fail(); });
      raf = requestAnimationFrame(tick);
    }
    v.addEventListener('ended', hand);
    v.addEventListener('error', function () { if (!started) fail(); else if (film === v) finish(); });
    /* stockt der Film unterwegs doch länger als 2,5 Sekunden, geht es gleich ans Ende statt zu ruckeln */
    v.addEventListener('waiting', function () { if (!running || film !== v) return; clearTimeout(stall); stall = setTimeout(function () { if (running && film === v && !v.paused && v.readyState < 3) finish(); }, 2500); });
    v.addEventListener('playing', function () { clearTimeout(stall); });
    /* angehalten und gesprungen: Wort und helle Schrift trotzdem zum Bild passend */
    v.addEventListener('seeked', function () { if (running && film === v) { setWord(cue(v.currentTime), true); luma(); } });
    v.src = lite ? F.leicht : F.src; v.load();
    poll = setTimeout(check, 150);
  }

  if (again) again.addEventListener('click', function () {
    if (running && film) {
      if (film.paused) {
        mode('pause'); label('Film anhalten');
        var p = film.play(); if (p && p.catch) p.catch(function () {});
        cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      } else { film.pause(); clearTimeout(stall); mode('play'); label('Film fortsetzen'); }
      return;
    }
    if (film) return;
    mode('play'); label('Film lädt'); again.disabled = true;
    startFilm(false);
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
  /* kurz warten, bis Bild und Schrift da sind, damit nichts nachspringt (höchstens 0,35 Sekunden; das Menü steht schon) */
  var need = 2, ok = function () { if (--need <= 0) go(); };
  if (img && !img.complete) { img.addEventListener('load', ok); img.addEventListener('error', ok); } else ok();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok); else ok();
  setTimeout(go, 350);
})();

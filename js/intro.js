/* eq-valent · Start-Animation des Heros
   Läuft einmal beim Öffnen der Seite (Klasse "intro" am html, gesetzt im head). Bewegt wird nur über transform und opacity.
   Das Licht auf der Chrom-Tilde führt die Animation über window.evLight = [x, y] (Anteile der Bildbreite/-höhe, y von unten),
   main.js liest den Wert in seiner Zeichenschleife. Jede Eingabe (Scrollen, Tippen, Taste) springt sofort ans Ende.
   Fassung „Lichtrunde“ (von Sid am 16.12.2026 aus vier Fassungen gewählt; die anderen liegen im Vorschau-Artefakt). */
(function () {
  'use strict';
  var doc = document.documentElement;
  var OUT = 'cubic-bezier(.22,.8,.24,1)', INOUT = 'cubic-bezier(.65,0,.35,1)';
  var anims = [], timer = 0, lraf = 0, playing = false;
  window.evIntroOn = true;

  function $(s) { return document.querySelector(s); }
  function anim(el, frames, opt) { if (!el) return null; opt.fill = 'both'; var a = el.animate(frames, opt); anims.push(a); return a; }
  function rise(el, delay, dy) { anim(el, [{ opacity: 0, transform: 'translateY(' + dy + 'px)' }, { opacity: 1, transform: 'none' }], { delay: delay, duration: 850, easing: OUT }); }
  function tr(x, y, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')'; }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  /* Licht: fn(p) liefert für p von 0 bis 1 die Stelle; davor steht es am Anfang, danach übernimmt wieder main.js */
  function light(fn, delay, dur) {
    var t0 = performance.now() + delay;
    window.evLight = fn(0);
    cancelAnimationFrame(lraf);
    (function step(now) {
      var p = (now - t0) / dur;
      if (p >= 1 || !playing) { window.evLight = null; return; }
      window.evLight = fn(p < 0 ? 0 : p);
      lraf = requestAnimationFrame(step);
    })(performance.now());
  }

  function content(t, e) {
    rise(e.head, t, -14);
    rise(e.h1, t + 90, 26); rise(e.sub, t + 210, 22); rise(e.act, t + 330, 20); rise(e.note, t + 450, 16);
    return t + 450 + 850;
  }

  var RUN = {
    /* a · Lichtrunde: Tilde groß in der Bildmitte, das Licht läuft einmal ganz herum, dann gleitet sie an ihren Platz */
    a: function (e, g) {
      var T = 3300, k = function (ms) { return ms / T; };
      anim(e.art, [
        { opacity: 0, transform: tr(g.dx, g.dy, g.s * 0.94), offset: 0, easing: OUT },
        { opacity: 1, transform: tr(g.dx, g.dy, g.s), offset: k(650), easing: 'linear' },
        { opacity: 1, transform: tr(g.dx, g.dy, g.s), offset: k(2150), easing: INOUT },
        { opacity: 1, transform: 'none', offset: 1 }
      ], { duration: T });
      /* Kreis im Uhrzeigersinn, Start und Ende links oben (dort steht das Licht der ganzen Seite) */
      light(function (p) { var w = (135 - 360 * ease(p)) * Math.PI / 180; return [0.5 + 0.62 * Math.cos(w), 0.5 + 1.02 * Math.sin(w)]; }, 350, 2000);
      return content(2850, e);
    },
    /* f · nach dem Film: die Tilde steht schon groß in der Bildmitte (dort endet der Film). Kurze Lichtrunde, dann an ihren Platz */
    f: function (e, g) {
      var T = 2700, k = function (ms) { return ms / T; };
      anim(e.art, [
        { opacity: 1, transform: tr(g.dx, g.dy, g.s), offset: 0, easing: 'linear' },
        { opacity: 1, transform: tr(g.dx, g.dy, g.s), offset: k(1600), easing: INOUT },
        { opacity: 1, transform: 'none', offset: 1 }
      ], { duration: T });
      light(function (p) { var w = (135 - 360 * ease(p)) * Math.PI / 180; return [0.5 + 0.62 * Math.cos(w), 0.5 + 1.02 * Math.sin(w)]; }, 350, 1500);
      return content(2300, e);
    }
  };

  /* Film vor der Animation (assets/video/tilde-film.mp4 mit 1280 × 720 und tilde-film-1080.mp4, beide ohne Ton): Erde, Gras, Feuer, am Ende liegt die Chrom-Tilde
     in der Bildmitte. tw ist der Anteil der Tilde an der Bildbreite im letzten Bild, ratio ihr Seitenverhältnis Höhe zu Breite.
     Der Film wird so groß gezeigt, dass er das Fenster füllt. Wäre die Tilde dann zu groß (Hochformat), wird er kleiner gezeigt
     und läuft an den Rändern weich in den Seitenhintergrund aus (CSS-Maske). */
  var FILM = { src: 'assets/video/tilde-film.mp4', big: 'assets/video/tilde-film-1080.mp4', w: 1280, h: 720, tw: 0.4557, ratio: 494 / 875 };
  var film = null, filmTimer = 0;
  function filmGeo() {
    var vw = window.innerWidth, vh = window.innerHeight, c = Math.max(vw / FILM.w, vh / FILM.h), t = FILM.tw * FILM.w * c;
    if (t > vw * 0.92 || t * FILM.ratio > vh * 0.66) { t = Math.min(vw * 0.9, vh * 0.62 / FILM.ratio); c = t / (FILM.tw * FILM.w); }
    return { t: t, w: FILM.w * c, h: FILM.h * c, left: (vw - FILM.w * c) / 2, top: (vh - FILM.h * c) / 2 };
  }
  function filmOff() {
    clearTimeout(filmTimer);
    if (film) {
      /* Laden des Films beenden, falls er noch nicht fertig geladen ist (zum Beispiel nach dem Überspringen) */
      var fv = film.querySelector('video');
      if (fv) { try { fv.pause(); fv.removeAttribute('src'); fv.load(); } catch (e) {} }
      if (film.parentNode) film.parentNode.removeChild(film);
    }
    film = null;
  }

  function geo(art) {
    var r = art.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.max(1, Math.min(1.5, vw * 0.9 / r.width, vh * 0.62 / r.height));
    if (film) s = filmGeo().t / r.width;
    return { dx: vw / 2 - (r.left + r.width / 2), dy: vh / 2 - (r.top + r.height / 2), s: s };
  }

  function clear() {
    clearTimeout(timer); cancelAnimationFrame(lraf); window.evLight = null;
    anims.forEach(function (a) { try { a.cancel(); } catch (err) {} }); anims = [];
  }

  function done() {
    if (!playing) return;
    playing = false;
    /* erst die Übergänge sperren, dann die Animationen lösen: so springt beim Übergeben an die normalen Regeln nichts */
    doc.classList.add('intro-hold'); doc.classList.remove('intro');
    window.evArtScale = 1; if (window.evArtSize) window.evArtSize();
    clear(); filmOff();
    requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.remove('intro-hold'); }); });
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.removeEventListener(n, skip, true); });
  }
  function skip() { done(); }

  function play(name) {
    var e = { art: $('#hero-art'), head: $('#header'), inner: $('#top .hero__inner'), h1: $('#top .h1'), sub: $('#top .hero__sub'), act: $('#top .hero__actions'), note: $('#top .hero__note') };
    if (!e.art || !e.inner || !e.art.animate || !RUN[name]) { doc.classList.remove('intro'); return; }
    clear();
    window.scrollTo(0, 0);
    doc.classList.remove('intro-hold'); doc.classList.add('intro');
    playing = true;
    var g = geo(e.art);
    /* die Tilde steht gleich vergrößert im Bild: Zeichenfläche in dieser Größe rechnen lassen */
    window.evArtScale = g.s; if (window.evArtSize) window.evArtSize();
    var end = RUN[name](e, g);
    timer = setTimeout(done, end + 60);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, skip, { capture: true, passive: true }); });
  }

  /* Film zeigen, danach nahtlos an die Tilde der Seite übergeben. Lädt der Film nicht rechtzeitig oder darf er nicht von
     selbst starten, läuft stattdessen gleich die normale Lichtrunde. */
  function playFilm() {
    var art = $('#hero-art');
    if (!art || !art.animate) { play('a'); return; }
    /* Wer im Browser „Daten sparen“ eingeschaltet hat oder eine sehr langsame Verbindung meldet, bekommt den Film (rund 1,8 MB) nicht geladen, sondern gleich die Lichtrunde. */
    var cn = navigator.connection;
    if (cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))) { play('a'); return; }
    var v = document.createElement('video'), box = document.createElement('div'), started = false, handed = false;
    box.className = 'film'; v.className = 'film__v';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    function place() { var g = filmGeo(); v.style.width = g.w + 'px'; v.style.height = g.h + 'px'; v.style.left = g.left + 'px'; v.style.top = g.top + 'px'; }
    place(); box.appendChild(v); document.body.appendChild(box); film = box;
    window.scrollTo(0, 0);
    playing = true;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, skip, { capture: true, passive: true }); });
    function fallback() { if (started || handed || film !== box) return; handed = true; filmOff(); playing = false; play('a'); }
    function hand() {
      if (handed || film !== box) return; handed = true;
      /* Die Tilde der Seite steht jetzt genau dort, wo sie im letzten Filmbild liegt. Dann blendet der Film aus. */
      play('f');
      window.evLight = [0.06, 1.22];
      var a = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in-out', fill: 'both' });
      a.onfinish = function () { if (film === box) filmOff(); };
    }
    v.addEventListener('playing', function () { started = true; });
    v.addEventListener('ended', hand);
    v.addEventListener('error', fallback);
    window.addEventListener('resize', function () { if (film === box) place(); }, { passive: true });
    filmTimer = setTimeout(fallback, 3500);
    /* große Bildschirme bekommen die hochgerechnete, nachgeschärfte Fassung (1920 × 1080), Handys die kleine */
    v.src = window.innerWidth * (window.devicePixelRatio || 1) >= 1500 ? FILM.big : FILM.src;
    var pr = v.play(); if (pr && pr.catch) pr.catch(fallback);
  }

  window.evIntro = { play: play, film: playFilm };

  if (!doc.classList.contains('intro')) return;
  var first = 'a', img = $('.hero__moss'), went = false;
  function go() { if (went) return; went = true; playFilm(); }
  /* kurz warten, bis Bild und Schrift da sind, damit nichts nachspringt (höchstens 0,9 Sekunden) */
  var need = 2, ok = function () { if (--need <= 0) go(); };
  if (img && !img.complete) { img.addEventListener('load', ok); img.addEventListener('error', ok); } else ok();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok); else ok();
  setTimeout(go, 900);
})();

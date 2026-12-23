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
   Langsame Leitung (seit 23.12.2026): Für Browser mit AV1 gibt es eine schnelle Fassung (2,3 MB statt 8 bis 16 MB), die auch bei
   1,5 Megabit pro Sekunde nach wenigen Sekunden von selbst anläuft. Reicht die Leitung auch dafür nicht, lädt die kleinste Fassung leise
   weiter, während der Hero schon freigegeben ist (Lichtrunde), und der Film startet von selbst, sobald er ohne Stocken durchläuft
   (bis 30 Sekunden nach dem Öffnen, solange der Besucher oben im Hero ist). Danach wartet er fertig geladen auf „Film ansehen“. Ist sie beim Klick noch nicht da, zeigt die Zeile, wie weit sie geladen ist
   („Film lädt · 40 %“), und der Film startet erst, wenn er ganz da ist. Stockt ein laufender Film zum zweiten Mal, geht es ans Ende
   statt zu ruckeln, und die Datei lädt für „Film noch einmal“ ganz nach.
   Bewegt wird nur über transform und opacity. Das Licht auf der Chrom-Tilde führt window.evLight = [x, y]
   (Anteile der Bildbreite/-höhe, y von unten), main.js liest den Wert in seiner Zeichenschleife. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var OUT = 'cubic-bezier(.22,.8,.24,1)';
  window.evIntroOn = true;
  /* Zeichen an die anderen Skripte: Der Film braucht die Leitung nicht mehr (ganz geladen, zu Ende, abgebrochen oder gar nicht geplant).
     Bis dahin warten Bilder, die erst später gebraucht werden (Relief der Chrom-Tilde in main.js, Sonne in sonne.js),
     damit sie dem Film an langsamen Leitungen nichts wegnehmen. */
  function free() {
    if (window.evFilmFrei) return; window.evFilmFrei = true;
    try { window.dispatchEvent(new Event('ev-film-frei')); } catch (e) {}
  }

  function $(s) { return document.querySelector(s); }
  var hero = $('#top'), art = $('#hero-art'), band = $('#hero-band'), again = $('#hero-again'), wordEl = $('#hero-word');
  if (!hero || !art || !band || !wordEl || !hero.classList.contains('hero--film')) { doc.classList.remove('intro'); free(); return; }

  /* Die beiden Dateien: w und h sind ihre Bildpunkte. tw ist der Anteil des Tilden-Kastens (#hero-art) an der Filmbreite,
     cx und cy seine Mitte im Film. Gemessen am letzten Filmbild gegen die Tilde der Seite.
     Die Handy-Datei ist derselbe Film, nur seitlich auf die Mitte beschnitten (mehr sieht man am Handy ohnehin nicht). */
  var FILMS = {
    gross: { src: 'assets/video/tilde-film-hd.mp4', leicht: 'assets/video/tilde-film-hd-leicht.mp4', mbit: 5, bytes: 8171453,
             a1: 'assets/video/tilde-film-hd-av1.mp4', a0: 'assets/video/tilde-film-hd-av1-schnell.mp4', bytesA1: 4006255, bytesA0: 2300267,
             rateA1: [0.4, 0.6, 0.8, 1.7, 5.6, 4.3, 4.1, 4.5, 5.5, 1.2, 1.5, 0.7, 0.8, 0.1, 0.3],
             rateA0: [0.2, 0.3, 0.5, 0.9, 3.1, 2.4, 2.6, 2.4, 3.4, 0.7, 0.9, 0.4, 0.4, 0.1, 0.2],
             rate: [3.9, 5.6, 4.8, 11.0, 15.5, 18.1, 10.2, 17.4, 14.2, 11.4, 4.2, 7.0, 2.8, 1.2, 0.1],
             rateL: [1.6, 2.3, 1.8, 5.0, 8.5, 10.4, 4.9, 10.2, 8.6, 5.9, 1.6, 3.5, 1.2, 0.5, 0.1], w: 1920, h: 1080, tw: 0.4576, cx: 0.4997, cy: 0.5001 },
    handy: { src: 'assets/video/tilde-film-handy.mp4', leicht: 'assets/video/tilde-film-handy-leicht.mp4', mbit: 3, bytes: 4606536,
             a1: 'assets/video/tilde-film-handy-av1.mp4', a0: 'assets/video/tilde-film-handy-av1-schnell.mp4', bytesA1: 3547190, bytesA0: 2070379,
             rateA1: [0.3, 0.5, 0.8, 1.6, 4.4, 3.0, 3.9, 4.6, 5.4, 1.0, 1.3, 0.7, 0.6, 0.1, 0.3],
             rateA0: [0.2, 0.3, 0.4, 0.8, 2.5, 1.7, 2.5, 2.4, 3.4, 0.6, 0.8, 0.4, 0.3, 0.1, 0.2],
             rate: [1.2, 2.1, 1.6, 4.6, 7.4, 7.7, 5.2, 11.8, 10.2, 5.8, 1.3, 3.0, 0.7, 0.4, 0.1],
             rateL: [0.7, 1.2, 0.8, 2.8, 4.6, 4.7, 2.9, 7.2, 6.0, 3.3, 0.7, 1.9, 0.4, 0.3, 0.1], w: 1120, h: 1080, tw: 0.7845, cx: 0.4986, cy: 0.5001 }
  };
  /* mbit: unter dieser gemeldeten Leitung (Megabit pro Sekunde) gleich die leichte Datei (Ø 4,5 bzw. 2,5 statt 8,7 bzw. 4,3 Mbit/s).
     Das ist nur ein Hinweis (Chrome meldet höchstens 10 und schätzt oft zu niedrig); ob es wirklich reicht, misst check() beim Laden.
     bytes: Größe der leichten Datei (für die Anzeige beim Vorladen, falls der Server die Größe nicht nennt).
     a1 / a0 (seit 23.12.2026): derselbe Film in Full HD im Format AV1, das bei gleicher Bildgröße mit etwa der halben Datenmenge auskommt.
     a1 ersetzt die leichte Datei (Ø 2,2 statt 4,5 Mbit/s bei fast gleichem Bild), a0 ist die schnelle Fassung für langsame Leitungen
     (Ø 1,3 Mbit/s, 2,3 MB, in Erde und Gras sichtbar weicher). Beide nur, wenn der Browser meldet, dass er AV1 flüssig abspielt (AV1);
     sonst bleibt es bei den beiden H.264-Dateien. rateA1 / rateA0: ihre Datenmenge je Filmsekunde.
     rate / rateL: Datenmenge je Filmsekunde in Megabit (volle / leichte Datei). Der Anfang (Gel) ist leicht, Erde und Gras sind schwer,
     deshalb rechnet check() mit dieser Tabelle statt mit dem Durchschnitt. */
  /* ab welcher Sekunde welches Material zu sehen ist */
  var CUES = [[0, 'Idee'], [3.65, 'Substanz'], [6.9, 'Leben'], [9.7, 'Feuer'], [12.25, 'Haltung']];
  var EDGE = [0.06, 0.94, 0.05, 0.91];   /* weiche Ränder des Films, wie in der CSS-Maske von .hero__film */
  /* Die Ränder, wie sie gerade gelten (place() setzt sie): links von L0 (unsichtbar) bis L1 (voll), rechts ab ER, oben bis ET, unten ab EB.
     Seit 23.12.2026: Einen weichen Rand gibt es nur dort, wo der Film innerhalb des Heros endet. Reicht er bis an den Rand des Heros
     (Fensterrand, Menü) oder verschwindet er unter einer eigenen Textfläche, bleibt er dort voll – so entsteht keine Kante mitten im Bild. */
  var L0 = 0, L1 = EDGE[0], ER = EDGE[1], ET = EDGE[2], EB = EDGE[3];
  function opaque(el) {
    var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor); if (!m) return false;
    var q = m[1].split(/[\s,\/]+/); return q.length < 4 || parseFloat(q[3]) > 0.95;
  }

  var small = window.matchMedia('(max-width:40rem)');
  var reduced = false, blendOK = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { blendOK = window.CSS && CSS.supports('mix-blend-mode', 'screen') && CSS.supports('mix-blend-mode', 'multiply'); } catch (e) {}

  /* Kann der Browser AV1 flüssig abspielen? Die Antwort kommt nach wenigen Millisekunden; bis dahin wartet codec(fn). */
  var LIN = !!(navigator.userAgentData || window.chrome);   /* Chrome-Familie: siehe check() */
  var AV1 = false, codecDone = false, codecWait = [];
  function codec(fn) { if (codecDone) fn(); else codecWait.push(fn); }
  (function () {
    function done(ok) { if (codecDone) return; AV1 = !!ok; codecDone = true; codecWait.splice(0).forEach(function (f) { f(); }); }
    var type = 'video/mp4; codecs="av01.0.08M.08"';
    try {
      var t = document.createElement('video'), mc = navigator.mediaCapabilities;
      if (!t.canPlayType || !t.canPlayType(type) || !mc || !mc.decodingInfo) { done(false); return; }
      mc.decodingInfo({ type: 'file', video: { contentType: type, width: 1920, height: 1080, bitrate: 2500000, framerate: 30 } })
        .then(function (r) { done(r && r.supported && r.smooth); }, function () { done(false); });
      setTimeout(function () { done(false); }, 400);
    } catch (e) { done(false); }
  })();
  /* Die Fassungen einer Größe, von schwer nach leicht: volle Datei, leichte Datei, mit AV1 zusätzlich die schnelle */
  function tiers(f) {
    var t = [{ src: f.src, rate: f.rate, bytes: 0 }];
    t.push(AV1 ? { src: f.a1, rate: f.rateA1, bytes: f.bytesA1 } : { src: f.leicht, rate: f.rateL, bytes: f.bytes });
    if (AV1) t.push({ src: f.a0, rate: f.rateA0, bytes: f.bytesA0 });
    return t;
  }
  function least(f) { var t = tiers(f); return t[t.length - 1]; }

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
      if (running || (film && !late) || want) return;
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
    var hw = hero.clientWidth, hh = hero.clientHeight, pc = function (v) { return (v * 100).toFixed(2) + '%'; };
    /* liegt der Text als eigene, deckende Fläche über dem Filmende, braucht der Film unten keinen Verlauf */
    var sheet = opaque(band) && band.offsetTop < top + H;
    L0 = 0; L1 = left > 2 ? EDGE[0] : 0; ER = left + W < hw - 2 ? EDGE[1] : 1; ET = top > 2 ? EDGE[2] : 0; EB = top + H < hh - 2 && !sheet ? EDGE[3] : 1;
    var mh = L1 > 0 ? 'transparent,#000 ' + pc(L1) : '#000 0%', mv = (ET > 0 ? 'transparent,#000 ' + pc(ET) : '#000 0%') + ',' + (EB < 1 ? '#000 ' + pc(EB) + ',transparent' : '#000 100%');
    if (small.matches && !sheet) {
      /* Handy: der Film läuft knapp über dem Text weich aus, dort liegt nie etwas hinter der Schrift */
      var b = Math.min(H, band.offsetTop - top - 2), a = Math.min(b - 8, Math.max(o[1] + ah - top + 8, b - 70));
      mv = (ET > 0 ? 'transparent 0,#000 ' + pc(ET) : '#000 0') + ',#000 ' + a.toFixed(0) + 'px,transparent ' + b.toFixed(0) + 'px';
    } else if (!small.matches) {
      /* Steht der Text links neben der Tilde (statt darunter), läuft der Film weich aus, bevor er den Text erreicht:
         zwischen dem rechten Rand des Textes und dem linken Rand der Tilde. */
      var tr = 0;
      [].forEach.call(band.querySelectorAll('.hero__copy,.hero__side'), function (el) {
        var p = offset(el); if (p[1] < o[1] + ah && p[1] + el.offsetHeight > o[1]) tr = Math.max(tr, p[0] + el.offsetWidth);
      });
      if (tr > 0 && tr < o[0]) {
        L1 = Math.max(EDGE[0], (o[0] - left) / W - 0.005); L0 = Math.max(0, Math.min(L1 - 0.05, (tr - left) / W));
        /* weicher Verlauf in fünf Stufen (langsam an, langsam aus), damit auch dunkle Erde ohne sichtbare Kante ausläuft */
        var d = L1 - L0, st = function (f) { return pc(L0 + d * f); };
        mh = 'transparent ' + st(0) + ',rgba(0,0,0,.1) ' + st(0.25) + ',rgba(0,0,0,.5) ' + st(0.55) + ',rgba(0,0,0,.9) ' + st(0.82) + ',#000 ' + st(1);
      }
    }
    var ms = 'linear-gradient(to right,' + mh + ',' + (ER < 1 ? '#000 ' + pc(ER) + ',transparent' : '#000 100%') + '),linear-gradient(to bottom,' + mv + ')';
    film.style.webkitMaskImage = ms; film.style.maskImage = ms;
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
    if (L0 > 0) kx.fillRect(x - 1, y, L0 * w + 2, h);
    [[L0, L1, 1, 0, 1], [ER, 1, 0, 1, 1], [0, ET, 1, 0, 0], [EB, 1, 0, 1, 0]].forEach(function (q) {
      if (q[1] - q[0] <= 0) return;
      var hor = q[4] === 1, gr = hor ? kx.createLinearGradient(x + q[0] * w, 0, x + q[1] * w, 0) : kx.createLinearGradient(0, y + q[0] * h, 0, y + q[1] * h);
      gr.addColorStop(0, 'rgba(' + c + ',' + q[2] + ')'); gr.addColorStop(1, 'rgba(' + c + ',' + q[3] + ')');
      kx.fillStyle = gr;
      if (hor) kx.fillRect(x + q[0] * w, y, (q[1] - q[0]) * w, h); else kx.fillRect(x, y + q[0] * h, w, (q[1] - q[0]) * h);
    });
  }

  /* ---------- Film ganz in den Speicher laden (langsame Leitung, seit 23.12.2026) ----------
     Aus dem Speicher läuft der Film ohne Stocken, egal wie langsam die Leitung ist. Geladen wird immer die kleinste Fassung
     (mit AV1 die schnelle, 2,3 MB; sonst die leichte H.264-Datei). */
  var store = { key: '', url: '', p: null, on: null };
  function preload(f, cb) {
    var q = least(f), key = q.src;
    if (store.key === key && (store.url || store.p)) { store.on = cb || null; return store.p; }
    if (!window.fetch || !window.Blob || !window.URL || !URL.createObjectURL) return null;
    store.key = key; store.url = ''; store.on = cb || null;
    store.p = fetch(key).then(function (r) {
      if (!r.ok) throw new Error('Film');
      var total = +r.headers.get('content-length') || q.bytes, got = 0, parts = [];
      if (!r.body || !r.body.getReader) return r.blob();
      var rd = r.body.getReader();
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) return new Blob(parts, { type: 'video/mp4' });
          parts.push(x.value); got += x.value.length;
          if (store.on && store.key === key) store.on(Math.min(0.99, got / total));
          return pump();
        });
      })();
    }).then(function (b) {
      if (store.key !== key) return false;
      store.url = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' })); return true;
    }).catch(function () { if (store.key === key) { store.key = ''; store.p = null; } return false; });
    return store.p;
  }
  /* leise im Hintergrund (nicht bei „Daten sparen“) */
  function quiet() { var cn = navigator.connection; return F && !(cn && cn.saveData) ? preload(F) : null; }
  /* Die Leitung war zum Mitladen zu langsam: Der Film lädt leise ganz und startet dann von selbst, solange der Besucher noch oben im Hero ist
     und seit dem Öffnen nicht mehr als 25 Sekunden vergangen sind. Danach bleibt es bei der Zeile „Film ansehen“. */
  function later() {
    var p = quiet(); if (!p) return;
    p.then(function (ok) {
      if (!ok || film || running || performance.now() > 25000 || window.scrollY > 40) return;
      var r = hero.getBoundingClientRect();
      if (Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) < r.height * 0.5) return;
      startFilm(false);
    });
  }
  /* auf Klick: ganz laden, den Stand in der Textzeile zeigen, dann abspielen */
  function whole() {
    var p = F && again ? preload(F, function (q) { if (!film && !running) label('Film lädt · ' + Math.round(q * 100) + ' %'); }) : null;
    if (!p) { showAgain('Film ansehen'); return; }
    mode('play'); label('Film lädt'); again.disabled = true; again.hidden = false; again.classList.add('is-on');
    p.then(function (ok) {
      store.on = null;
      if (film || running) return;
      var r = hero.getBoundingClientRect();
      /* nicht geklappt, oder der Hero steht inzwischen nicht mehr im Bild: dann startet nichts von selbst */
      if (!ok || Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) < r.height * 0.5) { showAgain('Film ansehen'); return; }
      startFilm(false);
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
    if (!window.evFilmFrei) { try { if (film.buffered.length && film.buffered.end(film.buffered.length - 1) >= (film.duration || 14.6) - 0.1) free(); } catch (e) {} }
    if (film.ended) { hand(); return; }
    raf = requestAnimationFrame(tick);
  }
  /* Ende des Films: die Tilde der Seite liegt schon darunter, der Film blendet aus, das Licht läuft einmal herum */
  function hand() {
    free();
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
    free();
    var was = late; late = false; want = false;
    running = false; cancelAnimationFrame(raf); clearTimeout(stall); dropFlip(); dropFilm();
    hero.classList.remove('is-wait'); hero.classList.remove('is-film');
    setWord('Haltung', true); showAgain(was ? 'Film ansehen' : 'Film noch einmal');
  }
  /* Ersatz, wenn der Film nicht von selbst laufen kann oder soll: die Tilde erscheint, das Licht läuft einmal herum */
  function lichtrunde() {
    free();   /* die Lichtrunde braucht das Relief der Chrom-Tilde */
    hero.classList.remove('is-wait');
    var a = anim(art, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: OUT });
    /* ist die Start-Animation schon abgegeben, räumt sich diese Bewegung selbst weg */
    if (a) a.onfinish = function () { if (!doc.classList.contains('intro')) { try { a.cancel(); } catch (err) {} } };
    light(350, 2000);
    showAgain('Film ansehen', 2400);
  }
  var stall = 0;
  /* late: Der Film lädt noch im Hintergrund weiter, der Hero ist schon freigegeben (Tilde und Lichtrunde sind da). Er startet von selbst,
     sobald er ohne Stocken durchläuft – solange der Besucher noch oben im Hero ist und seit dem Öffnen höchstens 30 Sekunden vergangen sind.
     Danach wartet er fertig geladen auf den Klick. want: Der Besucher hat währenddessen „Film ansehen“ geklickt. */
  var late = false, want = false;
  function inView() {
    var r = hero.getBoundingClientRect();
    return document.visibilityState !== 'hidden' && window.scrollY <= 40 && Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0) >= r.height * 0.5;
  }
  function startFilm(auto) {
    if (film || running) return;
    F = small.matches ? FILMS.handy : FILMS.gross;
    /* Mit welcher Fassung es losgeht, sagt die gemeldete Leitung: bei gemeldetem 2G/3G gleich die schnelle (nur AV1), bei mäßiger Leitung
       die leichte, sonst die volle. Das ist nur ein Hinweis (die gemeldete Zahl allein ist oft zu niedrig, deshalb führt sie nie zur
       schnellen Fassung); ob es wirklich reicht, misst check() beim Laden und wechselt notfalls auf eine kleinere Fassung. */
    var TI = tiers(F), last = TI.length - 1, k = 0, cn = navigator.connection;
    if (cn) {
      if (AV1 && /(^|-)[23]g$/.test(cn.effectiveType || '')) k = last;
      else if (cn.downlink && cn.downlink < F.mbit) k = 1;
    }
    /* liegt die kleinste Fassung schon ganz im Speicher, läuft der Film von dort */
    var ready = !!store.url && store.key === TI[last].src, stalls = 0;
    /* die Datei lädt gerade schon ganz (die Leitung war eben zu langsam): nicht noch einmal mitladen, sondern darauf warten */
    if (!auto && !ready && store.p && store.key === TI[last].src) { whole(); return; }
    var v = document.createElement('video'), started = false, poll = 0, t0 = performance.now(), tStart = t0, hist = [], more = false;
    late = false; want = false;
    /* iPhones und Browser im Datensparmodus laden ein Video nicht vor, sondern erst, wenn es abgespielt wird. Dann käme hier nie genug
       an. Meldet der Browser, dass er nicht weiterlädt, obwohl noch kein Bild da ist, wird der Film deshalb unsichtbar angespielt
       (kick). Die Prüfung läuft normal weiter, und zum sichtbaren Start springt er an den Anfang zurück.
       Auf einem echten iPhone ist das noch nicht bestätigt (Stand 23.12.2026). */
    var kicked = false;
    function kick() { if (kicked || started || film !== v) return; kicked = true; try { var kp = v.play(); if (kp && kp.catch) kp.catch(function () {}); } catch (e) {} }
    /* so lange darf der Hero auf den Film warten; nach einem Wechsel der Fassung etwas länger, höchstens 9 Sekunden */
    var deadline = tStart + (k === 0 ? 4500 : 6500);
    v.className = 'hero__film';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('aria-hidden', 'true');
    v.style.opacity = '0';
    hero.insertBefore(v, band); film = v; place();
    /* Der Film lässt sich so nicht abspielen (Fehler beim Laden oder Starten). War der Hero schon freigegeben, bleibt nur die Zeile. */
    function fail() {
      if (started || film !== v) return;
      var was = late, asked = want; late = false; want = false;
      clearTimeout(poll); dropFilm(v); setWord('Haltung', true);
      if (was) { if (asked) whole(); else showAgain('Film ansehen'); return; }
      if (ready) { if (auto) lichtrunde(); else showAgain('Film ansehen'); return; }
      if (auto) { lichtrunde(); later(); } else whole();
    }
    /* Die Leitung reicht (noch) nicht zum Mitladen: Der Hero wartet nicht länger. Von selbst gibt es jetzt die Lichtrunde,
       nach einem Klick zeigt die Zeile den Ladestand. Derselbe Film lädt dabei weiter und startet, sobald er durchläuft (siehe late). */
    function background() {
      if (late || started || film !== v) return;
      late = true; setWord('Haltung', true);
      if (auto) lichtrunde(); else { want = true; hero.classList.remove('is-wait'); free(); }
    }
    /* Reicht das Geladene, damit der Film ohne Stocken durchläuft? Aus dem bisher Geladenen ergibt sich die Ladegeschwindigkeit;
       für jeden späteren Moment des Films muss dann bis dahin (mit 0,6 s Vorlauf) genug angekommen sein. 10 % Reserve (die Messung selbst ist schon vorsichtig, weil sie die Wartezeit bis zum ersten Byte mitzählt). */
    function cum(tab, t) { var x = 0, i = 0; for (; i < Math.floor(t) && i < tab.length; i++) x += tab[i]; if (i < tab.length) x += tab[i] * (t - i); return x; }
    function fits(tab, have, R, wait, T) { for (var t = 0; t <= T; t += 0.5) if (cum(tab, Math.min(T, t + 0.6)) > have + R * (wait + t)) return false; return true; }
    function check() {
      if (started || film !== v) return;
      var now = performance.now(), el = Math.max(0.3, (now - t0) / 1000), T = v.duration || 14.6, b = 0, tab = TI[k].rate;
      try { if (v.buffered.length) b = v.buffered.end(v.buffered.length - 1); } catch (e) {}
      if (ready && v.readyState >= 3) { go(); return; }
      if (!kicked && !ready && el > 0.8 && v.readyState < 3 && v.networkState === 1) kick();
      if (v.readyState >= 3) {
        /* Wie viel ist geladen? Chrome und verwandte Browser melden „gepuffert bis Sekunde b“ nur als Anteil der Datei (Bytes gleichmäßig
           auf die Dauer verteilt), andere Browser als echte Filmzeit. Entsprechend wird die geladene Datenmenge gerechnet. */
        var have = LIN ? b / T * cum(tab, T) : cum(tab, b), left = Math.max(0, (deadline - now) / 1000);
        /* Ladegeschwindigkeit: der vorsichtigere Wert aus dem Schnitt seit Beginn und der letzten guten Sekunde. Gerechnet wird mit
           Reserve, weil die Leitung schwankt und andere Bilder der Seite mitladen: 25 %, in den ersten zwei Sekunden die Hälfte,
           in der ersten Sekunde zwei Drittel (so früh startet der Film nur an wirklich schnellen Leitungen). */
        hist.push([now, have]); while (hist.length > 2 && now - hist[1][0] >= 1000) hist.shift();
        var R = have / el, span = (now - hist[0][0]) / 1000;
        if (span >= 0.9) R = Math.min(R, (have - hist[0][1]) / span);
        var Rgo = R * (el < 1 ? 0.33 : el < 2 ? 0.5 : 0.75);
        R *= 0.75;
        /* fertig geladen, oder genug Vorrat, oder der Browser lädt von sich aus nicht weiter (dann hält er den Vorrat für ausreichend) */
        if (b >= T - 0.1) free();
        if (b >= T - 0.1 || (b >= 1.5 && fits(tab, have, Rgo, 0, T)) || (v.networkState === 1 && b >= 3)) {
          if (!late || want || (now <= 30000 && inView())) { go(); return; }
          poll = setTimeout(check, 300); return;   /* fertig, wartet auf den Klick */
        }
        if (late && want) label('Film lädt · ' + Math.min(99, Math.round(have / cum(tab, T) * 100)) + ' %');
        if (!late && !ready && el > (k === 0 ? 1.2 : 2) && !fits(tab, have, R, Math.min(left, 3.5), T)) {
          if (k < last) {
            /* Diese Fassung käme bis zum Ende der Wartezeit nicht ohne Stocken durch: auf die größte kleinere wechseln, die bei dieser
               Leitung nach gut 3 Sekunden Vorlauf durchläuft, sonst auf die kleinste. */
            var j = k + 1; while (j < last && !fits(TI[j].rate, 0, R, 3.5, T)) j++;
            k = j; t0 = now; hist = []; deadline = Math.min(tStart + 9000, Math.max(deadline, now + 5000)); v.src = TI[k].src; v.load();
          } else if (!fits(tab, have, R, left + 3, T)) { background(); }   /* auch die kleinste braucht noch länger: Hero freigeben, weiterladen */
        }
      }
      if (!late && now > deadline) {
        /* fehlt nur noch wenig (höchstens 3 Sekunden), wartet der Hero dieses Stück noch; sonst wird er freigegeben */
        var w = -1, hv = 0;
        if (v.readyState >= 3 && hist.length) { hv = hist[hist.length - 1][1]; var Rr = hv / el * 0.75; for (var q = 0.5; q <= 3; q += 0.5) if (fits(tab, hv, Rr, q, T)) { w = q; break; } }
        if (w > 0 && !more && now - tStart < 9000) { more = true; deadline = now + w * 1000 + 300; }
        else background();
      }
      poll = setTimeout(check, 150);
    }
    function go() {
      if (started || film !== v) return; started = true; clearTimeout(poll);
      late = false; want = false;
      if (kicked) { try { v.pause(); if (v.currentTime > 0.05) v.currentTime = 0; } catch (e) {} }
      running = true; hero.classList.add('is-film'); place();
      shown = ''; setWord('Idee', true);
      buildFlip(); place();
      if (v.animate) v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out', fill: 'both' }); else v.style.opacity = '1';
      setTimeout(function () { hero.classList.remove('is-wait'); }, 450);
      pauseCtl();
      var p = v.play(); if (p && p.catch) p.catch(function () { started = false; running = false; cancelAnimationFrame(raf); dropFlip(); hero.classList.remove('is-film'); setWord('Haltung', true); hideAgain(); fail(); });
      raf = requestAnimationFrame(tick);
    }
    v.addEventListener('ended', function () { if (started) hand(); });
    v.addEventListener('suspend', function () { if (!started && !ready && film === v && v.readyState < 3 && performance.now() - t0 > 500) kick(); });
    v.addEventListener('error', function () { if (!started) fail(); else if (film === v) finish(); });
    /* stockt der Film unterwegs doch (zum zweiten Mal, oder einmal länger als 1,5 Sekunden), geht es gleich ans Ende statt zu ruckeln,
       und die Datei lädt für „Film noch einmal“ ganz nach. Ein Stocken zählt erst, wenn es länger als 0,3 Sekunden dauert. */
    v.addEventListener('waiting', function () {
      if (!running || film !== v || ready || v.seeking || v.currentTime < 0.5) return;
      clearTimeout(stall);
      var first = true;
      stall = setTimeout(function still() {
        if (!running || film !== v || v.paused || v.readyState >= 3) return;
        if (first && ++stalls < 2) { first = false; stall = setTimeout(still, 1200); return; }
        finish(); quiet();
      }, 300);
    });
    v.addEventListener('playing', function () { clearTimeout(stall); });
    /* angehalten und gesprungen: Wort und helle Schrift trotzdem zum Bild passend */
    v.addEventListener('seeked', function () { if (running && film === v) { setWord(cue(v.currentTime), true); luma(); } });
    v.src = ready ? store.url : TI[k].src; v.load();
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
    /* lädt der Film schon im Hintergrund, zeigt die Zeile ab jetzt den Stand und er startet, sobald er durchläuft */
    if (film && late) { want = true; mode('play'); label('Film lädt'); again.disabled = true; return; }
    if (film) return;
    mode('play'); label('Film lädt'); again.disabled = true;
    codec(function () { startFilm(false); });
  });
  window.addEventListener('resize', function () {
    if (film && small.matches !== wasSmall) finish();
    wasSmall = small.matches; place();
  }, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (film && e.intersectionRatio < 0.2) finish(); }); }, { threshold: [0, 0.2, 0.4] }).observe(hero);
  }
  window.evIntro = { film: function () { codec(function () { startFilm(false); }); }, stop: finish };

  /* Kein Start von selbst: Bewegung ist abgeschaltet. Dann nur der Knopf. */
  if (!doc.classList.contains('intro')) { free(); showAgain('Film ansehen', 900); return; }

  var went = false, img = $('.hero__moss');
  function go() {
    if (went) return; went = true;
    hero.classList.add('is-wait');
    content();
    codec(function () {
      /* Wer im Browser „Daten sparen“ eingeschaltet hat oder eine sehr langsame Verbindung meldet, bekommt den Film nicht von selbst.
         Bei gemeldetem 3G läuft er nur mit der schnellen Fassung (2,3 MB, braucht AV1) von selbst an. */
      var cn = navigator.connection, et = cn && cn.effectiveType || '';
      var slow = cn && (cn.saveData || /(^|-)2g$/.test(et) || (/(^|-)3g$/.test(et) && !AV1));
      /* steht der Hero beim Laden nicht im Bild (Seite weiter unten neu geladen), lohnt der Film nicht */
      var r = hero.getBoundingClientRect(), seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (slow || !art.animate || seen < r.height * 0.5) lichtrunde(); else { setWord('Idee', true); startFilm(true); }
    });
  }
  /* kurz warten, bis Bild und Schrift da sind, damit nichts nachspringt (höchstens 0,35 Sekunden; das Menü steht schon) */
  var need = 2, ok = function () { if (--need <= 0) go(); };
  if (img && !img.complete) { img.addEventListener('load', ok); img.addEventListener('error', ok); } else ok();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ok); else ok();
  setTimeout(go, 350);
})();

/* eq-valent · Brand-Check (brand-check.html)
   Die erste Frage steht im Kopf der Seite. „Check starten“ öffnet den Raum: Er füllt das Fenster, links steht der Verlauf
   (drei Icons, die Antworten), rechts immer genau eine Frage. Der Rahmen bleibt stehen, nur der Inhalt gleitet.
   OFFEN: Es wird noch nichts verschickt. Das Absenden zeigt nur den Abschluss, bis ein Formular-Dienst angeschlossen ist (siehe send). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var room = $('#room'), hero = $('.chero'); if (!room || !hero) return;
  var card = $('.room__card', room), steps = $$('.rstep', room), segs = $$('.room__segs i', room);
  var checks = $$('.rchk__i', room), answers = $$('.rans__i', room);
  var view = $('.room__view', room), next = $('[data-next]', room), back = $('[data-back]', room), errEl = $('.room__bar .ck-err', room);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = { url: '', umfang: ['Datenschutz', 'Barrierefreiheit', 'Marke'], firma: '', branche: '', anlass: [], notiz: '', name: '', mail: '', tel: '', ok: false };
  var STEPS = ['url', 'umfang', 'firma', 'anlass', 'kontakt'], N = STEPS.length, step = 0, reached = 0, sent = false, isOpen = false;
  var LABEL = ['Weiter', 'Weiter', 'Weiter', 'Weiter', 'Zur Zusammenfassung', 'Brand-Check anfragen', 'Zurück zur Seite'];

  /* Eingaben: Kopf und Raum schreiben in denselben Stand */
  function read(el) {
    var f = el.getAttribute('data-f');
    if (f === 'anlass' || f === 'umfang') {
      var i = D[f].indexOf(el.value);
      if (el.checked && i < 0) D[f].push(el.value);
      if (!el.checked && i >= 0) D[f].splice(i, 1);
      if (f === 'umfang' && isOpen) paint();   /* der Verlauf links zeigt sofort, welche Prüfungen gewählt sind */
    } else if (f === 'branche') { if (el.checked) D.branche = el.value; }
    else if (f === 'ok') D.ok = el.checked;
    else {
      D[f] = el.value.trim();
      $$('[data-f="' + f + '"]').forEach(function (o) { if (o !== el && o.value.trim() !== D[f]) o.value = D[f]; });
    }
    $$('.ck-err').forEach(function (e) { e.hidden = true; });
  }
  document.addEventListener('input', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-f')) read(e.target); });
  document.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-f')) read(e.target); });

  var okUrl = function () { return /^(https?:\/\/)?([a-z0-9äöüß-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(D.url); };
  var okMail = function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(D.mail); };
  function check(s) {
    if (s === 'url') return okUrl() ? '' : 'Bitte die Adresse eurer Website eintragen, zum Beispiel www.eure-website.de.';
    if (s === 'umfang') return D.umfang.length ? '' : 'Bitte mindestens eine Prüfung wählen.';
    if (s === 'firma') return D.firma ? '' : 'Wie heißt das Unternehmen?';
    if (s === 'anlass') return '';
    if (!D.name) return 'Bitte einen Namen eintragen.';
    if (!okMail()) return 'Bitte eine E-Mail-Adresse eintragen, unter der wir euch erreichen.';
    if (!D.ok) return 'Bitte noch den Haken setzen, damit wir die Angaben für die Anfrage nutzen dürfen.';
    return '';
  }
  function val(s) {
    if (s === 'url') return D.url;
    if (s === 'umfang') return ['Datenschutz', 'Barrierefreiheit', 'Marke'].filter(function (t) { return D.umfang.indexOf(t) >= 0; }).join(', ');
    if (s === 'firma') return [D.firma, D.branche].filter(Boolean).join(' · ');
    if (s === 'anlass') return D.anlass.join(', ') || (D.notiz ? 'Eigene Notiz' : 'Offen gelassen');
    return [D.name, D.mail].filter(Boolean).join(' · ');
  }
  function err(el, msg) { if (el) { el.textContent = msg; el.hidden = !msg; } }
  function first(root) { var el = $('input:not([type=checkbox]):not([type=radio]),textarea', root); if (el) { try { el.focus({ preventScroll: true }); } catch (x) { el.focus(); } } }

  /* ---------- Der Raum ---------- */
  function paint() {
    steps.forEach(function (el, i) {
      el.classList.toggle('is-on', i === step); el.classList.toggle('is-past', i < step);
      if (i === step) el.removeAttribute('inert'); else el.setAttribute('inert', '');
    });
    segs.forEach(function (el, i) { el.classList.toggle('is-on', i < step || step >= N); });
    $('.room__count', room).textContent = step < N ? 'Frage ' + (step + 1) + ' von ' + N : step === N ? 'Zusammenfassung' : 'Angefragt';
    $('[data-next-label]', room).textContent = LABEL[step];
    back.hidden = step === 0 || step === N + 1;
    if (step === N) STEPS.forEach(function (s) { $('[data-sum="' + s + '"]', room).textContent = val(s); });
    var site = $('[data-site]', room); if (site) site.textContent = D.url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    /* Verlauf links: Gewählte Prüfungen sind mit der Adresse bereit, abgewählte treten zurück */
    checks.forEach(function (li, i) {
      var sel = D.umfang.indexOf(li.getAttribute('data-check')) >= 0, on = sel && reached >= 1, ic = $('[data-aicon]', li);
      if (on && !li.classList.contains('is-on')) setTimeout(function () { if (window.evIcon) window.evIcon(ic, true); }, 420 + i * 200);
      li.classList.toggle('is-on', on); li.classList.toggle('is-off', !sel);
      $('.rchk__st', li).textContent = !sel ? 'aus' : sent ? 'angefragt' : on ? 'bereit' : 'wartet';
    });
    answers.forEach(function (b, i) {
      var on = reached > i;
      b.classList.toggle('is-on', on); b.disabled = !on || sent;
      if (on) $('.rans__v', b).textContent = val(STEPS[i]);
    });
  }
  function go(i) {
    step = i; if (i > reached) reached = i; err(errEl, ''); paint();
    view.scrollTop = 0; steps[i].scrollTop = 0;   /* der Rahmen bleibt stehen, auch wenn der Browser ein Feld in den Blick holen wollte */
    if (i < N) setTimeout(function () { if (isOpen && step === i) first(steps[i]); }, reduce ? 0 : 380);
    else next.focus({ preventScroll: true });
  }
  function send() {
    /* OFFEN: hier die Angaben aus D an den Formular-Dienst schicken und erst bei Erfolg den Abschluss zeigen. */
    sent = true;
    $('[data-name]', room).textContent = D.name ? ', ' + D.name.split(' ')[0] : '';
    go(N + 1);
    hero.classList.add('is-sent');
    $('[data-h1]', hero).innerHTML = 'Danke. Die Anfrage ist <em class="serif">angekommen</em>.';
  }
  function forward() {
    if (step === N + 1) { close(); return; }
    if (step === N) { send(); return; }
    var m = check(STEPS[step]); err(errEl, m); if (m) { first(steps[step]); return; }
    go(step + 1);
  }
  next.addEventListener('click', forward);
  back.addEventListener('click', function () { go(Math.max(0, step - 1)); });
  room.addEventListener('click', function (e) {
    var ed = e.target.closest('[data-edit]'); if (ed && !sent) { go(+ed.getAttribute('data-edit')); return; }
    if (e.target.closest('[data-close]')) close();
  });
  room.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') { e.preventDefault(); forward(); }
  });

  /* ---------- Öffnen und Schließen: Die Eingabe im Kopf wächst zur Bühne ---------- */
  var others = function () { return $$('body > header, body > main, body > footer'); };
  function open() {
    var from = $('.hgo', hero), r0 = from ? from.getBoundingClientRect() : null;
    room.hidden = false; isOpen = true;
    document.documentElement.classList.add('room-open');
    others().forEach(function (el) { el.setAttribute('inert', ''); });
    go(sent ? N + 1 : Math.max(step, 1));
    if (reduce || !card.animate || !r0 || !r0.width) return;
    var r1 = card.getBoundingClientRect(), E = 'cubic-bezier(.16,1,.3,1)';
    room.animate([{ backgroundColor: 'rgba(236,239,244,0)' }, { backgroundColor: getComputedStyle(room).backgroundColor }], { duration: 420, easing: 'ease-out' });
    card.animate([{ transform: 'translate(' + (r0.left - r1.left) + 'px,' + (r0.top - r1.top) + 'px) scale(' + r0.width / r1.width + ',' + r0.height / r1.height + ')', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: E });
    $$('.room__side,.room__main', room).forEach(function (el, i) {
      el.animate([{ opacity: 0, transform: 'translateY(1rem)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 300 + i * 70, easing: E, fill: 'backwards' });
    });
  }
  function close() {
    if (!isOpen) return; isOpen = false;
    var end = function () {
      room.hidden = true; document.documentElement.classList.remove('room-open');
      others().forEach(function (el) { el.removeAttribute('inert'); });
      var l = $('[data-open-label]', hero); if (l && step > 1) l.textContent = 'Weiter im Check';
      var b = $('[data-open]', hero); if (b && !sent) b.focus({ preventScroll: true });
    };
    if (reduce || !room.animate) { end(); return; }
    room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in' }).onfinish = end;
  }
  function start() {
    var e = $('.ck-err', hero), m = check('url'); err(e, m); if (m) { first(hero); return; }
    if (reached < 1) reached = 1;
    open();
  }
  hero.addEventListener('click', function (e) { if (e.target.closest('[data-open]')) start(); });
  hero.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('hgo__in')) { e.preventDefault(); start(); } });
  paint();

  /* ---------- Kapitel: Das Icon des Kapitels in der Bildmitte tritt auf der Schiene hervor und spielt seine Bewegung ---------- */
  var rail = $$('.rail__i'), cur = -1;
  if (rail.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = +e.target.getAttribute('data-chap');
        rail.forEach(function (r, k) { r.classList.toggle('is-on', k === i); });
        if (i !== cur) { cur = i; var ic = $('[data-aicon]', rail[i]); if (window.evIcon && ic.offsetParent) window.evIcon(ic); }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.chap').forEach(function (c) { cio.observe(c); });
  }
})();

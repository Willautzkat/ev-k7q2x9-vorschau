#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""eq-valent · Unterseiten erzeugen.

Die Unterseiten teilen sich Kopf, Menü, Fuß und Kontakt-Box. Damit das nicht in 17 Dateien
von Hand gepflegt werden muss, schreibt dieses Skript die fertigen HTML-Dateien in den Hauptordner.

    python3 werkzeug/unterseiten.py

Die Seite selbst braucht das Skript nicht: Im Hauptordner liegen fertige, statische HTML-Dateien.
Wer einen Text ändert, ändert ihn HIER und lässt das Skript neu laufen (sonst geht die Änderung
beim nächsten Lauf verloren). Logo und Symbol-Vorlagen werden aus index.html übernommen.

Alles, was noch von der Agentur kommen muss, ist auf den Seiten mit „folgt“ markiert.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kopf import kopf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

LOGO_SPANS = re.findall(r'<span class="logoimg" aria-hidden="true">.*?</span>', INDEX, re.S)
LOGO_HEAD, LOGO_FOOT = LOGO_SPANS[0], LOGO_SPANS[1]
RING = re.search(r'<svg class="cta-ring".*?</svg>', INDEX, re.S).group(0)

# Der Tellerstapel der Startseite (gerenderte Teller und Objekte) begleitet auf der Seite Markenarchäologie die Kapitel
_m = re.search(r'<div class="stack">.*?</div>\s*</div>\s*</figure>', INDEX, re.S).group(0)
STACK = re.sub(r'</div>\s*</figure>$', '', _m).strip()
STACK = re.sub(r'<span class="mono crater__no">\d+</span>|<i class="crater__dot"></i>', '', STACK)

ARROW = '<svg><use href="#i-arrow"/></svg>'
SPRITE = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="i-arrow" viewBox="0 0 12 12"><path d="M1 6h9.4M6.3 1.9 10.4 6l-4.1 4.1" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
  <symbol id="i-down" viewBox="0 0 12 12"><path d="M6 1v9.4M1.9 6.3 6 10.4l4.1-4.1" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
  <symbol id="i-drag" viewBox="0 0 18 18"><path d="M6.5 4.5 2 9l4.500 4.500M11.500 4.500 16 9l-4.500 4.500" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>'''

# Sonntags-Version (04.12.2026): One-Pager. Es gibt nur noch Impressum und Datenschutz als eigene Seiten, alle Links führen
# zu Abschnitten der Startseite. Der frühere Stand mit zehn Unterseiten liegt im Zweig stand-2026-12-04.
ONEPAGER = True

NAV = [
    ('index.html#markenarchaeologie', 'Markenarchäologie', 'markenarchaeologie'),
    ('index.html#leistungen', 'Leistungen', 'leistungen'),
    ('brand-check.html', 'Brand-Check', 'brand-check'),
    ('index.html#ablauf', 'Ablauf', 'ablauf'),
    ('index.html#ueber-uns', 'Über uns', 'ueber-uns'),
    ('index.html#faq', 'Häufige Fragen', 'faq'),
]

SERVICES = [
    ('index.html#strategisches-branding', 'Strategisches Branding'),
    ('index.html#markenidentitaet', 'Markenidentität'),
    ('index.html#design-print', 'Design &amp; Print'),
    ('index.html#websites', 'Websites'),
    ('index.html#sichtbarkeit', 'Sichtbarkeit'),
    ('index.html#betreuung', 'Betreuung'),
]

HTML_CLASS = {'moos': '', 'gold': ' class="is-alt is-gold"', 'fell': ' class="is-alt"', 'chrom': ' class="is-alt"'}
TODO = '<span class="todo">folgt</span>'


SPIN_N = 13   # Zahl der gerenderten Winkel je Objekt (render/spin.py)


def fig(name):
    """Gerendertes 3D-Objekt auf einer glatten Scheibe. Das Bild ist ein Streifen aus SPIN_N Winkeln:
    sub.js schiebt ihn je nach Scrollstand weiter, das Objekt dreht sich dadurch ein paar Grad."""
    if name == 'kugel':      # Chrom und klares Glas: eine Fassung für alle Materialien
        img = '<img class="spin__s" src="assets/img/dreh-kugel.webp" width="%d" height="440" alt="" decoding="async">' % (440 * SPIN_N)
    else:
        img = ('<img class="spin__s" src="assets/img/dreh-%s-moos.webp" data-ms="assets/img/dreh-%s-{m}.webp" width="%d" height="440" alt="" decoding="async">'
               % (name, name, 440 * SPIN_N))
    return ('<div class="spin" data-spin="%d" style="--n:%d" data-reveal="fade" aria-hidden="true">'
            '<div class="spin__f">%s</div><div class="spin__f spin__f--b">%s</div></div>' % (SPIN_N, SPIN_N, img, img))


def btn(href, label, kind='dark'):
    return '<a class="btn btn--%s" href="%s">%s<span class="btn__icon">%s</span></a>' % (kind, href, label, ARROW)


def ph(label='Bild folgt', hint='', ar='', cls=''):
    style = ' style="--ar:%s"' % ar if ar else ''
    hint = '<span class="small">%s</span>' % hint if hint else ''
    return ('<div class="ph%s"%s role="img" aria-label="Platzhalter: %s"><div class="ph__in">'
            '<span class="ph__mark" aria-hidden="true">~</span><span class="mono">%s</span>%s</div></div>'
            % (' ' + cls if cls else '', style, label, label, hint))


def header(cur):
    items = ''
    for href, label, key in NAV:
        on = ' is-active" aria-current="page' if key == cur else ''
        # Brand-Check ist eine eigene Seite, alle anderen Punkte führen zu Abschnitten der Startseite: kleiner Pfeil als Kennzeichen
        ext = '<svg class="nav__ext" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.6 7.4 7.4 2.6M3.4 2.6h4v4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="sr-only"> (eigene Seite)</span>' if href == 'brand-check.html' else ''
        items += '\n          <li><a class="nav__link%s" href="%s">%s%s</a></li>' % (on, href, label, ext)
    return '''<header class="header" id="header">
  <div class="wrap">
    <div class="header__bar">
      <a class="logo" href="index.html" aria-label="eq-valent, zur Startseite">%s</a>
      <nav class="nav" id="nav" aria-label="Hauptnavigation">
        <ul class="nav__list">%s
        </ul>
      </nav>
      <a class="header__cta" href="index.html#kontakt">%sErstgespräch</a>
      <button class="burger" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menü öffnen"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>''' % (LOGO_HEAD, items, RING)


def footer():
    svc = ''.join('\n            <li><a href="%s">%s</a></li>' % s for s in SERVICES)
    return '''<footer class="footer">
  <div class="wrap">
    <div class="footer__top">
      <div>
        <a class="footer__logo" href="index.html" aria-label="eq-valent, zur Startseite">%s</a>
        <p class="mono eyebrow">Agentur für strategisches Branding</p>
        <address class="footer__addr">Bahnhofstraße 5b<br>86368 Gersthofen</address>
      </div>
      <nav class="footer__cols" aria-label="Fußnavigation">
        <div class="footer__col">
          <p class="mono">Leistungen</p>
          <ul>%s
          </ul>
        </div>
        <div class="footer__col">
          <p class="mono">Agentur</p>
          <ul>
            <li><a href="index.html#markenarchaeologie">Markenarchäologie</a></li>
            <li><a href="index.html#ablauf">Ablauf</a></li>
            <li><a href="brand-check.html">Brand-Check</a></li>
            <li><a href="index.html#ueber-uns">Über uns</a></li>
            <li><a href="index.html#faq">Häufige Fragen</a></li>
            <li><a href="index.html#kontakt">Kontakt</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <p class="mono">Rechtliches</p>
          <ul>
            <li><a href="impressum.html">Impressum</a></li>
            <li><a href="datenschutz.html">Datenschutz</a></li>
            <li><a href="barrierefreiheit.html">Barrierefreiheit</a></li>
          </ul>
        </div>
      </nav>
    </div>
    <p class="small footer__bottom">© 2026 eq-valent</p>
  </div>
</footer>''' % (LOGO_FOOT, svc)


def cta(mat, h='Was liegt unter <br>deiner <em class="serif">Oberfläche</em>?'):
    return '''<section class="section kontakt kontakt--sub">
  <div class="wrap">
    <div class="contact" data-reveal>
      <div class="contact__moss" aria-hidden="true"><img class="is-on is-top" src="assets/img/%s-tilde-800.webp" width="800" height="452" alt="" loading="lazy" decoding="async" data-ms="assets/img/{m}-tilde-800.webp"></div>
      <div>
        <p class="mono eyebrow">Kontakt</p>
        <h2 class="h3">%s</h2>
        <p class="contact__text">Ein Gespräch, kein Verkaufstermin. Du schilderst deine Situation. Fabienne hört zu und sagt dir ehrlich, ob und wie wir helfen können.</p>
        %s
        <p class="small contact__note">Kostenlos · etwa 45 Minuten · unverbindlich</p>
      </div>
      <address class="person">
        <div class="person__head">
          <img src="assets/img/fabienne-fiederling-128.webp" width="128" height="128" alt="" loading="lazy" decoding="async">
          <div><p class="person__name">Fabienne Fiederling</p><p class="person__role">Deine Ansprechpartnerin</p></div>
        </div>
        <dl>
          <dt class="mono">Telefon</dt><dd><a href="tel:+4917655198998">0176-55198998</a></dd>
          <dt class="mono">E-Mail</dt><dd><a href="mailto:info@eq-valent.de">info@eq-valent.de</a></dd>
          <dt class="mono">Adresse</dt><dd>Bahnhofstraße 5b<br>86368 Gersthofen</dd>
        </dl>
      </address>
    </div>
  </div>
</section>''' % (mat, h, btn('kontakt.html', 'Erstgespräch vereinbaren', 'accent'))


def phead(crumbs, h1, lead, mat, actions, art=None):
    """Einheitlicher Seitenkopf: Pfad, Überschrift in zwei Zeilen, Text mit höchstens drei Zeilen, zwei Knöpfe,
    rechts eine Bühne mit Tilde oder Drehobjekt. crumbs: Liste aus (href oder None, Text)"""
    assert h1.count('<br>') == 1, 'Überschrift im Seitenkopf braucht genau zwei Zeilen: ' + h1
    assert actions.count('class="btn ') == 2, 'Seitenkopf braucht genau zwei Knöpfe'
    parts = []
    for href, text in crumbs:
        parts.append('<a href="%s">%s</a>' % (href, text) if href else '<span>%s</span>' % text)
    crumb = '<span class="eyebrow__sep">/</span>'.join(parts)
    if art:
        visual = fig(art)
    else:
        visual = ('<div class="phead__art" aria-hidden="true" data-reveal="scale" style="--i:2"><div class="phead__float"><div class="phead__par">'
                  '<img src="assets/img/%s-tilde-800.webp" srcset="assets/img/%s-tilde-800.webp 800w, assets/img/%s-tilde.webp 1400w" sizes="(max-width: 1024px) 240px, 432px" width="800" height="452" alt="" fetchpriority="high" decoding="async" data-ms="assets/img/{m}-tilde-800.webp">'
                  '</div></div></div>' % (mat, mat, mat))
    actions = '\n      <div class="phead__actions" data-reveal style="--i:3">%s</div>' % actions
    return '''<section class="phead">
  <div class="wrap phead__in">
    <div class="phead__txt">
      <p class="mono eyebrow crumb" data-reveal>%s</p>
      <h1 class="h2" data-reveal style="--i:1">%s</h1>
      <p class="lead" data-reveal style="--i:2">%s</p>%s
    </div>
    <div class="phead__stage">%s</div>
  </div>
</section>''' % (crumb, h1, lead, actions, visual)


def faq(items, prefix='f'):
    out = ''
    for n, (q, a) in enumerate(items, 1):
        op = n == 1
        out += '''
      <div class="faq__item%s">
        <h3><button class="faq__q" type="button" aria-expanded="%s" aria-controls="%s-a%d" id="%s-q%d"><span>%s</span><span class="faq__icon" aria-hidden="true"></span></button></h3>
        <div class="faq__a" id="%s-a%d" role="region" aria-labelledby="%s-q%d"><div><p>%s</p></div></div>
      </div>''' % (' is-open' if op else '', 'true' if op else 'false', prefix, n, prefix, n, q, prefix, n, prefix, n, a)
    return out


def page(fname, title, desc, mat, cur, body, with_cta=True, cta_h=None, teilen=True, basis=False):
    """teilen=False: nur Icons im Kopf (Fehlerseite). basis=True: Pfade auch aus Unterordnern heraus richtig (Fehlerseite)."""
    end = (cta(mat, cta_h) if cta_h else cta(mat)) if with_cta else ''
    extra = kopf(fname, title + ' · eq-valent', desc, [('index.html', 'Start'), (fname, title)], teilen=teilen)
    if basis:   # GitHub Pages zeigt 404.html auch für Adressen in Unterordnern; die Vorschau liegt in einem Unterordner
        extra = ("<script>(function(){var p=location.pathname;if(/\\/404\\.html$/.test(p))return;document.write('<base href=\"'+(p.indexOf('/ev-k7q2x9-vorschau/')===0?'/ev-k7q2x9-vorschau/':'/')+'\">')})()</script>\n" + extra)
    html = '''<!doctype html>
<html lang="de" data-mat="moos">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>%s · eq-valent</title>
<meta name="description" content="%s">
<meta name="theme-color" content="#ECEFF4">
%s
<link rel="preload" href="assets/fonts/atkinson-hyperlegible-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/instrument-serif-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/sub.css">
<script>
/* Farbe der Seite: Moos. Nur wenn auf der Startseite die Tilde gewechselt wurde, übernimmt die Unterseite deren Material. */
(function(){var d=document.documentElement,m='moos';try{m=sessionStorage.getItem('eqv-mat')||'moos'}catch(e){}
if(!/^(moos|gold|fell|chrom)$/.test(m))m='moos';d.setAttribute('data-mat',m);d.classList.add('js');
if(m!=='moos')d.classList.add('is-alt');if(m==='gold')d.classList.add('is-gold')})()
</script>
</head>
<body>
<div class="veil" aria-hidden="true"><i></i></div>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>

%s

%s

<main id="inhalt">

%s

%s

</main>

%s

<script>
/* Bilder, die es je Material gibt (Tilde, Objekte, Glaskugeln), auf das Material der Seite umstellen */
(function(){var m=document.documentElement.getAttribute('data-mat');if(m==='moos')return;
var l=document.querySelectorAll('img[data-ms]');for(var i=0;i<l.length;i++){l[i].removeAttribute('srcset');l[i].src=l[i].getAttribute('data-ms').replace('{m}',m).replace('{-m}','-'+m)}})()
</script>
<script src="js/sub.js" defer></script>
<script src="js/icons.js" defer></script>
</body>
</html>
''' % (title, desc, extra, SPRITE, header(cur), body.strip(), end, footer())
    if ONEPAGER:   # die ganze Seite ist Chrom, unabhängig vom Sitzungsspeicher
        html = html.replace("m='moos';try{m=sessionStorage.getItem('eqv-mat')||'moos'}catch(e){}", "m='chrom';")
    with open(os.path.join(ROOT, fname), 'w', encoding='utf-8') as f:
        f.write(html)
    print('geschrieben:', fname)


# =============================================================================
# Markenarchäologie
# =============================================================================
# Je Schicht: Nummer, Name, Bild, Kurzsatz, Fragen, „Darum geht es“, „Dazu gehört“, „Das nimmst du mit“
LAYERS = [
    ('01', 'Auftritt', 'obj-auftritt', 'Was man sieht: Logo, Website, Räume, Sprache.',
     ['Was sieht jemand, der dich zum ersten Mal sucht?', 'Passt alles zusammen, vom Türschild bis zur E-Mail?', 'Was davon würdest du heute genauso wieder machen?'],
     'Der Auftritt ist alles, was man von außen wahrnimmt, bevor ein Wort gewechselt wird. Hier beginnt jede Grabung, weil er zeigt, was dein Unternehmen heute über sich erzählt.',
     ['Logo und Farben', 'Website und Profile', 'Räume und Schilder', 'Drucksachen', 'Texte und Tonfall'],
     'Ein klares Bild davon, was heute da ist und wie gut es zusammenpasst.'),
    ('02', 'Wahrnehmung', 'obj-wahrnehmung', 'Was ankommt: wie Kunden, Patientinnen und Mandanten dich erleben.',
     ['Mit welchen Worten empfehlen dich andere weiter?', 'Was überrascht neue Kunden nach dem ersten Termin?', 'Wo weicht dein Selbstbild von dem der anderen ab?'],
     'Was ankommt, ist nicht immer das, was gesendet wurde. Wir legen dein Selbstbild neben das Bild, das andere von dir haben, und sehen uns an, wo beide auseinandergehen.',
     ['Bewertungen und Empfehlungen', 'Stimmen von Kunden', 'Der Blick des Teams', 'Der Blick von Bewerbern', 'Vergleich mit dem Wettbewerb'],
     'Du weißt, wofür man dich heute hält, und wo dein eigenes Bild davon abweicht.'),
    ('03', 'Haltung', 'obj-haltung', 'Wie du handelst: Arbeitsweise, Ton, Entscheidungen.',
     ['Was machst du bewusst anders als die anderen?', 'Wie klingt dein Unternehmen, wenn es schwierig wird?', 'Welche Aufträge lehnst du ab?'],
     'Haltung zeigt sich im Alltag: wie du arbeitest, wie du sprichst und wie du entscheidest. Sie macht aus einem Angebot etwas, das man wiedererkennt.',
     ['Arbeitsweise', 'Tonfall', 'Umgang mit Kunden', 'Umgang im Team', 'Entscheidungen'],
     'Sätze, die beschreiben, wie ihr auftretet und wie ihr klingt.'),
    ('04', 'Werte', 'obj-werte', 'Woran du glaubst – auch wenn es unbequem wird.',
     ['Welche Überzeugung kostet dich manchmal Geld?', 'Woran erkennt dein Team eine gute Entscheidung?', 'Was soll in zehn Jahren noch genauso gelten?'],
     'Werte sind das, woran du festhältst, auch wenn es unbequem wird. Wir suchen die wenigen, die im Alltag wirklich gelten, und lassen die schönen Worte weg.',
     ['Überzeugungen', 'Ansprüche an die eigene Arbeit', 'Versprechen an Kunden', 'Klare Grenzen'],
     'Wenige Werte, nach denen ihr tatsächlich entscheidet.'),
    ('05', 'Kern', 'obj-kern', 'Warum es dich gibt. Der eine Gedanke, der alles andere erklärt.',
     ['Was würde fehlen, wenn es dein Unternehmen nicht gäbe?', 'Welcher Satz erklärt alles, was du tust?', 'Woran soll man dich in einem Wort erkennen?'],
     'Der Kern ist der eine Gedanke, der alle Schichten darüber erklärt. Ist er gefunden, werden viele Entscheidungen leichter, vom Logo bis zur Stellenanzeige.',
     ['Daseinsgrund', 'Antrieb', 'Der eine Satz'],
     'Ein Satz, der sagt, warum es dein Unternehmen gibt.'),
]


def kern_imgs(mat):
    src = {'moos': 'obj-kern', 'gold': 'obj-kern-gold', 'fell': 'obj-kern-fell', 'chrom': 'obj-kern-chrom'}[mat]
    return src


def markenarchaeologie():
    mat = 'moos'
    core = ''
    chapters = ''
    for n, (no, name, img, desc, qs, why, parts, take) in enumerate(LAYERS):
        if img == 'obj-kern':
            img = kern_imgs(mat)
        lis = ''.join('<li><span class="mono" aria-hidden="true">%02d</span>%s</li>' % (k + 1, q) for k, q in enumerate(qs))
        tags = ''.join('<li class="tagl">%s</li>' % t for t in parts)
        chapters += '''
        <article class="dig__ch" id="schicht-%s">
          <div>
            <span class="dig__no" aria-hidden="true" data-reveal="fade">%s</span>
            <p class="mono eyebrow dig__eye" data-reveal>Schicht %s von 05</p>
            <h3 class="h3" data-reveal>%s</h3>
            <p class="lead" data-reveal style="--i:1">%s</p>
            <p class="text dig__why" data-reveal style="--i:2">%s</p>
            <div class="dig__blk" data-reveal style="--i:2">
              <p class="mono dig__lab">Dazu gehört</p>
              <ul class="taglist">%s</ul>
            </div>
            <div class="dig__blk" data-reveal style="--i:3">
              <p class="mono dig__lab">Das fragen wir</p>
              <ol class="dig__q">%s</ol>
            </div>
            <div class="dig__take" data-reveal style="--i:3">
              <img class="dig__find" src="assets/img/mulde-voll-moos.webp" data-ms="assets/img/mulde-voll-{m}.webp" width="440" height="440" alt="" loading="lazy" decoding="async">
              <p><span class="mono">Das nimmst du mit</span>%s</p>
            </div>
          </div>
          <div class="dig__well" data-reveal="scale" aria-hidden="true"><div class="dig__objs"><img class="dig__obj" src="assets/img/%s.webp"%s width="440" height="440" alt="" loading="lazy" decoding="async"></div></div>
        </article>''' % (no, no, no, name, desc, why, tags, lis, take, img, ' data-ms="assets/img/obj-kern{-m}.webp"' if img == 'obj-kern' else '')

    questions = [
        ('Auftritt', 'Erkennt man dein Unternehmen überall sofort wieder – auf der Website, auf Papier und vor Ort?'),
        ('Wahrnehmung', 'Beschreiben deine Kunden dich so, wie du dich selbst beschreiben würdest?'),
        ('Haltung', 'Weiß jeder im Team, wie ihr auftretet und wie ihr klingt?'),
        ('Werte', 'Kannst du drei Werte nennen, nach denen ihr auch wirklich entscheidet?'),
        ('Kern', 'Kannst du in einem Satz sagen, warum es dein Unternehmen gibt?'),
    ]
    qhtml = ''
    for n, (name, q) in enumerate(questions, 1):
        qhtml += '''
        <div class="check__q" data-q="%d">
          <p class="mono">Frage %d von 5 · %s</p>
          <p class="title">%s</p>
          <div class="check__opts">
            <button class="opt" type="button" data-v="2">Ja, klar</button>
            <button class="opt" type="button" data-v="1">Teilweise</button>
            <button class="opt" type="button" data-v="0">Noch nicht</button>
          </div>
        </div>''' % (n, n, name, q)
    def _m(k):
        if k == 'leer':
            return '<img class="marble__i marble__i--leer" src="assets/img/mulde-leer.webp" width="440" height="440" alt="" loading="lazy" decoding="async">'
        return ('<img class="marble__i marble__i--%s" src="assets/img/mulde-%s-moos.webp" data-ms="assets/img/mulde-%s-{m}.webp" width="440" height="440" alt="" loading="lazy" decoding="async">' % (k, k, k))
    rings = ''.join('<div class="marble">' + _m('leer') + _m('halb') + _m('voll') + '</div>' for i in range(5))

    body = phead(
        [('index.html', 'Start'), (None, 'Markenarchäologie')],
        'Wir graben, bevor <br>wir <em class="serif">gestalten</em>.',
        'Fünf Schichten, ein Kern. Wir tragen Schicht um Schicht ab, bis sichtbar wird, wofür ein Unternehmen wirklich steht. Erst dann gestalten wir.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('#check', 'Zum Markencheck', 'light'),
        art='grabung',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <div class="dig">
      <div class="core" aria-hidden="true"><div class="stackfig" id="digstack" data-n="0" style="--p:0">
        %s
      </div></div>
      <div class="dig__chs">%s
      </div>
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Die Werkzeuge</p>
      <h2 class="h2" data-reveal style="--i:1">So graben <br>wir <em class="serif">uns</em> vor.</h2>
      <p class="lead" data-reveal style="--i:2">Wir hören zu, bis wir verstehen. Dafür nutzen wir fünf Wege, die sich ergänzen.</p>
    </div>
    <div class="tools">
      <article class="inset inset--dark tool" data-reveal style="--i:0"><span class="tool__no" aria-hidden="true">01</span><h3 class="title">Gespräche</h3><p class="text">Wir sprechen mit dir und mit den Menschen, die dein Unternehmen prägen.</p></article>
      <article class="inset inset--dark tool" data-reveal style="--i:1"><span class="tool__no" aria-hidden="true">02</span><h3 class="title">Workshops</h3><p class="text">Gemeinsam mit deinem Team arbeiten wir heraus, was euch ausmacht.</p></article>
      <article class="inset inset--dark tool" data-reveal style="--i:2"><span class="tool__no" aria-hidden="true">03</span><h3 class="title">Markenaudit</h3><p class="text">Wir sehen uns alles an, was es von deiner Marke schon gibt, und prüfen, wie gut es zusammenpasst.</p></article>
      <article class="inset inset--dark tool" data-reveal style="--i:0"><span class="tool__no" aria-hidden="true">04</span><h3 class="title">Wettbewerb</h3><p class="text">Wir schauen, wie andere in deinem Feld auftreten und wo dein Platz ist.</p></article>
      <article class="inset inset--dark tool" data-reveal style="--i:1"><span class="tool__no" aria-hidden="true">05</span><h3 class="title">Zielgruppen</h3><p class="text">Wir klären, wen du erreichen willst und was diese Menschen brauchen.</p></article>
      <article class="inset inset--dark tool" data-reveal style="--i:2"><span class="tool__no" aria-hidden="true">+ <span class="todo">folgt</span></span><h3 class="title">Umfang und Dauer</h3><p class="text">Wie viele Gespräche und Workshops üblich sind und wie lange eine Grabung dauert, ergänzt die Agentur.</p></article>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Der richtige Moment</p>
      <h2 class="h2" data-reveal style="--i:1">Wann sich die <br>Grabung <em class="serif">lohnt</em>.</h2>
      <p class="lead" data-reveal style="--i:2">Immer dann, wenn etwas Neues beginnt und dein Auftritt mitwachsen soll.</p>
    </div>
    <ol class="incl when">
      <li class="incl__item" data-reveal><span class="when__no" aria-hidden="true">01</span><div><h3 class="title">Du gründest oder startest neu.</h3><p class="text">Von Anfang an klar sein, wofür du stehst, statt später nachzubessern.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="when__no" aria-hidden="true">02</span><div><h3 class="title">Dein Unternehmen wächst.</h3><p class="text">Neue Standorte, neue Angebote, neue Kolleginnen und Kollegen: Alle sollen dieselbe Marke weitertragen.</p></div></li>
      <li class="incl__item" data-reveal><span class="when__no" aria-hidden="true">03</span><div><h3 class="title">Eine Übergabe steht an.</h3><p class="text">Was das Unternehmen ausmacht, soll bleiben, auch wenn die Leitung wechselt.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="when__no" aria-hidden="true">04</span><div><h3 class="title">Du planst einen neuen Auftritt.</h3><p class="text">Bevor Logo oder Website neu entstehen, lohnt der Blick darunter.</p></div></li>
      <li class="incl__item" data-reveal><span class="when__no" aria-hidden="true">05</span><div><h3 class="title">Du suchst gute Leute.</h3><p class="text">Wer weiß, wofür er steht, zieht Menschen an, die dazu passen.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="when__no" aria-hidden="true">06</span><div><h3 class="title">Dein Auftritt passt nicht mehr.</h3><p class="text">Du bist weiter, als man dir ansieht. Die Grabung zeigt, was sichtbar werden soll.</p></div></li>
    </ol>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Hin und zurück</p>
      <h2 class="h2" data-reveal style="--i:1">Erst nach innen. <br>Dann nach <em class="serif">außen</em>.</h2>
    </div>
    <div class="duo">
      <article class="inset inset--dark" data-reveal>
        <p class="mono">↓ Von außen nach innen</p>
        <h3 class="title">Freilegen</h3>
        <p class="text">Gespräche, Workshops, Markenaudit, Wettbewerb und Zielgruppen. Wir hören zu, bis wir verstehen.</p>
      </article>
      <article class="inset inset--accent" data-reveal style="--i:1">
        <p class="mono">↑ Von innen nach außen</p>
        <h3 class="title">Aufbauen</h3>
        <p class="text">Positionierung und Strategie zuerst, dann Identität, Gestaltung, Umsetzung und Betreuung – Schicht für Schicht, bis der Auftritt trägt.</p>
      </article>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="head-split">
      <div>
        <p class="mono eyebrow" data-reveal>Das Ergebnis</p>
        <h2 class="h2" data-reveal style="--i:1">Was du danach in <br>der Hand <em class="serif">hast</em>.</h2>
      </div>
      <p class="text head-split__aside" data-reveal style="--i:2">So entsteht eine Marke, deren Oberfläche hält, was ihr Inneres verspricht.</p>
    </div>
    <ol class="incl">
      <li class="incl__item" data-reveal><span class="mono">01</span><div><h3 class="title">Dein Markenkern</h3><p class="text">Der eine Gedanke, der alles andere erklärt, in klaren Worten.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="mono">02</span><div><h3 class="title">Deine Positionierung</h3><p class="text">Für wen du da bist und was dich von den anderen unterscheidet.</p></div></li>
      <li class="incl__item" data-reveal><span class="mono">03</span><div><h3 class="title">Deine Strategie</h3><p class="text">Der Plan, welche Schritte folgen und in welcher Reihenfolge.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="mono">04</span><div><h3 class="title">Umfang und Format %s</h3><p class="text">Wie die Ergebnisse übergeben werden und wie lange die Grabung dauert, ergänzt die Agentur.</p></div></li>
    </ol>
    <div class="cols-3 stack-lg">
      <article class="price" data-reveal><p class="mono">Danach</p><h3 class="title">Entscheidungen fallen leichter.</h3><p class="text">Ob Anzeige, Stellenprofil oder neues Angebot: Du hast einen Maßstab, an dem du prüfen kannst, was zu dir passt.</p></article>
      <article class="price" data-reveal style="--i:1"><p class="mono">Danach</p><h3 class="title">Alle sprechen dieselbe Sprache.</h3><p class="text">Dein Team weiß, wofür ihr steht, und kann es in eigenen Worten sagen.</p></article>
      <article class="price" data-reveal style="--i:2"><p class="mono">Danach</p><h3 class="title">Der Auftritt hält, was er verspricht.</h3><p class="text">Alles, was wir danach gestalten, baut auf demselben Kern auf.</p></article>
    </div>
  </div>
</section>

<section class="section section--surface" id="check">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Markencheck</p>
      <h2 class="h2" data-reveal style="--i:1">Fünf Fragen. <br>Ein erster <em class="serif">Blick</em>.</h2>
      <p class="lead" data-reveal style="--i:2">Eine Frage je Schicht. Jede Antwort legt eine Glaskugel in ihre Mulde. Nichts wird gespeichert oder gesendet.</p>
    </div>
    <div class="check" data-reveal>
      <div>
        <div class="check__panel">%s
          <div class="check__q check__result">
            <p class="mono">Dein erster Blick</p>
            <p class="title" id="check-title"></p>
            <p class="text" id="check-text"></p>
            <div class="check__opts">
              %s
              <button class="opt" type="button" data-again>Noch einmal</button>
            </div>
          </div>
        </div>
        <div class="check__bar" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <p class="sr-only" id="check-live" aria-live="polite"></p>
      </div>
      <div class="marbles" aria-hidden="true">%s</div>
    </div>
  </div>
</section>
''' % (STACK, chapters, TODO, qhtml, btn('kontakt.html', 'Genauer hinsehen'), rings)
    page('markenarchaeologie.html', 'Markenarchäologie',
         'Markenarchäologie: Wir tragen Schicht um Schicht ab, bis sichtbar wird, wofür dein Unternehmen wirklich steht. Mit Markencheck in fünf Fragen.',
         mat, 'markenarchaeologie', body)


# =============================================================================
# Leistungen
# =============================================================================
ICONS = {
    'markenidentitaet': '<circle cx="12" cy="12" r="9"/><path d="M7.5 13c1.5-2.4 3-2.4 4.5 0s3 2.4 4.5 0"/>',
    'design-print': '<rect x="4" y="7.5" width="12" height="12.5" rx="1.5"/><path d="M8 7.5V4h12v12.5h-4M7.5 12.5h5M7.5 16h3.5"/>',
    'websites': '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9.2h18M6 6.9h.01M8.6 6.9h.01"/>',
    'sichtbarkeit': '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    'betreuung': '<path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.6 3.4v3.9h-3.9M5.400 20.600v-3.900h3.900"/>',
}
SEQ = {'haus': (29, 6, 5), 'stufen': (21, 5, 5)}   # Bilder, Spalten, Zeilen der Bildfolgen (render/seq.py)


def seq(name, stops=None, frm=0, to=0, cls=''):
    """Bühne mit gerenderter Bildfolge. Mit stops läuft sie neben den Kapiteln mit (js/sub.js, Kapitel n -> Bild stops[n]),
    mit frm/to spielt sie einmal von frm nach to, sobald sie im Bild ist (Handy und Tablet, je Kapitel)."""
    n, c, r = SEQ[name]
    # Die große Bühne am Desktop nimmt das große Raster (720 px je Bild), die kleinen Bühnen je Kapitel das kleine (480 px)
    big, px = ('-gross', 720) if stops else ('', 480)
    img = ('<img class="seq__s" src="assets/img/bau-%s-moos%s.webp" data-ms="assets/img/bau-%s-{m}%s.webp" width="%d" height="%d" alt="" loading="lazy" decoding="async">'
           % (name, big, name, big, px * c, px * r))
    data = 'data-stops="%s"' % ','.join(str(x) for x in stops) if stops else 'data-from="%d" data-to="%d"' % (frm, to)
    return ('<div class="seq%s" data-seq="%d" data-cols="%d" %s style="--c:%d;--r:%d"><div class="seq__f seq__f--a">%s</div><div class="seq__f seq__f--b">%s</div></div>'
            % (' ' + cls if cls else '', n, c, data, c, r, img, img))


# Haus in Ebenen: Maße aus render/ebenen.py (out/haus-geo.json). frame = Ausschnitt der Zustandsbilder in der Bühne (links, oben,
# Breite, Höhe als Anteil), fpx/spx = Bildpunkte je Zustandsbild und des Teile-Streifens (große Fassung), fly = Fallhöhe als Anteil
# der Bühnenhöhe, parts = je Bauteil Lage und Größe in der Bühne und Beginn im Streifen (Anteil der Streifenbreite).
HAUS_GEO = {'frame': [0.05278, 0.29583, 0.875, 0.52917], 'fpx': [1260, 762], 'spx': [2580, 414], 'fly': 0.26358,
            'parts': [[0.19306, 0.41806, 0.5, 0.27361, 0.0],
                      [0.25278, 0.30139, 0.16111, 0.2625, 0.28217],
                      [0.30833, 0.31667, 0.16111, 0.2625, 0.37519],
                      [0.3625, 0.33333, 0.16111, 0.2625, 0.46822],
                      [0.41806, 0.34861, 0.16111, 0.2625, 0.56124],
                      [0.47222, 0.36389, 0.16111, 0.2625, 0.65426],
                      [0.21667, 0.2125, 0.45278, 0.2875, 0.74729]]}


def bau(stops=None, frm=0, to=0):
    """Bühne mit dem Haus in Ebenen. Mit stops läuft sie neben den Kapiteln mit (Kapitel n -> stops[n] gesetzte Teile),
    mit frm/to setzt sie einmal die Teile frm bis to, sobald sie im Bild ist (Handy und Tablet, je Kapitel)."""
    g = HAUS_GEO
    big, k = ('', 1) if stops else ('-klein', 2)
    fw, fh = g['fpx'][0] // k, g['fpx'][1] // k
    sw, sh = g['spx'][0] // k, g['spx'][1] // k
    fimg = ('<img class="bau__s" src="assets/img/haus-ebenen-moos%s.webp" data-ms="assets/img/haus-ebenen-{m}%s.webp" width="%d" height="%d" alt="" loading="lazy" decoding="async">'
            % (big, big, fw * 4, fh * 2))
    pimg = ('<img class="bau__t" src="assets/img/haus-teile-moos%s.webp" data-ms="assets/img/haus-teile-{m}%s.webp" width="%d" height="%d" alt="" loading="lazy" decoding="async">'
            % (big, big, sw, sh))
    geo = json.dumps({'fly': round(g['fly'], 5), 'sw': round(g['spx'][0] / g['fpx'][0] * g['frame'][2], 5), 'sh': round(g['spx'][1] / g['fpx'][1] * g['frame'][3], 5),
                      'parts': [[round(v, 5) for v in p] for p in g['parts']]}, separators=(',', ':'))
    data = 'data-stops="%s"' % ','.join(str(x) for x in stops) if stops else 'data-from="%d" data-to="%d"' % (frm, to)
    st = '--fx:%.3f%%;--fy:%.3f%%;--fw:%.3f%%;--fh:%.3f%%' % tuple(v * 100 for v in g['frame'])
    return ('<div class="bau" %s data-geo=\'%s\' style="%s"><div class="bau__f">%s</div><div class="bau__p">%s</div>'
            '<div class="bau__f bau__f--b">%s</div><div class="bau__p bau__p--b">%s</div></div>' % (data, geo, st, fimg, pimg, fimg, pimg))


def rows(items):
    return '<ol class="rows">%s</ol>' % ''.join(
        '<li><span class="mono" aria-hidden="true">%02d</span><strong>%s</strong><span>%s</span></li>' % (k + 1, t, x)
        for k, (t, x) in enumerate(items))


def chapter(cid, eye, title, lead, why, blocks, well, no='', icon=''):
    """Ein Kapitel neben der Bühne: gleiche Bauart auf allen Unterseiten (Markenarchäologie, Leistungen, Ablauf)."""
    top = ''
    if no:
        top = '<div class="dig__top"><span class="dig__no" aria-hidden="true" data-reveal="fade">%s</span>%s</div>' % (no, icon)
    return '''
        <article class="dig__ch" id="%s">
          <div>
            %s
            <p class="mono eyebrow dig__eye" data-reveal>%s</p>
            <h3 class="h3" data-reveal>%s</h3>
            <p class="lead" data-reveal style="--i:1">%s</p>
            <p class="text dig__why" data-reveal style="--i:2">%s</p>%s
          </div>
          <div class="dig__well" data-reveal="scale" aria-hidden="true">%s</div>
        </article>''' % (cid, top, eye, title, lead, why, blocks, well)


def blk(label, inner, i=2, wide=False):
    return '''
            <div class="dig__blk%s" data-reveal style="--i:%d">
              <p class="mono dig__lab">%s</p>
              %s
            </div>''' % (' dig__blk--wide' if wide else '', i, label, inner)


CARDS = [
    ('markenidentitaet', '01', 'Markenidentität', 'Logo, Corporate Design, Bildsprache und Tonalität – universell angelegt.'),
    ('design-print', '02', 'Design &amp; Print', 'Geschäftsausstattung, Broschüren, Anzeigen, Raum und Außenwerbung.'),
    ('websites', '03', 'Websites', 'Konzeption, Gestaltung und Entwicklung nach WCAG 2.2 – schnell und sicher.'),
    ('sichtbarkeit', '04', 'Sichtbarkeit', 'SEO, GEO, lokale Suche und Kampagnen mit messbarem Ziel.'),
    ('betreuung', '05', 'Betreuung', 'Pflege, Auswertung und Weiterentwicklung – datenschutzkonform.'),
]


GICON = {'markenidentitaet': 'identitaet', 'design-print': 'print', 'websites': 'web', 'sichtbarkeit': 'sicht', 'betreuung': 'betreuung'}


def gicon(cls, key):
    """Icon als gerenderter 3D-Körper unter Glas: Bildstreifen aus 13 Kippwinkeln, js/icons.js kippt es beim Scrollen."""
    img = ('<img class="spin__s" src="assets/img/icon-%s-moos.webp" data-ms="assets/img/icon-%s-{m}.webp" width="%d" height="144" alt="" loading="lazy" decoding="async">'
           % (key, key, 144 * SPIN_N))
    return ('<span class="%s gicon" data-spin="%d" style="--n:%d" aria-hidden="true"><span class="spin__f">%s</span><span class="spin__f spin__f--b">%s</span></span>'
            % (cls, SPIN_N, SPIN_N, img, img))


def card(key, no, title, text, tall=False, i=0):
    return '''
      <a class="card%s" href="%s.html" data-reveal style="--i:%d">
        <span class="mono">%s</span>
        %s
        <h3 class="title">%s</h3>
        <p class="text">%s</p>
        <span class="card__foot">Mehr erfahren<span class="arrow">%s</span></span>
      </a>''' % (' card--tall' if tall else '', key, i, no, gicon('card__icon', GICON[key]), title, text, ARROW)


def leistungen():
    mat = 'moos'
    stops = [e + 1 for e in range(7)]   # gesetzte Bauteile je Kapitel
    icons = {'markenidentitaet': 'identitaet', 'design-print': 'print', 'websites': 'web', 'sichtbarkeit': 'sicht', 'betreuung': 'betreuung'}
    chs = chapter(
        'fundament', 'Das Fundament', 'Markenarchäologie',
        'Wir legen frei, worauf alles steht.',
        'Bevor wir etwas bauen, graben wir. Fünf Schichten, ein Kern: Wir tragen Schicht um Schicht ab, bis sichtbar wird, wofür dein Unternehmen wirklich steht. Darauf steht alles, was danach kommt.',
        blk('Die fünf Schichten', '<ul class="taglist">%s</ul>' % ''.join('<li class="tagl">%s</li>' % x for x in ('Auftritt', 'Wahrnehmung', 'Haltung', 'Werte', 'Kern')))
        + '\n            <div class="dig__more" data-reveal style="--i:3">%s</div>' % btn('markenarchaeologie.html', 'Zur Markenarchäologie', 'light'),
        bau(frm=0, to=stops[0]))
    for n, d in enumerate(DETAILS[1:]):
        chs += chapter(
            d['file'], 'Raum %s von 05' % d['no'], d['title'], d['lead'], d['intro'],
            blk('Dazu gehört', rows(d['items']), wide=True),
            bau(frm=stops[n], to=stops[n + 1]), no=d['no'], icon=gicon('dig__icon', icons[d['file']]))
    d = DETAILS[0]
    chs += chapter(
        d['file'], 'Das Dach', d['title'], d['lead'], d['intro'],
        blk('Dazu gehört', rows(d['items']), wide=True),
        bau(frm=stops[5], to=stops[6]))
    body = phead(
        [('index.html', 'Start'), (None, 'Leistungen')],
        'Vom Kern bis zur <br><em class="serif">Oberfläche</em>.',
        'Ein Fundament, fünf Räume, ein Dach. Du entscheidest, womit wir anfangen. Jeder Baustein steht für sich und passt zu den anderen.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('ablauf.html', 'So läuft es ab', 'light'),
        art='haus',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <div class="dig dig--seq">
      <div class="core" aria-hidden="true">%s</div>
      <div class="dig__chs">%s
      </div>
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="values__head">
      <div>
        <p class="mono eyebrow" data-reveal>Worauf du dich verlassen kannst</p>
        <h2 class="h2" data-reveal style="--i:1">Klar, bevor <br>es <em class="serif">losgeht</em>.</h2>
      </div>
      <p class="values__intro" data-reveal style="--i:2">Nach dem ersten Gespräch bekommst du ein Angebot mit festem Preis je Baustein. Es kommt nichts dazu, das nicht vorher besprochen war.</p>
    </div>
    <div class="values">
      <article class="value" data-reveal>
        <p class="mono">01 · Vor jedem Schritt</p>
        <h3 class="title">Du weißt, was passiert.</h3>
        <p class="text">Du erfährst vor jedem Schritt, was wir tun, warum und was es kostet.</p>
      </article>
      <article class="value" data-reveal style="--i:1">
        <p class="mono">02 · Ehrlich</p>
        <h3 class="title">Wir raten dir auch ab.</h3>
        <p class="text">Wir empfehlen nur, was wir an deiner Stelle selbst machen würden. Den Rest sparen wir dir.</p>
      </article>
      <article class="value" data-reveal style="--i:2">
        <p class="mono">03 · Persönlich</p>
        <h3 class="title">Eine feste Ansprechpartnerin.</h3>
        <p class="text">Du sprichst immer mit derselben Person, siehst Zwischenstände und entscheidest mit.</p>
      </article>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Eckdaten</p>
      <h2 class="h3" data-reveal style="--i:1">Was du vorher <br>wissen <em class="serif">willst</em>.</h2>
    </div>
    <dl class="facts">
      <div class="fact" data-reveal><dt class="mono">Start</dt><dd>Erstgespräch</dd><span class="small">Kostenlos, etwa 45 Minuten, unverbindlich.</span></div>
      <div class="fact" data-reveal style="--i:1"><dt class="mono">Preis</dt><dd>Fest je Baustein</dd><span class="small">Du bekommst ein Angebot, bevor etwas beginnt.</span></div>
      <div class="fact" data-reveal style="--i:2"><dt class="mono">Dauer</dt><dd>%s</dd><span class="small">Übliche Laufzeit je Baustein ergänzt die Agentur.</span></div>
      <div class="fact" data-reveal style="--i:3"><dt class="mono">Preisrahmen</dt><dd>%s</dd><span class="small">Ob und wie Preise gezeigt werden, entscheidet die Agentur.</span></div>
    </dl>
    <div class="stack-lg" data-reveal>
      <a class="next" href="ablauf.html">
        <span><span class="mono">Weiter</span><span class="next__title" style="display:block">So läuft es ab</span></span>
        <span class="round" aria-hidden="true">%s</span>
      </a>
    </div>
  </div>
</section>
''' % (bau(stops=stops), chs, TODO, TODO, ARROW)
    page('leistungen.html', 'Leistungen',
         'Leistungen von eq-valent: Markenarchäologie, Markenidentität, Design und Print, Websites, Sichtbarkeit, Betreuung und Strategisches Branding.',
         mat, 'leistungen', body)


DETAILS = [
    dict(file='strategisches-branding', no='Das Dach', title='Strategisches Branding', mat='moos',
         h1='Wofür deine <br>Marke <em class="serif">steht</em>.',
         lead='Hier entscheidet sich, wofür deine Marke steht – und wofür nicht. Alles darunter folgt daraus.',
         intro='Strategisches Branding ist das Dach über allem, was du nach außen zeigst. Es gibt deinem Team Orientierung und macht dich für andere unterscheidbar.',
         items=[('Positionierung', 'Der Platz, den nur du einnimmst: für wen du da bist und was dich unterscheidet.'),
                ('Markenstrategie', 'Der Plan, wie deine Marke wächst und worauf sie bewusst verzichtet.'),
                ('Markenarchitektur', 'Ordnung für mehrere Angebote, Standorte oder Marken unter einem Dach.'),
                ('Naming', 'Namen für Unternehmen, Angebote und Produkte, die tragen und im Kopf bleiben.')]),
    dict(file='markenidentitaet', no='01', title='Markenidentität', mat='moos',
         h1='Ein Gesicht, das zu <br>dir <em class="serif">passt</em>.',
         lead='Logo, Corporate Design, Bildsprache und Tonalität – universell angelegt.',
         intro='Aus dem Kern wird ein Auftritt, den man sieht, liest und wiedererkennt. Universell angelegt heißt: so gestaltet, dass er für möglichst viele Menschen funktioniert.',
         items=[('Logo', 'Das Zeichen, an dem man dich erkennt. Klar genug für das kleinste Format.'),
                ('Corporate Design', 'Farben, Schriften und Regeln, die jeden Auftritt zusammenhalten.'),
                ('Bildsprache', 'Fotos, Illustrationen und Grafiken, die zeigen, wie du arbeitest.'),
                ('Tonalität', 'Wie deine Marke klingt, von der Überschrift bis zur E-Mail.')]),
    dict(file='design-print', no='02', title='Design &amp; Print', mat='moos',
         h1='Marke zum <br><em class="serif">Anfassen</em>.',
         lead='Geschäftsausstattung, Broschüren, Anzeigen, Raum und Außenwerbung.',
         intro='Was man in die Hand nimmt oder im Vorbeigehen sieht, prägt sich ein. Wir gestalten alles Gedruckte und Gebaute aus einem Guss.',
         items=[('Geschäftsausstattung', 'Visitenkarten, Briefbogen und alles, was täglich über den Tisch geht.'),
                ('Broschüren', 'Unterlagen, die dein Angebot verständlich machen und gern gelesen werden.'),
                ('Anzeigen', 'Motive für Zeitung, Magazin und Plakat, die man dir sofort zuordnet.'),
                ('Raum und Außenwerbung', 'Beschilderung, Schaufenster und Räume, in denen man deine Marke erlebt.')]),
    dict(file='websites', no='03', title='Websites', mat='moos',
         h1='Schnell, sicher und <br>für <em class="serif">alle</em> gebaut.',
         lead='Konzeption, Gestaltung und Entwicklung nach WCAG 2.2 – schnell und sicher.',
         intro='Deine Website ist oft der erste Eindruck. Wir bauen sie so, dass sie schnell lädt, auf jedem Gerät funktioniert und niemanden ausschließt.',
         items=[('Konzeption', 'Aufbau und Inhalte, die Besucher ohne Umwege zu ihrem Ziel führen.'),
                ('Gestaltung', 'Ein Auftritt, der zu deiner Marke passt und auf dem Handy genauso gut aussieht.'),
                ('Entwicklung', 'Sauberer Code nach WCAG 2.2, damit möglichst viele Menschen die Seite nutzen können.'),
                ('Schnell und sicher', 'Kurze Ladezeiten und eine Technik, auf die du dich verlassen kannst.')]),
    dict(file='sichtbarkeit', no='04', title='Sichtbarkeit', mat='moos',
         h1='Gefunden werden, <br>wo man dich <em class="serif">sucht</em>.',
         lead='SEO, GEO, lokale Suche und Kampagnen mit messbarem Ziel.',
         intro='Wer in deiner Stadt nach deiner Leistung sucht, soll bei dir landen. Wir sagen dir vorher, womit du realistisch rechnen kannst.',
         items=[('SEO', 'Damit Suchmaschinen deine Seite verstehen und weit oben zeigen.'),
                ('GEO', 'Damit auch KI-Suchen und Assistenten dein Unternehmen nennen.'),
                ('Lokale Suche', 'Karten, Einträge und Bewertungen, damit man dich in der Nähe findet.'),
                ('Kampagnen', 'Anzeigen mit einem klaren Ziel, das sich messen lässt.')]),
    dict(file='betreuung', no='05', title='Betreuung', mat='moos',
         h1='Nach dem Start <br>geht es <em class="serif">weiter</em>.',
         lead='Pflege, Auswertung und Weiterentwicklung – datenschutzkonform.',
         intro='Nach dem Start messen wir, was ankommt, und bessern nach. Du bekommst Zahlen, die du ohne Übersetzer verstehst.',
         items=[('Pflege', 'Inhalte und Technik bleiben aktuell, ohne dass du daran denken musst.'),
                ('Auswertung', 'Wir zeigen dir verständlich, was funktioniert und was wir ändern würden.'),
                ('Weiterentwicklung', 'Dein Auftritt wächst mit deinem Unternehmen mit.'),
                ('Datenschutz', 'Alles, was wir einrichten und messen, ist datenschutzkonform.')]),
]


# =============================================================================
# Arbeiten und Fallbeispiel
# =============================================================================
def arbeiten():
    mat = 'moos'
    cases = ''
    for i in range(4):
        cases += '''
      <a class="case" href="fallbeispiel.html" data-reveal style="--i:%d">
        %s
        <div class="case__meta"><span class="mono">Branche folgt</span>%s</div>
        <h3 class="title">Projekt %02d</h3>
        <p class="text">Ausgangslage, Weg und Ergebnis in zwei Sätzen.</p>
      </a>''' % (i % 2, ph('Projektbild folgt', '1600 × 1100 px'), TODO, i + 1)
    quotes = ''
    for i in range(3):
        quotes += '''
      <figure class="quote" data-reveal style="--i:%d">
        <span class="quote__mark" aria-hidden="true">“</span>
        <blockquote class="quote__text">Hier steht bald eine Kundenstimme.</blockquote>
        <figcaption class="quote__by">Name, Funktion, Unternehmen %s</figcaption>
      </figure>''' % (i, TODO)
    body = phead(
        [('index.html', 'Start'), (None, 'Arbeiten')],
        'Erst gegraben. <br>Dann <em class="serif">gestaltet</em>.',
        'Jedes Projekt beginnt unter der Oberfläche. Hier zeigen wir, was wir gefunden haben und was daraus geworden ist.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('ablauf.html', 'So läuft es ab', 'light'),
        art='kugel',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <p class="lead" data-reveal style="max-width:38rem">Die ersten Fallbeispiele sind in Vorbereitung. Jede Karte führt später zu einer eigenen Seite mit Ausgangslage, Weg und Ergebnis.</p>
    <div class="cases">%s
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Stimmen</p>
      <h2 class="h2" data-reveal style="--i:1">Was Kunden <br><em class="serif">sagen</em>.</h2>
    </div>
    <div class="quotes">%s
    </div>
  </div>
</section>
'''.replace('FIG_ARB', fig('kugel')) % (cases, quotes)
    page('arbeiten.html', 'Arbeiten',
         'Arbeiten von eq-valent: Fallbeispiele mit Ausgangslage, Weg und Ergebnis.',
         mat, 'arbeiten', body)


def fallbeispiel():
    mat = 'moos'
    chapters = ''
    for no, t, x in [
        ('01', 'Ausgangslage', 'Wo stand das Unternehmen, und was sollte sich ändern?'),
        ('02', 'Freilegen', 'Was haben Gespräche, Workshops und Audit gezeigt? Was ist der Kern?'),
        ('03', 'Aufbauen', 'Welche Positionierung, welche Identität und welche Maßnahmen sind daraus entstanden?'),
        ('04', 'Ergebnis', 'Was hat sich für das Unternehmen verändert?'),
    ]:
        chapters += '''
    <article class="chapter">
      <div><p class="mono" data-reveal>%s</p><h2 class="title" data-reveal style="--i:1">%s</h2></div>
      <div data-reveal style="--i:1"><p class="text">%s %s</p>%s</div>
    </article>''' % (no, t, x, TODO, ph('Bild folgt', '1600 × 900 px'))
    body = phead(
        [('index.html', 'Start'), ('arbeiten.html', 'Arbeiten'), (None, 'Fallbeispiel')],
        'Projektname <br><em class="serif">folgt</em>.',
        'Vorlage für ein Fallbeispiel. Ein Satz, der sagt, worum es ging und was am Ende stand.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('arbeiten.html', 'Alle Arbeiten', 'light'),
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <dl class="facts" style="margin-top:0">
      <div class="fact" data-reveal><dt class="mono">Kunde</dt><dd>%s</dd></div>
      <div class="fact" data-reveal style="--i:1"><dt class="mono">Branche</dt><dd>%s</dd></div>
      <div class="fact" data-reveal style="--i:2"><dt class="mono">Leistungen</dt><dd>%s</dd></div>
      <div class="fact" data-reveal style="--i:3"><dt class="mono">Zeitraum</dt><dd>%s</dd></div>
    </dl>
    <div class="stack-lg" data-reveal>
      <div class="ba">
        <div class="ba__p ba__p--before"><span class="mono ba__lab">Vorher</span><div class="ph__in"><span class="ph__mark" aria-hidden="true">~</span><span class="mono">Bild folgt</span></div></div>
        <div class="ba__p ba__p--after"><span class="mono ba__lab">Nachher</span><div class="ph__in"><span class="ph__mark" aria-hidden="true">~</span><span class="mono">Bild folgt</span></div></div>
        <div class="ba__hw" aria-hidden="true"><span class="ba__h"><svg><use href="#i-drag"/></svg></span></div>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="0.1" aria-label="Vorher und Nachher vergleichen">
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">%s
    <div class="stack-lg" data-reveal>
      <a class="next" href="arbeiten.html">
        <span><span class="mono">Zurück</span><span class="next__title" style="display:block">Alle Arbeiten</span></span>
        <span class="round" aria-hidden="true">%s</span>
      </a>
    </div>
  </div>
</section>
''' % (TODO, TODO, TODO, TODO, chapters, ARROW)
    page('fallbeispiel.html', 'Fallbeispiel',
         'Vorlage für ein Fallbeispiel von eq-valent.', mat, 'arbeiten', body)


# =============================================================================
# Ablauf und Investition
# =============================================================================
FAQ = [
    ('Was kostet das?', 'Das hängt davon ab, was du brauchst. Nach dem ersten Gespräch bekommst du ein Angebot mit festem Preis je Baustein. Du entscheidest, womit wir anfangen. Es kommt nichts dazu, das nicht vorher besprochen war.'),
    ('Wir waren von unserer letzten Agentur enttäuscht. Was ist bei euch anders?', 'Du erfährst vor jedem Schritt, was wir tun, warum und was es kostet. Wenn wir etwas für überflüssig halten, sagen wir das. Und du sprichst immer mit derselben Person.'),
    ('Wir sind ein kleiner Betrieb. Lohnt sich das?', 'Ja. Wir arbeiten für Unternehmen von der Einzelpraxis bis zu rund 500 Mitarbeitenden. Kleine Betriebe brauchen selten alles auf einmal. Oft reicht ein sauberer erster Schritt.'),
    ('Wie viel Zeit muss ich selbst einplanen?', 'Am Anfang ein bis zwei Gespräche, danach kurze Abstimmungen. Den Rest übernehmen wir. Dafür holst du uns ja.'),
    ('Wie schnell sehe ich Ergebnisse?', 'Sichtbarkeit bei Google wächst über Monate, Anzeigen wirken schneller. Wir sagen dir vorher, womit du realistisch rechnen kannst.'),
    ('Arbeitet ihr nur in Augsburg?', 'Wir sitzen in Gersthofen bei Augsburg und kommen in der Region gern vorbei. Per Video klappt die Zusammenarbeit genauso.'),
]
STEPS = [
    ('Zuhören', 'Ein Gespräch, etwa 45 Minuten, kostenlos. Du erzählst, wo es hakt. Wir fragen nach.', ['Kostenlos', 'Etwa 45 Minuten']),
    ('Verstehen', 'Wir sehen uns dein Unternehmen, deine Kunden und deinen Wettbewerb an. Du bekommst eine ehrliche Einschätzung: was wir tun würden, was es kostet und was du dir sparen kannst.', ['Fester Preis je Baustein']),
    ('Machen', 'Wir setzen um. Du hast eine feste Ansprechpartnerin, siehst Zwischenstände und entscheidest mit.', ['Feste Ansprechpartnerin']),
    ('Dranbleiben', 'Nach dem Start messen wir, was ankommt, und bessern nach. Du bekommst Zahlen, die du ohne Übersetzer verstehst.', ['Verständliche Zahlen']),
]


STEP_WHY = [
    'Am Anfang steht kein Angebot, sondern ein Gespräch. Danach weißt du, ob und wie wir helfen können.',
    'Bevor wir etwas gestalten, wollen wir verstehen, was dein Unternehmen ausmacht. Du entscheidest danach, womit wir anfangen.',
    'Jeder Baustein hat einen festen Preis. Es kommt nichts dazu, das nicht vorher besprochen war.',
    'Dein Auftritt wächst mit deinem Unternehmen mit. Inhalte und Technik bleiben aktuell.',
]


def ablauf():
    mat = 'moos'
    stops = [5 * (i + 1) for i in range(4)]
    chs = ''
    for i, (t, x, meta) in enumerate(STEPS):
        tags = ''.join('<li class="tagl">%s</li>' % m for m in meta) + '<li class="tagl">Dauer %s</li>' % TODO
        chs += chapter('schritt-%02d' % (i + 1), 'Schritt %02d von 04' % (i + 1), t, x, STEP_WHY[i],
                       blk('Das steht fest', '<ul class="taglist">%s</ul>' % tags),
                       seq('stufen', frm=stops[i] - 5, to=stops[i]), no='%02d' % (i + 1))
    prices = ''
    for i, (t, x) in enumerate([
        ('Ein erster Schritt', 'Für alle, die mit einem einzelnen Baustein anfangen wollen.'),
        ('Mehrere Bausteine', 'Für alle, die Marke und Auftritt gemeinsam angehen.'),
        ('Laufende Betreuung', 'Für alle, die nach dem Start jemanden an ihrer Seite wollen.'),
    ]):
        prices += '''
      <article class="price" data-reveal style="--i:%d">
        <p class="mono">%02d</p>
        <h3 class="title">%s</h3>
        <p class="text">%s</p>
        <p class="price__foot"><span>Preisrahmen</span>%s</p>
      </article>''' % (i, i + 1, t, x, TODO)
    body = phead(
        [('index.html', 'Start'), (None, 'Ablauf &amp; Investition')],
        'Schicht für <br><em class="serif">Schicht</em>.',
        'Vier Schritte, vom ersten Gespräch bis zum Dranbleiben. Bei jedem weißt du, woran du bist.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('leistungen.html', 'Alle Leistungen', 'light'),
        art='stufen',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <div class="dig dig--seq">
      <div class="core" aria-hidden="true">%s</div>
      <div class="dig__chs">%s
      </div>
    </div>
  </div>
</section>

<section class="section" id="investition">
  <div class="wrap">
    <div class="head-split">
      <div>
        <p class="mono eyebrow" data-reveal>Investition</p>
        <h2 class="h2" data-reveal style="--i:1">Ein fester Preis <br>je <em class="serif">Baustein</em>.</h2>
      </div>
      <p class="text head-split__aside" data-reveal style="--i:2">Nach dem ersten Gespräch bekommst du ein Angebot mit festem Preis je Baustein. Du entscheidest, womit wir anfangen. Es kommt nichts dazu, das nicht vorher besprochen war.</p>
    </div>
    <div class="cols-3 stack-lg">%s
    </div>
  </div>
</section>

<section class="section section--surface" id="faq">
  <div class="wrap faq__grid">
    <div>
      <p class="mono eyebrow" data-reveal>Häufige Fragen</p>
      <h2 class="h2" data-reveal style="--i:1">Gut, dass <br>du <em class="serif">fragst</em>.</h2>
    </div>
    <div class="faq__list" data-reveal style="--i:1">%s
    </div>
  </div>
</section>
''' % (seq('stufen', stops=stops), chs, prices, faq(FAQ))
    page('ablauf.html', 'Ablauf und Investition',
         'So läuft die Zusammenarbeit mit eq-valent ab: vier Schritte, fester Preis je Baustein, häufige Fragen.',
         mat, 'ablauf', body)


# =============================================================================
# Für wen
# =============================================================================
def fuer_wen():
    mat = 'moos'
    rows = ''
    for i, (key, t, x, links) in enumerate([
        ('unternehmen', 'Unternehmen', 'Du hast über Jahre etwas aufgebaut. Dein Auftritt soll zeigen, was dahintersteckt – für Kunden und für Menschen, die bei dir arbeiten wollen.',
         [('leistungen.html#strategisches-branding', 'Strategisches Branding'), ('leistungen.html#sichtbarkeit', 'Sichtbarkeit')]),
        ('praxen', 'Praxen', 'Patientinnen und Patienten entscheiden oft vor dem ersten Termin. Dein Auftritt zeigt ihnen, wie es sich bei dir anfühlt: klar, zugänglich und vertrauenswürdig.',
         [('leistungen.html#markenidentitaet', 'Markenidentität'), ('leistungen.html#websites', 'Websites')]),
        ('kanzleien', 'Kanzleien', 'Mandantinnen und Mandanten suchen Kompetenz und jemanden, der sie versteht. Deine Marke macht beides sichtbar, sachlich und nahbar.',
         [('leistungen.html#strategisches-branding', 'Strategisches Branding'), ('leistungen.html#design-print', 'Design &amp; Print')]),
    ]):
        pills = ''.join('<a class="linkpill" href="%s">%s%s</a>' % (h, l, ARROW) for h, l in links)
        rows += '''
    <article class="aud" id="%s">
      <div data-reveal="scale">%s</div>
      <div>
        <p class="mono eyebrow" data-reveal>%02d</p>
        <h2 class="h3" data-reveal style="--i:1">%s</h2>
        <p class="text" data-reveal style="--i:2">%s</p>
        <p class="text" data-reveal style="--i:2">Was in dieser Branche besonders zählt, ergänzt die Agentur. %s</p>
        <div class="links" data-reveal style="--i:3">%s</div>
      </div>
    </article>''' % (key, ph('Bild folgt', '1500 × 1200 px'), i + 1, t, x, TODO, pills)
    body = phead(
        [('index.html', 'Start'), (None, 'Für wen')],
        'Für alle, die mehr <br>zu sagen <em class="serif">haben</em>.',
        'Für Unternehmen, Praxen und Kanzleien, von der Einzelpraxis bis zu rund 500 Mitarbeitenden.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('leistungen.html', 'Alle Leistungen', 'light'),
        art='formen',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <div>%s
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Kommt dir das bekannt vor?</p>
      <h2 class="h2" data-reveal style="--i:1">Vier Sätze, die fast <br>jeder <em class="serif">kennt</em>.</h2>
    </div>
    <ol class="incl">
      <li class="incl__item" data-reveal><span class="mono">01</span><div><h3 class="title">„Wir finden keine Leute.“</h3><p class="text">Bewerber schauen sich dein Unternehmen online an, bevor sie schreiben.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="mono">02</span><div><h3 class="title">„Wir machen Marketing, aber es kommt nichts dabei raus.“</h3><p class="text">Meist liegt es nicht am Budget. Es fehlt der Plan dahinter.</p></div></li>
      <li class="incl__item" data-reveal><span class="mono">03</span><div><h3 class="title">„Online findet uns keiner.“</h3><p class="text">Deine Arbeit ist besser. Sichtbar ist der andere.</p></div></li>
      <li class="incl__item" data-reveal style="--i:1"><span class="mono">04</span><div><h3 class="title">„Mit Agenturen haben wir schlechte Erfahrungen.“</h3><p class="text">Deshalb sagen wir dir vor jedem Schritt, was wir tun und was es kostet.</p></div></li>
    </ol>
  </div>
</section>
'''.replace('FIG_FORMEN', fig('formen')) % rows
    page('fuer-wen.html', 'Für wen',
         'eq-valent arbeitet für Unternehmen, Praxen und Kanzleien von der Einzelpraxis bis zu rund 500 Mitarbeitenden.',
         mat, '', body)


# =============================================================================
# Über uns
# =============================================================================
def ueber_uns():
    mat = 'moos'
    members = ''
    for i in range(2):
        members += '''
      <article class="member" data-reveal style="--i:%d">
        <div class="portrait" aria-hidden="true"></div>
        <div><p class="member__name">Name folgt</p><span class="mono">Rolle folgt</span><p class="text">Zwei Sätze zur Person und zu ihrer Aufgabe im Team.</p></div>
      </article>''' % i
    body = phead(
        [('index.html', 'Start'), (None, 'Über uns')],
        'Die Menschen <br>hinter der <em class="serif">Grabung</em>.',
        'eq-valent entwickelt Marken aus ihrem Kern heraus. Dahinter stehen Menschen, die zuhören, bevor sie gestalten.',
        mat,
        btn('kontakt.html', 'Erstgespräch vereinbaren') + btn('ablauf.html', 'So läuft es ab', 'light'),
        art='trio',
    ) + '''

<section class="section section--surface">
  <div class="wrap">
    <div class="founder">
      <div class="portrait" data-reveal="scale">
        <img src="assets/img/fabienne-fiederling.webp" width="384" height="384" alt="Porträt von Fabienne Fiederling" decoding="async">
      </div>
      <div>
        <p class="mono eyebrow" data-reveal>Fabienne Fiederling</p>
        <h2 class="h3" data-reveal style="--i:1">Die <br><em class="serif">Markenarchäologin</em>.</h2>
        <p class="text" data-reveal style="--i:2">Ein Kollege nannte sie einmal Markenarchäologin. Treffender lässt sich ihre Arbeit kaum beschreiben: Fabienne Fiederling gräbt, bis sie versteht, was ein Unternehmen im Innersten ausmacht – und gestaltet erst dann. 16 Jahre Erfahrung in Branding, Design und digitaler Kommunikation, seit vier Jahren mit eigener Agentur in Gersthofen.</p>
        <p class="text" data-reveal style="--i:3">Werdegang und Stationen ergänzt die Agentur. %s</p>
      </div>
    </div>
    <dl class="stats stats--row">
      <div class="stat" data-reveal><dd class="stat__num" data-count="16">16</dd><dt class="mono stat__label">Jahre Berufserfahrung</dt></div>
      <div class="stat" data-reveal style="--i:1"><dd class="stat__num" data-count="4">4</dd><dt class="mono stat__label">Jahre eq-valent</dt></div>
      <div class="stat" data-reveal style="--i:2"><dd class="stat__num" data-count="1">1</dd><dt class="mono stat__label">Feste Ansprechpartnerin</dt></div>
    </dl>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="sec-head">
      <p class="mono eyebrow" data-reveal>Mit im Team</p>
      <h2 class="h2" data-reveal style="--i:1">Zu dritt <br><em class="serif">stärker</em>.</h2>
    </div>
    <div class="team">%s
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="wrap">
    <div class="values__head">
      <div>
        <p class="mono eyebrow" data-reveal>Werte &amp; Leitbild</p>
        <h2 class="h2" data-reveal style="--i:1">Haltung und <br><em class="serif">Gestaltung</em>.</h2>
      </div>
      <p class="values__intro" data-reveal style="--i:2">Wir verstehen Branding als strategische Führungsaufgabe: Es schafft Orientierung nach innen und Unterscheidbarkeit nach außen. Unser Anspruch ist, dass der Auftritt eines Unternehmens seiner tatsächlichen Leistung entspricht – präzise, konsistent und für alle Menschen zugänglich.</p>
    </div>
    <div class="values">
      <article class="value" data-reveal>
        <p class="mono">01 · Wer wir sind</p>
        <h3 class="title">Kollegen, keine Berater.</h3>
        <p class="text">Du kennst dein Geschäft, wir kennen Marketing. Gut wird es, wenn beides zusammenkommt. Deshalb arbeiten wir mit dir und nicht an dir vorbei.</p>
      </article>
      <article class="value" data-reveal style="--i:1">
        <p class="mono">02 · Worauf du dich verlassen kannst</p>
        <h3 class="title">Wir raten dir auch ab.</h3>
        <p class="text">Nicht alles, was im Marketing funktioniert, passt zu dir. Wir empfehlen nur, was wir an deiner Stelle selbst machen würden. Den Rest sparen wir dir.</p>
      </article>
      <article class="value" data-reveal style="--i:2">
        <p class="mono">03 · Wie wir denken</p>
        <h3 class="title">Menschen zuerst.</h3>
        <p class="text">KI und Tools sind unser Werkzeug. Am Ende jeder Kampagne, jeder Website und jedes Textes sitzt aber ein Mensch, der sich angesprochen fühlen soll. Für den arbeiten wir.</p>
      </article>
    </div>
  </div>
</section>

<section class="section section--surface">
  <div class="wrap">
    <div class="aud" style="border-top:0;padding-block:0">
      <div data-reveal="scale">%s</div>
      <div>
        <p class="mono eyebrow" data-reveal>Vor Ort</p>
        <h2 class="h3" data-reveal style="--i:1">Zuhause in <br><em class="serif">Gersthofen</em>.</h2>
        <p class="text" data-reveal style="--i:2">Wir sitzen in Gersthofen bei Augsburg und kommen in der Region gern vorbei. Per Video klappt die Zusammenarbeit genauso.</p>
        <div class="links" data-reveal style="--i:3"><a class="linkpill" href="kontakt.html">Kontakt und Anfahrt%s</a></div>
      </div>
    </div>
  </div>
</section>
'''.replace('FIG_TRIO', fig('trio')) % (TODO, members, ph('Foto vom Büro folgt', '1500 × 1200 px', ar='5/4'), ARROW)
    page('ueber-uns.html', 'Über uns',
         'Über eq-valent: Fabienne Fiederling und ihr Team entwickeln Marken aus ihrem Kern heraus. Agentur für strategisches Branding in Gersthofen bei Augsburg.',
         mat, 'ueber-uns', body)


# =============================================================================
# Kontakt
# =============================================================================
def kontakt():
    mat = 'moos'
    body = phead(
        [('index.html', 'Start'), (None, 'Kontakt')],
        'Was liegt unter <br>deiner <em class="serif">Oberfläche</em>?',
        'Ein Gespräch, kein Verkaufstermin. Du schilderst deine Situation. Fabienne hört zu und sagt dir ehrlich, ob und wie wir helfen können.',
        mat,
        btn('#mailform', 'Nachricht schreiben') + btn('tel:+4917655198998', 'Anrufen', 'light'),
    ) + '''

<section class="section section--surface">
  <div class="wrap reach">
    <form class="form" id="mailform" data-reveal novalidate>
      <div>
        <p class="mono eyebrow">Erstgespräch</p>
        <h2 class="title" style="margin-top:1rem">Schreib uns ein paar Zeilen.</h2>
      </div>
      <div class="form__row">
        <label class="field"><span class="mono">Dein Name</span><input type="text" name="name" autocomplete="name" placeholder="Vor- und Nachname"></label>
        <label class="field"><span class="mono">Unternehmen</span><input type="text" name="firma" autocomplete="organization" placeholder="Praxis, Kanzlei oder Firma"></label>
      </div>
      <label class="field"><span class="mono">Worum geht es?</span><textarea name="anliegen" placeholder="Zwei, drei Sätze reichen."></textarea></label>
      <fieldset class="field" style="border:0;padding:0;margin:0">
        <legend class="mono" style="padding:0;margin-bottom:.625rem">Am liebsten</legend>
        <div class="picks">
          <label class="pick"><input type="radio" name="weg" value="Telefon"><span>Telefon</span></label>
          <label class="pick"><input type="radio" name="weg" value="Video"><span>Video</span></label>
          <label class="pick"><input type="radio" name="weg" value="Vor Ort"><span>Vor Ort</span></label>
        </div>
      </fieldset>
      <div class="form__foot">
        <button class="btn btn--dark" type="submit">E-Mail vorbereiten<span class="btn__icon">%s</span></button>
        <p class="small" id="mailnote" aria-live="polite">Es öffnet sich dein E-Mail-Programm mit deinem Text. Über diese Seite wird nichts gesendet oder gespeichert.</p>
      </div>
    </form>
    <div class="reach__side">
      <address class="person person--light" data-reveal style="--i:1">
        <div class="person__head">
          <img src="assets/img/fabienne-fiederling-128.webp" width="128" height="128" alt="" decoding="async">
          <div><p class="person__name">Fabienne Fiederling</p><p class="person__role">Deine Ansprechpartnerin</p></div>
        </div>
        <dl>
          <dt class="mono">Telefon</dt><dd><a href="tel:+4917655198998">0176-55198998</a></dd>
          <dt class="mono">E-Mail</dt><dd><a href="mailto:info@eq-valent.de">info@eq-valent.de</a></dd>
          <dt class="mono">Adresse</dt><dd>Bahnhofstraße 5b<br>86368 Gersthofen</dd>
        </dl>
      </address>
      <ul class="reach__list" data-reveal style="--i:2">
        <li><span class="mono">01</span><span>Kostenlos und unverbindlich.</span></li>
        <li><span class="mono">02</span><span>Etwa 45 Minuten, am Telefon, per Video oder vor Ort.</span></li>
        <li><span class="mono">03</span><span>Danach weißt du, ob und wie wir helfen können.</span></li>
      </ul>
    </div>
  </div>
</section>
''' % ARROW
    page('kontakt.html', 'Kontakt',
         'Kontakt zu eq-valent in Gersthofen bei Augsburg. Erstgespräch kostenlos, etwa 45 Minuten, unverbindlich.',
         mat, '', body, with_cta=False)


# =============================================================================
# Impressum und Datenschutz (Gerüst, Inhalte kommen von der Agentur)
# =============================================================================
def legal(fname, title, h1, inner, desc, lead='Was noch fehlt, ist markiert.', quelle=''):
    body = phead([('index.html', 'Start'), (None, title)], h1,
                 lead, 'moos',
                 btn('index.html#kontakt', 'Kontakt aufnehmen') + btn('index.html', 'Zur Startseite', 'light')) + '''

<section class="section section--surface">
  <div class="wrap">
    <div class="legal" data-reveal>
      <div class="legal__note"><p class="mono">Hinweis zur Vorschau</p><p>%sAlles mit der Marke %s fehlt noch und muss vor dem Livegang von der Agentur oder einer Rechtsberatung geliefert werden. Dieser Text ist keine Rechtsberatung.</p></div>
%s
    </div>
  </div>
</section>
''' % (quelle, TODO, inner)
    page(fname, title, desc, 'moos', '', body, with_cta=False)


# Stand der Rechtsseiten (23.12.2026): Anbieter, Kontakt, Umsatzsteuer-ID und der Satz zur Streitbeilegung stammen aus dem Impressum
# der bisherigen Website eq-valent.de (abgerufen am 23.12.2026). „Inhaberin“ nach Sids Angabe. Dass Fabienne Fiederling für den Inhalt
# verantwortlich ist, ist daraus abgeleitet und von ihr zu bestätigen. Die technischen Aussagen im Datenschutz sind am Code geprüft.
QUELLE = 'Anbieter, Kontakt, Umsatzsteuer und Streitbeilegung sind aus dem Impressum der bisherigen Website eq-valent.de übernommen (Stand 23. Dezember 2026) und von der Agentur zu bestätigen. '


def impressum():
    legal('impressum.html', 'Impressum', 'Rechtliches. <br><em class="serif">Impressum</em>.', '''
      <h2>Angaben zum Anbieter</h2>
      <p>eq-valent<br>Inhaberin: Fabienne Fiederling<br>Bahnhofstraße 5b<br>86368 Gersthofen</p>
      <p>Rechtsform, falls eq-valent kein Einzelunternehmen ist %(t)s</p>
      <h2>Kontakt</h2>
      <p>Telefon: <a href="tel:+4917655198998">0176 55198998</a><br>E-Mail: <a href="mailto:info@eq-valent.de">info@eq-valent.de</a></p>
      <h2>Umsatzsteuer</h2>
      <p>Umsatzsteuer-Identifikationsnummer nach § 27 a Umsatzsteuergesetz: DE358721472</p>
      <h2>Verantwortlich für den Inhalt</h2>
      <p>Fabienne Fiederling, Anschrift wie oben</p>
      <h2>Streitbeilegung</h2>
      <p>eq-valent nimmt nicht an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teil und ist dazu nicht verpflichtet.</p>
      <h2>Weitere Pflichtangaben</h2>
      <p>Registereintrag, Aufsichtsbehörde und Berufshaftpflicht, soweit sie zutreffen %(t)s</p>
      <h2>Schriften, Grafiken und Fotos</h2>
      <p>Schriften: Atkinson Hyperlegible (Braille Institute of America), Instrument Serif und JetBrains Mono. Alle drei stehen unter der SIL Open Font License und werden von dieser Website selbst geladen.</p>
      <p>Die 3D-Grafiken und der Film im Kopf der Startseite wurden für diese Website erstellt.</p>
      <p>Urheber der Porträtfotos %(t)s</p>''' % {'t': TODO},
          'Impressum von eq-valent, Agentur für strategisches Branding in Gersthofen bei Augsburg: Anbieter, Kontakt und rechtliche Angaben.',
          lead='Anbieter, Kontakt und rechtliche Angaben. Was noch fehlt, ist markiert.', quelle=QUELLE)


def datenschutz():
    legal('datenschutz.html', 'Datenschutz', 'Rechtliches. <br><em class="serif">Datenschutz</em>.', '''
      <h2>Verantwortliche Stelle</h2>
      <p>eq-valent<br>Fabienne Fiederling<br>Bahnhofstraße 5b<br>86368 Gersthofen<br>Telefon: <a href="tel:+4917655198998">0176 55198998</a><br>E-Mail: <a href="mailto:info@eq-valent.de">info@eq-valent.de</a></p>
      <h2>Was diese Website technisch tut</h2>
      <ul>
        <li>Schriften, Bilder und der Film werden von dieser Website selbst geladen, nicht von fremden Servern.</li>
        <li>Die Website setzt keine Cookies. Sie bindet keine Auswertung, keine Karten und keine Inhalte anderer Anbieter ein.</li>
        <li>Für die Dauer des Besuchs merkt sich euer Browser, welches Material die Tilde zeigt (Sitzungsspeicher). Der Eintrag bleibt auf eurem Gerät und verschwindet, wenn ihr das Fenster schließt.</li>
        <li>Die Knöpfe zum Erstgespräch öffnen euer eigenes E-Mail-Programm oder die Telefon-App. Über die Website selbst wird dabei nichts gesendet oder gespeichert.</li>
        <li>Der Brand-Check verschickt in diesem Vorschau-Stand noch nichts. Sobald er angeschlossen ist, steht hier, wohin eure Angaben gehen. %(t)s</li>
      </ul>
      <p>Diese Punkte sind am 23. Dezember 2026 am Code der Website geprüft.</p>
      <h2>Hosting</h2>
      <p>Diese Vorschau liegt bei GitHub Pages, einem Dienst der GitHub, Inc. (USA). Beim Aufruf verarbeitet GitHub technisch nötige Daten wie die IP-Adresse, um die Seite auszuliefern.</p>
      <p>Anbieter für den Livegang, Serverstandort, Protokolldaten und Vertrag zur Auftragsverarbeitung %(t)s</p>
      <h2>Kontaktaufnahme</h2>
      <p>Wenn ihr uns per E-Mail oder Telefon erreicht, verarbeiten wir die Angaben, die ihr uns dabei gebt (zum Beispiel Name, Kontaktdaten und euer Anliegen), um eure Anfrage zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 Buchstabe b DSGVO, wenn es um ein Angebot oder einen Auftrag geht, sonst Art. 6 Abs. 1 Buchstabe f DSGVO (unser Interesse, Anfragen zu beantworten).</p>
      <p>Speicherdauer und Anbieter des E-Mail-Postfachs %(t)s</p>
      <h2>Eure Rechte</h2>
      <p>Ihr habt gegenüber eq-valent das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21). Eine Einwilligung könnt ihr jederzeit für die Zukunft widerrufen (Art. 7 Abs. 3). Eine Nachricht an <a href="mailto:info@eq-valent.de?subject=Datenschutz">info@eq-valent.de</a> genügt.</p>
      <p>Ihr könnt euch außerdem bei einer Aufsichtsbehörde beschweren (Art. 77 DSGVO). Für eq-valent zuständig ist das Bayerische Landesamt für Datenschutzaufsicht, Promenade 18, 91522 Ansbach.</p>
      <p>Datenschutzbeauftragte Person, falls eine benannt ist %(t)s</p>''' % {'t': TODO},
          'Datenschutz bei eq-valent: was diese Website technisch tut, welche Daten bei einer Anfrage verarbeitet werden und welche Rechte ihr habt.',
          lead='Was diese Website technisch tut, was bei einer Anfrage passiert und welche Rechte ihr habt.')



def barrierefreiheit():
    # Nur eintragen, was am jeweiligen Stand wirklich geprüft wurde (Protokoll: Projektdokumente aenderungen-2026-12-17.md und Logbuch-Nachtrag 23.12.2026 i)
    legal('barrierefreiheit.html', 'Barrierefreiheit', 'Für alle. <br><em class="serif">Barrierefreiheit</em>.', '''
      <h2>Unser Anspruch</h2>
      <p>Diese Website soll für möglichst viele Menschen funktionieren: mit Maus, Tastatur, Finger und Vorleseprogramm. Wir richten uns dabei nach den Richtlinien für barrierefreie Webinhalte (WCAG 2.2, Stufe AA).</p>
      <h2>Was wir geprüft haben</h2>
      <ul>
        <li>Alle Seiten mit dem Prüfwerkzeug axe, am Rechner und am Handy.</li>
        <li>Die Bedienung nur mit der Tastatur: Jede Stelle ist erreichbar, und man sieht immer, wo man gerade ist.</li>
        <li>Die Kontraste der Text- und Flächenfarben.</li>
        <li>Bewegung: Wer am eigenen Gerät „Bewegung reduzieren“ eingestellt hat, sieht die Seite ohne Start-Animation und ohne Film. Der Film lässt sich jederzeit anhalten.</li>
        <li>Darstellung und Bedienung im Browser Chrome in den Größen gängiger Handys, Tablets und Rechner, dazu in Handy-Größe in einem Browser mit der Technik von Safari (WebKit).</li>
      </ul>
      <h2>Woran wir noch arbeiten</h2>
      <ul>
        <li>Ein Test mit Vorleseprogrammen und mit Menschen, die sie täglich nutzen, steht noch aus.</li>
        <li>Ein Test auf echten iPhones und Android-Handys und im Browser Firefox steht noch aus.</li>
      </ul>
      <h2>Eure Rückmeldung</h2>
      <p>Euch ist eine Hürde aufgefallen? Schreibt an <a href="mailto:info@eq-valent.de?subject=Barrierefreiheit">info@eq-valent.de</a> oder ruft an: <a href="tel:+4917655198998">0176 55198998</a>. Jede Rückmeldung hilft, die Seite besser zu machen.</p>
      <h2>Stand</h2>
      <p>Diese Angaben beschreiben den Vorschau-Stand vom 23. Dezember 2026.</p>
      <p>Rechtliche Erklärung zur Barrierefreiheit, soweit sie für eq-valent nötig ist %(t)s</p>''' % {'t': TODO},
          'Barrierefreiheit bei eq-valent: was an dieser Website geprüft ist, woran wir noch arbeiten und wie ihr uns eine Hürde meldet.',
          lead='Was an dieser Website geprüft ist, woran wir noch arbeiten und wie ihr uns eine Hürde meldet.')


# =============================================================================
# Fehlerseite (GitHub Pages zeigt 404.html automatisch, wenn es eine Adresse nicht gibt)
# =============================================================================
def fehlerseite():
    body = phead([('index.html', 'Start'), (None, 'Seite nicht gefunden')],
                 'Hier liegt nichts <br><em class="serif">vergraben</em>.',
                 'Diese Seite gibt es nicht oder nicht mehr. Was ihr sucht, liegt ganz sicher eine Schicht weiter oben.', 'moos',
                 btn('index.html', 'Zur Startseite') + btn('index.html#kontakt', 'Erstgespräch vereinbaren', 'light'))
    body = body.replace('<section class="phead">', '<section class="phead phead--solo">')
    page('404.html', 'Seite nicht gefunden', 'Diese Seite gibt es nicht oder nicht mehr.', 'moos', '', body,
         with_cta=False, teilen=False, basis=True)


if __name__ == '__main__':
    if not ONEPAGER:
        markenarchaeologie()
        leistungen()
        arbeiten()
        fallbeispiel()
        ablauf()
        fuer_wen()
        ueber_uns()
        kontakt()
    impressum()
    datenschutz()
    barrierefreiheit()
    fehlerseite()

# Baut brand-check.html. Kopf, Menü und Fuß kommen aus impressum.html (dort pflegt sie werkzeug/unterseiten.py).
# Aufruf im Hauptordner: python3 werkzeug/brandcheck.py
import re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kopf import kopf
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + os.sep
src = open(R + 'impressum.html', encoding='utf-8').read()
head, rest = src.split('<main id="inhalt">', 1)
foot = rest.split('</main>', 1)[1]
TITEL = 'Brand-Check für eure Website · eq-valent'
TEXT = 'Der Brand-Check von eq-valent: Wir sehen uns eure Website an – Datenschutz, Barrierefreiheit und Marke, einzeln wählbar und kostenlos. Die Ergebnisse stellen wir im Videocall vor.'
head = head.replace('<title>Impressum · eq-valent</title>', '<title>%s</title>' % TITEL)
# Icons, Teilen-Angaben und strukturierte Daten: der Block der Impressum-Seite wird durch den der Brand-Check-Seite ersetzt
_a, _b = head.index('<link rel="icon" href="favicon.ico"'), head.index('<link rel="preload" href="assets/fonts/atkinson')
head = head[:_a] + kopf('brand-check.html', TITEL, TEXT, [('index.html', 'Start'), ('brand-check.html', 'Brand-Check')]) + '\n' + head[_b:]
head = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="%s">' % TEXT, head)
head = head.replace('<link rel="stylesheet" href="css/sub.css">', '<link rel="stylesheet" href="css/sub.css">\n<link rel="stylesheet" href="css/check.css">')
head = head.replace('<a class="nav__link" href="brand-check.html">', '<a class="nav__link is-active" href="brand-check.html" aria-current="page">')
foot = foot.replace('<script src="js/sub.js" defer></script>', '<script src="js/sub.js" defer></script>\n<script src="js/aicon.js" defer></script>\n<script src="js/check.js" defer></script>')

ARROW = '<span class="btn__icon"><svg><use href="#i-arrow"/></svg></span>'
BR = ['Zahnarztpraxis &amp; Fachärzte', 'Steuer, Recht &amp; Beratung', 'Handwerk &amp; Gewerbe', 'IT &amp; Software', 'Andere Branche']
AN = ['Wir suchen Mitarbeitende', 'Ein Generationswechsel steht an', 'Wir wollen uns neu positionieren', 'Wir wollen neue Kunden gewinnen', 'Ich will wissen, wo wir stehen']

IC = [('datenschutz', 'Datenschutz', 13), ('barrierefrei', 'Barrierefreiheit', 0), ('marke', 'Marke', 0)]
def aicon(name, rest=0, extra=''):
    loop = ' data-loop' if name == 'marke' else ''
    return ('<span class="aicon" data-aicon data-n="14" data-rest="%d"%s%s style="--n:14;--k:%d" aria-hidden="true">'
            '<span class="aicon__f"><img src="assets/img/check-%s-chrom.webp" width="3360" height="240" alt="" decoding="async"></span>'
            '<span class="aicon__f aicon__f--play"><img src="assets/img/check-%s-moos.webp" width="3360" height="240" alt="" decoding="async" loading="lazy"></span></span>') % (rest, loop, extra, rest, name, name)

def f_url(v, big=False):
    if big:
        return '<input class="ckb__big" type="text" inputmode="url" autocomplete="url" data-f="url" aria-label="Adresse eurer Website" placeholder="www.eure-website.de">'
    return '<label class="field"><span class="mono">Adresse eurer Website</span><input type="text" inputmode="url" autocomplete="url" data-f="url" placeholder="www.eure-website.de"></label>'
def f_umfang(v):
    # Die drei Prüfungen sind einzeln wählbar, alle drei sind vorausgewählt
    kurz = {'Datenschutz': 'Wie eure Website mit Daten umgeht.', 'Barrierefreiheit': 'Wie gut alle Menschen eure Website nutzen können.', 'Marke': 'Wie klar eure Marke wirkt.'}
    haken = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    opts = ''.join('<label class="wahl"><input type="checkbox" value="%s" data-f="umfang" checked><span class="wahl__box"><span class="wahl__chk">%s</span><span class="wahl__tx"><b class="wahl__t">%s</b><span class="wahl__d">%s</span></span><span class="wahl__st" aria-hidden="true"></span></span></label>' % (t, haken, t, kurz[t]) for n, t, r in IC)
    return '<div class="wahlen" role="group" aria-label="Prüfungen auswählen"><p class="mono wahlen__hint">An- und abwählbar · jede Prüfung ist kostenlos</p>%s</div>' % opts
def f_firma(v):
    picks = ''.join('<label class="pick"><input type="radio" name="br-%s" value="%s" data-f="branche"><span>%s</span></label>' % (v, b.replace('&amp;', '&'), b) for b in BR)
    return ('<label class="field"><span class="mono">Name des Unternehmens</span><input type="text" autocomplete="organization" data-f="firma" placeholder="Zum Beispiel Praxis Dr. Muster"></label>'
            '<div class="field"><span class="mono">Branche <span class="ck-opt">· optional</span></span><div class="picks">%s</div></div>') % picks
def f_anlass(v):
    picks = ''.join('<label class="pick"><input type="checkbox" value="%s" data-f="anlass"><span>%s</span></label>' % (a, a) for a in AN)
    return ('<div class="field"><span class="mono">Mehrere Antworten möglich</span><div class="picks">%s</div></div>'
            '<label class="field"><span class="mono">Noch etwas, das wir wissen sollten? <span class="ck-opt">· optional</span></span><textarea data-f="notiz" placeholder="Ein Satz genügt."></textarea></label>') % picks
def f_kontakt(v):
    return ('<div class="ck-row"><label class="field"><span class="mono">Name</span><input type="text" autocomplete="name" data-f="name"></label>'
            '<label class="field"><span class="mono">E-Mail</span><input type="email" autocomplete="email" data-f="mail"></label></div>'
            '<label class="field"><span class="mono">Telefon <span class="ck-opt">· für Rückfragen</span></span><input type="tel" autocomplete="tel" data-f="tel"></label>'
            '<label class="ck-consent small"><span><input type="checkbox" data-f="ok"><i></i></span><span>Ich bin einverstanden, dass eq-valent meine Angaben nutzt, um die Anfrage zu bearbeiten. Mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.</span></label>')

Q = [('Welche Website sollen wir uns ansehen?', 'Die Adresse genügt für den Anfang.'),
     ('Was sollen wir prüfen?', 'Alle drei sind vorausgewählt. Was ihr nicht braucht, wählt ihr einfach ab.'),
     ('Wer steht dahinter?', 'So wissen wir, mit wem wir es zu tun haben.'),
     ('Was ist der Anlass?', 'Damit schauen wir an den richtigen Stellen genauer hin.'),
     ('Wohin dürfen wir uns melden?', 'Für den Termin zum Videocall, in dem wir die Ergebnisse vorstellen.')]
F = [f_url, f_umfang, f_firma, f_anlass, f_kontakt]
NAMES = ['Eure Website', 'Die Prüfungen', 'Euer Unternehmen', 'Der Anlass', 'Der Kontakt']

# ---------- Kopf: Frage 1 ist die Überschrift der Seite. "Check starten" öffnet den Raum. ----------
HGO = ('<div class="hgo"><input class="hgo__in" type="text" inputmode="url" autocomplete="url" data-f="url" aria-label="Adresse eurer Website" placeholder="www.eure-website.de">'
       '<button class="btn btn--dark" type="button" data-open><span data-open-label>Check starten</span>%s</button></div><p class="ck-err" role="alert" hidden></p>') % ARROW
QH = ['Welche Website sollen wir uns <em class="serif">ansehen</em>?', 'Was sollen wir <em class="serif">prüfen</em>?', 'Wer steht <em class="serif">dahinter</em>?', 'Was ist der <em class="serif">Anlass</em>?', 'Wohin dürfen wir uns <em class="serif">melden</em>?']
SHORT = ['Website', 'Prüfungen', 'Unternehmen', 'Anlass', 'Kontakt']
KEYS = ['url', 'umfang', 'firma', 'anlass', 'kontakt']

# ---------- Der Raum: füllt das Fenster. Links der Verlauf (drei Icons, die Antworten), rechts immer genau eine Frage. ----------
def f_url_room():
    return '<label class="field"><span class="mono">Adresse eurer Website</span><input type="text" inputmode="url" autocomplete="url" data-f="url" placeholder="www.eure-website.de"></label>'
FR = [lambda: f_url_room(), lambda: f_umfang('r'), lambda: f_firma('r'), lambda: f_anlass('r'), lambda: f_kontakt('r')]
NQ = len(FR)
steps = ''
for i in range(NQ):
    steps += ('<section class="rstep" data-step="%d" aria-label="Frage %d von 5"><div class="rstep__in"><h2 class="rstep__q">%s</h2><p class="lead rstep__hint">%s</p><div class="ck-fields">%s</div></div></section>') % (i, i + 1, QH[i], Q[i][1], FR[i]())
summ = ''.join('<div><dt class="mono">%s</dt><dd><span data-sum="%s"></span> <button class="ck-back" type="button" data-edit="%d">Ändern</button></dd></div>' % (SHORT[i], k, i) for i, k in enumerate(KEYS))
steps += ('<section class="rstep" data-step="5" aria-label="Zusammenfassung"><div class="rstep__in"><h2 class="rstep__q">Passt alles <em class="serif">so</em>?</h2><p class="lead rstep__hint">Ein letzter Blick, dann geht die Anfrage an uns.</p><dl class="rsum">%s</dl></div></section>') % summ
steps += ('<section class="rstep" data-step="6" aria-label="Angefragt"><div class="rstep__in"><h2 class="rstep__q">Danke<span data-name></span>. <em class="serif">Angekommen</em>.</h2>'
          '<p class="lead rstep__hint">Die Anfrage für den Brand-Check ist bei uns. Wir melden uns mit einem Terminvorschlag für den Videocall.</p>'
          '<ol class="ck-done__next"><li>Wir prüfen euren Auftritt in den gewählten Bereichen.</li><li>Im kostenlosen Videocall stellen wir euch die Ergebnisse vor.</li><li>Dabei bekommt ihr auch das Dokument mit allen Ergebnissen.</li></ol>'
          '<p class="small" style="margin-top:1.5rem">Dauer der Prüfung <span class="todo">folgt</span></p></div></section>')
checks = ''.join('<li class="rchk__i" data-check="%s"><span class="rchk__ring">%s</span><span class="rchk__tx"><b class="rchk__t">%s</b><small class="rchk__d">%s</small></span><span class="rchk__st">wartet</span></li>' % (t, aicon(n, r, ' data-room'), t, d) for (n, t, r), d in zip(IC, ['Wie eure Website mit Daten umgeht.', 'Wie gut alle Menschen eure Website nutzen können.', 'Wie klar eure Marke wirkt.']))
answers = ''.join('<li><button class="rans__i" type="button" data-edit="%d" disabled><span class="mono">%s</span><span class="rans__v" data-ans="%s"></span></button></li>' % (i, SHORT[i], k) for i, k in enumerate(KEYS))
room = ('\n<div class="room" id="room" role="dialog" aria-modal="true" aria-label="Brand-Check anfragen" hidden>\n  <div class="room__card">\n'
        '    <aside class="room__side" aria-label="Euer Brand-Check">\n      <p class="mono room__for">Brand-Check für</p>\n      <p class="room__site" data-site></p>\n      <ul class="rchk">' + checks + '</ul>\n      <p class="room__foot">Kostenlos · Ergebnisse im Videocall</p>\n    </aside>\n'
        '    <div class="room__main">\n      <div class="room__head"><p class="mono room__count" aria-live="polite">Frage 1 von 5</p><div class="room__segs" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><button class="room__close" type="button" data-close><span>Schließen</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button></div>\n'
        '      <div class="room__view">' + steps + '</div>\n'
        '      <div class="room__bar"><button class="ck-back" type="button" data-back>Zurück</button><p class="ck-err" role="alert" hidden></p><button class="btn btn--dark" type="button" data-next><span data-next-label>Weiter</span>' + ARROW + '</button></div>\n'
        '    </div>\n  </div>\n</div>\n')

# ---------- Drei Kapitel: links stehen die drei Icons, rechts ziehen die Kapitel vorbei ----------
# Kurzsatz und Stichworte sind Vorschläge von Claude. Den verbindlichen Umfang je Prüfung liefert die Agentur.
CHAPS = [('datenschutz', 'Datenschutz', 'Wie eure Website mit Daten umgeht.', 'Von der Einwilligung bis zu den Diensten, die im Hintergrund mitlaufen. Wir prüfen Technik und Gestaltung, die rechtliche Bewertung bleibt bei eurer Rechtsberatung.', ['Einwilligung', 'Eingebundene Dienste', 'Datenschutzerklärung']),
         ('barrierefrei', 'Barrierefreiheit', 'Wie gut alle Menschen eure Website nutzen können.', 'Mit Maus, Tastatur oder Vorleseprogramm, bei Sonne und am Handy.', ['Kontraste', 'Bedienung', 'Lesbarkeit']),
         ('marke', 'Marke', 'Wie klar eure Marke wirkt.', 'Ob Auftritt, Sprache und Bilder dasselbe erzählen und man euch wiedererkennt.', ['Auftritt', 'Sprache', 'Wiedererkennung'])]
REST = {'datenschutz': 13, 'barrierefrei': 0, 'marke': 0}
rail = ''.join('<li class="rail__i%s"><span class="rail__ring">%s</span></li>' % (' is-on' if i == 0 else '', aicon(n, REST[n], ' data-rail')) for i, (n, t, l, x, tags) in enumerate(CHAPS))
chaps = ''.join(('<article class="chap" data-chap="%d" data-aicon-host><span class="chap__ic">%s</span><p class="mono eyebrow"><span class="eyebrow__no">0%d</span>von 03</p>'
                 '<h3 class="h2 chap__title">%s</h3><p class="lead chap__lead">%s</p><p class="text chap__text">%s</p>'
                 '<ul class="tags chap__tags">%s<li><span class="todo">Umfang folgt</span></li></ul></article>') % (
                 i, aicon(n, REST[n], ' data-view="0"'), i + 1, t, l, x, ''.join('<li class="tag">%s</li>' % g for g in tags)) for i, (n, t, l, x, tags) in enumerate(CHAPS))
STEPS3 = [('Ihr fragt an', 'Fünf kurze Angaben. Ihr wählt, welche Prüfungen ihr wollt.', ''), ('Wir prüfen', 'Wir sehen uns euren Auftritt in den gewählten Bereichen in Ruhe an.', 'Dauer folgt'), ('Wir stellen die Ergebnisse vor', 'Kostenlos im Videocall. Dabei bekommt ihr auch das Dokument mit allen Ergebnissen.', '')]
way = ''.join('<li class="way__i" data-reveal style="--i:%d"><span class="way__no">%d</span><h3 class="way__t">%s</h3><p class="text">%s</p>%s</li>' % (i, i + 1, t, x, '<span class="todo">%s</span>' % td if td else '') for i, (t, x, td) in enumerate(STEPS3))

main = '''<main id="inhalt">

<section class="chero chero--mid" id="anfrage">
  <div class="wrap chero__mid">
    <p class="mono eyebrow crumb" data-reveal><a href="index.html">Start</a><span class="eyebrow__sep">/</span><span>Brand-Check</span></p>
    <h1 class="h2" data-reveal style="--i:1" data-h1>''' + QH[0] + '''</h1>
    <div class="chero__go" data-reveal style="--i:2">''' + HGO + '''</div>
    <p class="small chero__note" data-reveal style="--i:2">Kostenlos · Prüfungen einzeln wählbar · Ergebnisse im Videocall</p>
    <ul class="chero__icons">''' + ''.join('<li class="ico" data-aicon-host data-reveal style="--i:%d"><span class="ico__ring">%s</span><span class="mono">%s</span></li>' % (3 + i, aicon(n, r, ' data-intro="%d"' % i), t) for i, (n, t, r) in enumerate(IC)) + '''</ul>
    <p class="lead chero__lead" data-reveal style="--i:6">Drei Prüfungen, einzeln wählbar und kostenlos. Die Ergebnisse stellen wir euch in einem Videocall vor, dabei bekommt ihr auch das Dokument.</p>
  </div>
</section>

<section class="section section--surface chaps">
  <div class="wrap">
    <p class="mono eyebrow" data-reveal>Drei Prüfungen, einzeln wählbar</p>
    <h2 class="h3" data-reveal style="--i:1">Was wir uns <em class="serif">ansehen</em>.</h2>
    <div class="chaps__grid">
      <div class="rail" aria-hidden="true"><ul class="rail__list">''' + rail + '''</ul></div>
      <div class="chaps__list">''' + chaps + '''</div>
    </div>
  </div>
</section>

<section class="section section--dark way">
  <div class="wrap">
    <p class="mono eyebrow" data-reveal>Danach</p>
    <h2 class="h3" data-reveal style="--i:1">So geht es <em class="serif">weiter</em>.</h2>
    <ol class="way__list">''' + way + '''</ol>
    <div class="way__talk" data-reveal>
      <p class="way__q">Lieber erst <em class="serif">reden</em>?</p>
      <a class="btn btn--accent" href="index.html#kontakt">Erstgespräch vereinbaren''' + ARROW + '''</a>
    </div>
  </div>
</section>

</main>
'''
open(R + 'brand-check.html', 'w', encoding='utf-8').write(head + main + room + foot)
print('brand-check.html', len(head + main + room + foot))

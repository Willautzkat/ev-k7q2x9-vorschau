# Baut brand-check.html. Kopf, Menü und Fuß kommen aus impressum.html (dort pflegt sie werkzeug/unterseiten.py).
# Aufruf im Hauptordner: python3 werkzeug/brandcheck.py
import re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kopf import kopf
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + os.sep
src = open(R + 'impressum.html', encoding='utf-8').read()
head, rest = src.split('<main id="inhalt">', 1)
foot = rest.split('</main>', 1)[1]
TITEL = 'Brand-Check für deine Website · eq-valent'
TEXT = 'Der Brand-Check von eq-valent: Wir sehen uns deine Website an – Datenschutz, Barrierefreiheit und Marke in einem Check. Adresse eingeben und in vier Schritten anfragen.'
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
        return '<input class="ckb__big" type="text" inputmode="url" autocomplete="url" data-f="url" aria-label="Adresse deiner Website" placeholder="www.deine-website.de">'
    return '<label class="field"><span class="mono">Adresse deiner Website</span><input type="text" inputmode="url" autocomplete="url" data-f="url" placeholder="www.deine-website.de"></label>'
def f_firma(v):
    picks = ''.join('<label class="pick"><input type="radio" name="br-%s" value="%s" data-f="branche"><span>%s</span></label>' % (v, b.replace('&amp;', '&'), b) for b in BR)
    return ('<label class="field"><span class="mono">Name des Unternehmens</span><input type="text" autocomplete="organization" data-f="firma" placeholder="Zum Beispiel Praxis Dr. Muster"></label>'
            '<div class="field"><span class="mono">Branche <span class="ck-opt">· wenn du magst</span></span><div class="picks">%s</div></div>') % picks
def f_anlass(v):
    picks = ''.join('<label class="pick"><input type="checkbox" value="%s" data-f="anlass"><span>%s</span></label>' % (a, a) for a in AN)
    return ('<div class="field"><span class="mono">Mehrere Antworten möglich</span><div class="picks">%s</div></div>'
            '<label class="field"><span class="mono">Noch etwas, das wir wissen sollten? <span class="ck-opt">· wenn du magst</span></span><textarea data-f="notiz" placeholder="Ein Satz genügt."></textarea></label>') % picks
def f_kontakt(v):
    return ('<div class="ck-row"><label class="field"><span class="mono">Dein Name</span><input type="text" autocomplete="name" data-f="name"></label>'
            '<label class="field"><span class="mono">E-Mail</span><input type="email" autocomplete="email" data-f="mail"></label></div>'
            '<label class="field"><span class="mono">Telefon <span class="ck-opt">· wenn du lieber sprichst</span></span><input type="tel" autocomplete="tel" data-f="tel"></label>'
            '<label class="ck-consent small"><span><input type="checkbox" data-f="ok"><i></i></span><span>Ich bin einverstanden, dass eq-valent meine Angaben nutzt, um die Anfrage zu bearbeiten. Mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.</span></label>')

Q = [('Welche Website sollen wir uns ansehen?', 'Die Adresse genügt für den Anfang.'),
     ('Wer steht dahinter?', 'So wissen wir, mit wem wir es zu tun haben.'),
     ('Was ist gerade dein Anlass?', 'Damit schauen wir an den richtigen Stellen genauer hin.'),
     ('Wohin dürfen wir uns melden?', 'Du hörst persönlich von uns.')]
F = [f_url, f_firma, f_anlass, f_kontakt]
NAMES = ['Deine Website', 'Dein Unternehmen', 'Dein Anlass', 'Dein Kontakt']

# ---------- Kopf: Frage 1 ist die Überschrift der Seite. "Check starten" öffnet den Raum. ----------
HGO = ('<div class="hgo"><input class="hgo__in" type="text" inputmode="url" autocomplete="url" data-f="url" aria-label="Adresse deiner Website" placeholder="www.deine-website.de">'
       '<button class="btn btn--dark" type="button" data-open><span data-open-label>Check starten</span>%s</button></div><p class="ck-err" role="alert" hidden></p>') % ARROW
QH = ['Welche Website sollen wir uns <em class="serif">ansehen</em>?', 'Wer steht <em class="serif">dahinter</em>?', 'Was ist gerade dein <em class="serif">Anlass</em>?', 'Wohin dürfen wir uns <em class="serif">melden</em>?']
SHORT = ['Website', 'Unternehmen', 'Anlass', 'Kontakt']
KEYS = ['url', 'firma', 'anlass', 'kontakt']

# ---------- Der Raum: füllt das Fenster. Links der Verlauf (drei Icons, die Antworten), rechts immer genau eine Frage. ----------
def f_url_room():
    return '<label class="field"><span class="mono">Adresse deiner Website</span><input type="text" inputmode="url" autocomplete="url" data-f="url" placeholder="www.deine-website.de"></label>'
FR = [lambda: f_url_room(), lambda: f_firma('r'), lambda: f_anlass('r'), lambda: f_kontakt('r')]
steps = ''
for i in range(4):
    steps += ('<section class="rstep" data-step="%d" aria-label="Frage %d von 4"><div class="rstep__in"><h2 class="rstep__q">%s</h2><p class="lead rstep__hint">%s</p><div class="ck-fields">%s</div></div></section>') % (i, i + 1, QH[i], Q[i][1], FR[i]())
summ = ''.join('<div><dt class="mono">%s</dt><dd><span data-sum="%s"></span> <button class="ck-back" type="button" data-edit="%d">Ändern</button></dd></div>' % (SHORT[i], k, i) for i, k in enumerate(KEYS))
steps += ('<section class="rstep" data-step="4" aria-label="Zusammenfassung"><div class="rstep__in"><h2 class="rstep__q">Passt alles <em class="serif">so</em>?</h2><p class="lead rstep__hint">Ein letzter Blick, dann geht deine Anfrage an uns.</p><dl class="rsum">%s</dl></div></section>') % summ
steps += ('<section class="rstep" data-step="5" aria-label="Angefragt"><div class="rstep__in"><h2 class="rstep__q">Danke<span data-name></span>. <em class="serif">Angekommen</em>.</h2>'
          '<p class="lead rstep__hint">Deine Anfrage für den Brand-Check ist bei uns. Wir melden uns persönlich bei dir.</p>'
          '<ol class="ck-done__next"><li>Wir sehen uns deinen Auftritt in Ruhe an.</li><li>Du bekommst unsere Einschätzung zu Datenschutz, Barrierefreiheit und Marke.</li><li>Wir besprechen gemeinsam, was als Nächstes zählt.</li></ol>'
          '<p class="small" style="margin-top:1.5rem">Dauer und Form des Ergebnisses <span class="todo">folgt</span></p></div></section>')
checks = ''.join('<li class="rchk__i"><span class="rchk__ring">%s</span><span class="rchk__t">%s</span><span class="rchk__st">wartet</span></li>' % (aicon(n, r, ' data-room'), t) for n, t, r in IC)
answers = ''.join('<li><button class="rans__i" type="button" data-edit="%d" disabled><span class="mono">%s</span><span class="rans__v" data-ans="%s"></span></button></li>' % (i, SHORT[i], k) for i, k in enumerate(KEYS))
room = ('\n<div class="room" id="room" role="dialog" aria-modal="true" aria-label="Brand-Check anfragen" hidden>\n  <div class="room__card">\n'
        '    <div class="room__top"><p class="mono eyebrow">Brand-Check</p><button class="room__close" type="button" data-close>Schließen<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button></div>\n'
        '    <aside class="room__side" aria-label="Verlauf">\n      <ul class="rchk">' + checks + '</ul>\n      <div class="rans"><p class="mono">Deine Angaben</p><ol>' + answers + '</ol></div>\n    </aside>\n'
        '    <div class="room__main">\n      <div class="room__head"><p class="mono room__count" aria-live="polite">Frage 1 von 4</p><div class="room__segs" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>\n'
        '      <div class="room__view">' + steps + '</div>\n'
        '      <div class="room__bar"><button class="ck-back" type="button" data-back>Zurück</button><p class="ck-err" role="alert" hidden></p><button class="btn btn--dark" type="button" data-next><span data-next-label>Weiter</span>' + ARROW + '</button></div>\n'
        '    </div>\n  </div>\n</div>\n')

# ---------- Drei Kapitel: links stehen die drei Icons, rechts ziehen die Kapitel vorbei ----------
# Kurzsatz und Stichworte sind Vorschläge von Claude. Den verbindlichen Umfang je Prüfung liefert die Agentur.
CHAPS = [('datenschutz', 'Datenschutz', 'Wie deine Website mit Daten umgeht.', 'Von der Einwilligung bis zu den Diensten, die im Hintergrund mitlaufen. Wir prüfen Technik und Gestaltung, die rechtliche Bewertung bleibt bei deiner Rechtsberatung.', ['Einwilligung', 'Eingebundene Dienste', 'Datenschutzerklärung']),
         ('barrierefrei', 'Barrierefreiheit', 'Wie gut alle Menschen deine Website nutzen können.', 'Mit Maus, Tastatur oder Vorleseprogramm, bei Sonne und am Handy.', ['Kontraste', 'Bedienung', 'Lesbarkeit']),
         ('marke', 'Marke', 'Wie klar deine Marke wirkt.', 'Ob Auftritt, Sprache und Bilder dasselbe erzählen und man dich wiedererkennt.', ['Auftritt', 'Sprache', 'Wiedererkennung'])]
REST = {'datenschutz': 13, 'barrierefrei': 0, 'marke': 0}
rail = ''.join('<li class="rail__i%s"><span class="rail__ring">%s</span></li>' % (' is-on' if i == 0 else '', aicon(n, REST[n], ' data-rail')) for i, (n, t, l, x, tags) in enumerate(CHAPS))
chaps = ''.join(('<article class="chap" data-chap="%d" data-aicon-host><span class="chap__ic">%s</span><p class="mono eyebrow">0%d<span class="eyebrow__sep">~</span>von 03</p>'
                 '<h3 class="h2 chap__title">%s</h3><p class="lead chap__lead">%s</p><p class="text chap__text">%s</p>'
                 '<ul class="tags chap__tags">%s<li><span class="todo">Umfang folgt</span></li></ul></article>') % (
                 i, aicon(n, REST[n], ' data-view="0"'), i + 1, t, l, x, ''.join('<li class="tag">%s</li>' % g for g in tags)) for i, (n, t, l, x, tags) in enumerate(CHAPS))
STEPS3 = [('Du fragst an', 'Vier kurze Angaben, mehr braucht es nicht.', ''), ('Wir prüfen', 'Wir sehen uns deinen Auftritt in Ruhe an, mit allen drei Blicken.', 'Dauer folgt'), ('Du bekommst Klarheit', 'Eine ehrliche Einschätzung und die nächsten sinnvollen Schritte.', 'Form folgt')]
way = ''.join('<li class="way__i" data-reveal style="--i:%d"><span class="way__no">%d</span><h3 class="way__t">%s</h3><p class="text">%s</p>%s</li>' % (i, i + 1, t, x, '<span class="todo">%s</span>' % td if td else '') for i, (t, x, td) in enumerate(STEPS3))

main = '''<main id="inhalt">

<section class="chero chero--mid" id="anfrage">
  <div class="wrap chero__mid">
    <p class="mono eyebrow crumb" data-reveal><a href="index.html">Start</a><span class="eyebrow__sep">~</span><span>Brand-Check</span></p>
    <h1 class="h2" data-reveal style="--i:1" data-h1>''' + QH[0] + '''</h1>
    <div class="chero__go" data-reveal style="--i:2">''' + HGO + '''</div>
    <ul class="chero__icons">''' + ''.join('<li class="ico" data-aicon-host data-reveal style="--i:%d"><span class="ico__ring">%s</span><span class="mono">%s</span></li>' % (3 + i, aicon(n, r, ' data-intro="%d"' % i), t) for i, (n, t, r) in enumerate(IC)) + '''</ul>
    <p class="lead chero__lead" data-reveal style="--i:6">Ein Check, drei Blicke. Danach weißt du, wo du stehst und was als Nächstes zählt.</p>
  </div>
</section>

<section class="section section--surface chaps">
  <div class="wrap">
    <p class="mono eyebrow" data-reveal>Ein Paket, drei Prüfungen</p>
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

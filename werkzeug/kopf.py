# Gemeinsame Kopf-Angaben aller Seiten: Icons, Angaben fürs Teilen (Open Graph) und strukturierte Daten für Suchmaschinen.
# Hier steht die Adresse der Seite an genau einer Stelle (BASIS).
#
# Aufruf im Hauptordner:  python3 werkzeug/kopf.py
#   schreibt den Block zwischen <!-- kopf:anfang --> und <!-- kopf:ende --> in index.html neu,
#   dazu robots.txt und sitemap.xml.
# Danach die Unterseiten neu bauen:  python3 werkzeug/unterseiten.py  und  python3 werkzeug/brandcheck.py
#
# LIVEGANG (macht Sid bzw. erst auf sein Wort):
#   1. BASIS auf die endgültige Adresse setzen (mit Schrägstrich am Ende), LIVE = True.
#   2. Die drei Skripte oben laufen lassen.
#   3. Die Suchmaschinen-Sperre (<meta name="robots" content="noindex, ...">) aus den Seiten nehmen.
#      Das passiert bewusst NICHT automatisch.
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BASIS = 'https://willautzkat.github.io/ev-k7q2x9-vorschau/'   # Vorschau-Adresse; beim Livegang ersetzen
LIVE = False            # True: zusätzlich die Canonical-Angabe ausgeben
BILD = 'assets/img/teilen-startseite.jpg'                      # 1200 × 630, Vorlage: werkzeug/vorlagen/teilen-bild.html
BILD_ALT = 'eq-valent: Marketing, das in die Tiefe geht. Daneben die Tilde der Marke in Chrom.'

# Angaben zur Agentur, wie sie sichtbar auf der Startseite und im Impressum stehen. Nichts ergänzen, was dort nicht steht.
AGENTUR = {
    '@type': 'ProfessionalService',
    '@id': BASIS + '#agentur',
    'name': 'eq-valent',
    'description': 'Agentur für strategisches Branding in Gersthofen bei Augsburg: Markenarchäologie, Markenidentität, Design, Websites und Sichtbarkeit.',
    'url': BASIS,
    'image': BASIS + BILD,
    'logo': BASIS + 'assets/img/app-512.png',
    'telephone': '+4917655198998',
    'email': 'info@eq-valent.de',
    'address': {'@type': 'PostalAddress', 'streetAddress': 'Bahnhofstraße 5b', 'postalCode': '86368',
                'addressLocality': 'Gersthofen', 'addressCountry': 'DE'},
    'founder': {'@type': 'Person', 'name': 'Fabienne Fiederling'},
}


def _txt(s):
    """HTML-Schnipsel zu reinem Text"""
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s))).strip()


def faq_aus(index_html):
    """Fragen und Antworten genau so, wie sie sichtbar im Abschnitt „Häufige Fragen“ stehen"""
    out = []
    for q, a in re.findall(r'<button class="faq__q"[^>]*><span>(.*?)</span>.*?<div class="faq__a"[^>]*><div>(.*?)</div></div>', index_html, re.S):
        out.append({'@type': 'Question', 'name': _txt(q), 'acceptedAnswer': {'@type': 'Answer', 'text': _txt(a)}})
    return out


def _ld(graph):
    s = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/ld+json">' + s.replace('</', '<\\/') + '</script>'


def kopf(fname, titel, text, pfad=None, teilen=True, faq=None):
    """fname: Dateiname der Seite. titel/text: fürs Teilen. pfad: Brotkrumen als Liste (Dateiname, Name). faq: Liste aus faq_aus()."""
    url = BASIS + ('' if fname == 'index.html' else fname)
    e = lambda s: html.escape(s, quote=True)
    z = ['<link rel="icon" href="favicon.ico" sizes="48x48">',
         '<link rel="icon" href="favicon.svg" type="image/svg+xml">',
         '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
         '<link rel="manifest" href="site.webmanifest">']
    if not teilen:
        return '\n'.join(z)
    if LIVE:
        z.append('<link rel="canonical" href="%s">' % url)
    z += ['<meta property="og:type" content="website">',
          '<meta property="og:locale" content="de_DE">',
          '<meta property="og:site_name" content="eq-valent">',
          '<meta property="og:title" content="%s">' % e(titel),
          '<meta property="og:description" content="%s">' % e(text),
          '<meta property="og:url" content="%s">' % url,
          '<meta property="og:image" content="%s">' % (BASIS + BILD),
          '<meta property="og:image:width" content="1200">',
          '<meta property="og:image:height" content="630">',
          '<meta property="og:image:alt" content="%s">' % e(BILD_ALT),
          '<meta name="twitter:card" content="summary_large_image">']
    site = {'@type': 'WebSite', '@id': BASIS + '#website', 'url': BASIS, 'name': 'eq-valent', 'inLanguage': 'de',
            'publisher': {'@id': BASIS + '#agentur'}}
    if fname == 'index.html':
        graph = [AGENTUR, site]
        if faq:
            graph.append({'@type': 'FAQPage', '@id': BASIS + '#faq', 'mainEntity': faq})
    else:
        graph = [{'@type': 'WebPage', '@id': url, 'url': url, 'name': titel, 'description': text, 'inLanguage': 'de',
                  'isPartOf': {'@id': BASIS + '#website'}}]
        if pfad:
            graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASIS + ('' if f == 'index.html' else f)}
                for i, (f, n) in enumerate(pfad)]})
    z.append(_ld(graph))
    return '\n'.join(z)


# Seiten, die in die Sitemap gehören (die Fehlerseite nicht)
SEITEN = ['index.html', 'brand-check.html', 'barrierefreiheit.html', 'impressum.html', 'datenschutz.html']

if __name__ == '__main__':
    p = os.path.join(ROOT, 'index.html')
    src = open(p, encoding='utf-8').read()
    block = kopf('index.html', 'eq-valent · Marketing, das in die Tiefe geht.',
                 'Strategisches Branding für mittelständische Unternehmen, Praxen und Kanzleien, die mehr leisten, als ihr Auftritt bisher zeigt.',
                 faq=faq_aus(src))
    neu, n = re.subn(r'<!-- kopf:anfang -->.*?<!-- kopf:ende -->',
                     lambda m: '<!-- kopf:anfang -->\n' + block + '\n<!-- kopf:ende -->', src, flags=re.S)
    assert n == 1, 'Marken <!-- kopf:anfang --> / <!-- kopf:ende --> fehlen in index.html'
    open(p, 'w', encoding='utf-8').write(neu)
    print('index.html: Kopf-Block geschrieben, %d Fragen in den strukturierten Daten' % len(faq_aus(src)))

    da = [s for s in SEITEN if os.path.exists(os.path.join(ROOT, s))]
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for s in da:
            f.write('  <url><loc>%s</loc></url>\n' % (BASIS + ('' if s == 'index.html' else s)))
        f.write('</urlset>\n')
    with open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8') as f:
        f.write('# eq-valent. Die Vorschau ist über die Angabe "noindex" in jeder Seite für Suchmaschinen gesperrt.\n'
                '# Diese Datei sperrt nichts, damit Suchmaschinen diese Angabe lesen können.\n'
                'User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n' % BASIS)
    print('sitemap.xml (%d Seiten) und robots.txt geschrieben' % len(da))

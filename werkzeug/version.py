"""Zählt die Versionsnummer hinter css/*.css und js/*.js in allen HTML-Seiten hoch (Startseite und Unterseiten).
Vor jedem Push ausführen, wenn sich CSS oder JS geändert haben: python3 werkzeug/version.py
Auch nach werkzeug/unterseiten.py und werkzeug/brandcheck.py ausführen: Die schreiben die Unterseiten ohne Versionsnummer neu.
So laden Browser nach dem Push sicher die neuen Dateien und mischen nie neue HTML mit alter CSS (Fehler vom 22.12.2026)."""
import datetime, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
h = (root / 'index.html').read_text(encoding='utf-8')
heute = datetime.date.today().strftime('%Y%m%d')
alt = re.findall(r'\?v=(\d{8})([a-z]?)"', h)
buchst = 'a'
if alt and alt[0][0] == heute:
    buchst = chr(ord(alt[0][1] or 'a') + 1)
neu = heute + buchst
for p in sorted(root.glob('*.html')):
    h = p.read_text(encoding='utf-8')
    h = re.sub(r'(href="css/[^"?]+\.css)(\?v=[^"]*)?"', r'\1?v=' + neu + '"', h)
    h = re.sub(r'(src="js/[^"?]+\.js)(\?v=[^"]*)?"', r'\1?v=' + neu + '"', h)
    p.write_text(h, encoding='utf-8')
print('Version jetzt', neu)

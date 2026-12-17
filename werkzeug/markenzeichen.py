# Erzeugt Favicon, App-Icons und Web-Manifest. Aufruf im Hauptordner: python3 werkzeug/markenzeichen.py .
import sys, json, subprocess, io
from PIL import Image
R = sys.argv[1].rstrip('/') + '/'
INK, BG = '#1A1A1A', '#ECEFF4'
P = 'M92 348C150 242 238 236 320 320S490 398 548 292'
open(R + 'favicon.svg', 'w').write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><style>path{stroke:%s}@media (prefers-color-scheme:dark){path{stroke:%s}}</style>'
    '<path d="%s" fill="none" stroke-width="112" stroke-linecap="round"/></svg>\n' % (INK, BG, P))
# .ico für alte Browser: helle Kachel mit dunkler Tilde, damit sie auch auf dunklen Tab-Leisten lesbar ist
tile = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" rx="128" fill="%s"/>'
        '<path d="%s" fill="none" stroke="%s" stroke-width="104" stroke-linecap="round" transform="translate(64 64) scale(.8)"/></svg>' % (BG, P, INK))
ims = []
for z in (48, 32, 16):
    png = subprocess.run(['rsvg-convert', '-w', str(z), '-h', str(z)], input=tile.encode(), capture_output=True, check=True).stdout
    ims.append(Image.open(io.BytesIO(png)).convert('RGBA'))
ims[0].save(R + 'favicon.ico', sizes=[(48, 48), (32, 32), (16, 16)], append_images=ims[1:])
# App-Icons: die gerenderte Chrom-Tilde auf der Seitenfarbe
t = Image.open(R + 'assets/img/chrom-tilde.webp').convert('RGBA')
def app(z, share, name, fmt='PNG'):
    im = Image.new('RGBA', (z, z), BG)
    w = round(z * share); h = round(w * t.height / t.width)
    s = t.resize((w, h), Image.LANCZOS)
    im.paste(s, ((z - w) // 2, (z - h) // 2), s)
    im.convert('RGB').save(R + name, fmt, optimize=False)
app(180, .78, 'apple-touch-icon.png')
app(192, .78, 'assets/img/app-192.png')
app(512, .78, 'assets/img/app-512.png')
app(512, .56, 'assets/img/app-512-maske.png')   # mit Sicherheitsrand für runde Masken (Android)
json.dump({
    'name': 'eq-valent', 'short_name': 'eq-valent', 'lang': 'de', 'start_url': './', 'display': 'browser',
    'background_color': BG, 'theme_color': BG,
    'icons': [
        {'src': 'assets/img/app-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': 'assets/img/app-512.png', 'sizes': '512x512', 'type': 'image/png'},
        {'src': 'assets/img/app-512-maske.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
    open(R + 'site.webmanifest', 'w'), ensure_ascii=False, indent=1)
print('ok')

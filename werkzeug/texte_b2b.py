# Texte der Startseite und des Brand-Checks auf Mittelstand/B2B umstellen (17.12.2026). Einmal ausführen: python3 werkzeug/texte_b2b.py
# Jede Zeile: (Datei, alt, neu). Dient zugleich als Protokoll „vorher / nachher“.
import os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + os.sep
I, B, C = 'index.html', 'werkzeug/brandcheck.py', 'js/check.js'
T = [
 # --- Kopf
 (I, 'content="Strategisches Branding für Unternehmen, Praxen und Kanzleien: Markenarchäologie, Markenidentität, Design, Websites und Sichtbarkeit. Erstgespräch kostenlos."',
     'content="Strategisches Branding für mittelständische Unternehmen, Praxen und Kanzleien: Markenarchäologie, Markenidentität, Design, Websites und Sichtbarkeit. Erstgespräch kostenlos."'),
 # --- Hero
 (I, 'Strategisches Branding für Unternehmen, Praxen und Kanzleien, die mehr zu sagen haben, als man ihnen bisher ansieht.</p>',
     'Strategisches Branding für mittelständische Unternehmen, Praxen und Kanzleien, die mehr leisten, als ihr Auftritt bisher zeigt.</p>'),
 # --- 01 Haltung
 (I, 'Gute Marken entstehen <br>zwischen <em class="serif">Menschen</em>.', 'Starke Marken beginnen <br>mit <em class="serif">Klarheit</em>.'),
 (I, 'Deshalb beginnt jedes Projekt mit Zuhören – und mit der ehrlichen Frage, ob wir zueinander passen. Wir arbeiten mit Unternehmen, Praxen und Kanzleien, die Substanz haben und sie endlich so zeigen wollen, wie sie ist.',
     'Deshalb steht am Anfang jedes Projekts eine gründliche Analyse – und die offene Frage, ob wir der richtige Partner sind. Wir arbeiten für Unternehmen, Praxen und Kanzleien mit Substanz, vom Familienbetrieb bis zum Mittelständler mit 500 Mitarbeitenden.'),
 # --- 02
 (I, 'Kommt dir das bekannt vor?', 'Kommt euch das bekannt vor?'),
 (I, 'Die Arbeit ist da, die Stellenanzeige auch. Nur meldet sich niemand. Bewerber schauen sich dein Unternehmen online an, bevor sie schreiben. Was sehen sie dort?',
     'Die Aufträge sind da, die Stellen ausgeschrieben, die Bewerbungen bleiben aus. Fachkräfte prüfen ein Unternehmen online, bevor sie sich melden. Was finden sie dort?'),
 (I, 'Website, Social Media, Google Ads. Viel Aufwand, wenig Anfragen. Meist liegt es nicht am Budget. Es fehlt der Plan dahinter.',
     'Website, Social Media, Google Ads: viel Aufwand, wenig Anfragen. Am Budget liegt es selten. Meist fehlt die Strategie, die alles verbindet.'),
 (I, 'Wer in deiner Stadt nach deiner Leistung sucht, landet beim Wettbewerb. Deine Arbeit ist besser. Sichtbar ist der andere.',
     'Wer nach eurer Leistung sucht, landet beim Wettbewerb. Eure Arbeit ist besser. Sichtbar ist der andere.'),
 (I, 'Viel versprochen, wenig geliefert, am Ende eine Rechnung, die keiner versteht. Dein Misstrauen ist berechtigt. Deshalb sagen wir dir vor jedem Schritt, was wir tun und was es kostet.',
     'Viel versprochen, wenig geliefert, am Ende eine Rechnung, die niemand nachvollziehen kann. Die Skepsis ist berechtigt. Deshalb legen wir vor jedem Schritt offen, was wir tun und was es kostet.'),
 # --- 03
 (I, 'Gespräche, Workshops, Markenaudit, Wettbewerb und Zielgruppen. Wir hören zu, bis wir verstehen.',
     'Interviews mit Führung und Team, Workshops, Markenaudit, Wettbewerbs- und Zielgruppenanalyse.'),
 (I, 'wie Kunden, Patientinnen und Mandanten dich erleben.', 'wie Kunden, Patientinnen und Mandanten euch erleben.'),
 (I, 'Wie du handelst: Arbeitsweise, Ton, Entscheidungen.', 'Wie ihr handelt: Arbeitsweise, Ton, Entscheidungen.'),
 (I, 'Woran du glaubst – auch wenn es unbequem wird.', 'Woran ihr glaubt – auch wenn es unbequem wird.'),
 (I, 'Warum es dich gibt. Der eine Gedanke, der alles andere erklärt.', 'Warum es euch gibt. Der eine Gedanke, der alles andere erklärt.'),
 # --- 04
 (I, 'Du bist gut in deinem Fach, nicht in Werbung, SEO oder Webdesign. Das ist kein Makel. Es ist der Grund, warum es uns gibt.',
     'Euer Team ist stark im eigenen Fach. Marke, Website und Sichtbarkeit übernehmen wir – als eure Marketingabteilung oder an der Seite eures Marketings.'),
 (I, 'Hier entscheidet sich, wofür deine Marke steht – und wofür nicht. Alles darunter folgt daraus.', 'Hier entscheidet sich, wofür eure Marke steht – und wofür nicht. Alles darunter folgt daraus.'),
 (I, 'Erst wissen, wo du <em class="serif">stehst</em>.', 'Erst wissen, wo ihr <em class="serif">steht</em>.'),
 (I, 'Datenschutz, Barrierefreiheit und Marke in einem Check. Du trägst deine Website ein, wir sehen sie uns an.', 'Datenschutz, Barrierefreiheit und Marke in einem Check. Ihr nennt uns eure Website, wir sehen sie uns an.'),
 # --- 06 Ablauf
 (I, 'Vier Schritte. Bei jedem weißt du, woran du bist.', 'Vier Schritte. Bei jedem wisst ihr, woran ihr seid.'),
 (I, 'Ein Gespräch, etwa 45 Minuten, kostenlos. Du erzählst, wo es hakt. Wir fragen nach.', 'Ein Gespräch, etwa 45 Minuten, kostenlos. Ihr schildert Ausgangslage und Ziele. Wir fragen nach.'),
 (I, 'Wir sehen uns dein Unternehmen, deine Kunden und deinen Wettbewerb an. Du bekommst eine ehrliche Einschätzung: was wir tun würden, was es kostet und was du dir sparen kannst.',
     'Wir analysieren Unternehmen, Zielgruppen und Wettbewerb. Ihr bekommt eine klare Einschätzung: was wir empfehlen, was es kostet und worauf ihr verzichten könnt.'),
 (I, '<h3 class="title">Machen</h3><p class="text">Wir setzen um. Du hast eine feste Ansprechpartnerin, siehst Zwischenstände und entscheidest mit.',
     '<h3 class="title">Umsetzen</h3><p class="text">Wir setzen um. Ihr habt eine feste Ansprechpartnerin, seht Zwischenstände und entscheidet an den wichtigen Stellen.'),
 (I, 'Nach dem Start messen wir, was ankommt, und bessern nach. Du bekommst Zahlen, die du ohne Übersetzer verstehst.',
     'Nach dem Start messen wir, was wirkt, und steuern nach. Ihr bekommt Kennzahlen, die auch ohne Fachwissen verständlich sind.'),
 # --- 08 Werte
 (I, 'Es gibt deinem Team Orientierung und macht dich nach außen unterscheidbar. Unser Anspruch: Dein Auftritt zeigt, was dein Unternehmen wirklich leistet',
     'Es gibt eurem Team Orientierung und macht euch nach außen unterscheidbar. Unser Anspruch: Euer Auftritt zeigt, was euer Unternehmen wirklich leistet'),
 (I, 'Du kennst dein Geschäft, wir kennen Marketing. Gut wird es, wenn beides zusammenkommt. Deshalb arbeiten wir mit dir und nicht an dir vorbei.',
     'Ihr kennt euer Geschäft, wir kennen Marketing. Gut wird es, wenn beides zusammenkommt. Deshalb arbeiten wir eng mit Geschäftsführung und Team zusammen.'),
 (I, 'Worauf du dich verlassen kannst', 'Worauf ihr euch verlassen könnt'),
 (I, 'Wir raten dir auch ab.', 'Wir raten auch ab.'),
 (I, 'Nicht alles, was im Marketing funktioniert, passt zu dir. Wir empfehlen nur, was wir an deiner Stelle selbst machen würden. Den Rest sparen wir dir.',
     'Nicht alles, was im Marketing funktioniert, passt zu jedem Unternehmen. Wir empfehlen nur, was wir an eurer Stelle selbst umsetzen würden.'),
 (I, '<h3 class="title">Menschen zuerst.</h3>', '<h3 class="title">Für Menschen gemacht.</h3>'),
 (I, 'Am Ende jeder Kampagne, jeder Website und jedes Textes sitzt aber ein Mensch, der sich angesprochen fühlen soll. Für den arbeiten wir.',
     'Am Ende jeder Kampagne, jeder Website und jedes Textes steht aber ein Mensch, der entscheidet: Kundin, Bewerber, Geschäftspartner. Für ihn arbeiten wir.'),
 # --- 10 FAQ
 (I, 'Gut, dass <br>du <em class="serif">fragst</em>.', 'Kurz und <br><em class="serif">klar</em>.'),
 (I, 'Das hängt davon ab, was du brauchst. Nach dem ersten Gespräch bekommst du ein Angebot mit festem Preis je Baustein. Du entscheidest, womit wir anfangen. Es kommt nichts dazu, das nicht vorher besprochen war.',
     'Das hängt vom Umfang ab. Nach dem Erstgespräch bekommt ihr ein Angebot mit festem Preis je Baustein. Ihr entscheidet, womit wir beginnen. Es kommt nichts hinzu, das nicht vorher abgestimmt war.'),
 (I, 'Du erfährst vor jedem Schritt, was wir tun, warum und was es kostet. Wenn wir etwas für überflüssig halten, sagen wir das. Und du sprichst immer mit derselben Person.',
     'Ihr erfahrt vor jedem Schritt, was wir tun, warum und was es kostet. Halten wir etwas für überflüssig, sagen wir das. Und ihr habt durchgehend dieselbe Ansprechpartnerin.'),
 (I, '<span>Wir sind ein kleiner Betrieb. Lohnt sich das?</span>', '<span>Für welche Unternehmensgröße arbeitet ihr?</span>'),
 (I, 'Ja. Wir arbeiten für Unternehmen von der Einzelpraxis bis zu rund 500 Mitarbeitenden. Kleine Betriebe brauchen selten alles auf einmal. Oft reicht ein sauberer erster Schritt.',
     'Für Unternehmen von der Praxis bis zum Mittelständler mit rund 500 Mitarbeitenden. Der Umfang richtet sich nach dem Bedarf: vom einzelnen Baustein bis zum kompletten Markenauftritt.'),
 (I, '<span>Wie viel Zeit muss ich selbst einplanen?</span>', '<span>Wie viel Zeit müssen wir intern einplanen?</span>'),
 (I, 'Am Anfang ein bis zwei Gespräche, danach kurze Abstimmungen. Den Rest übernehmen wir. Dafür holst du uns ja.',
     'Zu Beginn ein bis zwei Termine mit den Entscheidern, danach kurze Abstimmungen. Alles Weitere übernehmen wir.'),
 (I, '<span>Wie schnell sehe ich Ergebnisse?</span>', '<span>Wie schnell sehen wir Ergebnisse?</span>'),
 (I, 'Sichtbarkeit bei Google wächst über Monate, Anzeigen wirken schneller. Wir sagen dir vorher, womit du realistisch rechnen kannst.',
     'Sichtbarkeit bei Google wächst über Monate, Anzeigen wirken schneller. Wir nennen vorab, womit realistisch zu rechnen ist.'),
 (I, 'Wir sitzen in Gersthofen bei Augsburg und kommen in der Region gern vorbei. Per Video klappt die Zusammenarbeit genauso.',
     'Wir sitzen in Gersthofen bei Augsburg und kommen in der Region gern zu euch. Per Video funktioniert die Zusammenarbeit genauso.'),
 # --- 11 Kontakt
 (I, 'Was liegt unter <br>deiner <em class="serif">Oberfläche</em>?', 'Was liegt unter <br>eurer <em class="serif">Oberfläche</em>?'),
 (I, 'Ein Gespräch, kein Verkaufstermin. Du schilderst deine Situation. Fabienne hört zu und sagt dir ehrlich, ob und wie wir helfen können.',
     'Ein Gespräch, kein Verkaufstermin. Ihr schildert die Situation. Fabienne Fiederling ordnet ein und sagt offen, ob und wie wir helfen können.'),
 (I, 'Deine Ansprechpartnerin', 'Eure Ansprechpartnerin'),

 # --- Brand-Check (Erzeuger)
 (B, "TITEL = 'Brand-Check für deine Website · eq-valent'", "TITEL = 'Brand-Check für eure Website · eq-valent'"),
 (B, 'Wir sehen uns deine Website an – Datenschutz', 'Wir sehen uns eure Website an – Datenschutz'),
 (B, 'Adresse deiner Website', 'Adresse eurer Website'),
 (B, 'www.deine-website.de', 'www.eure-website.de'),
 (B, '· wenn du magst', '· optional'),
 (B, '· wenn du lieber sprichst', '· für Rückfragen'),
 (B, '<span class="mono">Dein Name</span>', '<span class="mono">Name</span>'),
 (B, "('Was ist gerade dein Anlass?',", "('Was ist der Anlass?',"),
 (B, "'Du hörst persönlich von uns.'", "'Wir melden uns persönlich.'"),
 (B, "NAMES = ['Deine Website', 'Dein Unternehmen', 'Dein Anlass', 'Dein Kontakt']", "NAMES = ['Eure Website', 'Euer Unternehmen', 'Der Anlass', 'Der Kontakt']"),
 (B, 'Was ist gerade dein <em class="serif">Anlass</em>?', 'Was ist der <em class="serif">Anlass</em>?'),
 (B, 'Ein letzter Blick, dann geht deine Anfrage an uns.', 'Ein letzter Blick, dann geht die Anfrage an uns.'),
 (B, 'Deine Anfrage für den Brand-Check ist bei uns. Wir melden uns persönlich bei dir.', 'Die Anfrage für den Brand-Check ist bei uns. Wir melden uns persönlich.'),
 (B, '<li>Wir sehen uns deinen Auftritt in Ruhe an.</li><li>Du bekommst unsere Einschätzung', '<li>Wir sehen uns euren Auftritt in Ruhe an.</li><li>Ihr bekommt unsere Einschätzung'),
 (B, '<p class="mono">Deine Angaben</p>', '<p class="mono">Eure Angaben</p>'),
 (B, "'Wie deine Website mit Daten umgeht.'", "'Wie eure Website mit Daten umgeht.'"),
 (B, 'die rechtliche Bewertung bleibt bei deiner Rechtsberatung.', 'die rechtliche Bewertung bleibt bei eurer Rechtsberatung.'),
 (B, "'Wie gut alle Menschen deine Website nutzen können.'", "'Wie gut alle Menschen eure Website nutzen können.'"),
 (B, "'Wie klar deine Marke wirkt.', 'Ob Auftritt, Sprache und Bilder dasselbe erzählen und man dich wiedererkennt.'", "'Wie klar eure Marke wirkt.', 'Ob Auftritt, Sprache und Bilder dasselbe erzählen und man euch wiedererkennt.'"),
 (B, "('Du fragst an', 'Vier kurze Angaben, mehr braucht es nicht.', '')", "('Ihr fragt an', 'Vier kurze Angaben, mehr braucht es nicht.', '')"),
 (B, "'Wir sehen uns deinen Auftritt in Ruhe an, mit allen drei Blicken.'", "'Wir sehen uns euren Auftritt in Ruhe an, mit allen drei Blicken.'"),
 (B, "('Du bekommst Klarheit', 'Eine ehrliche Einschätzung und die nächsten sinnvollen Schritte.', 'Form folgt')", "('Ihr bekommt Klarheit', 'Eine klare Einschätzung und die nächsten sinnvollen Schritte.', 'Form folgt')"),
 (B, 'Danach weißt du, wo du stehst und was als Nächstes zählt.', 'Danach wisst ihr, wo ihr steht und was als Nächstes zählt.'),
 # --- Brand-Check (Hinweise im Ablauf)
 (C, "'Trag bitte die Adresse deiner Website ein, zum Beispiel www.deine-website.de.'", "'Bitte die Adresse eurer Website eintragen, zum Beispiel www.eure-website.de.'"),
 (C, "'Wie heißt dein Unternehmen?'", "'Wie heißt das Unternehmen?'"),
 (C, "'Wie dürfen wir dich ansprechen?'", "'Bitte einen Namen eintragen.'"),
 (C, "'Trag bitte eine E-Mail-Adresse ein, unter der wir dich erreichen.'", "'Bitte eine E-Mail-Adresse eintragen, unter der wir euch erreichen.'"),
 (C, "'Setz bitte noch den Haken, damit wir deine Angaben für die Anfrage nutzen dürfen.'", "'Bitte noch den Haken setzen, damit wir die Angaben für die Anfrage nutzen dürfen.'"),
 (C, "'Danke. Deine Anfrage ist <em class=\"serif\">angekommen</em>.'", "'Danke. Die Anfrage ist <em class=\"serif\">angekommen</em>.'"),
]
MEHRFACH = {'Adresse deiner Website', 'www.deine-website.de', '· wenn du magst'}
if __name__ == '__main__':
    files = {}
    # Die strukturierten Daten im Kopf der Startseite (FAQ) werden nicht hier geändert: danach python3 werkzeug/kopf.py laufen lassen.
    raw = open(R + I, encoding='utf-8').read()
    i0, i1 = raw.index('<!-- kopf:anfang -->'), raw.index('<!-- kopf:ende -->')
    kopfblock = raw[i0:i1]
    files[I] = raw[:i0] + '@@KOPF@@' + raw[i1:]
    for f, a, b in T:
        s = files.setdefault(f, open(R + f, encoding='utf-8').read())
        n = s.count(a)
        if (n != 1 and a not in MEHRFACH) or n == 0:
            sys.exit('Stelle %d-mal gefunden in %s: %s' % (n, f, a[:70]))
        files[f] = s.replace(a, b)
    files[I] = files[I].replace('@@KOPF@@', kopfblock)
    for f, s in files.items():
        open(R + f, 'w', encoding='utf-8').write(s)
    print('%d Textstellen geändert' % len(T))

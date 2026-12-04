# Eckdaten LS 2.06 (Klasse vG Kind 3B). Quelle: quellen/LS 2.06/LS 2.06 Arbeitsdossier.docx, Aufbau freigegeben am 19.11.2026.
# Neues Dossier: den Ordner geruest/ kopieren, diese Datei und start.py ausfüllen, teil1.py … teilN.py und wissen_*.py schreiben.
# Wird von build_lernpfad.py geladen. Die Anzahl Teile ergibt sich aus TEILE (Schlüssel 1 bis n, höchstens 9 Teile, je Teil 1 bis 5 Aufträge).

LS_NR = '2.06'
LS_TITEL = 'Bedeutung der Sexualentwicklung und sexuellen Identität in der Beziehungsgestaltung erkennen und verstehen'
# Abgeleitet aus LS_NR (nicht von Hand ändern): Dateiname, Titel, Speicherpräfix der Eingaben im Browser
SLUG = 'ls' + LS_NR.replace('.', '')
AUSGABE = f'lernpfad-{SLUG}-dossier'
TITEL_HTML = f'LS {LS_NR} Lernpfad-Dossier'
STORAGE_PREFIX = SLUG + ':'

# Kopfzeile jeder Seite
KOPF = (f'<div class="kopf"><b>BKU1 | LS {LS_NR}:</b> {LS_TITEL}'
        '<br><b>HK c3:</b> Soziale Kontakte und Beziehungen unterstützen</div>')

# Lernziele: Wortlaut «… Verb.» mit fettem Operator, dazu die K-Stufe
LZ = {
 1: '… mithilfe der Entwicklungstabelle (psychosexuelle Entwicklung n. S. Freud) die grundlegenden Merkmale der Sexualentwicklung <b>bestimmen</b> und für den Praxisalltag die Rolle von Sexualität in der Beziehungsgestaltung <b>verstehen.</b>',
 2: '… unterschiedliche Formen und Arten der Sexualität (Heterosexualität, Homosexualität, Bisexualität, etc.) <b>erläutern.</b>',
 3: '… anhand des Drei-Kreis-Modells der Sexualität (n. P. Sporken) <b>beschreiben,</b> wie die betreute Person hinsichtlich ihrer sexuellen Bildung und Entwicklung (innerer, mittlerer, äusserer Bereich der Sexualität) begleitet/unterstützt werden kann.',
}
LZK = {1: 'K2', 2: 'K2', 3: 'K2'}

# Teile: Datum lang, Datum kurz, Titel (HTML), Lernziele (Schlüssel aus LZ), Bild (Auftakt und Wegweiser), Einstieg, Aufträge
# Aufträge: je (Kurzname Fussleiste, Titel, Sozialform, Minuten)
TEILE = {
 1: dict(datum='Dienstag, 24.11.2026', kurz='Di, 24.11.2026',
         titel='Ebenen der <b>Sexualität</b>', lz=[3],
         img='ls_2.06_thema3.jpg', img_alt='Drei sich überlappende Ringe mit Herz, Körperumriss und zwei Händen.',
         einstieg='Was verbinden Sie mit Sexualität?',
         a=[('A1 Drei-Kreis-Modell', 'Das Drei-Kreis-Modell der Sexualität nach Sporken', 'Tandem', 15),
            ('A2 Unterstützung', 'Unterstützungsmöglichkeiten der sexuellen Bildung und Entwicklung', 'Einzel, Gruppe, Plenum', 15)]),
 2: dict(datum='Dienstag, 01.12.2026', kurz='Di, 01.12.2026',
         titel='Sexualität und <b>Sexualentwicklung</b>', lz=[1, 2],
         img='ls_2.06_thema1.jpg', img_alt='Eine Blume in drei Stufen: Knospe, halb geöffnete Blüte, volle Blüte.',
         einstieg='Vier Dimensionen der sexuellen Identität',
         a=[('A1 Mythen', 'Sexualitätsmythen', 'Einzel/Plenum', 15),
            ('A2 Expert:innen&shy;puzzle', 'Expert:innenpuzzle psychosexuelle Entwicklung nach Freud', 'Gruppe', 45)]),
}

# Seitenfolge. Folgeseiten hängen die Schreibenden selbst an: INSERT_AFTER.append(('w1', 'w1b')).
# Konvention: Folgeseiten heissen wie die Mutter plus Buchstabe (w1b, w1c, t3a2b).
def _teil(n, *wissen, praxis=(), praxis_auftakt=True):
    """Seitenfolge eines Teils. wissen[i] = IDs der Wissensseiten vor Auftrag i+1; praxis = Praxisseiten vor dem letzten Auftrag.
    praxis_auftakt=False: Teil ohne Praxissituation nach dem Auftakt (Seite t<n>p entfällt). Nur mit Praxissituation, wenn sie in der Quelle steht.
    Die Anzahl Aufträge kommt aus TEILE[n]['a']; die Wegweiser t<n>w1 … t<n>w<Aufträge+1> ergeben sich daraus."""
    m = len(TEILE[n]['a'])
    wissen = list(wissen) + [()] * (m - len(wissen))
    ids = [f't{n}o', *([f't{n}p'] if praxis_auftakt else []), f't{n}w1', f't{n}e']
    for i in range(1, m + 1):
        ids += [f't{n}w{i + 1}', *wissen[i - 1], *(praxis if i == m else ()), f't{n}a{i}']
    return ids + [f't{n}s', f't{n}l']

# Pro Teil: _teil(n, [Wissen vor Auftrag 1], [Wissen vor Auftrag 2], …, praxis=[Praxisseiten vor dem letzten Auftrag])
# Ohne Praxissituation: _teil(n, [...], praxis_auftakt=False)
ORDER_TEILE = {
 1: _teil(1, ['w1'], praxis_auftakt=False),
 2: _teil(2, ['w2', 'w3'], ['w4', 'w5', 'w6'], praxis_auftakt=False),
}
ORDER_MEHR = []
ORDER_NACH = ['nach', 'glossar', 'lit']

# Lösungen: eine pro Auftrag, ID l<Teil><Auftrag>, z. B. l21 = Teil 2, Auftrag A1
LSG_IDS = [f'l{n}{k}' for n in TEILE for k in range(1, len(TEILE[n]['a']) + 1)]
# Lösungen, die sich eine Seite teilen dürfen (nur nach Messung eintragen, z. B. {'l12', 'l13'}). Alle anderen stehen allein.
LSG_ZUSAMMEN = set()

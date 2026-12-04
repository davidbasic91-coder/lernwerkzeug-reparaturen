# Startseiten LS 2.06. Texte wörtlich aus dem Arbeitsdossier (Abschnitte 1.1 und 1.2). Wird von build_lernpfad.py geladen.
COVER = dict(bild='ls_2.06_titel.jpg',
             alt='Drei Personen sitzen um farbige ineinanderliegende Kreise, in deren Mitte ein kleiner Spross wächst.',
             titel='Sexualentwicklung und sexuelle Identität',
             untertitel='Bedeutung der Sexualentwicklung und sexuellen Identität in der Beziehungsgestaltung erkennen und verstehen')
KARTE_EINLEITUNG = 'Sexualität gehört zu jedem Menschen, vom ersten Lebenstag an, und verändert sich im Lauf des Lebens.'
KARTE_ZIEL = ''
# Landkarte läuft über (lange Titel)? KARTE_CAP = (Zeilen erste Seite, Zeilen Folgeseiten), Vorgabe (14, 21); kleiner = früher umbrechen.
KARTE_MEHR = ''
K1 = lambda c: f"""{KOPF}<h1><b>1</b> Kernthema und Relevanz</h1>
<h2>1.1 Was ist das Thema?</h2>
<div class="intro"><p class="lead">Sexualität gehört zu jedem Menschen, vom ersten Lebenstag an, und verändert sich im Lauf des Lebens. Diese Lernsituation fragt, wie sie sich entwickelt und was das für Ihre Arbeit heisst.</p>
<p>In <b>Teil 1</b> lernen Sie das Drei-Kreis-Modell kennen. Damit ordnen Sie ein, auf welcher Ebene Sexualität im Betreuungsalltag vorkommt, und überlegen, wie Sie eine betreute Person begleiten.</p>
<p>In <b>Teil 2</b> geht es um die psychosexuelle Entwicklung von der Geburt bis zum Jugendalter, um die Arten der Sexualität und um die sexuelle Identität.</p></div>
<h2>1.2 Warum ist das Thema wichtig für Sie?</h2>
<p>Als Fachperson Betreuung erleben Sie Sexualität im Alltag, oft unerwartet: beim Wickeln, bei Doktorspielen, bei Fragen zu Liebe und Partnerschaft oder wenn eine betreute Person Nähe sucht. Sexualität gehört damit zur Beziehungsgestaltung, die Sie täglich leisten. Konkret heisst das:</p>
<ul><li>Sie erkennen, welches Verhalten zu welchem Alter gehört, und reagieren ruhig darauf.</li>
<li>Sie begegnen jeder sexuellen Orientierung und Identität ohne Wertung.</li>
<li>Sie wahren die Intimsphäre und unterstützen die Selbstbestimmung der Menschen, die Sie betreuen.</li>
<li>Sie beantworten Fragen zur Sexualität offen und passend zum Alter, statt ihnen auszuweichen.</li></ul>"""
KARTE_CAP = (10, 21)
VORWISSEN = dict(text='Aktivieren Sie Ihr Vorwissen anhand der folgenden Fragen.',
                 fragen=['Was wissen Sie schon über die Entwicklung der Sexualität bei Kindern und Jugendlichen? Notieren Sie drei Stichwörter.',
                         'Woran merken Sie, dass ein Kind oder eine betreute Person Nähe sucht?',
                         'Was bedeutet für Sie «Intimsphäre»? Beschreiben Sie es in einem Satz.'])
SLP = [dict(bild='slp1.png', alt='Auszug aus dem Schullehrplan zur Lernsituation 2.06.', text='')]

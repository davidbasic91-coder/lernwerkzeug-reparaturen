# n-fettwort: Zeichenformate ohne Markierung wie in Word (Zweig nacht/fettwort)
Kennzeichen: [gemessen] / [gelesen] / [vermutet]. Basis nacht/probe-final 92a28de. Chrome 9705 und Server 9706 beendet.

## Wo ich stehe
Gebaut und belegt. Änderung nur in src/js/35o-ho-band.js (Marke «nacht-fettwort»), neuer Test material-bau/werkzeug/test-ho-wort.js.

## Fertig mit Belegen
Regel (David): Schreibmarke im Wort -> dieses Wort; ganzes Element gewählt -> alles, ohne Rückfrage.
Befund im alten Stand [gelesen, 35o texte()]: (1) Schreibmarke zwischen Wörtern: R.wort meldete «keine», texte() fiel aber auf das ganze gewählte Element zurück (Fett auf den ganzen Absatz). (2) Eine Schreibmarke, die ausserhalb des gewählten Elements stand (Rest einer früheren Markierung), gewann gegen das gewählte Element. (3) Bindestrich-Wörter und Apostrophe ganz anders als Chrome/Word.
Gebaut:
- texte(): Schreibmarke zählt nur, wenn sie im gewählten Element steht (m.q = wahl.q), sonst ist das ganze Element gemeint. Schreibmarke zwischen Wörtern: nichts schreiben, Meldung «Die Schreibmarke steht zwischen Wörtern …» (neu TEXTE.zwischen).
- R.wortGrenzen (neu, für Text aus der Datei und für Skript-Text Art b über denselben Weg): Wortzeichen = Buchstaben inkl. Umlaute/ß/Akzente, Ziffern, _, bedingter Trennstrich (steckt in «Leistungs&shy;erwartungen»). Apostroph nur zwischen Wortzeichen («geht’s»). Bindestrich trennt: «Lern-Ziele» = zwei Wörter, der Strich gehört keinem [Wortgrenze nach Word/Chrome-Doppelklick; in Word selbst nicht gemessen, vermutet]. Schreibmarke am Wortrand zählt zum Wort.
- Zeichenformate: alle Befehle laufen über mitText -> texte(), also Fett, Kursiv, Unterstrichen, Durchgestrichen, Hoch/Tief, Textmarker, Farbe, Schrift, Grösse, Gross/Klein, Formatierung löschen. Art b (Skript-Text als HTML-Zeichenkette) nutzt dieselbe Wortgrenze (erzAuswahl); Skript-Text als reiner Text/SVG bleibt abgelehnt wie bisher.
Wie Word zwischen Wörtern [gemessen, was das Werkzeug kann]: Word setzt das Format für das nächste Getippte. Das Werkzeug kennt keinen Tipp-Format-Zustand: es tut nichts und sagt es (Beleg unten, Download = Original).
Test: test-ho-wort.js «GRÜN: 40 bestanden» [gemessen, node]: Wort/Rand links/rechts, Umlaut, Bindestrich beide Teile, Apostroph, Trennstrich, Ziffer, zwischen Wörtern, ganzes Element (fremde Marke und ohne Marke), Marke im gewählten Element, Markierung wie bisher, Rückgängig = Original je Fall (sha256), Wortgrenzen direkt. Gegenprobe mit 92a28de (WORT_ALT): G1 (zwischen -> ganzes Element), G2 (fremde Marke -> nur Wort), G3 (Bindestrich-Wort ganz) sind dort wie beschrieben rot/anders.
Browser, Regel 5 (Kopie der Testdatei, echter Einzelklick CDP, Band «Fett», Speichern, «HTML herunterladen», Download neu per file:// geöffnet, Rückgängig, Download) [gemessen, vergleich/fettwort/mess/erg-*.json, Skript wort.js]:
| Fall | Änderung im Download | sha Download | sha nach Rückgängig = Original |
|---|---|---|---|
| ls105 Klick in «Gruppe» | genau `Gruppe` -> `<b>Gruppe</b>` (+7 Bytes), Download geöffnet: 1 <b> mehr, «Gruppe» fett | ebdb0574 | 1c4e01c1 = Original ja |
| ls208 Klick in «Ethische» (h1) | `Ethische` -> `<b>Ethische</b>` | 84a17ff4 | b80539fe = Original ja |
| lernbegleiter-ls107 Klick in «Verstehen» (Navigationslink a[#verstehen]) | `<b>Verstehen</b>` | 02034bbb | 0405c26f = Original ja |
| ls105 Klick auf « | » zwischen Wörtern («BKU1 | LS 1.05:») | nichts geändert, Meldung «zwischen Wörtern» | 1c4e01c1 = Original | ja |
| ls105 ganzes Element: Klick auf freie Fläche der Cover-Seite (kein Text darunter, keine Schreibmarke) | alle 8 Texte der Seite einzeln fett, keine Rückfrage | 95edcd26 | 1c4e01c1 ja |
| ls105 Elementwahl wie im Panel (LW.hoOriginal.waehle, Absatz) | ganzer Absatz in einem <b> | 4000a1fc | 1c4e01c1 ja |
| ls105 Wahl der Seite nach vorherigem Klick in «Gruppe» (Rest-Marke) | ganze Seite (wie oben) | 95edcd26 | 1c4e01c1 ja |
Navigation ls107 [gemessen]: Der Klick auf das Navigationswort löste keinen Sprung aus: vor und nach Klick und nach Fett scrollY 0, Hash leer, aktive Ansicht «Übersicht» (start-standort, start-wege) unverändert. Keine Änderung am Klickweg nötig. (Der bekannte Reiter-Sprung in ls105 «Start» ist ein Link der Datei mit eigener Navigation; dort trifft nur der Doppelklick daneben, der Einzelklick in Fliesstext wie «Gruppe» nicht.)
Bau/Prüfung: `/usr/bin/python3 -I bauen.py` ok; `sh pruefen.sh` Exit 0; alle test-ho-*.js Exit 0 (einmal rot bei test-ho-herkunft-echt im Schleifenlauf unter Last 18, einzeln wiederholt GRÜN 16); liste-pruefen --schreiben (320 Dateien). Commit cee5d43 plus Messdateien.

## Offen mit Grund
- Word-«Format für das nächste Getippte» zwischen Wörtern: nicht gebaut (kein Tipp-Format-Zustand im Werkzeug); Entscheid David unten.
- Klick auf die leere Fläche rechts einer Überschrift/eines Absatzes setzt die Schreibmarke ans Zeilenende: Fett wirkt dann auf das Wort am Zeilenende (wie Word), nicht aufs ganze Element (ls208-h1-Lauf: `<b>Ethische</b>`, Schreibmarke am Anfang). Ganzes Element = Klick auf Fläche ohne Text, Elementwahl im Panel oder Auswahl eines grösseren Elements.
- Wahl eines Elements im Panel, in dem die Schreibmarke gerade steht: wirkt aufs Wort (Schreibmarke im gewählten Element) [gelesen]; nicht separat gemessen.
- Bindestrich-Regel und Trennstrich nicht in Word gemessen.
- Mehrfachwahl (Shift-Klick, B.mehr) bei texte() unverändert (nicht Teil des Auftrags).
- Alle 13 Dossiers nicht einzeln gemessen, nur die drei genannten Dateien plus ls105-Elementfälle.

## Entscheide für David
1. Zwischen Wörtern: Werkzeug tut nichts (mit Hinweis). Soll es stattdessen einen leeren Format-Zustand für das nächste Tippen bauen (wie Word)? Aufwand mittel.
2. Bindestrich trennt Wörter (Lern-Ziele: Fett nur «Lern»). Soll das ganze Bindestrich-Wort fett werden?

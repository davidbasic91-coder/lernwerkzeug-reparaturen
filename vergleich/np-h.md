# np-h (par-h): Rest-Befehle im Modus «Original bearbeiten», Stand 04.12.2026 (Zweig nacht/par-h)

## Wo ich stehe
Alle 16 Lücken aus np-h-luecken.md haben einen Browserbeleg. Code unverändert seit 2f692f9 (35p-h-rest.js, test-ho-p-h.js); in diesem Lauf wurde kein Fehler im Code gefunden, die Fehlläufe lagen am Messskript (siehe unten). Merge mit origin/nacht/gesamt (9acaf11) ohne Konflikt. Aufbau grün.

## Fertig mit Belegen (Datei ls208.html, Original-sha b80539fe51a1…; zf-ls105.html sha 2e4783eeaad7…) [alle gemessen]
Verfahren: Chrome headless (9691), Server 9791, echte Klicks/Tasten über CDP; Befehl über LW.hoBand.fuehre, Dialoge mit echten Klicks. «HTML herunterladen» → sha; heruntergeladene Datei in neuem Tab (file://) geöffnet und Wirkung gemessen; Rückgängig (Knopf) → Download → sha = Original.

| Nr | Lücke | Beleg |
|---|---|---|
| 1 | export.pdf | PDF «LS 2.08 Arbeitsdossier.pdf» 1.058.009 Byte, 51 Seiten A4 (pypdf); Quelle unverändert; auch aus export.pdf-dialog (Klick «Als PDF speichern», Name stimmt) |
| 2 | export.broschuere | 26 Blätter A4 quer (= ceil(50/4)·2) [pypdf], Download-sha d76bed48…; Quelle unverändert |
| 3 | export.pdf-doppelseiten | 26 Seiten, erste einzeln A4, dann 1191×842 (Paare) [pypdf]; auch über Dialog-Klick geladen |
| 4 | export.pdf-formular | 51 Seiten, 40 Formularfelder (pypdf get_fields; HTML hat 34 input + 38 textarea) |
| 5 | export.pdf-dialog | Dialog mit 8 Knöpfen geöffnet, «Als Doppelseiten speichern» und «Als PDF speichern» per Klick: Datei lag im Download-Ordner |
| 6 | app.drucken | verstecktes iframe sandbox="allow-scripts allow-modals" erschien, print() lief (letzterDruck = vor, nach), iframe danach entfernt, Quelle unverändert. Der echte Druckdialog ist headless nicht sichtbar. |
| 7 | handzettel.zeigen | PDF «…– Handzettel.pdf», 13 Seiten, Seite 2 «Seite 2 von 13» [pypdf] |
| 8 | band.tastenhinweise | Befehl bei offenem Original: 5 Tastenhinweise (R N G P S) sichtbar, Quelle gleich, Download-sha = Original. Die reine Alt-Taste (CDP-Event) zeigte keine Hinweise (Messung des Alt-Wegs ungeklärt, nicht als Fehler gewertet) |
| 9 | tabelle.einfuegen | Dialog Zeilen/Spalten, 2×4 eingegeben: Datei neu geöffnet hat 1 Tabelle 2×4; Download-sha e3c3d385…, Rückgängig = Original |
| 10 | tabelle.werkzeug | 5×2 → neu geöffnet 1 Tabelle 5×2, sha 4224e587…, Rückgängig = Original |
| 11 | objekt.groesse | Dialog (Was/Wert), 300 → style="width:300px" in der neu geöffneten Datei, sha 13e4cbc0…, Rückgängig = Original |
| 12 | objekt.abstand | 12 → style="margin:12pt", sha e35c1d42…, Rückgängig = Original |
| 13 | verzeichnis.einfuegen (ls208 ohne Überschriften-id) | 46 id gesetzt + Verzeichnis in EINEM Schritt, 46 Einträge, 0 tote Links in der neu geöffneten Datei; sha 3f28b24c…, 1 Rückgängig = Original |
| 14 | verzeichnis.zeigen | wie 13 (46 Einträge, 0 tote Links), Rückgängig = Original |
| 15 | sprungkarten.einfuegen | 46 id gesetzt + Sprungkarten, in neu geöffneter Datei 378 funktionierende Sprunglinks; Rückgängig = Original |
| 16 | Abbildungs-/Tabellenverzeichnis (neu gebaut) | ls208: Tabelle beschriften («Tabelle 1 Fallübersicht») → Verzeichnis «tabellen»: 1 Eintrag, 0 tote Links; Bild beschriften → «abbildungen»: 1 Eintrag; je Rückgängig (2 Klicks) = Original. zf-ls105: «abbildungen» 1 Eintrag (figcaption), «inhalt» 38 Einträge, 0 tote Links, Rückgängig = Original |

## Befunde / Offen mit Grund
- zf-ls105: die 13 `<caption>` stehen nach `</table>`; der HTML-Parser verwirft sie, es gibt keine Tabellenbeschriftung → «tabellen» meldet ehrlich «keine Tabellenbeschriftungen» (kein Fehler).
- Nach dem Einfügen läuft der Seitenumbruch noch einmal nach (bis ca. 3 s): ein Download direkt nach dem Befehl kann kürzer sein als die Quelle kurz darauf (sprungkarten: dl ≠ Quelle bei 1,5 s; nach Wartezeit gleich).
- Export-PDFs im Browser sind der Nachbau (Toast sagt es). Die erste Ausgabe direkt nach dem Öffnen hatte 50 statt 51 Seiten (Layout noch nicht fertig [vermutet]); die zweite 51. Bei Namen mit Umlaut/Gedankenstrich nennt headless Chrome die Datei «download» (suggestedFilename), a.download trägt den richtigen Namen (LW.letzterExport.name) [Headless-Eigenheit, vermutet].
- Messskript-Probleme, nicht Code: Eingabe in Dialogfelder griff gelegentlich nicht (Wiederholung mit Prüfung); gestapelte Dialoge verdeckten Knöpfe; Browserspeicher (IndexedDB) lief bei vielen Importen voll («Speicher im Browser ist voll») → neues Profil; neue Dateiauswahl über showOpenFilePicker → in der Messung auf undefined gesetzt.
- Alt-Taste (reine Taste) für Tastenhinweise im Original: nicht gemessen belegt, nur der Befehl.

## Tests (nach Merge mit 9acaf11, gebaut mit bauen.py)
- test-ho-*.js: 28 von 28 ok [gemessen]; test-ho-p-h.js: 41 bestanden.
- alle-tests.sh: GRÜN, 119 Reihen, 0 Fehler [gemessen]; rundgang-liste: 318 Dateien aktuell.
- Inventar (n3-inventar.md, 477 Zeilen): aktiv 456, durch 19, noch nicht gebaut 2 [gemessen mit eigenem status-Skript, 35o + 35p-*.js ohne c/i, die im vm nicht laden]. Alle 14 meiner Kennungen aktiv; band.tastenhinweise «durch» (läuft im Werkzeug-Befehl, jetzt auch im Original).

## Entscheide für David
Keine nötig. Hinweis: echter Druckdialog und Alt-Taste nur in sichtbarem Chrome abschliessend prüfbar.


## Nachtrag: Download/Speichern nach Umbruch, Browser-Speicher (par-h, nach Auftrag der Leitung)

### (1) Download direkt nach Einfügen
- Gemessen (ls208, Verzeichnis einfügen, Quelle alle 250 ms): 250 ms = 1.558.577 Zeichen (Verzeichnis + 46 id drin, 37 Seiten), 500 ms = 1.560.033 (38 Seiten, der Umbruch hat eine Seite geteilt). Es fehlt im frühen Stand also nichts, was der Nutzer eingegeben hat, sondern die Seitenverteilung des Umbruchs (unter Last bis ca. 3 s, mit zwei Runden).
- Der Fehler galt für «HTML herunterladen», «Speichern» (35d) und damit ⌘S und Direkt speichern (35n über amOrt): alle lasen S.src sofort.
- Behoben in 35d: O.ruhig() wartet (max. 25 s, dann Hinweis) auf Ansicht-Neuladen und Umbruch; O.herunterladen und O.speichern rufen es auf (nach beendeBearbeiten). Zweiter Fund: das Flag «umbruchNachBereit» wurde beim Eintreffen von «bereit» gelöscht, der Umbruchlauf startete erst im nächsten Timer: in dieser Lücke rutschte das Warten durch (gemessen: Download = Stand vor Runde 1, 1.559.473 Byte, sha 6f7b0edd…). Jetzt wird das Flag erst im Lauf gelöscht; am Ende des Laufs wird ein Rest-Flag entfernt.
- Test rot→grün in material-bau/werkzeug/test-ho-ansicht.js (3 neue Prüfungen: Download, Speichern, Lücke nach «bereit»; vorher 2 bzw. 1 FEHLER, jetzt 156 bestanden).
- Browserbeleg (Chrome 9691, echte Klicks): Einfügen, nach 120 ms «HTML herunterladen» und «Speichern». Quelle am Ende 1.560.033 Zeichen, sha 3f28b24c…; Download sha 3f28b24c… (gleich, 1.560.936 Byte); gespeicherter Stand (LW.ablage.laden) gleich Quelle. Vor der Lücken-Behebung: Download sha 6f7b0edd… (Zwischenstand).

### (2) «Speicher im Browser ist voll»
- Gemessen: Das Chrome-Kontingent war nicht erschöpft (quota 10.737.491.968 Byte, Nutzung 0,07 MB). Das Profil, das die Meldung brachte, hatte localStorage 4,72 MB (83 Schlüssel «lw1:d-…-tN», 3 Importe von ls208 je ca. 1,5 MB) → localStorage-Grenze (5 MB, Schreibprobe 1 MB: QuotaExceededError), IndexedDB fast leer (0,07 MB). Das war mein Aufbau vor dem Merge: der Ausweichweg in IndexedDB (Commit ed94496 «nacht-ablage») war noch nicht in meinem Zweig.
- Mit dem heutigen Aufbau (nach Merge): 29 Importe (ls208, ls105, lzk210-planung, wissen-ls206, zf-ls204-lp im Wechsel) ohne Meldung; Gesamtnutzung 36,7 MB, localStorage bleibt bei 1,43 MB. Je Import wächst IndexedDB: ls208 +1,43 MB, ls105 +4,7 MB, die kleinen +0,05 MB. Mit dem alten, vollen Profil (localStorage 4,72 MB) importierten ls208 und ls105 problemlos (IndexedDB 1,5 → 6,2 MB).
- Aufräumen: Das Werkzeug löscht Importe nie von selbst (nur Papierkorb auf Wunsch, automatische Fassungen werden nach Anzahl/Grösse gekürzt). Derselbe Inhalt zweimal importiert belegt den Platz zweimal (ls208 Import 1 und 6 je 1,43 MB, keine gemeinsame Ablage der Stücke). Bei 10 GB Kontingent ist das für Wochen unkritisch (ca. 1500 Importe von ls105); auf dem Mac gilt das Kontingent des Browsers/der App.
- Nicht geändert (Vorschlag, braucht Entscheid David): beim Import eines Inhalts, der schon in der Bibliothek liegt (gleiche sha), fragen «Schon vorhanden: öffnen oder trotzdem neu anlegen?». Die Fehlermeldung «voll» erscheint auch bei anderen IndexedDB-Fehlern (04-ablage: «voll oder gesperrt»); der Satz ist dann ungenau.

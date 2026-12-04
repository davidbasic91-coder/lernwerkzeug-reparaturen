# Bekannte Mängel (Entscheid David 04.12.2026: in die Reparatur aufnehmen)

Status je Punkt: offen-bestätigt / behoben-in-main / unklar. Wird von Prüf-Agenten gefüllt, Leitung prüft nach.

## 3 Bekannte Lücken aus den Tests (gemessen 04.12., main bdf4227)
- T1 8d: Zurückziehen in leere Seite (test-ho-umbruch-echt, «bekannte Lücke 35d fuer35g: platz leerer Seiten»)
- T2 35g: loser Text hinter implizitem </p> (BEFUND seit efc53c0)
- T3 test-ho-verbund: 12 BEFUND-Zeilen (chrome-tests/test-ho-verbund.log)
- T4 test-ho-umbruch-echt: die übrigen 5 «bekannten Abweichungen»

## 4 Offen aus Nachtbericht-2026-12-04.md
- N1 ls105 (5 MB) passt nicht in localStorage (Entscheid: IndexedDB)
- N2 PDF: Lernbegleiter LS 1.07, 239 Felder in versteckten Reitern -> 0 im PDF
- N3 PDF: Auswahllisten als Textfeld ohne Auswahl
- N4 Kennzeichen «aus Python gebaut» fehlt, Warnung vor Neubau
- N5 Mischkriterium alle Dateien bytegleich (wird durch Band-Messung geprüft)

## 5 «Weiter im Bau» bei der Cloud-Leitung (Abbruch 04.12. 14:53 UTC, nacht/berichte AN-PRUEFER.md)
- C1 35h:67, 35g:127, 2a Nr. 3,4,7,31,40,44,60,61,b12,66,68,70,88,90/b11, 2b-1,3,4,5,7,8, 2b-6,9,12
- C2 Sortieren bei senkrecht verbundenen Zellen
- C3 nacht/ablehnungen 1ab7a4b (unfertig)
- C4 ls107b: Heuristiken/Dialog Mehrdeutigkeit, Fussnoten-Nummern nach Position, Tabs auf Skript-Elementen, 166 unerreichte Stellen zf-ls105
- C5 cknoepfe2: Absatzvorlagen auf Skript-Text, Vergleich im Dokument markiert, neue Elemente/Gestaltung/Skript-Text mitvergleichen
- C6 Nr. 56 HTML-Einfügen-Sperre

## 6 b-maengel.md (28.11.2026), M-01 bis M-10
- 14:### M-01 Original 1:1: Warnung/Sichern vor Neuladen bei Ungespeichertem
- 62:### M-02 Radio-Felder («auswahl») mit Wert ins PDF
- 158:### M-03 M5 bis M8 aus 16-rahmen-pruefung.md
- 239:### M-04 Lernpfad: Textmarker ins Modell (leseAbsatz in 59-lernpfad.js)
- 287:### M-05 Überlauf-Warnung auf Lernpfad-Seiten und bei freien Rahmen
- 344:### M-06 Lernpfad: Schriftgrösse/-art, Formatvorlage, Liste, Ausrichtung, Schriftfarbe wirken oder sind gesperrt mit Grund
- 457:### M-07 Lernpfad: «Neue Seite > Kapitel» defekt + alle 16 Vorlagen prüfen
- 515:### M-08 Auswahlrechteck auf Lernpfad-Seiten und «Frei gestalten» (Seitenhintergrund-Rahmen)
- 556:### M-09 Kontextreiter-Mängel 1 bis 10 der Gegenprüfung (macht die Sitzung «Hybrid-Vorschläge»; hier nur Abnahme)
- 583:### M-10 Panel-Hinweise auf Rechtsklick (17-panel.js:74, 80)

## Entscheide David
- 04.12. ~18:30: M-01a Mac-App: beim Verstecken/Schliessen des Fensters ungespeicherte Änderungen im Original-Modus (und Original 1:1) AUTOMATISCH speichern (kein Dialog).
- 04.12. ~19:10: Mac-App Schliessen: auch beim allerersten Mal DIREKT in die Originaldatei schreiben, ohne Frage (O.speichern still).
- 04.12. ~19:10: N4 Neubau aus Python über bearbeitete Datei: bearbeitete Fassung als Kopie SICHERN, dann überschreiben.

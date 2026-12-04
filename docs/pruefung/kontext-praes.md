# Kontextreiter und Präsentationsreiter im Modus «Original bearbeiten» (nur gelesen, nichts ausgeführt)

Repo: /private/tmp/claude-501/s/640766300554/scratchpad/abc/wt/src/js · Stand der Prüfung: reines Lesen (grep/sed), kein Lauf im Browser.
Jede Aussage trägt [gelesen] (Code-Stelle gesehen) oder [vermutet] (Schluss aus dem Code, nicht gemessen).

## 0. Vorab geklärt

**Wann erscheinen welche Reiter im Original-Modus?**
- Dokumentreiter-Satz: `basisReiter()` nimmt `LW.BAND_O.praesentation` nur, wenn `LW.zustand.doc.art === 'praesentation'` (14d-band-zeichner.js:23, 59-61) [gelesen].
- Beim Öffnen eines HTML-Originals wird `LW.zustand.doc` nicht gesetzt: `LW.oeffne` ruft `LW.hoOriginal.zeige(doc)` und nicht `setzeDoc` (16-rahmen.js:295); 35m-ho-ausgabe.js:20 sagt ausdrücklich «ist LW.zustand.doc null» [gelesen]. Die Dokumentart des Originals ist `'htmloriginal'` (35d-ho-ansicht.js:102) [gelesen].
- Folge: **Die 7 Präsentationsreiter (14f-band-praesentation.js:446-632) erscheinen im Original-Modus nie**, auch nicht bei modell-folien.html (auch das ist ein HTML-Dossier mit Art `htmloriginal`; Folien-Dossiers bekommen die Dokumentreiter) [gelesen]. Ausnahme [vermutet]: Bleibt beim Öffnen des Originals ein altes Präsentations-Dokument in `LW.zustand.doc` (16-rahmen.js:295 setzt es nicht auf null; die Bibliothek schliesst es normalerweise über `setzeDoc(null)`, 16-rahmen.js:495-513), würden die Präsentationsreiter mit dem alten Dokument sichtbar; dann lesen die Menüs 14f den Werkzeug-Zustand, nicht das Original.
- Kontextreiter: `lies()` in 14e liefert bei `!z.doc` nur `basis = []` (14e-band-kontext.js:46-52) [gelesen]. Damit erscheinen **k-objekt, k-bild, k-tabellenentwurf, k-tabellenlayout, k-lernpfad nie**. 35o hängt nur `'ho-element'` an den Stand (35o-ho-band.js:4379) und trägt eigene Reiter ein: **k-ho-element** (35o:4387, erscheint bei jeder Elementwahl, `hatWahl()` 35o:2334, `zeichneKontext` 35o:4460), **k-ho-lernpfad** (35p-e-felder-lp.js:496, erscheint wenn die Datei Lernpfad/Symbole/Schaubilder hat), **k-ho-kopffuss** (35p-e:505, erscheint nach «Kopf- und Fusszeile», `B.kfModus`). **k-kopffuss** (51-kopffuss.js:1078) erscheint nur bei laufender Werkzeug-Bearbeitung `K` (51-kopffuss.js:687), im Original nie, weil die Kopffuss-Befehle auf 35o umgeleitet sind [gelesen/vermutet].
- Umleitung: `LW.fuehreAus`/`LW.befehlAktiv` laufen im Original über `B.fuehre`/`B.aktiv` (35o:4354-4358). Gibt es keine BEF-Definition und keinen GRUND-Eintrag, kommt «Im Original-Modus noch nicht gebaut.» (35o:4301-4307). **Im Prüfumfang hat jede Kennung eine BEF-Definition; es bleibt kein einziger GRUND-Block (B) übrig** (die alten GRUND-Texte in 35o:4241-4297 sind für meine Kennungen überholt, `B.aktiv` schaut zuerst in BEF, 35o:4302).
- Schreibweg «A»: `schreibe()` 35o:2227 → `LW.hoOriginal.aendere` 35d-ho-ansicht.js:196 (genau ein Verlaufsschritt, Patch auf die Quelle) → Rückgängig = `bearbeiten.rueckgaengig` (35o:2638, 35d:279) [gelesen]. Bedingte Ablehnungen («Zuerst ein Element anklicken.» u. a., `wahlGrund` 35o:2336, `bildGrund` 35o:3181, `tabGrund` 35o:2514) zählen nicht als B, weil sie vom Zustand abhängen, nicht vom Knopf.

**Prognose-Codes in der Tabelle**
- A  = wird im Original ausgeführt, schreibt in die HTML, Rückgängig vorhanden (über `schreibe`→`aendere`).
- A* = wird ausgeführt, ändert die HTML nicht (Anzeige, Panel, Dialog, Vorführung, Download), Rückgängig nicht nötig.
- B  = abgelehnt mit festem Grund. **Keiner im Prüfumfang.**
- C  = C-Verdacht (Begründung unten).
- Spalte «Reiter»: `[NIE]` = Reiter wird im Original-Modus nie gezeichnet (Prognose bezieht sich dann auf den Befehl, falls man ihn über einen anderen Weg auslöst); `[ja]` = Reiter wird gezeichnet.

Kürzel Beleg: **SCHR** = 35o-ho-band.js:2227 → 35d-ho-ansicht.js:196. **KLICK** = B.klick 35o:4328-4340 (4333 `b.oeffne`, 4334 `b.menu`, 4335-4338 Menü des Werkzeugs, 4339 `B.fuehre`).

## 1. Tabelle

| Reiter | Gruppe | Beschriftung | b/f-ID | Prognose | Beleg (Datei:Zeile) | Bemerkung |
|---|---|---|---|---|---|---|
| k-objekt (14e) [NIE] | Gestaltung | Form bearbeiten | form.eigenschaften | A | 14e:86; 35o:3496 | nur Inline-SVG mit Teilen (TEXTE.form sonst); SCHR |
| k-objekt (14e) [NIE] | Gestaltung | Rahmen | rahmen.gestalten | A | 14e:87; 35o:3380 | Formular, `mitObjekten` SCHR |
| k-objekt (14e) [NIE] | Gestaltung | Stil kopieren | rahmen.stil-kopieren | A* | 14e:90; 35o:3386 | nur Zwischenspeicher `B.gestaltung`, keine HTML-Änderung |
| k-objekt (14e) [NIE] | Gestaltung | Stil einfügen | rahmen.stil-einfuegen | A | 14e:91; 35o:3392 | SCHR; grau bis kopiert |
| k-objekt (14e) [NIE] | Gestaltung | Stil entfernen | rahmen.stil-entfernen | A | 14e:92; 35o:3395 | SCHR |
| k-objekt (14e) [NIE] | Verknüpfen | Verknüpfung erstellen | kette.verknuepfen | A | 14e:98; 35p-b-fluss-maus.js:785,774-779 | `PB.fliesse`→schreibt data-lw-kette; Zweiklick-Ablauf |
| k-objekt (14e) [NIE] | Verknüpfen | Verknüpfung aufheben | kette.trennen | A | 14e:101; 35p-b:807 | |
| k-objekt (14e) [NIE] | Verknüpfen | Verkettungen zeigen | kette.zeigen | A* | 14e:102; 35p-b:812 | nur Anzeige |
| k-objekt (14e) [NIE] | Anordnen | Ausrichten | ausrichten.zeigen | C | 14e:108; 35o:2502-2503; KLICK 4339 | Tipp verspricht «Ausrichten, verteilen, anordnen»; Klick zentriert sofort (`arg||'mitte'`), Menü kommt nie (C3) |
| k-objekt (14e) [NIE] | Anordnen | Ganz nach vorn | objekt.vorn | A | 14e:111; 35o:2495-2497 | SCHR; bei SVG-Teilen auf äusserstes svg (35o:4310) |
| k-objekt (14e) [NIE] | Anordnen | Eine Ebene nach vorn | objekt.vor | A | 14e:112; 35o:2495-2497 | |
| k-objekt (14e) [NIE] | Anordnen | Eine Ebene nach hinten | objekt.zurueck | A | 14e:117; 35o:2495-2497 | |
| k-objekt (14e) [NIE] | Anordnen | Ganz nach hinten | objekt.hinten | A | 14e:118; 35o:2495-2497 | |
| k-objekt (14e) [NIE] | Textumbruch | Textumbruch ▾ | umfluss.zeigen | A | 14e:124; 35o:2730,3424; KLICK 4335-4338 | Menü kommt vom Werkzeug (`LW.umfluss.eintraege`), Einträge laufen über BEF umfluss.* (35o:2725-2729, 3424); Häkchen («gewählt») stammen aus Werkzeug-Zustand, bleiben leer [vermutet] |
| k-objekt (14e) [NIE] | Textanpassung | Textanpassung ▾ | rahmen.autofit-text | A | 14e:128; 35p-d-werkzeug.js:580 | Knopf hat `wenn: LW.autofit.imBand()` (Werkzeug-Zustand), im Original vermutlich ausgeblendet [vermutet]; BEF vorhanden, alter GRUND (35o:4242) ist überholt (35o:4290) |
| k-objekt (14e) [NIE] | Gruppe und Sperre | Gruppieren | objekt.gruppieren | A | 14e:136; 35o:2498 | grau ohne Shift-Mehrfachwahl (Grundtext «Zuerst mehrere Elemente mit Shift-Klick wählen.») |
| k-objekt (14e) [NIE] | Gruppe und Sperre | Aufheben | objekt.gruppe-aufheben | A | 14e:137; 35o:2499 | |
| k-objekt (14e) [NIE] | Gruppe und Sperre | Sperren | objekt.sperren | C | 14e:142; 35o:2611 | setzt nur data-lw-gesperrt; keine Stelle in 35c/35d/35p-b wertet es aus (C8) |
| k-objekt (14e) [NIE] | Gruppe und Sperre | Entsperren | objekt.entsperren | A | 14e:143; 35o:2702 | SCHR |
| k-objekt (14e) [NIE] | Lage und Drehung | Lage und Grösse | objekt.lage | A | 14e:149; 35o:3195 | Formular, SCHR |
| k-objekt (14e) [NIE] | Lage und Drehung | Um 90° drehen | ausrichten.drehen90 | A | 14e:152; 35o:2500 | der Pfeil-Menüpunkte (Spiegeln …) gibt es nur im Panel/Kontextmenü |
| k-objekt (14e) [NIE] | Lage und Drehung | Drehung 0° | ausrichten.drehung-null | A | 14e:153; 35o:2651 | Alias auf drehen90 mit 'null' |
| k-objekt (14e) [NIE] | Weiteres | Link / Sprung | objekt.link | A | 14e:159; 35o:3489 | |
| k-objekt (14e) [NIE] | Weiteres | Fassung ▾ | objekt.fassung-alle | A | 14e:160; 35o:2704-2706; 14-band.js:270-277 | Menü vom Werkzeug (`H.menuFassung`) → BEF objekt.fassung-lehr/-lern/-alle; Titel «…verschiedene Fassungen» erscheint immer und ohne Häkchen, weil `LW.objekte.gewaehlteRahmen()` leer ist [vermutet] |
| k-objekt (14e) [NIE] | Weiteres | Duplizieren | objekt.duplizieren | A | 14e:163; 35o:2493 | |
| k-objekt (14e) [NIE] | Weiteres | Löschen | objekt.loeschen | A | 14e:164; 35o:2492 | |
| k-bild (14e) [NIE] | Bild | Ersetzen | bild.ersetzen | A | 14e:177; 35o:3182 | Dateidialog, SCHR |
| k-bild (14e) [NIE] | Bild | Zuschneiden | bild.zuschneiden | A | 14e:178; 35p-b:852 | Mausmodus; Schreiben bei Übernahme `ho-pb-zugeschnitten` (35p-b:831-835) SCHR; alter GRUND 35o:4295 gelöscht 35o:4296 |
| k-bild (14e) [NIE] | Bild | Prozentwerte | bild.zuschneiden-prozent | A | 14e:181; 35o:3187 | |
| k-bild (14e) [NIE] | Bild | Links drehen | bild.drehen (arg links) | C | 14e:182; 35o:2651 | Alias legt arg fest auf 90 (`arg!==undefined?arg:a`, 35o:2646): dreht nach rechts (C7) |
| k-bild (14e) [NIE] | Bild | Rechts drehen | bild.drehen (arg rechts) | A | 14e:183; 35o:2651 | |
| k-bild (14e) [NIE] | Bild | Originalmass | bild.verhaeltnis | A | 14e:186; 35o:3186 | |
| k-bild (14e) [NIE] | Beschreiben | Alternativtext | bild.alttext | A | 14e:190; 35o:2668 | |
| k-bild (14e) [NIE] | Beschreiben | Beschriftung | bild.beschriftung | A | 14e:191; 35o:2521 | fügt `<p class="beschriftung">` nach dem Bild ein |
| k-bild (14e) [NIE] | Platzierung | Vom Text lösen | bild.loesen | A | 14e:195; 35o:3193 | schaltet nur den Ziehmodus; geschrieben wird beim Loslassen (`ho-gezogen` 35o:4484) |
| k-bild (14e) [NIE] | Platzierung | In den Text | bild.einsetzen | A | 14e:196; 35o:3194 | |
| k-bild (14e) [NIE] | Textumbruch | Textumbruch ▾ | umfluss.zeigen | A | 14e:200; 35o:2730 | wie k-objekt |
| k-bild (14e) [NIE] | Anordnen | Ganz nach vorn | objekt.vorn | A | 14e:206; 35o:2495 | |
| k-bild (14e) [NIE] | Anordnen | Ganz nach hinten | objekt.hinten | A | 14e:207; 35o:2495 | |
| k-bild (14e) [NIE] | Anordnen | Ausrichten | ausrichten.zeigen | C | 14e:208; 35o:2502 | wie k-objekt (zentriert sofort) |
| k-bild (14e) [NIE] | Anordnen | Lage und Grösse | objekt.lage | A | 14e:213; 35o:3195 | |
| k-bild (14e) [NIE] | Anordnen | Rahmen | rahmen.gestalten | A | 14e:214; 35o:3380 | |
| k-bild (14e) [NIE] | Anordnen | Link | objekt.link | A | 14e:215; 35o:3489 | |
| k-bild (14e) [NIE] | Anordnen | Duplizieren | objekt.duplizieren | A | 14e:220; 35o:2493 | |
| k-bild (14e) [NIE] | Anordnen | Bild löschen | objekt.loeschen | A | 14e:221; 35o:2492 | |
| k-bild (14e) [NIE] | Anordnen | Bildwerkzeuge | bild.werkzeug | C | 14e:224; 35o:2673-2674 | Tipp «einfügen, ersetzen, zuschneiden, drehen»; Alias auf `bild.einfuegen`: öffnet nur den Dateidialog und fügt ein NEUES Bild nach der Wahl ein (C10) |
| k-tabellenentwurf (14e) [NIE] | Tabellenformatoptionen | Überschriftenzeile (Haken) | tabelle.kopfzeile | A | 14e:237; 35o:2515-2519 | SCHR; Haken-Zustand kommt aus Werkzeug `kopfzeileAn` (BEF hat kein `gedrueckt`): zeigt im Original nie «an» [vermutet] |
| k-tabellenentwurf (14e) [NIE] | Tabellenformatvorlagen | Tabellenstil ▾ | tabelle.stil | A | 14e:243; 35o:3142 | BEF öffnet eigenes Menü (Tabelle der Datei) SCHR |
| k-tabellenentwurf (14e) [NIE] | Tabellenformatvorlagen | Ampel ▾ | tabelle.ampel | A | 14e:244; 35o:3150 | |
| k-tabellenlayout (14e) [NIE] | Zeilen und Spalten | Darüber einfügen | tabelle.zeile-oben | A | 14e:257; 35o:2515-2519 | |
| k-tabellenlayout (14e) [NIE] | Zeilen und Spalten | Darunter einfügen | tabelle.zeile-unten | A | 14e:258; 35o:2515-2519 | |
| k-tabellenlayout (14e) [NIE] | Zeilen und Spalten | Links einfügen | tabelle.spalte-links | A | 14e:263; 35o:2515-2519 | bei verbundenen Zellen Ablehnung TEXTE.verbunden |
| k-tabellenlayout (14e) [NIE] | Zeilen und Spalten | Rechts einfügen | tabelle.spalte-rechts | A | 14e:264; 35o:2515-2519 | |
| k-tabellenlayout (14e) [NIE] | Zellen | Zellen verbinden | tabelle.zellen-verbinden | A | 14e:272; 35o:3129 | Menü «rechts/darunter» |
| k-tabellenlayout (14e) [NIE] | Zellen | Zelle teilen | tabelle.zelle-teilen | A | 14e:273; 35o:3135 | |
| k-tabellenlayout (14e) [NIE] | Löschen | Zeile löschen | tabelle.zeile-loeschen | A | 14e:281; 35o:2655 | Alias auf tabelle.zeile-weg |
| k-tabellenlayout (14e) [NIE] | Löschen | Spalte löschen | tabelle.spalte-loeschen | A | 14e:282; 35o:2655 | |
| k-tabellenlayout (14e) [NIE] | Löschen | Tabelle löschen | tabelle.loeschen | A | 14e:283; 35o:2666 | |
| k-tabellenlayout (14e) [NIE] | Zellgrösse | Spalten gleich | tabelle.breiten | A | 14e:289; 35o:3138 | bei `<col>` Ablehnung TEXTE.spalten |
| k-tabellenlayout (14e) [NIE] | Zellgrösse | Tabelle teilen | tabelle.teilen | A | 14e:290; 35o:3139 | |
| k-tabellenlayout (14e) [NIE] | Daten | Aufsteigend | tabelle.sortieren-auf | A | 14e:296; 35o:3136 | |
| k-tabellenlayout (14e) [NIE] | Daten | Absteigend | tabelle.sortieren-ab | A | 14e:297; 35o:3137 | |
| k-lernpfad (14e) [NIE] | Baustein | Baustein einfügen | lp.baustein.einfuegen | A | 14e:310; 35o:2675 | `K().htmlDialog` (35k), Einfügen = ein Schritt |
| k-lernpfad (14e) [NIE] | Baustein | Duplizieren | lp.baustein.duplizieren | A | 14e:313; 35o:2654 | Alias auf objekt.duplizieren |
| k-lernpfad (14e) [NIE] | Baustein | Nach oben | lp.baustein.hoch | A | 14e:314; 35o:2654 | Alias auf objekt.hoch |
| k-lernpfad (14e) [NIE] | Baustein | Nach unten | lp.baustein.runter | A | 14e:315; 35o:2654 | |
| k-lernpfad (14e) [NIE] | Baustein | Löschen | lp.baustein.loeschen | A | 14e:318; 35o:2654 | Alias auf objekt.loeschen |
| k-lernpfad (14e) [NIE] | Seite | Neue Seite | lp.seite.neu | A | 14e:322; 35p-e-felder-lp.js:347 | |
| k-lernpfad (14e) [NIE] | Seite | Eigenschaften | lp.seite.eigenschaften | A | 14e:325; 35p-e:363 | |
| k-lernpfad (14e) [NIE] | Seite | Teile und Zonen | lp.zonen | A | 14e:326; 35p-e:374 | |
| k-ho-element (35o) [ja] | Bearbeiten | Duplizieren | objekt.duplizieren | A | 35o:4388; 2493 | SCHR |
| k-ho-element (35o) [ja] | Bearbeiten | Löschen | objekt.loeschen | A | 35o:4388; 2492 | |
| k-ho-element (35o) [ja] | Bearbeiten | Frei verschieben | objekt.frei | A | 35o:4388; 2505, 4484 | Schalter; jedes Loslassen = 1 Schritt (`ho-gezogen`) |
| k-ho-element (35o) [ja] | Bearbeiten | Nach oben | objekt.hoch | A | 35o:4389; 2494 | |
| k-ho-element (35o) [ja] | Bearbeiten | Nach unten | objekt.runter | A | 35o:4389; 2494 | |
| k-ho-element (35o) [ja] | Bearbeiten | In Zeile | objekt.anker-inline | A | 35o:4389; 2504 | |
| k-ho-element (35o) [ja] | Format | Hintergrund ▾ (Farbe) | objekt.hintergrund | A | 35o:4390; 2510-2511 | KLICK 4333 `oeffne` (Farbmenü) |
| k-ho-element (35o) [ja] | Format | Rahmen ▾ | objekt.rahmen | A | 35o:4390; 2508-2509 | |
| k-ho-element (35o) [ja] | Format | Breite (Zahlfeld) | ho-breite | A | 35o:4390; 4402-4409 | `B.zahl` → mitObjekten SCHR; liest nur px |
| k-ho-element (35o) [ja] | Format | Höhe (Zahlfeld) | ho-hoehe | A | 35o:4390; 4402-4409 | |
| k-ho-element (35o) [ja] | Format | Innen (Zahlfeld, Pt.) | ho-innen | A | 35o:4390; 4402-4409 | schreibt padding rundum |
| k-ho-element (35o) [ja] | Format | Aussen (Zahlfeld, Pt.) | ho-aussen | A | 35o:4390; 4402-4409 | schreibt margin rundum |
| k-ho-element (35o) [ja] | Anordnen | Vordergrund | objekt.vorn | A | 35o:4393; 2495 | Beschriftung kollidiert mit «Hintergrund» (Farbe) in Format (C11) |
| k-ho-element (35o) [ja] | Anordnen | Hintergrund | objekt.hinten | A | 35o:4393; 2495 | gleiche Beschriftung wie die Farbe in 4390 |
| k-ho-element (35o) [ja] | Anordnen | Ausrichten ▾ | ausrichten.zeigen | C | 35o:4393; 2502-2503; KLICK 4339 | Pfeil gezeichnet (`pfeil:true`), aber weder `t.menu` noch `t.oeffne`: Klick zentriert sofort, Menü Links/Mitte/Rechts nie sichtbar (C3) |
| k-ho-element (35o) [ja] | Anordnen | Gruppieren | objekt.gruppieren | A | 35o:4394; 2498 | grau ohne Mehrfachwahl |
| k-ho-element (35o) [ja] | Anordnen | Gruppe auflösen | objekt.gruppe-aufheben | A | 35o:4394; 2499 | |
| k-ho-element (35o) [ja] | Anordnen | Drehen ▾ | ausrichten.drehen90 | C | 35o:4394; 2500-2501; KLICK 4339 | wie Ausrichten: Pfeil ohne Menü, dreht sofort 90°; Spiegeln/Drehung zurücksetzen nur über Panel/Kontextmenü (C3) |
| k-ho-element (35o) [ja] | Kennzeichen | Kommentar | kommentar.neu | A | 35o:4395; 2587 | data-lw-kommentar oder HTML-Kommentar (Vorschlag) |
| k-ho-element (35o) [ja] | Kennzeichen | Sperren | objekt.sperren | C | 35o:4395; 2611 | nur Kennzeichen; keine Wirkung auf Löschen/Verschieben (C8) |
| k-ho-element (35o) [ja] | Kennzeichen | Nicht drucken | objekt.nicht-drucken | A | 35o:4395; 2690; 966 | wirkt über @media print-Regel in der Datei (data-lw-stil) |
| k-ho-element (35o) [ja] | Kennzeichen | Ebene | objekt.ebene | A | 35o:4396; 2613 | |
| k-ho-element (35o) [ja] | Kennzeichen | Fassung | fassung.setzen | A | 35o:4396; 2615 | wirkt in PDF/Vorführung (35o:1583-1584) |
| k-ho-element (35o) [ja] | Kennzeichen | Notiz | notiz.setzen | A | 35o:4396; 2616 | |
| k-ho-element (35o) [ja] | Tabelle | Zeile oben | tabelle.zeile-oben | A | 35o:4397; 2515-2519 | grau ohne Tabellenzelle («Zuerst in eine Tabellenzelle klicken.») |
| k-ho-element (35o) [ja] | Tabelle | Zeile unten | tabelle.zeile-unten | A | 35o:4397 | |
| k-ho-element (35o) [ja] | Tabelle | Zeile löschen | tabelle.zeile-weg | A | 35o:4397; 2515-2519 | |
| k-ho-element (35o) [ja] | Tabelle | Spalte links | tabelle.spalte-links | A | 35o:4398 | |
| k-ho-element (35o) [ja] | Tabelle | Spalte rechts | tabelle.spalte-rechts | A | 35o:4398 | |
| k-ho-element (35o) [ja] | Tabelle | Spalte löschen | tabelle.spalte-weg | A | 35o:4398 | |
| k-ho-element (35o) [ja] | Tabelle | Kopfzeile | tabelle.kopfzeile | A | 35o:4399; 2515-2519 | ohne Gedrückt-Zustand |
| k-ho-element (35o) [ja] | Tabelle | Beschriftung | tabelle.beschriftung | A | 35o:4399; 2520 | |
| k-ho-lernpfad (35p-e) [ja] | Seite | Neue Seite | lp.seite.neu | A | 35p-e:497; 347-362 | `O().aendere` |
| k-ho-lernpfad (35p-e) [ja] | Seite | Eigenschaften | lp.seite.eigenschaften | A | 35p-e:498; 363 | |
| k-ho-lernpfad (35p-e) [ja] | Seite | Teile und Zonen | lp.zonen | A | 35p-e:498; 374 | |
| k-ho-lernpfad (35p-e) [ja] | Symbole | Symbol ändern | symbol.aendern | A | 35p-e:499; 411 | |
| k-ho-lernpfad (35p-e) [ja] | Symbole | Symbolfarben | symbol.farbenNachfuehren | A | 35p-e:499; 429 | |
| k-ho-lernpfad (35p-e) [ja] | Schaubilder | Schaubild einfügen | schaubild.dossier | A | 35p-e:500; 462 | `B.einsetzen` |
| k-ho-lernpfad (35p-e) [ja] | Schaubilder | Schaubildfarben | schaubild.farbenNachfuehren | A | 35p-e:500; 445 | zeichnet alle Schaubilder neu |
| k-ho-kopffuss (35p-e) [ja] | Kopf und Fuss | Kopfzeile | kopffuss.bearbeiten | A | 35p-e:506; 35o:2813,2793-2808 | Dialog, `R.kopffuss` SCHR; `B.kfModus` wird schon vor dem Dialog gesetzt (35p-e:484-486) |
| k-ho-kopffuss (35p-e) [ja] | Kopf und Fuss | Fusszeile | fusszeile.bearbeiten | A | 35p-e:506; 35o:2814 | |
| k-ho-kopffuss (35p-e) [ja] | Kopf und Fuss | Seitenzahl | kopffuss.seitenzahl | A | 35p-e:506; 35o:2815-2821 | Menü Lage, schreibt über kfMit |
| k-ho-kopffuss (35p-e) [ja] | Schliessen | Schliessen | kopffuss.schliessen | A* | 35p-e:507; 488 | schliesst nur den Reiter, Toast «Kopf- und Fusszeile geschlossen.» |
| k-kopffuss (51) [NIE] | Seitenzahl | Seitenzahl ▾ | kopffuss.seitenzahl | A | 51-kopffuss.js:1080; 35o:2815 | |
| k-kopffuss (51) [NIE] | Seitenzahl | Format ▾ | kopffuss.zahlformat | A | 51:1082; 35o:2822 | Menü vom Werkzeug ruft `LW.fuehreAus('kopffuss.zahlformat',{format})` → BEF mit arg.format (35o:2823) ok |
| k-kopffuss (51) [NIE] | Seitenzahl | Feld ▾ | kopffuss.feld | C | 51:1083, 1074; 35o:2827 | Werkzeug-Menü ruft `kopffuss.feld {ph}`, BEF ignoriert ph und setzt immer `<span data-lw-seitenzahl>` (Titel/Kapitel/Datum/Anzahl fehlen) |
| k-kopffuss (51) [NIE] | Optionen | Erste Seite anders (Haken) | kopffuss.erste-anders | A | 51:1089; 35o:2830 | `gedrueckt` in BEF vorhanden |
| k-kopffuss (51) [NIE] | Optionen | Gerade und ungerade anders (Haken) | kopffuss.gerade-anders | A | 51:1090; 35o:2831 | |
| k-kopffuss (51) [NIE] | Position | Kopfzeile oben (Zahlfeld cm) | kf-abstand-kopf | A | 51:1095-1098; 35o:2832 | `schreibe` ruft `LW.fuehreAus('kopffuss.abstand',{teil,mm})` → BEF öffnet stattdessen Eingabedialog (arg ignoriert, 35o:2832) → Feld wirkt nie direkt (C12) |
| k-kopffuss (51) [NIE] | Position | Fusszeile unten (Zahlfeld cm) | kf-abstand-fuss | C | 51:1097-1098; 35o:2832 | wie oben (C12) |
| k-kopffuss (51) [NIE] | Einstellungen | Alle Einstellungen … | kopffuss.zeigen | A | 51:1109; 35o:2812 | |
| k-kopffuss (51) [NIE] | Schliessen | Schliessen | kopffuss.schliessen | A* | 51:1113; 35p-e:488 | |
| Präs. Start (14f) [NIE] | Folien | Neue Folie (geteilt) | seite.neu | A | 14f:450; 35o:2529-2532 | `R.neueSeite`; Pfeilmenü `menuNeueFolie` (14f:345-355) liest Werkzeug-Dokument: nur «Aktuelle Folie duplizieren» + «Titel- und Trennfolien …» |
| Präs. Start (14f) [NIE] | Folien | Layout ▾ | folien.layout (P3) | A | 14f:453; 35p-d-werkzeug.js:476 | Menü 14f:356-371 leer bis auf «Layout-Übersicht …» (Werkzeug-Dokument null); Dialog schreibt, SCHR |
| Präs. Start (14f) [NIE] | Folien | Zurücksetzen | folien.layout-zuruecksetzen | A | 14f:454; 35p-d:477 | |
| Präs. Start (14f) [NIE] | Folien | Duplizieren | seite.duplizieren | A | 14f:455; 35o:2533-2536 | |
| Präs. Start (14f) [NIE] | Zeichnen und Anordnen | Textfeld | textrahmen.neu | A | 14f:463; 35o:2528 | `einsetzen` |
| Präs. Start (14f) [NIE] | Zeichnen und Anordnen | Anordnen ▾ | ausrichten.zeigen (P8) | C | 14f:464, 14f:372-387; 35o:2502-2503; KLICK 4334 | BEF hat eigenes `menu` (Links/Mitte/Rechts) und geht vor `t.menu`: das Anordnen-Menü von 14f (Ebene, Gruppieren, Drehen, Auswahlbereich) erscheint nie (C4) |
| Präs. Start (14f) [NIE] | Zeichnen und Anordnen | Rahmenstil | rahmen.gestalten | A | 14f:467; 35o:3380 | |
| Präs. Start (14f) [NIE] | Zeichnen und Anordnen | Auswahlbereich | auswahlbereich.zeigen | A* | 14f:468; 35p-g-anzeige.js:807 | Panel rechts, Umschalter |
| Präs. Start (14f) [NIE] | Bearbeiten | Suchen | suchen.oeffnen (W11) | A* | 14f:473; 35o:2490 | öffnet `LW.hoSuchen`; Ersetzen schreibt dort |
| Präs. Entwurf (14f) [NIE] | Designs | Katalog «Designs» | band:katalog:designs | A | 14f:487; 35p-a-master.js:707, 696-698 | schreibt Abschnitt «design» in die Datei SCHR; grau, wenn `LW.vorrat.designs` fehlt |
| Präs. Entwurf (14f) [NIE] | Designs | Vorlagen | vorlagenpaket.zeigen | A | 14f:488; 35p-a:739 | |
| Präs. Entwurf (14f) [NIE] | Varianten | Farben & Design | design.zeigen (P4) | A | 14f:491; 35p-a:704 | |
| Präs. Entwurf (14f) [NIE] | Varianten | Formatvorlagen | vorlagen.verwalten (W17) | A | 14f:492; 35p-k-formatvorlagen.js:344 | Dialog schreibt Stilregeln |
| Präs. Entwurf (14f) [NIE] | Varianten | Stilbereich | formatvorlagen.bereich | A* | 14f:493; 35o:3788 | Panel |
| Präs. Entwurf (14f) [NIE] | Anpassen | Layout ▾ | folien.layout (P3) | A | 14f:496; 35p-d:476 | wie Start |
| Präs. Entwurf (14f) [NIE] | Anpassen | Foliengrösse ▾ | folien.format (P1) | C | 14f:497, 14f:388-402 (menuFolienformat); 35o:4014; 00-kern.js:487 | Menü zeigt «Breitbild (16:9)» und «Standard (4:3)» und ruft `LW.folien.formatAendern` direkt; `LW.aendern` gibt bei `doc==null` still `false` zurück: keine Änderung, keine Meldung. Nur «Foliengrösse einrichten …» (→ BEF folien.format, schreibt SCHR) geht (C5) |
| Präs. Übergänge (14f) [NIE] | Vorschau | Vorschau | uebergang.vorschau | A* | 14f:506; 35o:2988 | startet die ganze Vorführung ab aktueller Seite (`schauStart`), keine gezielte Übergangsvorschau; prüft nicht, ob ein Übergang gesetzt ist |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Ohne | uebergang.art.keiner | A | 14f:512; 35o:2720 | entfernt data-lw-uebergang an der Seite; Haken-Zustand fehlt in BEF, Werkzeug-Zustand zeigt immer «Ohne» [vermutet] |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Überblenden | uebergang.art.ueberblenden | A | 14f:513; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Schieben | uebergang.art.schieben | A | 14f:514; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Wischen | uebergang.art.wischen | A | 14f:515; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Aufdecken | uebergang.art.aufdecken | A | 14f:518; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Teilen | uebergang.art.teilen | A | 14f:519; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Zoomen | uebergang.art.zoomen | A | 14f:520; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Schwarzblende | uebergang.art.schwarzblende | A | 14f:521; 35o:2720 | |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Effekt-Optionen ▾ | uebergang.richtung | C | 14f:525, 14f:403-409; 35o:2721; KLICK 4335 | `menuUebergangRichtung` liest `aktuelleFolie()` (Werkzeug, null) → zeigt immer den gesperrten Eintrag «Keine Richtungsoptionen für diesen Übergang»; die BEF-eigene Richtungsliste (35o:2721) kommt nie (C6) |
| Präs. Übergänge (14f) [NIE] | Übergang zu dieser Folie | Alle Optionen | uebergang.zeigen (P20) | A* | 14f:526; 35o:2755 | nur Liste der Seiten mit data-lw-uebergang, Klick wählt die Seite |
| Präs. Übergänge (14f) [NIE] | Anzeigedauer | Dauer ▾ | uebergang.dauer | C | 14f:531, 14f:410-417; 35o:2722 | Menüeinträge «0,3 s» … rufen `uebergang.dauer` mit Zahl; BEF ignoriert das Argument und öffnet noch einmal einen Eingabedialog (C6) |
| Präs. Übergänge (14f) [NIE] | Anzeigedauer | Automatisch weiter (Haken) | uebergang.auto-an | C | 14f:532; 35o:2723 | Klick öffnet Eingabedialog statt Umschalten; kein `gedrueckt` in BEF (C6) |
| Präs. Übergänge (14f) [NIE] | Anzeigedauer | Zeit wählen ▾ | uebergang.auto-an | C | 14f:533, 14f:418-427; 35o:2723 | wie oben: Menü «Nach 3/5/10 … Sekunden» wirkt nicht, Dialog kommt (C6) |
| Präs. Übergänge (14f) [NIE] | Anzeigedauer | Auf alle anwenden | uebergang.alle | A | 14f:536; 35o:2724 | schreibt data-lw-uebergang an alle Seiten, nur die Art (Richtung/Dauer/Auto werden nicht mitkopiert) [gelesen] |
| Präs. Animationen (14f) [NIE] | Vorschau | Vorschau | animation.vorschau | A* | 14f:545; 35o:2989 | startet die Vorführung ab aktueller Seite |
| Präs. Animationen (14f) [NIE] | Animation | Erscheinen | animation.effekt.erscheinen | A | 14f:551; 35o:2710-2712 | `mitObjektenStil`: setzt data-lw-animation und legt bei Bedarf einen Stilblock an (35o:967); Wahl wird nachgeführt |
| Präs. Animationen (14f) [NIE] | Animation | Einblenden | animation.effekt.einblenden | A | 14f:552; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Einfliegen | animation.effekt.einfliegen | A | 14f:553; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Zoomen | animation.effekt.zoomen | A | 14f:554; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Pulsieren | animation.effekt.pulsieren | A | 14f:557; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Vergrössern | animation.effekt.vergroessern | A | 14f:558; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Ausblenden | animation.effekt.ausblenden | A | 14f:559; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Hinausfliegen | animation.effekt.hinausfliegen | A | 14f:560; 35o:2711 | |
| Präs. Animationen (14f) [NIE] | Animation | Alle Effekte | animation.zeigen (P21) | A* | 14f:564; 35o:2754 | Liste der Elemente mit data-lw-animation |
| Präs. Animationen (14f) [NIE] | Erweiterte Animation | Ablauf zeigen | animation.zeigen | A* | 14f:567; 35o:2754 | gleiche Liste wie «Alle Effekte» |
| Präs. Animationen (14f) [NIE] | Erweiterte Animation | Start ▾ | animation.start-wahl | C | 14f:570, 14f:428-435; 35o:2715 | Menü «Bei Klick/Mit vorherigem/Nach vorherigem» ruft die BEF mit klick/mit/nach; BEF ignoriert das und öffnet ein zweites Menü «Beim Laden/0,5 s/1 s/2 s» (animation-delay). Die drei Werkzeug-Werte werden nie geschrieben (C6) |
| Präs. Animationen (14f) [NIE] | Erweiterte Animation | Entfernen | animation.entfernen | A | 14f:571; 35o:2714 | |
| Präs. Vorführen (14f) [NIE] | Starten | Vom Anfang | schau.start | A* | 14f:582; 35o:2979 | Vorführung als Overlay (SCH), Datei unverändert |
| Präs. Vorführen (14f) [NIE] | Starten | Ab dieser Folie | schau.start-aktuell | A* | 14f:583; 35o:2980 | |
| Präs. Vorführen (14f) [NIE] | Starten | Referenten-Ansicht | referent.zeigen (P18) | A* | 14f:584; 35o:2990 | |
| Präs. Vorführen (14f) [NIE] | Einrichten | Einrichten … | schau.zeigen (P17) | A* | 14f:587; 35o:2982-2986 | Menü (Anfang, ab Seite, Referent, Beamer, Fassungen) |
| Präs. Vorführen (14f) [NIE] | Einrichten | Mit Stift vorführen | zeichnen.zeigen (P22) | A* | 14f:588; 35o:4136 | Striche bleiben nur auf Wunsch («Zeichnungen behalten?», 35o:4127-4134 → schreibt SVG, SCHR, Rückgängig nimmt weg) |
| Präs. Vorführen (14f) [NIE] | Aufzeichnen | Aufzeichnen (geteilt) | aufnahme.zeigen (P23) | A | 14f:592; 35p-c-vorfuehrung.js:446; 425-430 | «In die HTML einbetten» = `B.schreibe` (SCHR); Pfeilmenü → aufnahme.zeigen / aufnahme.video (A*, 35p-c:517) |
| Präs. Ansicht (14f) [NIE] | Präsentationsansichten | Folien sortieren | seiten.sortieren (P6) | A | 14f:605; 35p-e:322 | schreibt Reihenfolge, SCHR; alter GRUND (35o:4248) überholt (35o:4291) |
| Präs. Ansicht (14f) [NIE] | Präsentationsansichten | Notizen | notizen.zeigen (P19) | A* | 14f:606; 35o:2751 | Liste data-lw-notiz |
| Präs. Ansicht (14f) [NIE] | Präsentationsansichten | PDF-Werkstatt | pdfwerkstatt.zeigen | A* | 14f:607; 35o:4299 (DURCH); 43-pdfwerkstatt.js:426 | läuft unverändert im Werkzeug (fremde PDFs), nicht auf dem Original |
| Präs. Ansicht (14f) [NIE] | Masteransichten | Folienmaster | master.zeigen (P2) | A* | 14f:610; 35p-a:658 | Dialog «Musteransicht»; alter GRUND (35o:4274) überholt |
| Präs. Ansicht (14f) [NIE] | Masteransichten | Handzettel | handzettel.zeigen (P24) | A* | 14f:611; 35o:3058 | PDF-Ausgabe, Datei unverändert |
| Präs. Ansicht (14f) [NIE] | Anzeigen | Lineal (Haken) | lineal.zeigen | A* | 14f:616; 35p-g:729 | |
| Präs. Ansicht (14f) [NIE] | Anzeigen | Gliederung (Haken) | navigation.zeigen (W24) | A* | 14f:617; 35p-g:806 | |
| Präs. Ansicht (14f) [NIE] | Anzeigen | Intelligente Führungslinien (Haken) | objekt.einrasten | A* | 14f:618; 35p-b:845 | |
| Präs. Ansicht (14f) [NIE] | Anzeigen | Auswahl | auswahlbereich.zeigen | A* | 14f:621; 35p-g:807 | |
| Präs. Ansicht (14f) [NIE] | Zoom | Zoom 100 % | zoom.100 | A* | 14f:624; 35o:2623 | |
| Präs. Ansicht (14f) [NIE] | Zoom | An Fenster anpassen | zoom.einpassen | A* | 14f:625; 35o:2624 | |

Nicht einzeln aufgeführt, weil dieselben Gruppen auch im Dokument-Reiter stehen und dort von der jeweiligen Reiter-Prüfung abgedeckt werden: Präsentation «Start» = `DOK[0].gruppen[0..2]` (Zwischenablage, Schriftart, Absatz; 14f:449,456,457), Präsentation «Einfügen» = `LW.bandEinfuegenGruppen({pr:true})` (14f:480; zusätzlich dort «Sprungknopf», 14c:400), Präsentation «Überprüfen» = `DOK[5]` (14f:600). Auch sie erscheinen im Original nie als Präsentationsreiter.

## 2. C-Verdacht (mit Begründung)

C1. **Alle 7 Präsentationsreiter sind im Original-Modus unsichtbar, und die Übergangs-/Animations-Befehle haben keinen anderen Zugang.** 14d-band-zeichner.js:23,59-61 wählt `praesentation` nur bei `doc.art==='praesentation'`; im Original ist `LW.zustand.doc` null (35m-ho-ausgabe.js:20; 16-rahmen.js:295). Auch modell-folien.html bekommt deshalb Dokumentreiter. Die in 35o gebauten Befehle (uebergang.art.* 35o:2720, uebergang.richtung/dauer/auto-an/alle 35o:2721-2724, animation.effekt.* 35o:2711, animation.entfernen/start-wahl 35o:2714-2715, schau.* 35o:2979-2990) haben keinen sichtbaren Knopf. Strg+K hilft nicht: 18-befehlsfeld.js:137 überspringt `versteckt`-Befehle (alle uebergang.art.*, uebergang.richtung/dauer/auto/alle, animation.effekt.* sind `versteckt:true`, 14f:89-326) und Befehle, deren Funktionsnummer auf sie zeigt (uebergang.zeigen P20, animation.zeigen P21). Ob ein anderer Weg (Panel «Seiten» 35p-i-panels.js:254) sie anbietet: dort keine Treffer für uebergang/animation [gelesen]. Keine Meldung für Nutzer, die Folien bearbeiten wollen.

C2. **Die Werkzeug-Kontextreiter k-objekt, k-bild, k-tabellenentwurf, k-tabellenlayout, k-lernpfad werden im Original nie gezeichnet** (14e:46-52 `!z.doc` → `basis=[]`; 35o:4379 fügt nur 'ho-element' an; `hoTabelle` wird nirgends gelesen). Folge: Für ein gewähltes Bild zeigt das Band nur «Element» (Bild-Knöpfe Ersetzen, Alternativtext, Zuschneiden, Originalmass, Drehen, Beschriftung fehlen im Band); für Tabellen fehlen Tabellenstil, Ampel, Zellen verbinden/teilen, Spalten gleich, Tabelle teilen, Sortieren, Tabelle löschen im Band (35o:4397-4399 hat nur Zeilen/Spalten, Kopfzeile, Beschriftung). Diese Funktionen gibt es nur im rechten Panel (35p-i-panels.js:225-243) und im Rechtsklick-Menü (35p-i-panels.js:70-83) [gelesen]. Lernpfad: lp.baustein.* haben im Original keinen Knopf (k-ho-lernpfad 35p-e:496-501 hat keine Baustein-Gruppe), nur Tasten (35p-i-panels.js:24-25).

C3. **Pfeil ohne Menü: «Ausrichten ▾» und «Drehen ▾» im Reiter Element (35o:4393-4394)** und «Ausrichten» in k-objekt/k-bild (14e:108,208). `K2(..., {pfeil:true})` setzt weder `menu` noch `oeffne`; KLICK (35o:4333-4339) führt dann `B.fuehre` direkt aus: Ausrichten zentriert sofort, Drehen dreht sofort 90° nach rechts. Die BEF-Menüs (35o:2501, 2503: Links/Mitte/Rechts, Links drehen, Spiegeln, Drehung zurücksetzen) sind nur über Panel/Kontextmenü erreichbar.

C4. **«Anordnen ▾» (Präsentation Start, 14f:464)**: `T({f:'P8', menu: menuAnordnen})`, aber KLICK 35o:4334 bevorzugt `b.menu` der BEF ausrichten.zeigen (35o:2503): es erscheint Links/Zentrieren/Rechts statt Ebene/Gruppieren/Drehen/Auswahlbereich (14f:372-387). (Latent, Reiter unsichtbar.)

C5. **Foliengrösse ▾ (14f:497)**: `menuFolienformat` (14f:388-402) ruft für «Breitbild (16:9)» und «Standard (4:3)» `LW.folien.formatAendern` (66-folien.js:372) → `LW.aendern` → `if (!doc) return false` (00-kern.js:487): nichts geschieht, keine Meldung. Der BEF folien.format (35o:4014) wird nur über «Foliengrösse einrichten …» erreicht. (Latent.)

C6. **Menüs der Präsentationsreiter lesen den Werkzeug-Zustand oder reichen Argumente an BEF, die sie ignorieren** (14f:403-435 gegen 35o:2715, 2721-2723): Effekt-Optionen zeigt immer «Keine Richtungsoptionen»; Dauer-/Zeit-Einträge und «Automatisch weiter» öffnen einen Eingabedialog statt zu setzen; «Start ▾» öffnet ein zweites Menü, die Werte klick/mit/nach (Werkzeug) existieren im Original nicht (dort nur animation-delay). Die Zustände (Haken, gedrückt) fehlen, weil die BEF kein `gedrueckt` haben (uebergang.art.*, uebergang.auto-an). (Latent.)

C7. **«Links drehen» dreht nach rechts** (14e:182): `alias('bild.drehen','ausrichten.drehen90',90)` (35o:2651) legt das Argument fest (35o:2646 `arg!==undefined?arg:a`); `{richtung:'links'}` kommt nie an. (Latent, Reiter unsichtbar; das Panel nutzt ausrichten.drehen90 'links' direkt, 35p-i-panels.js:243, und geht.)

C8. **«Sperren» ohne Wirkung** (objekt.sperren 35o:2611; Knöpfe 14e:142, 35o:4395): setzt nur `data-lw-gesperrt`; in 35c/35d/35p-b gibt es keine Prüfung, objekt.loeschen/objekt.frei/Ziehen ignorieren es (35o:2492, 2505). Nur Anzeige im Auswahlbereich (35p-i-panels.js:275, 35p-g:144) [gelesen: kein Auswerter gefunden; vermutet: nicht an anderer Stelle, ausserhalb von 35*]. Die Beschriftung «Sperren» verspricht Schutz.

C9. **«Überschriftenzeile»/«Kopfzeile» ohne Zustand** (tabelle.kopfzeile 35o:2515-2519, Haken 14e:237): BEF ohne `gedrueckt`, 14e liest `kopfzeileAn` aus dem Werkzeug-Block: Haken zeigt nie «an». Im Element-Reiter ist «Kopfzeile» (35o:4399) ein Knopf ohne Zustand.

C10. **«Bildwerkzeuge» (14e:224)** ist Alias auf `bild.einfuegen` (35o:2673-2674): öffnet nur den Dateidialog zum Einfügen eines neuen Bildes, nicht «einfügen, ersetzen, zuschneiden, drehen» (Tipp). (Latent.)

C11. **Doppelte Beschriftung im Reiter Element**: «Hintergrund» heisst sowohl Füllfarbe (35o:4390) als auch «ganz nach hinten» (35o:4393). Nur durch Tooltip/Symbol unterscheidbar.

C12. **Zahlfelder «Kopfzeile oben»/«Fusszeile unten»** (k-kopffuss 51-kopffuss.js:1095-1098): `schreibe` ruft `kopffuss.abstand` mit `{teil,mm}`; die BEF (35o:2832) ignoriert das Argument und öffnet einen Eingabedialog. Dazu **«Feld ▾»** (51:1083): die BEF setzt immer die Seitenzahl, nie Titel/Kapitel/Datum (35o:2827). (Latent.)

C13. **Nebenbefunde (keine C-Zahl)**: (a) `fassung`-Menü (14-band.js:270-277) und Umbruch-Menü (13e-umfluss.js:342-361) lesen Werkzeug-Zustand: Häkchen/Titel stimmen im Original nicht. (b) `uebergang.vorschau`/`animation.vorschau` (35o:2988-2989) starten die ganze Vorführung statt der einen Wirkung und prüfen nicht, ob ein Übergang/eine Animation gesetzt ist. (c) `uebergang.alle` kopiert nur data-lw-uebergang (35o:2724), nicht Richtung/Dauer/Auto. (d) `kopffuss.bearbeiten`/`fusszeile.bearbeiten`/`kopffuss.zeigen` setzen `B.kfModus` und damit den Reiter «Kopf- und Fusszeile» schon vor dem Dialog, auch bei Abbrechen (35p-e:484-486). (e) Veraltete GRUND-Texte (35o:4242-4297, z. B. «Im Original nicht übertragbar» für rahmen.autofit-text, kette.*, folien.layout) stehen noch im Code, werden aber nie gezeigt, weil BEF vorgeht (35o:4302); sie sollten gelöscht werden, sonst widersprechen sie der Wirklichkeit.

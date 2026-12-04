# np-g (Cloud-Nachweis, Agent band): Block 16/17 Anzeige über dem Original

Stand: Zweig nacht/band, Cloud-Messung auf dem Stand nach Merge von nacht/gesamt d236bc7 (Commits db0354e, 87f07dc). Ports: Server 9851, Chrome 9861 (9701 war von einem fremden Dateiserver belegt, 9801 ebenfalls).
Skripte: skripte/t3g-cloud/ (lauf-stufen.js, lauf-id.js, lauf-ctrl8.js, Logs daneben). Testdateien: Kopien aus testdateien/ (sha lzk210-lernende ca062577…, zf-ls105 2e4783ee…). Downloads nur in den Arbeitsordner (Browser.setDownloadBehavior).

## Die 4 früher offenen Punkte, in der Cloud [gemessen]
1. Hilfslinie mit der Maus (lauf2n-s1.log): aus dem oberen Lineal auf 60 mm = 1 Schritt «Hilfslinie hinzufügen» (y:59.8); aus dem linken auf 30 mm = 1 Schritt (x:29.9); Mausverschiebung +20 mm = «Hilfslinie verschieben» (x:49.7); aufs Lineal gezogen = «Hilfslinie löschen»; gesperrt: Mauszug ändert den Verlauf nicht; 4x Rückgängig, Download-sha = Original.
2. Einzug am Lineal (lauf2n-s2.log): 3 Marken; linker Einzug margin-left:1cm (37.7953 px), Erstzeile text-indent 18.8976 px, rechts margin-right 18.8976 px, je 1 Schritt; 3x Rückgängig, Download = Original.
3. Einrasten (lauf2n-s3.log): an Hilfslinie 45 mm: links 44.98 mm; mit Alt frei: 45.78 mm; Raster 10 mm: 20.11 / 39.99 mm; je 1 Schritt; Rückgängig, Download = Original.
4. Navigation rollt (lauf2m-s4.log): zf-ls105, zugeklappte details; Eintrag 12 scrollTop 0 → 2282, Überschrift top 386 von 782, sichtbar; Eintrag 30 → 6174, sichtbar; Download = Original.
Alle vier laufen auch auf dem Stand vor dem Merge (erste Cloud-Läufe, gleiche Zahlen bis auf 10 px Scroll).

Messskript-Befund (kein Werkzeugfehler): Nach der ersten Änderung rutscht der Rahmen im gemischten Stand um 40 px nach unten (frVor y 196, frJetzt y 236, h 782 → 742); das alte Skript mass den Rahmen nur einmal, darum liefen S1 (Löschen), S2 und S3 ins Leere. Mit frischer Rahmenmessung vor jedem Mausschritt bestehen alle. Herkunft der 40 px (vermutlich Leiste von par-i/par-b) nicht untersucht.
Dateiauswahl: seit 35n öffnet «Datei übernehmen» mit showOpenFilePicker; die Skripte setzen LW.hoWeb.moeglich auf false (klassische Eingabe), sonst gibt es im Headless-Chrome keinen Dialog.

## Ctrl+8 (Zusatz der Leitung) [gemessen, lauf-c8.log]
par-i hatte das Kürzel schon (KZMAP c-8 → ansicht.absatzmarken, Rahmen und Werkzeug). Fehler gefunden: bei Fokus im Werkzeug schaltete Strg+8 zweimal (35p-i und der alte Listener in 60-absatzmarken.js) = nichts. Behoben in 87f07dc (`if (e.defaultPrevented) return;`). Messung (echte Tasten über CDP): Strg+8 im Rahmen = Marken an (478), Download = Original, 0 Schritte; nochmals = aus; Alt+Strg+8 tut nichts; Strg+8 im Werkzeug = an; ⌘8 (Meta) im Rahmen schaltet; nach Neuöffnen bleibt der Zustand (Gerät), Download = Original. Meine erste eigene Taste-8-Brücke in 35c/35d/35o habe ich wieder entfernt (doppelt).

## Tabelle ID × Beleg (lauf-id-voll.log, 16 von 16 ok, Stand 87f07dc) [gemessen]
Ablauf je ID: sha vor → Schritt → Wirkung → Download-sha nach → (Datei ändernd: 1x Rückgängig = sha vor, alles zurück = Original; Ansicht: ausschalten, Rückgängig, Download = Original) → heruntergeladene Datei neu geöffnet, Wirkung gemessen.
| ID | Wirkung nach Schritt | sha nach | Neu geöffnet | Zurück = Original |
|---|---|---|---|---|
| hilfslinie.neu | x:30, 1 Linie bei 113.39 px | dd7f7f1e ≠ Orig | 1 Linie 113.39 px | ja (1x = vor) |
| hilfslinie.setze | x:45, Linie 170.08 px | 49632e43 | gleich | ja |
| hilfslinie.loeschen | 1 von 2 bleibt (y:60) | d8a80bb3 | 1 Linie | ja |
| hilfslinien.loeschen | 0 Linien, Marker weg | ca062577 = Orig | 0 | ja |
| raster.einstellen | Raster 18.898 px (5 mm), 6 Seiten | 866f64fe | gleich | ja |
| grundlinie.einstellen | Grundlinie 18.667 px (14 pt) | d4dc0780 | gleich | ja |
| raster.zeigen | 6 Ebenen, 37.8 px | = Orig | 6 | aus: 0, Orig |
| grundlinie.zeigen | 6 Ebenen, 16 px | = Orig | 6 | aus: 0, Orig |
| lineal.zeigen | oben 1, links 1 | = Orig | 1/1 | aus: 0, Orig |
| ansicht.absatzmarken | 478 Marken (¶ 69, · 404, ↵ 4, ° 1) | = Orig | 478 | aus: 0, Orig |
| sprache.wellen | 64 Bereiche | = Orig | 64 | aus: 0, Orig |
| hilfslinien.zeigen | Linien aus: 0 (von 2) | 33ce0505 = vor | 0 | an: 2, Orig |
| hilfslinien.sperren | 2 gesperrt | = vor | 2 | 0, Orig |
| auswahlbereich.zeigen | 22 Zeilen | = Orig | 22 (nach erneutem Einschalten; Panel ist Sitzungszustand) | 0, Orig |
| navigation.zeigen | 38 Einträge (zf-ls105) | = Orig | 38 (wie oben) | 0, Orig |
| raster.ausrichten | Zug +23/+17 px → 20.11 / 39.99 mm | 907b643e | 20.11 / 39.99 mm | ja |

## Tests
- test-ho-*.js alle grün (27 Dateien, u. a. anzeige 68, band 674, bruecke 199, verbund 9504) [gemessen, nach Merge].
- alle-tests.sh einmal am Schluss: 116 von 118 Reihen grün, 2 rot:
  1. «bau» (pruefen.sh): Grundwert .bloecke 364 statt 363, Stellen 35p-d-werkzeug.js:131 und 35p-e-felder-lp.js:259 (nicht mein Modul, aus dem Merge; Grundwert nicht angefasst).
  2. «browser-ho (Dialog HTML-Datei)» Prüfung B «Dialog erscheint» rot unter Last; alleine zweimal wiederholt: GRÜN 24/24 (Lastflake).

## Nachtrag (Leitung): zwei mögliche Produktfehler untersucht [gemessen]
(a) «Neuöffnen hing endlos»: Kein Werkzeugfehler. Ursache: Nach einer echten Mausgeste (Zug) zeigt Chrome beim Neuladen (Page.navigate) den nativen beforeunload-Dialog («Seite verlassen?»); CDP wartet darauf, mein Skript beantwortete ihn nicht (Page.javascriptDialogOpening beobachtet: type beforeunload, Zeit bis Bestätigen: oeffne 8.9 s statt endlos). Ohne Mausgeste kommt kein Dialog (Hilfslinie per Befehl: navigate 47 ms). Im Werkzeug selbst hängt nichts: bei geänderter Datei «Schliessen» = 2.3 s, speichert vorher (O.schliessen ruft speichern()), kein Verlust; «Datei übernehmen» bei offener, geänderter Datei läuft durch (9.8 s inkl. Wartezeit, 0 Dialoge, Konsole leer; fügt das HTML als Dossier ein, 35p-d). Skript skripte/t3g-cloud/lauf-id.js bestätigt den Dialog jetzt selbst.
(b) 40 px: Ursache gemessen: Kopfzeile .lw-ho-kopf (35d-ho.css, flex-wrap) wird beim Wechsel des Stands «Unverändert» (78 px) → «Ungespeicherte Änderungen» (180 px) um 102 px breiter; der Knopf «Schliessen» bricht in eine zweite Zeile (Kopf 32 → 72 px), Band, Bühne und Rahmen rutschen um 40 px nach unten (Rahmen y 196 → 236, h 782 → 742), also auch der Text unter der Maus. Behebung (35d-ho.css): .lw-ho-stand feste Mindestbreite 190 px, Titel Basis 120 px (kürzt mit …). Gemessen danach bei 1600 px Breite: Diff der Layoutkästen vor/nach der ersten Änderung = leer, Rahmen bleibt y 196. Bei schmaleren Fenstern bricht die Zeile jetzt unabhängig vom Stand um, also ohne Sprung bei der ersten Änderung.

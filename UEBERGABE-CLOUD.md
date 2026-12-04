# Übergabe in die Cloud, 04.12.2026 (angelegt ca. 08:50, nachgeführt 11:30 UTC von der Leitung)

## Davids Ziel (wörtlich, 03.12., 18:44)
«ich möchte all diese html im lernpfadwerkzeug direkt und frei bearbeiten können … alles soll wie bei word direkt bearbeitetbar werden, alle funktionen im interface will ich nutzen können»
Umfang: ALLE Funktionen des Interfaces im Modus «Original bearbeiten», Objekte eingeschlossen, gespeichert in die Original-HTML, dazu PDF mit Feldern. Nie verkürzen. Was nach echtem Versuch nicht geht: mit Beleg melden, nie still abschalten.

## Fertig heisst
Gemischt UND ins Lernwerkzeug hochgeladen (Artifact fa05d02c-c2fe-4052-86e0-e2398e93e18d «Basic Skills Studio», Basis-Version 1796072939-3dff), sobald ALLES besteht:
Tests grün, alle 13 Dateien + ls105 nach Rückgängig per DOWNLOAD-sha bytegleich, Prüfer hat nachgerechnet. Dann ohne weitere Rückfrage mischen und hochladen.

## Regeln
Siehe REGELN-AGENTEN.md. Zusätzlich: jede Aussage [gemessen]/[gelesen]/[vermutet]; nie main oder html-original anfassen; nur unter nacht/… pushen, kein Force-Push; Davids Originale nie schreiben.

## Zweige auf GitHub (Präfix nacht/) – Stand 11:30 UTC
Dieselbe Tabelle steht in `STAND.md` (Abschnitt «Belegt») auf `nacht/gesamt`. Vorige Fassung dieser Datei (08:50): nacht/berichte 79359dd.
Stand 04.12.2026, 11:30 UTC, geführt von der Leitung (Cloud-Hauptsitzung). Abgeglichen mit `git fetch origin` um 11:26 UTC. Nachgeführt nach jedem Mischen.
Gemischt wird nur von der Leitung, in `nacht/gesamt`. Stand `nacht/gesamt`: **bc1d640** (3bad618 + Doku + PDF-Testfix).

### Laufend
| Zweig | Aufgabe | Wer | letzter Commit auf GitHub | in nacht/gesamt? |
|---|---|---|---|---|
| nacht/artb | Art b: Text aus Skripten bearbeitbar (Fett/Kursiv auf Skript-Text, A/B mehrfach, Moderationskarten, SVG-Text über Eingabe); Browser-Messung ls107 ganz, dann alle 13; modell-folien Folie 16 + Gesamt-Download-sha gegen 899e8849 | Opus A (Cloud-Sitzung, Entscheid David Variante 1: übernimmt ab 305a181/ef22f0c; mischt nicht) | b3bda0b (11:20) | nein (13 Commits). Probe-Merge der Leitung auf 3bad618: 2 Konflikte in 35c gelöst (svg + artb), Bau 0, pruefen 0, 31/31 test-ho grün [gemessen, Probe 43194d9, nicht gepusht]. Gemischt wird erst nach Browserbeleg. |
| nacht/pruef-b2 | **Neu ab 11:45 (eine Messung je Datei):** die Messung aller 14 Dateien gilt auf `nacht/probe-final` (Endstand gesamt+artb). Opus B misst nicht mehr dasselbe, sondern ist **unabhängiger Prüfer**: rechnet aus `vergleich/endmessung-final/*/` die Download-sha nach (gegen SHA256SUMS der Testdateien), prüft die Einteilung A/B/C je Knopf an den JSON und wiederholt Stichproben im Browser. Seine laufenden Schritte-3/4-Läufe (aus3) bleiben als Beleg, Schritt 7 fährt er nicht mehr für alle 14. | Opus B (Cloud-Sitzung) mit 3 Sonnet-Agenten | eb0d3be (11:20) | nein (12 Commits; Messzweig, enthält gesamt 3bad618 als Merge 4155292) |
| nacht/probe-final | Messstand der Endmessung: gesamt bc1d640 + artb b3bda0b (2 Konflikte nur STAND.md/Rundgang-Liste), Bau 0, pruefen 0, 31/31 test-ho [gemessen]; Endmessung je Datei 1 Sonnet-Agent, Welle 1 (11:39): ls105, ls208, ls208-loesungen, lernbegleiter-ls107, modell-folien, modell, modell-original; Welle 2 (11:44 gestartet, 11:50 pausiert wegen Last 45; startet versetzt neu, sobald ≤ 3 Läufe und load1 < 8): lzk210-lernende, lzk210-planung, lzk216-lernende, lzk216-planung, wissen-ls206, zf-ls105, zf-ls204-lp. Ergebnisse alle 10 Min. und nach jeder Datei nach `vergleich/endmessung-final/<datei>/` (BERICHT.md, JSON, Downloads, SHA256SUMS-downloads.txt) (Ergebnis scratchpad/em-final/<datei>/BERICHT.md, Gruppen A wirkt / B Dialog-Meldung / C nichts ohne Grund) | Leitung + 14 Sonnet-Agenten | 92a28de (11:38), Ergebnisse ab f407cc2 | nein (Messzweig) |
| nacht/svg (wieder offen) | 42 SVG-<title> in ls107: «nicht baubar» war David nie vorgelegt → wieder offen. Herkunft [gelesen]: Template Zeile 526 aus `u.titel` im JSON `#daten` (Z. 394) + `STATUS_WORT` (Z. 402) – Daten im Skript wie modell-folien; gebaut wird im Zweig nacht/timer | Sonnet-Agent «timer» | ac6814a (fertiger Teil in gesamt) | Text in Grafiken ja; title-Teil offen |
| nacht/timer | Entscheid David 1: berechnete Texte über ihre Skriptdaten bearbeitbar – modell-folien «12:00» ↔ `"timer": 12`; ls107 42 SVG-<title> ↔ `u.titel`/`STATUS_WORT` | Sonnet-Agent «timer» | Basis 92a28de | nein |
| nacht/skriptfett | Entscheid David 2: Fett/Kursiv auf Skript-Text ls107 nicht ablehnen – ganzes Element über Stil, einzelne Wörter: Skript an der Stelle auf HTML umstellen, Rückgängig byte-gleich | Sonnet-Agent «skriptfett» | Basis 92a28de | nein |
| nacht/fettwort | Entscheid David 3: Fett ohne Markierung wie Word – Schreibmarke im Wort → Wort; ganzes Element → alles, ohne Rückfrage | Sonnet-Agent «fettwort» | Basis 92a28de | nein |
| nacht/endmessung | Messwerkzeug: Schritt-7-Hänger (Seriendruck-Dialog mit Eingabe, Vorführung «Lernende» blieben offen; evalJs wartete bis 600 s) | Leitung | **b674bd4** (11:3x): Hänger behoben, Test lzk210-lernende auf gesamt 3bad618: 41 Gruppen, 29 ändern die Datei, 29 × zurück, sha = Original [gemessen] | nein (Werkzeugzweig, wird nicht in gesamt gemischt) |

### Fertig, Belegung aufgehoben (alle in nacht/gesamt enthalten [gemessen: git merge-base --is-ancestor])
| Zweig | Aufgabe | Agent | letzter Commit |
|---|---|---|---|
| nacht/wort | Befunde «nur dieses Wort» / Fett: Messfehler (Enter teilt Absatz; Link-Navigation), Werkzeug unverändert; Patch fürs Messwerkzeug | Sonnet-Agent «wort» | 30b25d0 |
| nacht/svg | Text in Grafiken (ls105 70/70, wissen-ls206 19/19, zf-ls204-lp 52/52), Textmarker, «Beschreibung …». **Nicht fertig:** 42 title in ls107 wieder offen (siehe oben, nacht/timer) | Sonnet-Agent «svg» | ac6814a |
| nacht/par-h | 16 Lücken; Download direkt nach Einfügen wartet auf Umbruch (O.ruhig); «Speicher voll» war veralteter Aufbau | Sonnet-Agent «par-h» | 1d54cd1 |
| nacht/band | Band im Original, Kopfzeile ohne 40-px-Sprung, Ctrl+8 | Agent «band» | 62bed65 |
| nacht/par-i | Panels, Kontextmenü, Tasten, Anordnen auf svg | Agent «par-i» | ac5d907 |
| nacht/par-a … par-f, par-j, par-k, par-k2 | siehe Berichte vergleich/np-*.md | Agenten der Nacht, par-k2 Opus A | df32737, 2aa66dc, 43abf07, 52dbf2d, b0785a3, ff0a1fd, 7204fbd, 2dc3dd0, ab4df9e |
| nacht/pruef-b | Speicher-Prüfung | Opus B | 87e3785 |
| nacht/ablage, ho, pdf, speichern, par, messung | Grundlagen | – | ed94496, b4eefde, 260a87b, ab94435, 55c95d2, 3d49718 |
| nacht/testdateien | 15 Testdatei-Kopien + SHA256SUMS (nur Daten, wird nicht gemischt) | – | 12172af |
| nacht/berichte | Berichte der Leitung (wird nicht in gesamt gemischt) | Leitung | siehe GitHub |

### Offen zum Ziel (wer)
1. **ls107 Skript-Text:** Probe der Leitung (gesamt+artb): 77 Stellen, 38 geprüft (Grenze `--skript-max 40` des Messwerkzeugs), 5 bearbeitbar, 33 abgelehnt, davon 24 ohne jede Meldung [gemessen]. Alle 77 messen und die 24 klären/bauen – **Opus A**.
2. **Fett/Kursiv auf Skript-Text in ls107:** Werkzeug lehnt ab mit Grund «Skript setzt Text als reinen Text ein, `<b>` stünde als Zeichen» [gemessen]. Belege in den übrigen Dateien fehlen – **Opus A**; Grund liegt David vor.
3. **modell-folien:** Folie 16 nicht geklopft (Zeitlimit 3600 s), Gesamt-Download-sha fehlt – **Opus A**, Zeitlimit jetzt 14400 s.
4. **Messwerkzeug Schritt 7:** Hänger behoben in nacht/endmessung b674bd4 (Leitung, gemessen an lzk210); jetzt Schritt 7 für alle 14 – **Opus B**.
5. **artb in gesamt mischen** nach Browserbeleg – **Leitung**.
6. **test-ho-pdf** schwankte: Ursache gefunden (Marker-PDF-Name <id>m.pdf, zufällige id endet auf «m» → 1 von 36), behoben in bc1d640, 60× grün [gemessen] – erledigt.
7. **alle-tests.sh auf dem Endstand** (zuletzt 119/120 auf 6dde762, test-kern unter Last) – **Leitung**.
8. **Volle Endmessung** über alle 14 auf dem Endstand, Grund je Bandgruppe ohne Wirkung – **Opus B + Leitung**; **unabhängiger Prüfer** rechnet sha nach; dann **Upload** Artifact fa05d02c – **Leitung**.
9. **Inventar im Browser** auf gesamt 3bad618: 477 IDs, 458 aktiv, 19 durch, 0 noch nicht gebaut, 0 Konsolenfehler [gemessen, Leitung] – nach jedem Mischen wiederholen.

### Regel David (11:50)
Nichts gilt als fertig, solange darin ein «nicht baubar / abgelehnt / bleibt so» steht, über das David nicht entschieden hat. Vor dem Hochladen liefert die Endmessung je Funktion × Datei A wirkt / B Dialog / C mit Davids Entscheid; der Prüfer kontrolliert diese Liste.

### Entscheide David (11:50)
1. «12:00»: nicht ablehnen, `"timer"` ändern → nacht/timer.
2. Fett/Kursiv auf Skript-Text ls107: nicht ablehnen, ganzes Element über Stil, Wörter über Skriptanpassung, Rückgängig byte-gleich → nacht/skriptfett.
3. Fett ohne Markierung wie Word → nacht/fettwort.

### Entscheide für David (offen)
- Import desselben Inhalts zweimal: fragen «vorhandenen öffnen / neu anlegen»? Meldung «voll» auch bei anderen IndexedDB-Fehlern ungenau.
- SVG-Grösse in pt oder relativen Stufen (Band rechnet pt; Faktor 1.15).
- weitere: Liste in `vergleich/cloud-leitung/LEITUNG-PLAN.md`.

### In der Cloud nicht prüfbar
Acrobat/Vorschau, Mac-App, echter Dateidialog, Mikrofon, echter Druckdialog.


## Reihenfolge danach
1. Schritt-7-Fix im Messwerkzeug pushen (Leitung), Opus B fährt Schritt 7 für alle 14.
2. artb nach Browserbeleg in nacht/gesamt mischen (Leitung), Browser-Zählung wiederholen.
3. alle-tests.sh auf dem Endstand (Leitung).
4. Volle Endmessung über alle 14 auf dem Endstand, unabhängiger Prüfer rechnet nach.
5. Hochladen ohne Rückfrage, sobald ALLES besteht.

## Offen bei David
- ~/Downloads/dashboard.html (08:26, «Übersicht Zusammenfassungen BKU1») — Herkunft offen, nichts löschen.
- build_lernpfad.py-Patch (nacht/gesamt/warnung/lernpfad-v2.diff) — Anwenden auf Davids Gerüst entscheidet David.

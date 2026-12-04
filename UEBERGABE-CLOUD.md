# Übergabe in die Cloud, 04.12.2026 (angelegt ca. 08:50, nachgeführt 11:30 UTC von der Leitung)

## Davids Ziel (wörtlich, 03.12., 18:44)
«ich möchte all diese html im lernpfadwerkzeug direkt und frei bearbeiten können … alles soll wie bei word direkt bearbeitetbar werden, alle funktionen im interface will ich nutzen können»
Umfang: ALLE Funktionen des Interfaces im Modus «Original bearbeiten», Objekte eingeschlossen, gespeichert in die Original-HTML, dazu PDF mit Feldern. Nie verkürzen. Was nach echtem Versuch nicht geht: mit Beleg melden, nie still abschalten.

## Fertig heisst
Gemischt UND ins Lernwerkzeug hochgeladen (Artifact fa05d02c-c2fe-4052-86e0-e2398e93e18d «Basic Skills Studio», Basis-Version 1796072939-3dff), sobald ALLES besteht:
Tests grün, alle 13 Dateien + ls105 nach Rückgängig per DOWNLOAD-sha bytegleich, Prüfer hat nachgerechnet. Dann ohne weitere Rückfrage mischen und hochladen.

## Regeln
Siehe REGELN-AGENTEN.md. Zusätzlich: jede Aussage [gemessen]/[gelesen]/[vermutet]; nie main oder html-original anfassen; nur unter nacht/… pushen, kein Force-Push; Davids Originale nie schreiben.

## Zweige auf GitHub (Präfix nacht/) – Stand 12:50 UTC
Dieselbe Tabelle steht in `STAND.md` (Abschnitt «Belegt») auf `nacht/gesamt`.
Stand 04.12.2026, 12:50 UTC, geführt von der Leitung (Cloud-Hauptsitzung), abgeglichen mit `git ls-remote origin` um 12:37 UTC. Nachgeführt nach jedem Mischen.
Gemischt wird nur von der Leitung, in `nacht/gesamt`. Stand `nacht/gesamt`: **bc1d640** (Code). Bauzweige werden erst gemischt, wenn die Endmessung auf 92a28de durch ist (Messstand bleibt während der Läufe gleich); danach Nachmessung der betroffenen Knöpfe (David 13:33 Punkt 4).
Last-Regel (David): Last ≤ 4 Kerne. Seit 12:45 startet die Leitung alle Messläufe aus einer Warteschlange (`scratchpad/em-schlange.sh`): höchstens 2 zugleich, Start nur bei load1 < 4. Bau-Agenten starten Chrome nur bei load1 < 4.
Bauzweige werden alle 30 Min. auf GitHub gepusht (`scratchpad/push-bau.sh`, Leitung).

### Mac (ab 12:50, Zustimmung David, über den Prüfer)
Der Mac (18 Kerne) übernimmt rechenintensive Arbeit auf eigenen Zweigen `nacht/mac-*`; gemischt wird nur von der Leitung.
- `nacht/mac-endmessung`: Endmessung auf Messstand 92a28de (index sha 3a79b676) für lzk210-lernende, lzk210-planung, lzk216-lernende, lzk216-planung, wissen-ls206, zf-ls105, zf-ls204-lp, ls208-loesungen, modell-folien. Cloud-Warteschlange und die lokalen Mess-Agenten dieser Dateien sind gestoppt (12:49); Teilstände in scratchpad/em-final-abgebrochen/. Lokal fertig blieb nur modell-folien Lauf 2 (Schritt 7 vollständig, nicht ausgewertet) als Zusatzbeleg.
- `nacht/mac-beleg-skriptfett`: Browserbeleg skriptfett an ls107 (Regel 5).
- Belege nach Regel 5 für timer, kopffuss, cknoepfe, ls107b: Mac, sobald die Leitung den Stand meldet; die Cloud-Agenten bauen Code und Tests.
- `nacht/mac-pdf105`: ls105 «kein PDF entstanden» (Auftrag 1 von pdf107 entfällt).
- `nacht/mac-modell-skript`: modell/modell-original 304 stille Ablehnungen in Schritt 8.

### Nachtrag 13:05 UTC (Leitung)
- **PDF:** Messfehler im Messwerkzeug Schritt 9 (Abbruch beim Fortschritts-Toast, Zwischen-PDF gezählt), behoben nacht/endmessung f627e80. ls107: 66 Seiten, 239 Felder [Leitung gemessen]; ls105: 115 Seiten, 456 Felder [Mac, nacht/mac-pdf105 5cdab27; Prüfer B ebenso]. **D8 erledigt**: alle Reiter werden gedruckt, alle 239 Felder im PDF; kein offener Entscheid mehr. Kein Code-Bau nötig.
- **Messwerkzeug Schritt 7 (Prüfer B, pruef-b2 ca15253):** nimmt Änderungen zwischen Gruppen nicht zurück → C/Ablehnungen teils nicht wiederholbar; gleicher Toast-Text zählt nicht (zoom.einpassen); Fokus ins Suchfeld zählt nicht (W11). Fix baut nacht/ohneversuch; danach Schritt 7 für alle 14 Dateien neu (Mac).
- **timer fertig** (3ab0885, Leitung: Bau 0, pruefen 0, test-ho-erzeugt 112 grün): enthält die 42 SVG-Titel ls107 → nacht/mac-titel entfällt, Mac belegt nur.
- **Mac baut mit** (David «B»): nacht/mac-cknoepfe (parallel zu Cloud nacht/cknoepfe), nacht/mac-modell-skript. Gemischt wird, was zuerst den Beleg nach Regel 5 hat.
- **Opus A:** modell-folien Folie 16 + Skript-Text (Schritt 8) der 11 Dateien ausser ls107, modell, modell-original.
- **Opus B:** prüft auch nacht/mac-*.

### Nachtrag 13:15 UTC (Leitung)
- Fertig gebaut, Beleg nach Regel 5 auf dem Mac: timer 3ab0885 (nacht/mac-beleg-timer), kopffuss c483a91 (nacht/mac-beleg-kopffuss), skriptfett 37cfcf0 (nacht/mac-beleg-skriptfett), cknoepfe ffde784 (nacht/mac-beleg-cknoepfe, inkl. stilsuche.zeigen ls105). Leitung nachgeprüft: je Bau 0, pruefen 0, test-ho grün (ohne Chrome-Tests).
- Messwerkzeug neu: nacht/endmessung 64ddd3f (= ohneversuch 2e629c5). Schritt 7 auf dem Mac: Probe ls208, dann 14 Dateien → nacht/mac-schritt7.
- Probe-Mischung (Leitung, nicht gepusht): fettwort, skriptfett, kopffuss, cknoepfe, ls107b ohne Konflikt; **timer kollidiert mit skriptfett** in 35q `skanne()` und test-ho-erzeugt.js → Agent ls107b mischt timer in nacht/ls107b und löst beide Funktionen zusammen.
- Offene Fragen an David: Kopf-/Fusszeile auf 5 Webseiten-Dateien; fester SVG-<title>; HTML-title-Attribut ls107 Z. 1146; Komma bei Minuten; Liste `navliste` in ls107 nicht aufheben.

### Laufend
| Zweig | Aufgabe | Wer | letzter Commit auf GitHub | in nacht/gesamt? |
|---|---|---|---|---|
| nacht/probe-final | Messstand 92a28de (gesamt bc1d640 + artb b3bda0b). Endmessung je Datei, Ergebnisse unter `vergleich/endmessung-final/<datei>/`. Fertig und von der Leitung aus der JSON nachgerechnet: ls208, lernbegleiter-ls107, ls105, modell, modell-original (Tabelle unten). Läuft: ls208-loesungen, modell-folien (Auswertung), Welle 2 in der Warteschlange: lzk216-planung (läuft), zf-ls204-lp, wissen-ls206, lzk216-lernende, lzk210-lernende, lzk210-planung, zf-ls105 | Leitung + je Datei 1 Sonnet-Agent | 32bb11e | nein (Messzweig) |
| nacht/endmessung | Messwerkzeug: Hänger Schritt 7 (b674bd4); neu 10b16cd: abgelehnte Skript-Stellen mit Text und Meldung in die JSON (`abgelehntListe`), gilt ab den Läufen der Warteschlange nach 12:45 | Leitung | 10b16cd | nein (Werkzeugzweig) |
| nacht/timer | Entscheid David 1: berechnete Texte über Skriptdaten (modell-folien «12:00» ↔ `"timer": 12`, belegt 12:00→15:00, Download-sha, Rückgängig = Original [vom Agenten gemessen]); ls107 42 SVG-<title> ↔ `u.titel`/`STATUS_WORT` | Sonnet-Agent «timer» (läuft) | ed07d7b | nein |
| nacht/skriptfett | Entscheid David 2: Fett/Kursiv auf Skript-Text ls107; 30 Unit-Tests grün [Leitung gemessen]; **Browserbeleg nach Regel 5 fehlt noch** (Last) → nicht fertig | Sonnet-Agent «skriptfett» (fertig gemeldet ohne Browserbeleg); Browserbeleg übernimmt «ls107b» | 37cfcf0 | nein |
| nacht/fettwort | Entscheid David 3: Fett ohne Markierung wie Word; test-ho-wort 40 grün; Belege ls105/ls208/ls107 (Wort, Absatz/Seite → alles, zwischen Wörtern → nichts; Rückgängig = Original) [Leitung nachgeprüft] | Sonnet-Agent «fettwort» (fertig) | 800aefc | nein (wird nach der Endmessung gemischt) |
| nacht/ls107b | ls107 Skript-Text: 57 stille Ablehnungen (Schritt 8) und die Ablehnung «Dieser Text kommt vom Skript … lässt sich hier nicht ändern» bei 8 Knöpfen bauen; Browserbeleg skriptfett | Sonnet-Agent «ls107b» (ab 12:45) | Basis 37cfcf0 | nein |
| nacht/kopffuss | David 13:33 Punkt 2: W22 Kopf-/Fusszeile lehnt bei dateieigenen CSS-Zählern ab («… darum hier nicht», ls105, ls208) → die Zähler der Datei nutzen statt überschreiben; ebenso TEXTE.lage | Sonnet-Agent «kopffuss» (ab 12:45) | Basis 92a28de | nein |
| nacht/cknoepfe | David 13:33 Punkt 3: C-Knöpfe bauen bzw. Messlücke belegen: W11 Suchen, Bilder (einfuegen.panel), W14 Vergleichen, zoom.einpassen; dazu text.format-weg (ls105 C; modell falsche Meldung «keinen head- und keinen body-Teil»), stilsuche.zeigen, ls107 liste.nummer/absatz.abschnitt/absatz.zusammenhalten | Sonnet-Agent «cknoepfe» (ab 12:45) | Basis 92a28de | nein |
| nacht/pdf107 | ls107 PDF: 66 Seiten, 0 Felder; 239 Felder in versteckten Reitern (D8) – **wartet auf Entscheid David** | Leitung | Basis 92a28de | nein |
| nacht/artb | Art b (Opus A): in probe-final enthalten (b3bda0b); spätere Commits bis 79b0726 | Opus A (Cloud-Sitzung) | 79b0726 | nein (b3bda0b im Messstand) |
| nacht/pruef-b2 | Unabhängiger Prüfer: sha nachrechnen, A/B/C an den JSON prüfen, Stichproben im Browser, Liste «Entscheid David vorhanden?» | Opus B (Cloud-Sitzung) | eb8dcb3 | nein (Prüfzweig) |
| nacht/svg (wieder offen) | Text in Grafiken fertig (in gesamt); die 42 title in ls107 baut nacht/timer | – | ac6814a | ja (fertiger Teil) |

### Endmessung, nachgerechnet von der Leitung (`node scratchpad/abc.js <json>`, A = Datei geändert, B = Dialog/Menü oder Meldung, C = nichts)
| Datei | A | B Dialog | B Meldung | C | Gruppen ohne Versuch | Rückgängig-sha = Original | Schritt 8 Skript-Stellen | PDF |
|---|---|---|---|---|---|---|---|---|
| ls208 | 28 | 10 | 13 | 4 (W11, einfuegen.panel, W14, zoom.einpassen) | 1 | ja b80539fe | 0 | 37 S., 72 Felder |
| lernbegleiter-ls107 | 17 | 9 | 21 | 6 (liste.nummer, W11, einfuegen.panel, absatz.abschnitt, absatz.zusammenhalten, W14) | 8 | ja 0405c26f | 77: 10 bearbeitbar, 66 abgelehnt (57 ohne Meldung), 1 nicht erreichbar | 66 S., **0 Felder** |
| ls105 | 29 | 10 | 11 | 6 (text.format-weg, W11, einfuegen.panel, stilsuche.zeigen, W14, zoom.einpassen) | 1 | ja 1c4e01c1 | 0 | **kein PDF entstanden** [vom Agenten gemessen] |
| modell | 21 | 11 | 13 | 4 (W11, einfuegen.panel, W14, zoom.einpassen) | 5 | ja 9c951431 | 485: 159 bearbeitbar, 326 abgelehnt (304 ohne Meldung) | 26 S., 0 Felder (Datei hat keine) |
| modell-original | 25 | 12 | 16 | 3 (W11, einfuegen.panel, W14) | 0 | ja 4db774ab | 485: 158 bearbeitbar, 326 abgelehnt (304 ohne Meldung), 1 nicht erreichbar | 26 S., 0 Felder (Datei hat keine) |
B-Meldungen, die eine Funktion ablehnen, gelten nicht als B, sondern als offene Lücke (David 13:33). Bisher gefunden: W22 «… darum hier nicht» (ls105, ls208) → nacht/kopffuss; ls107 «Dieser Text kommt vom Skript … lässt sich hier nicht ändern» (8 Knöpfe), «Fett/Kursiv geht hier nicht» → nacht/ls107b + skriptfett; modell text.format-weg «Die Datei hat keinen head- und keinen body-Teil.» (falsche Meldung) → nacht/cknoepfe.

### Fertig, Belegung aufgehoben (alle in nacht/gesamt enthalten [gemessen: git merge-base --is-ancestor])
| Zweig | Aufgabe | Agent | letzter Commit |
|---|---|---|---|
| nacht/wort | Befunde «nur dieses Wort» / Fett: Messfehler, Werkzeug unverändert; Patch fürs Messwerkzeug | Sonnet-Agent «wort» | 30b25d0 |
| nacht/par-h | 16 Lücken; Download direkt nach Einfügen wartet auf Umbruch | Sonnet-Agent «par-h» | 1d54cd1 |
| nacht/band | Band im Original, Kopfzeile ohne 40-px-Sprung, Ctrl+8 | Agent «band» | 62bed65 |
| nacht/par-i | Panels, Kontextmenü, Tasten, Anordnen auf svg | Agent «par-i» | ac5d907 |
| nacht/par-a … par-f, par-j, par-k, par-k2 | siehe Berichte vergleich/np-*.md | Agenten der Nacht, par-k2 Opus A | df32737, 2aa66dc, 43abf07, 52dbf2d, b0785a3, ff0a1fd, 7204fbd, 2dc3dd0, ab4df9e |
| nacht/pruef-b | Speicher-Prüfung | Opus B | 87e3785 |
| nacht/ablage, ho, pdf, speichern, par, messung | Grundlagen | – | ed94496, b4eefde, 260a87b, ab94435, 55c95d2, 3d49718 |
| nacht/testdateien | 15 Testdatei-Kopien + SHA256SUMS (nur Daten) | – | 12172af |
| nacht/berichte | Berichte der Leitung (wird nicht gemischt) | Leitung | siehe GitHub |

### Offen zum Ziel (wer)
1. **Endmessung fertig fahren** (Warteschlange, max. 2 zugleich): ls208-loesungen, modell-folien, Welle 2 (7 Dateien) – **Leitung + Mess-Agenten**; je Datei nachrechnen und pushen – **Leitung**.
2. **Lücken bauen:** nacht/ls107b, nacht/kopffuss, nacht/cknoepfe, nacht/timer (läuft) – **Sonnet-Agenten**; prüfen – **Leitung**.
3. **PDF:** ls105 kein PDF entstanden; ls107 0 Felder (D8) – Entscheid David zu ls107, dann Bau; ls105 klären – **Leitung**.
4. **Restliste** aus allen 14 Dateien (C, B-Ablehnungen, stille Skript-Stellen, Gruppen ohne Versuch, Konsolenfehler modell/modell-original 31/35 «Uncaught» in about:srcdoc, Hänger) mit Schätzung – **Leitung**, sobald die Endmessung durch ist.
5. **Mischen** fettwort, skriptfett, timer, ls107b, kopffuss, cknoepfe (und artb ab b3bda0b) in gesamt; dann **Nachmessung** der betroffenen Knöpfe (David Punkt 4), alle-tests.sh, Inventar im Browser – **Leitung**.
6. **Prüfer** (Opus B) kontrolliert die Liste Funktion × Datei mit «Entscheid David vorhanden?»; dann **Upload** Artifact fa05d02c – **Leitung**.

### Regel David (11:50)
Nichts gilt als fertig, solange darin ein «nicht baubar / abgelehnt / bleibt so» steht, über das David nicht entschieden hat. Vor dem Hochladen liefert die Endmessung je Funktion × Datei A wirkt / B Dialog / C mit Davids Entscheid; der Prüfer kontrolliert diese Liste.
Ergänzung David 13:33: Jede B-Meldung, die eine Funktion ablehnt, wird gebaut oder David mit Beleg vorgelegt, in allen 14 Dateien gleich.

### Entscheide David (11:50) – alle drei gefallen, in Bau
1. «12:00»: nicht ablehnen, `"timer"` ändern → nacht/timer (belegt an modell-folien, noch nicht gemischt).
2. Fett/Kursiv auf Skript-Text ls107: nicht ablehnen → nacht/skriptfett (Unit-Tests grün, Browserbeleg offen) + nacht/ls107b.
3. Fett ohne Markierung wie Word → nacht/fettwort (belegt, noch nicht gemischt).

### Entscheide für David (offen)
- (D8 ls107 PDF: erledigt 13:05, Messfehler; 239 Felder im PDF.)
- Import desselben Inhalts zweimal: fragen «vorhandenen öffnen / neu anlegen»?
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

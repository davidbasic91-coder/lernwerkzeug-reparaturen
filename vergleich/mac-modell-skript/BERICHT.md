# mac-modell-skript: Warum Text aus Skripten abgelehnt wird (modell, modell-original)

Stand 04.12.2026, Mac. Basis: probe-final 32bb11e. Zweig `nacht/mac-modell-skript`.
Kennzeichen: [gemessen] = im Browser gemessen oder mit Werkzeug gezählt; [gelesen] = im Code oder in einer Datei gelesen; [vermutet] = Schluss ohne eigene Messung.

## 1. Kurz

- Die 304 Stellen «(keine Meldung)» in Schritt 8 sind zum grössten Teil **nicht stumm**. Das Werkzeug zeigt eine Meldung, aber **dieselbe**, die noch vom vorherigen Klick sichtbar ist. Die Endmessung zählt nur Meldungen, deren Text noch nicht sichtbar war (`werkzeuge/endmessung/endmessung.js:229`, `filter(t=>!tv.includes(t))`). Eine Meldung bleibt min(8000, 4000+45·Länge) ms stehen [gelesen 02-ui.js]. Mit `LW.ui.toast` abgefangen: in meinem Lauf auf dem alten Bau waren von 136 Stellen ohne EM-Meldung 95 mit echter Meldung, 41 wirklich stumm [gemessen].
- Die Hauptursache ist **eine** Klasse: die Seitenleiste (RAIL). 11 Einträge × 26 Seiten = 286 Stellen [gemessen]. Nur der erste Doppelklick je Leiste wird bearbeitbar. Danach nimmt die Brücke die **alte Auswahl** der letzten Bearbeitung statt des Worts unter dem Mauszeiger. In einem Link wählt der Browser beim Doppelklick kein neues Wort [gemessen].
- **Gebaut:** `wortAmPunkt` in `src/js/35c-ho-bruecke.js` (+19 Zeilen). Das Wort gilt nur, wenn es unter dem Mauszeiger liegt (caretRangeFromPoint). Belegt mit Test und Rundlauf (Abschnitt 4).
- modell und modell-original: gleiche Ursachen. Mein Lauf, alter Bau: 487 von 487 Stellen gleich ausgegangen, 0 Abweichungen [gemessen]. Die Dateien unterscheiden sich nur in einem Wort im Körper (TESTWORT / «ausgewählten») [gemessen diff], das Skript ist gleich.

## 2. Klassentabelle (alter Bau 32bb11e, modell.html; modell-original identisch)

Zahlen aus meinem Lauf `mess8.js` (alle 487 Stellen, nicht nur die Endmessungs-Stichprobe). Die Endmessung selbst zählte 485 Stellen (48 Kopie), mein Lauf 487 (32 Kopie) [gemessen]. Grund [vermutet]: Die Endmessung führt Schritt 8 nach anderen Schritten in derselben Sitzung aus. Die probe-final-JSON hat keine Liste je Stelle (nur Zählwerte), darum ist die Zuordnung der 304 zu Klassen aus meinem Nachlauf abgeleitet, nicht aus der EM-JSON selbst.

| Klasse | Anzahl | Wie das Skript den Text macht (modell.html) | Ursache im Werkzeug (Datei:Zeile, HEAD 32bb11e) | Warum keine Meldung | Was zu bauen | Aufwand |
|---|---|---|---|---|---|---|
| A Seitenleiste | 286 Stellen (26 Leisten × 11); alter Bau: 1 bearbeitbar, 133 abgelehnt, 152 in meinem Lauf «verdeckt» | Liste `const RAIL=['Start','Kap. 1',…]` Z. 381, `a.innerHTML='<span>'+r+'</span>'` Z. 486 | 35c:744 Doppelklick nimmt `wort` aus jeder Auswahl in n; in einem Link bleibt die alte Auswahl stehen. → erzFelder 35c:418/422 bekommt l=0 → kein erz → herkunftsWeg 35c:288/294 null → `grund:'skript'` 35c:629 → Meldung 35d:563 | Meldung ist gleich wie die vom Klick davor → EM zählt «keine Meldung». Zusätzlich echt stumm (41): Klick trifft die Meldung selbst (`.lw-toast-text` über dem unteren Rand des Rahmens) [gemessen probe10]; erster Doppelklick auf teils sichtbaren Link: Inhalt scrollt zwischen den Klicks, mouseup detail 0, kein dblclick [gemessen probe12, Mechanismus vermutet] | **gebaut:** `wortAmPunkt` (35c). Offen: Meldung soll den Rahmen nicht verdecken; erster Doppelklick auf Link | gebaut ~20 Zeilen; Rest klein [vermutet] |
| B Wort über zwei Elemente | 26 (f-kap `<b>Start</b><span>Inhalt</span>` ohne Leerraum) | Z. 494–496 | 35c:744 Auswahl geht über b und span → klickKnoten nimmt b | wird bearbeitbar, aber falscher Teil («Start» statt «Inhalt») [gemessen T2 alter Bau] | **gebaut:** gleiche Funktion schneidet auf den Knoten unter dem Zeiger | in A enthalten |
| C Text aus data-Attribut | band-chip 25, band-t 25, f-kap b 26, f-kap span 26 | `'Kapitel '+kap.dataset.num` Z. 389/495; `kap.dataset.title` Z. 392, über band-t nach f-kap span Z. 493/496 | 35q:269 `art:'k'` (Kopie im Körper) kommt vor der Attribut-Prüfung 35q:275; 35d:508 prüft nach Neuladen | zählt in der EM als bearbeitbar; beim Speichern: «ergibt nach dem Neuladen nicht den neuen Text … zurückgenommen» [gemessen probe8-15 «Kapitel 1»]. «Inhalt» (#inhalt, kein data-title) geht über 'k' richtig [gemessen probe8-14] | Zuordnung «Attributwert»: Text = eindeutiger data-Wert → Attribut ändern; «Literal + Attribut» zusammengesetzt; 'k' und Attribut gegeneinander mit Neuladen prüfen | mittel, 1–2 Tage [vermutet] |
| D falsches Literal | 1 (Fusszeile #inhalt «Start», Z. 495 `kn==='0'?'Start':…`) | zwei Literale 'Start' im Skript [gemessen grep: 2] | 35q:266 nimmt das eine passende Literal — trifft das RAIL-'Start' Z. 381 | Meldung «Geändert», aber die Änderung landet in RAIL (26 Leisten) [gemessen probe8-13] | bei mehreren gleichen Literalen nicht raten: per Neuladen prüfen, welches den Klick-Text ändert | klein bis mittel [vermutet] |
| E Kopf geklonter Tabellen | 32 (thead `<b>` «Zeit und Phase», «Lehrperson» …) | `tbl.tHead.cloneNode(true)` Z. 408/456, Quelle `src.remove()` Z. 471 | 35c:618 `liste.length!==1` → `grund:'kopie'` | Meldung «Dieses Element ist eine Kopie …»; wiederholt → EM zählt 26 von 32 als «keine Meldung» | wenn alle Kopien dieselbe q haben und die Quelle eindeutig ist: Quelle (q) ändern | mittel [vermutet] |
| F Mehrdeutig / Attribut | 3 (band-t «Arbeitsauftrag», «Stimmigkeitsprüfung …») | data-title, Text steht mehrfach im Körper | 35q:275 grund 'attribut' bzw. «steht 13-mal» | mit eigener Meldung | wie C | in C enthalten |

Arbeitende Literale (Fortsetzung, Modelllektion, Merkmal 9): Rundlauf «Geändert» [gemessen probe8-11/12/34].

Messartefakt meines Laufs: 152 Leisten-Stellen «verdeckt» (scrollIntoView der gedrehten Leisten-Spans bleibt bei y≈745 von 756, elementFromPoint = html) [gemessen]. Die Endmessung hatte 0 bzw. 1 nicht erreichbar; dort sind diese Stellen mitgeklickt und fallen in «keine Meldung» [vermutet aus Summe: 136 + 152 = 288 ≈ 304].

## 3. Gebaut

`src/js/35c-ho-bruecke.js`: neue Funktion `wortAmPunkt(wort, x, y)` vor `klickKnoten`, Aufruf im dblclick-Handler direkt nach dem Lesen der Auswahl. Regeln:
- Liegt der Textknoten unter dem Zeiger nicht in der Auswahl → kein Wort (alte Auswahl zählt nicht).
- Geht die Auswahl über mehrere Textknoten → nur das Stück im Knoten unter dem Zeiger.
- Ohne caretRangeFromPoint oder bei Fehler → bisheriges Verhalten.

Keine Änderung an 35q, 35d, Endmessung.

## 4. Belege

Test `werkzeuge/test-mac-modell-skript.js` (CDP, headless Chrome, eigener Profilordner, Downloads im Scratch-Ordner).
Aufruf: `node werkzeuge/test-mac-modell-skript.js <repo> <ausgabe> <testdatei> <chromePort> <serverPort>`.

Neuer Bau neu/index.html sha256 `90d6c581e6e34d49bf36cae971a20e40178edb9873e48433fb8338cdc397eff4` [gemessen]:

| Schritt | Ergebnis |
|---|---|
| T1a «Kap. 1» in der Seitenleiste von #inhalt bearbeitbar | OK |
| T1b danach «Kap. 2» bearbeitbar | OK (alter Bau: FAIL, Meldung «kommt vom Skript») |
| T2 Fusszeile «Inhalt» wird als «Inhalt» bearbeitet | OK (alter Bau: FAIL, bearbeitet «Start») |
| Quelle unverändert nach T1/T2 | OK |
| B1 «Kap» → «Abschn» in «Kap. 2» (#kap-1), Speichern, Download A | sha `be0358328aff931be9d5ed13220397c2de4c1b345bfaf41deffcb02bdc2dd373` ≠ Original; diff genau Z. 381 `'Kap. 2'` → `'Abschn. 2'` |
| B2 Knopf Rückgängig, Download B | sha `9c951431dd10c2c3d5bb8402df3d8e0a2bf58543e1d698b0ec61d2d916e17b18` = modell.html laut SHA256SUMS |
| B3 Knopf Wiederholen, Download C | = A |
| B4 Seite neu laden, Datei aus der Bibliothek öffnen | «Abschn. 2» in 26 von 26 Seitenleisten, 0 × «Kap. 2», Quelle = A |

Alle [gemessen]. Rückgängig nach dem Wiederöffnen geht nicht: Der Verlauf überlebt das Neuladen nicht, der Knopf ist gesperrt [gemessen in einem früheren Versuch]. Deshalb laufen Rückgängig und Wiederholen in Sitzung 1 und erst danach das Wiederöffnen.

Regression: `sh pruefen.sh` exit 0; `node material-bau/werkzeug/test-ho-erzeugt.js` GRÜN 76; `node material-bau/werkzeug/test-ho-bruecke.js` GRÜN 199 (vorher wie nachher 199) [gemessen].

## 5. Nachmessung mit neuem Bau (alle 487 Stellen, mess8.js)

| | alter Bau 32bb11e | neuer Bau 90d6c581 |
|---|---|---|
| bearbeitbar | 167 | **356** |
| Seitenleiste bearbeitbar | 1 von 286 | **193 von 286** |
| abgelehnt mit Meldung «kommt vom Skript» | 89 | **0** |
| abgelehnt, wirklich stumm (kein Wunsch an das Werkzeug) | 41 | 39 (alle Seitenleiste) |
| Seitenleiste «verdeckt» (Messartefakt meines Laufs) | 152 | 54 |
| thead-Kopien (Klasse E), Meldung «Kopie» | 32 | 32 |
| band-t «Arbeitsauftrag»/«Stimmigkeitsprüfung» (Klasse F), mit Meldung | 3 | 3 |
| Quelle unverändert nach dem Lauf | ja | ja |

Beide Dateien, alter und neuer Bau: modell und modell-original je 0 abweichende Stellen [gemessen].
Die bearbeitbaren Klasse-C-Stellen (band-chip, band-t, f-kap) sind nur im Sinn der Endmessung bearbeitbar (Feld geht auf). Beim Speichern wird die Änderung zurückgenommen, siehe Tabelle [gemessen für «Kapitel 1»; für die übrigen vermutet, gleiche Zuordnung 'k'].
Die 39 stummen Leisten-Stellen erreichen das Werkzeug nicht (kein `O.bearbeite`) [gemessen]. Zuordnung zu den zwei gemessenen Mechanismen (Klick auf die Meldung; erster Doppelklick auf teils sichtbaren Link) ist je Stelle nicht gemessen [vermutet].


## 6. Offen (nicht gebaut)

- Klasse C (Attribut-Zuordnung, 102 Stellen sichtbar bearbeitbar, aber Speichern wird zurückgenommen), D (falsches Literal), E (thead-Kopien, 32). Aufwand je mittel [vermutet]; nicht klar begrenzt, darum nach Auftrag nicht in Phase 2.
- Meldung verdeckt den unteren Rand des Rahmens; Klicks dort treffen die Meldung [gemessen].
- Erster Doppelklick auf einen teils sichtbaren Link: kein dblclick [gemessen], Ursache Scrollen zwischen den Klicks [vermutet].
- Rückgängig-Verlauf geht beim Wiederöffnen verloren [gemessen].
- Endmessung Schritt 8 zählt wiederholte gleiche Meldungen als «keine Meldung» (Messwerkzeug, nicht Werkzeug) [gelesen endmessung.js:229].

## Dateien

- `stellen-alt-modell.json`, `stellen-alt-modell-original.json`: alle Stellen, alter Bau, je Stelle Text, Pfad, CE, echte Meldungen, bearbeite-Aufrufe, Zuordnung 35q.
- `stellen-neu-*.json`: dasselbe mit neuem Bau.
- `test-ergebnis-neu.json`, `test-ergebnis-alt.json`: Testprotokolle.
- `mess8.js`, `auswert.py`: Messskript (nutzt lib.js der Endmessung) und Auswertung.

## 7. Auf nacht/ls107b (Zweig nacht/mac-modell-skript-auf-ls107b)

### 7.1 Kollision mit d2269eb [gemessen, git merge-tree]
mac-modell-skript (9c46389 und die Arbeit danach) kollidiert mit origin/nacht/ls107b d2269eb an diesen Stellen:
- `src/js/35c-ho-bruecke.js`: Doppelklick-Handler (ls107b `auswahlAmPunkt`/`textAmPunkt` gegen `wortAmPunkt`) und `dumpe` (ls107b `[title]`-Rückfall gegen Prüfung mit `orte`). Schon 9c46389 allein kollidiert hier.
- `src/js/35d-ho-ansicht.js`: Fall `'fertig'` (ls107b `hinweis: S.erzHinweis` gegen Lauf der Kandidaten).
- `src/js/35q-ho-erzeugt.js`: Block vor `eins()` und die Zeile mit `la` (ls107b `mehrfachX`/`stellenAus` gegen Zuordnung 'v').

Aufgelöst so: ls107b bleibt massgebend. `wortAmPunkt` steht nach `textAmPunkt`. Die neue Zuordnung 'v' (Kandidaten, geprüft durch Neuladen) greift nur, wenn ein Filter genau ein Literal übrig lässt (Fall D) oder wenn Attribut-, Zusammensetzungs- oder Body-Kandidaten bestehen. Bleiben mehrere gleiche Literale ohne Attribut, bleibt ls107b's Dialog «Nur Zeile N / Alle N» (Tests B7, B8, B18, F1, V1b). Tests: test-ho-erzeugt 115 grün, test-ho-ls107b 87 grün (F1 «Sitzt» jetzt 'v'), test-ho-bruecke 199 grün, pruefen.sh 0 [gemessen].

### 7.2 Entscheid A
Rückgängig nach dem Schliessen und Wiederöffnen wird nicht gebaut (Auftrag der Leitung).

### 7.3 Klasse D (Fusszeile «Start», Zeile 495) [gemessen, beleg-D-modell.json]
Vorher: «Geändert», geschrieben wurde aber ins RAIL-Literal (Seitenleiste). Jetzt: Kandidaten werden nacheinander gesetzt und nach Neuladen geprüft; nur der Kandidat, nach dem genau die bearbeitete Stelle den neuen Text zeigt, bleibt.
- B1 Download A: sha ≠ Original; einziger Unterschied «Start» → «Anfang» in Zeile 495.
- B1b Seitenleiste «Start»: 26 vor, 26 nach.
- B2 Rückgängig: Download B sha 9c951431… = SHA256SUMS modell.html.
- B3 Wiederholen: Download C sha = Download A (804834469c…).
- B4 Neu geöffnet: «Anfang» sichtbar, Quelle = Download A.

Download-Weg: In Chrome 158.0.8127.108 headless wird der Download des Werkzeugs nach Empfang aller Bytes «canceled» (Browser.downloadProgress) [gemessen]; ein einzelner Blob-Download auf leerer Seite läuft durch [gemessen]. Ursache nicht gefunden. Die geprüften Bytes sind darum die, die das Werkzeug dem Browser zum Herunterladen übergibt (`LW.letzterDownload.blob`, 00-kern.js:800) [gemessen]. Ob ein echter Chrome (nicht headless) die Datei speichert, ist hier nicht gemessen.

### 7.4 Klasse C und F (Text aus data-Attribut) [gemessen, beleg-C1/C2/F1-modell.json]
Gleicher Ablauf wie D (Doppelklick, tippen, Esc, Download A/B/C, Neuöffnen). Der Unterschied A↔Original ist jeweils ein einziger zusammenhängender Bereich.
| Fall | Stelle | Änderung landet in | B2 Rückgängig = SHA256SUMS | B4 neu geöffnet |
|---|---|---|---|---|
| C1 band-chip «Kapitel 1» → «Abschnitt» | Literal + `kap.dataset.num` | Z. 389 `'Kapitel '` → `'Abschnitt '` | ja | «Abschnitt 1» sichtbar (2) |
| C2 band-t «Einordnung im EHB-…» → «Lage» | `kap.dataset.title` | Z. 172 `data-title` | ja | sichtbar (2: band-t und f-kap) |
| F1 band-t «Arbeitsauftrag» (Text steht 10-mal in der Datei) → «Werkblatt» | `kap.dataset.title` | Z. 326 `data-title` von Kapitel 6 | ja | sichtbar (2) |
Download-Weg wie 7.3 (LW.letzterDownload). B1b in C1 (Fusszeile «Kapitel 1») zählte 0 vor und 0 nach, ist also kein Beleg; dass nichts anderes geändert wurde, zeigt der einzelne Unterschiedsbereich in B1.
Gemessen sind je ein Fall; die übrigen ~100 C-Stellen gehen denselben Weg (gleiche Skriptzeilen 389/392/495/496) [vermutet; Nachmessung 7.6].

### 7.5 Klasse E (Kopf geklonter Tabellen) [gemessen, beleg-E1-modell.json]
Erster Lauf: stumm. Ursache [gemessen, Konsole]: `kopieWaehlen` (35c) rief `every` auf der NodeList von `alle()` auf → Ausnahme, keine Meldung. Behoben (NodeList in Array). Zweiter Lauf, Tabelle 10, zweite Kopie von «Zeit und Phase» → «Dauer»:
- B1: einziger Unterschied Z. 324 `<thead>…<b>Zeit und Phase` → «Dauer und Phase» (die Quelle, die das Skript klont).
- B2 Rückgängig sha = SHA256SUMS; B3 Wiederholen = A; B4 neu geöffnet: «Dauer und Phase» in allen 4 Kopien sichtbar.
Bedingung im Code: Quelle wird nur geändert, wenn alle Kopien mit derselben q denselben Text haben wie die Quelle; sonst bleibt die Meldung «Kopie».

# Bericht mac-titel: 42 SVG-Titel im lernbegleiter-ls107 bearbeitbar (04.12.2026, Mac)

Auftrag: Im Modus «Original bearbeiten» sollen die 42 Tooltips der Punkte im Ring von lernbegleiter-ls107 (SVG `<title>`) bearbeitbar sein. Die Änderung soll in die Quelle gehen (`u.titel` in den Daten), nicht nur ins DOM, auf dieselbe Art wie der Timer (828df7b, «berechneter Text aus Skriptdaten»).
Grundlage: origin/nacht/timer 3ab0885. Zweig: mac-titel. Testdatei: `testdateien/lernbegleiter-ls107.html`, sha256 0405c26f…ff3f. Die sha stimmt mit SHA256SUMS auf nacht/testdateien überein [gemessen, `shasum -a 256 -c SHA256SUMS`].

## Ergebnis

- **42 von 42 Titeln sind im Browser bearbeitbar** [gemessen, `lauf.sh titel-lauf.js zaehlen`, erg/zaehlen/ergebnis.json]. Je Titel wurde dasselbe gemacht: Rechtsklick auf den Punkt, «Tooltip bearbeiten …», «ZQ<i> » vor den Titel tippen, Enter. Danach wurde geprüft:
  - Die Meldung nennt `uebungen[i].titel`.
  - In `LW.hoOriginal.quelle()` ist genau `uebungen[i].titel` anders, alles andere ist byte-gleich mit der Kopie.
  - Der Tooltip im Ring zeigt den neuen Text.
  - Nach Rückgängig ist die Quelle gleich wie vorher.
- Ohne die Änderung (Cloud-Fassung 3ab0885) sind es **41 von 42** [gemessen, Browser und Node]. Siehe unten.
- Regel 5 ist an 4 Titeln vollständig durchgespielt: 0, 16, 23 und 41. Alle 4 sind bestanden (Tabelle unten).
- Der Timer in modell-folien funktioniert mit diesem Bau weiter: 12:00 → 15:00, neu geöffnet steht 15:00, nach Rückgängig ist die Download-sha gleich dem Original [gemessen, erg/timer].

## Was gebaut wurde (Commit 5cf7b88)

`src/js/35q-ho-erzeugt.js`: `refsFuer` sucht zu jedem Ausdruck der Vorlage den Datenwert. Steht derselbe Wert unter demselben Feld in mehreren Einträgen, gab es bisher keinen Treffer.

Das betrifft genau einen Titel: «Grundsätze einer erfolgreichen Aktivität». Er steht in `erklaerungen[5].titel` und in `uebungen[16].titel` [gemessen].

Neu sind `geschwisterFilter` und `blockUm`:
- Das Werkzeug liest im innersten Block `{ … }` um die Vorlage, welche Felder das Skript an derselben Variablen liest. Hier sind das `u.id`, `u.lz` und `u.titel` [gemessen: Block 1289 Zeichen, Felder id, lz, titel].
- Nur Einträge, deren Objekt alle diese Felder hat, bleiben übrig. `erklaerungen[5]` hat kein `id`.
- Bleibt genau ein Eintrag übrig, ist er gemeint. Sonst bleibt der Wert mehrdeutig, und das Werkzeug rät nicht (Test T5).

Der Filter greift nur, wenn es mehr als einen Kandidaten gibt. Fälle, die bisher eindeutig waren, ändern sich nicht.

Unit-Tests in `material-bau/werkzeug/test-ho-erzeugt.js`:
- T1: alle 42 Titel mit 3 Status-Wörtern = 126 Fälle → `uebungen[i].titel`.
- T2: `setzeLiteral` ändert bei allen 42 nur die eine Zeichenkette.
- T3: Titel 16.
- T4 und T5: synthetische Fälle, mit und ohne unterscheidendes Feld.
- T6: `blockUm`.

Gegenprobe: Mit dem alten Code (3ab0885) sind T1 bis T4 rot. T1 ergibt dort 123 statt 126, falsch sind «16/Offen», «16/Begonnen» und «16/Sitzt» [gemessen].

## Beleg nach Regel 5 (ls107, Bau mac-titel, je Titel ein frischer Chrome)

Kopie: 243291 Bytes, sha 0405c26f7b4e12de…

| Titel (uebungen[i]) | Meldung | Download 1 sha256 | Byte-Vergleich | Neu geöffnet: Tooltip | Punkte mit Marke | Rückgängig → Download 2 | = Original |
|---|---|---|---|---|---|---|---|
| 0 (F1) | uebungen[0].titel | 90c1bdce6f5b99ad… (243295 B) | nur «ZQ0 » im JSON-Titel, Download = erwartete Datei | Lernziel 1, ZQ0 Was hätte ein Plan geklärt?: Offen | 1 | 0405c26f7b4e12de… | ja |
| 16 (P12) | uebungen[16].titel | cdd668698f9aa4e9… (243296 B) | nur «ZQ16 », = erwartete Datei | Lernziel 3, ZQ16 Grundsätze einer erfolgreichen Aktivität: Offen | 1 | 0405c26f7b4e12de… | ja |
| 23 (S4) | uebungen[23].titel | e6a620461246a5eb… (243296 B) | nur «ZQ23 », = erwartete Datei | Lernziel 6, ZQ23 Was passt nicht? IPERKA: Offen | 1 | 0405c26f7b4e12de… | ja |
| 41 (Z12) | uebungen[41].titel | 5129008fab76006b… (243296 B) | nur «ZQ41 », = erwartete Datei | Lernziel 9, ZQ41 Offen: ein fremdes Ziel verbessern: Offen | 1 | 0405c26f7b4e12de… | ja |

Alle Werte sind [gemessen]: erg/voll-<i>/ergebnis.json und lauf.log, Bilder in bilder/titel-<i>-*.png.

«Neu geöffnet» heisst: Die heruntergeladene Datei wurde als eigene Seite in Chrome geöffnet (file://), und dort wurde der `<title>` am Punkt `#aufgabe-<id>` gelesen. Auch der Aufgabenkopf zeigt den neuen Titel (kopf: true).

## Vergleich der beiden Fassungen

| | Cloud 3ab0885 (nacht/mac-beleg-timer) | Mac mac-titel (dieser Zweig) |
|---|---|---|
| Titel bearbeitbar, Browser | 41 / 42 [gemessen] | **42 / 42** [gemessen] |
| Titel richtig zugeordnet, Node (3 Status-Wörter) | 123 / 126 | 126 / 126 |
| Titel 16 «Grundsätze einer erfolgreichen Aktivität» | **falsche Stelle**: «ZQ16 » landet im festen Stück `", "` der Vorlage (Zeile 526). Neu geöffnet tragen **alle 42** Tooltips «ZQ16». Download sha b37e9f2a…, Meldung «nur diese Vorlage ändert sich» | geht an `uebungen[16].titel`, nur dieser Tooltip ändert sich |
| Titel 0, 23, 41 Regel 5 | bestanden, gleiche Download-sha wie Mac | bestanden |
| Timer modell-folien 12:00 → 15:00 | bestanden (Download e4663eb0…, Rückgängig 899e8849… = Original) | bestanden (dieselben sha) |
| test-ho-*.js | 31 / 31 grün, test-ho-erzeugt 112 | 31 / 31 grün, test-ho-erzeugt 118 (6 neu) |

Zu Titel 16 in 3ab0885: Das ist kein «nicht änderbar» mit Hinweis. Es ist eine stille Änderung an der falschen Stelle. Die Grenzregel aus 3ab0885 gibt die Änderung dem Datenwert, wenn es einen gibt. Bei Titel 16 gibt es keinen Datenwert, also bekommt das feste Stück davor die Einfügung.

Mit mac-titel gibt es den Datenwert, und die Einfügung geht dorthin. Die Grenzregel bleibt unverändert. Sie kann aber bei anderen Dateien, deren Wert mehrdeutig bleibt, weiter in das feste Stück schreiben [vermutet, nicht gemessen].

## Tests

`LW_TESTDATEIEN=…/testdateien node material-bau/werkzeug/test-ho-<x>.js` für alle 31 Dateien.
- Vorher (3ab0885): 31 grün [gemessen, tests-alle-3ab0885.log].
- Nachher: 31 grün [gemessen, tests-alle.log].
- Einziger Unterschied: test-ho-erzeugt hat 112 → 118 Prüfungen.

## Hinweise zum Messen

- Port 9880 für Chrome, 9881 für den Server, immer nur 1 Chrome. Die Last wurde vor jedem Start geprüft (lauf.sh), load1 lag beim Start zwischen 4,8 und 15,2 [gemessen, «=== »-Zeilen der lauf.log].
- Profil und Downloads liegen unter scratchpad/mac/b-titel-tmp.
- Die Zählung `ls ~/Downloads | wc -l` aus Regel 5 wurde nicht gemacht. Der Auftrag verbietet, Ordner von David aufzulisten. Die Downloads gingen per `Browser.setDownloadBehavior` nach b-titel-tmp/dl-<i>/ und kamen dort an [gemessen].
- Mess-Eigenheit [gemessen, vorlauf/]: Laufen mehrere Titel nacheinander in einem Chrome, öffnet der Rechtsklick nach Download und zweitem Tab bei manchen Punkten kein Menü. Bei 3 Versuchen blieb `elementFromPoint` = `circle.punkt` des richtigen Punkts, das Menü erschien trotzdem nicht. Darum läuft im Beleg jeder Titel in einem frischen Chrome.
  - Ob das eine Schwäche des Werkzeugs ist oder nur des headless-Aufbaus, ist offen [vermutet: Fokus nach dem zweiten Tab].
  - Bei der Zählung (ohne Download) trat es nicht auf: 42 Rechtsklicks, jeder beim ersten Versuch.
- Versehen: Beim ersten Testlauf landeten kurz temporäre Testausgaben unter /tmp/x.<pid>, ausserhalb von scratchpad/mac. Sie wurden sofort gelöscht.

## Dateien

titel-lauf.js, rundlauf.js, lib.js, cdp.js, lauf.sh, bytevergleich.py, zaehle-node.js (+ .log), erg/, bilder/, vorlauf/ (erster, abgebrochener Lauf), tests-alle*.log.

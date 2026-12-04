# Bericht: Mischung nacht/ls107b in cloud/basis (Zweig cloud/ls107b)

Stand 04.12.2026. Merge-Commit a2eef36. Basis `origin/cloud/basis` 7179d69, gemischt `origin/nacht/ls107b` c545b4a (ein Commit über der gemeinsamen Basis 36abfe8).
Kennzeichnung: [gemessen] = selbst per Befehl oder im Browser gesehen, [gelesen] = im Code oder in einer Datei gesehen, [vermutet].

## 1. Konflikte und ihre Lösung

Git meldete einen Konflikt nur in `src/js/35c-ho-bruecke.js`, mit zwei Stellen. `src/js/35q-ho-erzeugt.js` mischte git ohne Konflikt [gemessen]. Der Auftrag nannte 2 Konflikte in 35c und 35q: tatsächlich waren es 2 Konfliktstellen, beide in 35c.

### Konfliktstelle 1: 35c, `erzeugtEintragen` (Zuordnung je Textknoten)
- Basis (mac-modell-skript): neuer Zweig `else if (z.art === 'v')` für Text mit mehreren möglichen Quellen [gelesen].
- nacht/ls107b: neuer Zweig `else if (z.art === 'x') erzX.set(…)`. Ein Knoten ohne Zuordnung meldet sich damit erst, wenn er geändert wird [gelesen].
- Lösung: Beide Zweige stehen hintereinander. `art` hat je Eintrag genau einen Wert, darum schliessen sich 'v' und 'x' aus. Keine Seite ändert die andere [gelesen].

### Konfliktstelle 2: 35c, `flushKarte` (Schreiben beim Verlassen)
- Basis: Die Änderungen werden auf aeK, aeL und aeV aufgeteilt. «v»-Knoten senden 'erztext' an das Werkzeug [gelesen].
- nacht/ls107b: Vor der Aufteilung wird geprüft, ob ein Knoten ohne Zuordnung (erzX) geändert wurde. Dann kommt eine sichtbare Meldung, und nichts wird geschrieben [gelesen].
- Lösung: Die Basis-Fassung mit aeV bleibt. Die erzX-Prüfung des Nachtzweigs steht ganz am Anfang, vor der aeV-Schleife.
- Grund: Die Regel des Nachtzweigs lautet «nichts wird geschrieben». Stünde die Prüfung nach der aeV-Schleife, wäre bei einer gemischten Änderung (x- und v-Knoten im selben Element) schon ein 'erztext' gesendet [gelesen]. Ohne x-Knoten läuft der Weg der Basis unverändert.

### Automatisch gemischt, nachgelesen
- 35q `nutzungen0` / `E.nutzungen` / `huelleErz`: Der Inhalt ist gleich dem Diff von c545b4a (plain-Stellen bekommen `String(x).replace(/<[^>]*>/g,"")`). Die Basis hat in 35q andere Funktionen geändert [gelesen].
- 35c `erzeugtAblehnen`: Nur der angeklickte Knoten lehnt ab (Nachtzweig) [gelesen].
- 35c Doppelklick: Zuerst kommt `durchsichtig()` aus dem Nachtzweig, danach `wortAmPunkt()` aus der Basis. `wortAmPunkt` lässt ein Wort unverändert, das ganz in einem Textknoten liegt. Das Wort aus `durchsichtig()` liegt immer in einem Knoten [gelesen]. Die `svgKnoten(e.target)`-Zeile steht in beiden Fassungen gleich [gelesen].

Fachlich unvereinbare Teile: keine gefunden.

## 2. Tests

| Prüfung | Ergebnis |
|---|---|
| `python3 -I bauen.py` | 0 [gemessen] |
| `sh werkzeuge/q01/alle-tests.sh` (Bau + alle 129 `material-bau/werkzeug/test-*.js` + browser-ho, invarianten, gold, rundgang-liste) | GRÜN, 134 Reihen, 0 Fehler [gemessen] |
| darin test-ho-ls107b (Tests aus nacht/ls107b, inkl. R2, R2b, S1) | 116 bestanden [gemessen] |
| darin test-ho-erzeugt | 118 bestanden [gemessen] |
| darin test-ho-bruecke | 199 bestanden [gemessen] |
| darin test-ho-skriptfett / test-ho-artb-fett | 55 / 65 bestanden [gemessen] |
| Chrome-Tests (headless Chrome vorhanden: /usr/bin/google-chrome): test-ho-skriptfett-echt, test-ho-herkunft-echt, test-ho-umbruch-echt, browser-ho | 16, 16, 1180 Prüfungen, 24 Prüfungen, alle OK [gemessen] |
| Vollständigkeit: Testdateien von nacht/ls107b (120) und cloud/basis (129) liegen alle im Merge (129) | keine fehlt [gemessen] |
| Browser: `vergleich/ls107b/klopf.js` an lernbegleiter-ls107 (sha256 beginnt 0405c26f = Original), echtes Werkzeug aus `neu/index.html` | 77 Skript-Textstellen: 54 bearbeitbar, 23 Dialog «Welche Stelle ändern?», 0 still abgelehnt, 0 nicht erreichbar; Quelle danach gleich wie vorher. «Planen» (unter der Grafik, pointer-events:none) wird getroffen und gibt den Dialog [gemessen] |

Rückgängig = Original (byte-gleich) prüfen die Unit-Tests: test-ho-ls107b 27 Stellen «Rückgängig = Original», test-ho-skriptfett-echt A5/B4 [gelesen; Tests grün gemessen]. Einen eigenen Rundlauf «ändern, Rückgängig, Speichern» im Browser habe ich nicht gefahren.

Schritt 4 (Testskript einhängen): nicht nötig. `alle-tests.sh` nimmt jedes `material-bau/werkzeug/test-*.js` per Glob. `test-ho-ls107b.js` lief damit schon in der Basis mit [gelesen, gemessen]. Die Skripte in `vergleich/ls107b/` (klopf, diag4, diag5, dbg105*) sind Messwerkzeuge, keine Tests. Sie brauchen `endmessung/lib.js` aus `origin/nacht/endmessung` und die Testdateien in einem Scratchpad (`EM_SCR`, `EM_DATEIEN`) [gelesen]. Darum habe ich sie nicht in den allgemeinen Lauf gehängt.

## 3. Offene Punkte

1. Keine Testabdeckung für den gemischten Fall «x- und v-Knoten im selben Element geändert». Die Reihenfolge in `flushKarte` ist nur gelesen begründet, nicht gemessen.
2. `berichte/ls107b.md` aus dem Nachtzweig ist leer (0 Byte) [gemessen]. Ich habe die Datei so übernommen.
3. Kein Beleg nach Regel 5 auf dem Mac. Konsolenfehler im Browser habe ich nicht geprüft.
4. `STAND.md` habe ich nicht nachgeführt. Laut Datei führt die Leitung sie und mischt in `nacht/gesamt` [gelesen]. Den Eintrag überlasse ich der Leitung.
5. Der Auftrag nannte die Abschlusszeile mit einem breiten «＠». Im Commit steht das normale `@` [vermutet: Kodierungsfehler im Auftrag].

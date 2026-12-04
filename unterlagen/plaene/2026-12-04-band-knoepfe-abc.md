# Band-Knöpfe A/B/C prüfen und reparieren – Plan

> **Für ausführende Agenten:** Pflicht-Skill: superpowers:subagent-driven-development (empfohlen) oder superpowers:executing-plans. Schritte als Checkboxen (`- [ ]`).

**Ziel (Davids Wortlaut, 04.12.2026):**
1. Kontrollieren: Für jeden Knopf des Bands in jeder der 14 Testdateien belegt feststellen, ob er wirkt (A), mit ehrlichem Grund ablehnt (B) oder versagt (C: nichts passiert, falsches Ergebnis, Fehler).
2. Reparieren, was kaputt ist (jedes C und die bekannten Mängel), soweit es mit Beleg gelingt.
3. Keine Datei beschädigen: Nach Rückgängig, Speichern und Neuladen ist jede Datei byte-gleich mit dem Original.
4. Am Ende ehrlich berichten, was geht, was abgelehnt wird und was offen bleibt.

**Bauweise:** Ein Messwerkzeug klickt im Modus «Original bearbeiten» jeden Band-Knopf in jeder Testdatei mit echten Eingaben (Chrome headless über CDP, wie `endmessung.js`) und schreibt je Knopf A, B oder C mit Beleg. Jedes C bekommt zuerst einen roten Test (`test-ho-*.js`), dann die Reparatur in `src/`, dann den grünen Test. Am Schluss läuft die ganze Messung noch einmal.

**Werkzeuge:** Repo `git@github.com:davidbasic91-coder/lernwerkzeug.git`, Bau mit `python3 -I bauen.py` (ergibt `neu/index.html`), Node und Chrome headless über CDP, Python `pypdf` (vorhanden in `mac/venv`).

## Feste Regeln (gelten für jede Aufgabe)

- Jede Aussage trägt [gemessen], [gelesen] oder [vermutet].
- A = der Knopf ändert das Dokument wie beschriftet, ohne Konsolenfehler. B = keine Änderung, dafür eine sichtbare Meldung mit Grund (Hinweis, Dialog, gesperrter Knopf mit `data-grund`/Tooltip). C = alles andere: keine Wirkung ohne Meldung, falsche Wirkung, Konsolenfehler oder Ausnahme.
- Ob ein Grund «ehrlich» ist, wird gelesen und gegen den Code geprüft: Der Grund muss stimmen. Eine Meldung, deren Grund im Code nicht zutrifft, gilt als C.
- Byte-gleich heisst: sha256 der **heruntergeladenen** Datei = Wert aus `SHA256SUMS`.
- `main` und `html-original` werden nur im letzten Schritt angefasst, nach Davids Regel «Mischen und Hochladen, sobald alles besteht». Kein Force-Push.
- Davids echte Dokumente in der Bibliothek des Artefakts werden nie geöffnet, geändert oder gelöscht.
- Jeder Subagent hat eigene Ports (Chrome und http) und eigenes Profil. Nie zwei Agenten an derselben Datei in `src/`.
- Subagenten melden «gebaut, ungeprüft». Bestanden ist erst, was die Leitung selbst nachgerechnet hat.

## Ausgangslage [gemessen 04.12.2026, 16:xx]

- Live-Artefakt «Basic Skills Studio», slug `fa05d02c-c2fe-4052-86e0-e2398e93e18d`, Version `1796395817-3797`, 446 Dateien, `index.html` 145'960 Zeilen.
- `origin/main` = `bdf4227` «Einbau alles: Tests nach Zusammenfuehren angeglichen» (04.12. 15:48). Dass genau dieser Stand live ist: [vermutet], wird in Aufgabe 1 gemessen.
- Testdateien: `/private/tmp/claude-501/s/383309756187/scratchpad/mac/testdateien/` mit `SHA256SUMS`, 15 Dateien und 14 verschiedene sha (`zf-ls105.html` = `zf-ls105-downloads.html`). Dass das Davids «14 Testdateien» sind: [vermutet], Frage an David.
- Band-Quellen: `src/js/14-band.js`, `14c-band-daten.js`, `14d-band-zeichner.js`, `14e-band-kontext.js`, `14f-band-katalog.js`, `14f-band-praesentation.js`, `14g-band-ueberlauf.js`, `14h-band-tastenhinweise.js`.
- Vorhandenes Messwerkzeug: `skripte/endmessung/` auf `origin/nacht/berichte` (endmessung.js, lib.js, cdp.js, desktop.js, bytevergleich.py, pdfzaehl.py). Schritt 7 dort klickt nur **einen** Befehl je Bandgruppe, nicht jeden Knopf.
- Letzte Zählung (nacht/band, Agent 2, [gelesen]): aktiv 383, noch nicht gebaut 69, «durch» 25.

---

### Aufgabe 0: Fehlende Angaben von David

- [ ] Liste der «bekannten Mängel». Sie war in Davids Nachricht angekündigt («unten»), fehlt aber. Ohne sie bleibt Ziel 2 auf die C-Fälle beschränkt, und das steht im Bericht.
- [ ] Bestätigen, dass die 14 Testdateien die 14 sha in `mac/testdateien/SHA256SUMS` sind.

### Aufgabe 1: Arbeitsstand und Abgleich mit dem Live-Artefakt

**Dateien:** neuer Worktree `scratchpad/abc/wt` auf Zweig `pruef/band-abc` ab `origin/main`.

- [ ] `git -C .../mac/wt fetch origin && git -C .../mac/wt worktree add -b pruef/band-abc <scratch>/abc/wt origin/main`
- [ ] Bauen: `cd <scratch>/abc/wt && python3 -I bauen.py`, Erwartung Exit 0.
- [ ] Abgleich: `list_files` des Artefakts (sha je Datei) gegen `shasum -a 256` von `neu/**`. Ergebnis als Tabelle in `abc/abgleich.md`. Stimmt `index.html` nicht überein, wird gestoppt und David gemeldet, denn dann ist unklar, welcher Stand live ist.
- [ ] Vorhandene Tests laufen lassen: `bash skripte/pk-test/alle.sh` (oder `material-bau/werkzeug/alle-tests`). Zahl grün/rot festhalten als Ausgangspunkt.

### Aufgabe 2: Knopf-Inventar

**Dateien:** Erstellen `abc/wt/skripte/band-abc/inventar.js`, Ausgabe `abc/knoepfe.json`.

- [ ] Im gebauten Werkzeug eine Testdatei importieren, «Original bearbeiten», dann alle Reiter samt Kontext-Reitern (Tabelle, Bild, Rahmen) und Überlauf-Menüs öffnen. Jedes Element mit `data-aktion` erfassen: ID, Reiter, Gruppe, Beschriftung, Art (Knopf, Umschalter, Auswahl, Galerie, Zahlenfeld), gesperrt ja/nein, `data-grund`.
- [ ] Gegen `14c-band-daten.js` und `14f-band-katalog.js` abgleichen. Jede ID aus dem Code, die im Band nicht erscheint, steht in `knoepfe.json` mit `sichtbar:false`.
- [ ] Gegenprobe: Eine ID im gebauten `neu/index.html` testweise umbenennen, dann muss das Inventar sie als «fehlt» melden. Danach zurückstellen.
- [ ] Die Zahl der Knöpfe an David melden, zusammen mit dem Hinweis, wie viele davon ein Ziel brauchen (Wort, Absatz, Tabelle, Bild, Objekt).

### Aufgabe 3: Messwerkzeug A/B/C

**Dateien:** Erstellen `abc/wt/skripte/band-abc/messen.js`, nutzt `lib.js`, `cdp.js` und `bytevergleich.py` aus `skripte/endmessung/` (kopiert).

Je Datei und je Knopf:
1. Datei frisch importieren, «Original bearbeiten».
2. Das passende Ziel anwählen. Die Regel je Art kommt aus dem Inventar: Textknöpfe → ein Wort; Absatzknöpfe → ein Absatz; Tabellenknöpfe → eine Zelle (gibt es keine Tabelle, zuerst «Tabelle einfügen»); Bild- und Objektknöpfe → das erste Bild oder Objekt.
3. Klicken. Folgt ein Dialog, wird er mit der Vorgabe bestätigt.
4. Festhalten: Änderung im Dokument (DOM-Vergleich vorher/nachher), sichtbare Meldungen (Hinweis, Dialog, Tooltip), Konsolenfehler, Ausnahmen, Bildschirmfoto.
5. Urteil A, B oder C nach den festen Regeln. Bei B wird der Grundtext gespeichert.
6. Rückgängig bis zum Anfang, Speichern, Download → sha = Original? Dann Neuladen, Download → sha = Original? Ein Nein ist bei jedem Knopf ein eigenes C mit dem Zusatz «Datei beschädigt».

- [ ] Werkzeug schreiben, Ausgabe `abc/aus/<datei>/<id>.json`, dazu `abc/aus/matrix.md` mit Zeilen = Knöpfe, Spalten = 14 Dateien, Zelle A/B/C.
- [ ] Gegenprobe 1: Eine Aktion im gebauten `neu/index.html` absichtlich einen Fehler werfen lassen, dann muss C kommen.
- [ ] Gegenprobe 2: Eine Aktion ohne Wirkung und ohne Meldung, dann muss C kommen.
- [ ] Gegenprobe 3: Ein gesperrter Knopf mit `data-grund`, dann muss B kommen.
- [ ] Gegenprobe 4: Rückgängig absichtlich ein Byte verlieren lassen, dann muss «Datei beschädigt» kommen.
- [ ] Die Leitung lässt das Werkzeug an 3 Knöpfen selbst laufen und vergleicht mit den Bildschirmfotos.

### Aufgabe 4: Gesamtlauf

- [ ] Die 14 Dateien auf 7 Sonnet-Agenten verteilen, je 2 Dateien, eigene Ports 9600+2n und 9700+2n. `ls105` (5 MB) bekommt einen eigenen Agenten.
- [ ] Jeder Agent: `node skripte/band-abc/messen.js <wt> <scratch>/abc/aus --datei <a>,<b> --port … --server …`, Bericht «gebaut, ungeprüft».
- [ ] Die Leitung baut `matrix.md` mit `--tabelle` zusammen.

### Aufgabe 5: Prüfung der Leitung

- [ ] Jedes C einzeln neu laufen lassen (Datei + Knopf). Bleibt es C, ist es bestätigt.
- [ ] Jede B-Meldung lesen und den Grund im Code nachsehen (Datei und Zeile). Ein unwahrer Grund wird zu C.
- [ ] Stichprobe A: 1 Knopf je Gruppe und Datei per Bildschirmfoto ansehen.
- [ ] Ergebnis `abc/befunde.md`: C-Liste, nach Ursache gruppiert (gleiche Funktion in `src/`).

### Aufgabe 6: Reparatur der C-Fälle und der bekannten Mängel

Je Ursachengruppe ein Sonnet-Agent. Kein Agent fasst eine `src/`-Datei an, die ein anderer gerade hat (Belegung in `abc/belegung.md`).

- [ ] Roter Test: `material-bau/werkzeug/test-ho-abc-<gruppe>.js` nach dem Muster von `test-ho-band.js`. Er klickt den Knopf in der betroffenen Testdatei und prüft das erwartete Ergebnis plus Download-sha nach Rückgängig. Laufen lassen, Rot sehen.
- [ ] Reparatur in `src/js/…`, bauen, Test grün, alle bisherigen `test-ho-*` grün.
- [ ] Gegenprobe: Reparatur zurücknehmen, Test rot, wieder einsetzen.
- [ ] Commit auf `pruef/band-abc` mit Knopf-ID und Datei im Text.
- [ ] Lässt sich ein C nicht mit Beleg reparieren, kommt es in die Liste «offen», mit Grund und dem, was versucht wurde.
- [ ] Die bekannten Mängel aus Aufgabe 0 werden genauso behandelt: Test rot, Reparatur, Test grün.

### Aufgabe 7: Schlusslauf

- [ ] Aufgabe 4 komplett neu auf dem Endstand von `pruef/band-abc`.
- [ ] Bedingung: kein C mehr ausser den als «offen» belegten Fällen, alle Tests grün, alle 14 Dateien nach Rückgängig, Speichern und Neuladen byte-gleich.

### Aufgabe 8: Mischen und Hochladen (nur wenn Aufgabe 7 besteht)

- [ ] `pruef/band-abc` in `main` mischen, ohne Force, und pushen.
- [ ] Bauen, mit `publish_files` die geänderten Dateien aus `neu/` ins Artefakt `fa05d02c-…` spielen (Fassung, die Aufgabe 1 gemessen hat, als `base_version`).
- [ ] Nach dem Hochladen: Bibliothek öffnen. Davids 4 Dokumente müssen noch da sein (Titel, Seitenzahl, Datum). Bildschirmfoto.
- [ ] 2 Knöpfe aus der Reparaturliste im Live-Artefakt an einer Testdatei nachklicken.

### Aufgabe 9: Bericht an David

**Datei:** `Basic Skills Studio Umzug/Bericht-Band-ABC-2026-12-0x.md`

- [ ] Zahlen A/B/C je Datei, vorher und nachher.
- [ ] Liste B mit Grund je Knopf.
- [ ] Liste repariert (Knopf, Ursache, Test, Commit).
- [ ] Liste offen (Knopf, Datei, Grund, was versucht wurde).
- [ ] Byte-Gleichheit je Datei: sha Original, sha nach Rückgängig, Speichern, Neuladen.
- [ ] Jede Zeile mit [gemessen], [gelesen] oder [vermutet].

---

## Drin / nicht drin

**Drin:** jeder Knopf des Bands, also alle Reiter, Kontext-Reiter und Überlauf-Menüs, in allen 14 Dateien im Modus «Original bearbeiten»; Reparatur jedes C und jedes gemeldeten Mangels; Byte-Prüfung nach Rückgängig, Speichern und Neuladen; Mischen und Hochladen nach Davids Regel; Bericht.

**Nicht drin** (nur, wenn David es so will):
- Panels, Kontextmenüs, ⌘K-Befehlssuche und Tastenkürzel ausserhalb des Bands, weil das Ziel «jeder Knopf des Bands» sagt.
- PDF mit Feldern, weil sie nicht im Ziel steht. Das Hochladen erzeugt keine neue PDF-Messung.
- Der normale Modus ausserhalb von «Original bearbeiten».
- Kombinationen mehrerer Knöpfe nacheinander. Gemessen wird jeder Knopf einzeln, ab frischer Datei.

## Selbstprüfung

- Ziel 1 → Aufgaben 2–5. Ziel 2 → Aufgabe 6 (Mängel: abhängig von Aufgabe 0). Ziel 3 → Schritt 6 in Aufgabe 3 und die Bedingung in Aufgabe 7. Ziel 4 → Aufgabe 9.
- Offen: die Mängelliste (Aufgabe 0). Der Code des Messwerkzeugs steht nicht im Plan, weil er auf `lib.js` aufbaut, dessen Schnittstelle erst in Aufgabe 3 gelesen wird.

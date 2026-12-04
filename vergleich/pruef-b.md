# Prüf-Agent B (Cloud), 04.12.2026

Zweig `nacht/pruef-b` ab `origin/nacht/gesamt` 5a2769d. Gelesen vorher: `UEBERGABE-CLOUD.md`, `REGELN-AGENTEN.md`, `vergleich/n3-inventar.md` (alle von `origin/nacht/berichte`).
Testdateien: Kopien aus `origin/nacht/testdateien` (`git archive … | tar -x` in den Scratchpad), `sha256sum -c SHA256SUMS`: 15/15 OK vor und nach allen Läufen [gemessen]. `zf-ls105-downloads.html` = `zf-ls105.html` (gleicher sha 2e4783…) → 14 verschiedene Dateien [gelesen, SHA256SUMS].
Arbeitsteilung: Teil 1 Leitung selbst; Teil 2 Sonnet-Agent (IDs zusätzlich durch Haiku-Agent abgeschrieben); Teil 3 Sonnet-Agent. Jeder Agent: eigener Chrome-Port (9601 / 9602), eigenes Profil, eigener Server-Port (8961 / 8962). Die Agenten-Befunde hat die Leitung nachgeprüft (unten je Teil: was selbst gemessen, was nur gelesen).

Abweichungen von REGELN-AGENTEN.md wegen Cloud: Mac-Pfade (`/private/tmp/…`, `~/Downloads` = 120) gibt es hier nicht; Downloads und Profile liegen im Scratchpad `/tmp/claude-0/s/038072112491/scratchpad/`. rsync fehlt (`which rsync` leer [gemessen]) → `testserver.sh` von Hand nachgebildet: `cp -a neu/. werkzeuge/site/neu/`, `einspielen.html`/`profil.js` nach `werkzeuge/site/`, dann `/usr/bin/python3 -I werkzeuge/testserver.py 8961 8962`. Chrome und Server sind am Ende beendet (`pgrep -fa "testserver|google-chrome"` leer [gemessen]).

## Teil 1: Bau und Tests

| Schritt | Befehl | Ergebnis |
|---|---|---|
| Bau | `/usr/bin/python3 -I bauen.py` | exit 0, `neu/index.html` 13 941 236 Bytes [gemessen] |
| test-ho | `for f in material-bau/werkzeug/test-ho-*.js; do node $f; done` | 24/24 exit 0, alle GRÜN [gemessen]; Zahlen je Reihe in `pruef-b/tests/test-ho-zusammen.txt` (z.B. test-ho-band 671, test-ho-verbund 9504, test-ho-umbruch-echt 1180, test-ho-css 1218) |
| alle-tests, Lauf 1 | `LW_Q01_LOG=…/q01log sh werkzeuge/q01/alle-tests.sh` | **ROT: 1 von 115 Reihen** [gemessen], `pruef-b/tests/alle-tests-lauf1.txt` |
| alle-tests, Lauf 2 (nach Fix) | `LW_Q01_LOG=…/q01log2 sh werkzeuge/q01/alle-tests.sh` | **GRÜN: 115 Reihen, 0 Fehler**, exit 0 [gemessen], `pruef-b/tests/alle-tests-lauf2.txt` |

**Rote Reihe in Lauf 1:** `bau (sh pruefen.sh)`. Ausgabe (`pruef-b/tests/lauf1-bau-pruefen.log`):
```
BLOECKE: direkte .bloecke-Zugriffe gestiegen: 364 statt 363. …
  35p-d-werkzeug.js: 1 statt 0
    35p-d-werkzeug.js:131: D.bloecke = bloecke;
  35p-e-felder-lp.js: 1 statt 0
    35p-e-felder-lp.js:259: var bl = (bloeckeVon ? bloeckeVon(r) : r.bloecke || []).filter(…)
```
Ursache [gelesen]: `35p-d-werkzeug.js:131` legt den CSS-Block-Zerleger `bloecke(css)` als `D.bloecke` ab. Das ist kein Rahmenzugriff, nur der Name trifft die Zählregel `\.bloecke\b`. `D.bloecke` wird sonst nirgends benutzt (`grep -rn "werkzeug\.bloecke" src material-bau werkzeuge` leer [gemessen]).
**Fix (klein, Commit 78b93aa):** umbenannt in `D.cssBloecke`, mit Kommentar «nacht/pruef-b». Danach `sh pruefen.sh` exit 0, «BLOECKE: … 363 (Grundwert 363)» [gemessen]; `node material-bau/werkzeug/test-ho-p-d.js` GRÜN 70 [gemessen].
**Nicht geändert, zur Kenntnis:** `35p-e-felder-lp.js:259` ist ein echter direkter Zugriff (Rückfall `r.bloecke`, wenn kein `bloeckeVon` übergeben wird). Der Weg in der Oberfläche übergibt `LW.rahmenBloecke` (35p-e:467) [gelesen]; nur der Test `test-ho-p-e.js:101` ruft ohne. Die Summe hält den Grundwert, weil anderswo ein Zugriff weggefallen ist. Umstellen entscheidet der Besitzer von 35p-e.
**rundgang-liste:** in beiden Läufen grün («315 Dateien, Liste aktuell» [gemessen]), `liste-pruefen.js --schreiben` war nicht nötig.

## Teil 2: Inventar im echten Browser

Weg [gemessen, Sonnet-Agent, `node inventar/lauf.js`]: `neu/index.html` über http://127.0.0.1:8961 → Befehlssuche → «HTML-Dossier übernehmen» → Dateidialog (Kopie `modell-original.html`) → «Original bearbeiten». Beleg: `LW.hoOriginal.offen()` ≠ null, Toast «HTML-Original geöffnet: modell-original.html». Danach je ID `LW.hoBand.status(id)` und `LW.hoBand.grundText(id)`. Zweite Datei `ls208-loesungen.html`: alle 477 gleich (Status hängt nur von der ID ab, `B.betroffen` [gelesen 35o]).
Abweichung vom Oberflächenweg: `window.showOpenFilePicker` vor dem Import auf `undefined` gesetzt, damit das Werkzeug `input[type=file]` nimmt. Grund: Der Picker der API lässt sich in Headless-Chrome per CDP nicht füllen (Fehler «Either nodeId, backendNodeId or objectId must be specified» [gemessen, Agent]).

IDs: 477 Zeilen, 477 eindeutig, Nr 1–477 lückenlos [gemessen: Haiku `ids.json`, Sonnet eigene Extraktion, Leitung `grep -cE '^\| [0-9]+ \|' n3-inventar.md` = 477].

| Status | Anzahl |
|---|---|
| aktiv | 420 |
| durch (läuft wie im Werkzeug) | 25 |
| **noch nicht gebaut** | **32** |
| deaktiviert | 0 |
| ohne jeden Eintrag (weder BEF noch GRUND) | 0 |

[gemessen] zweimal: Lauf des Agenten auf Bau deef4657…, Nachlauf der Leitung auf dem Bau nach dem Fix (3184cfbd…): gleiche Zählung, Status je ID identisch, 0 Konsolenfehler, in beiden Dateien (`pruef-b/inventar/roh-neuer-bau.json`).

**Ziel 0 × «noch nicht gebaut» ist auf nacht/gesamt nicht erreicht: 32 Ausnahmen.** Grund bei allen 32 derselbe Text: «Im Original-Modus noch nicht gebaut (wird gebaut; Weg über CSS, Attribute, Einfügen oder eine Anzeige über dem Original).» = Liste `ZURUECK` in `35o-ho-band.js:3585` [gelesen].
Ursache [gemessen mit `git grep -F "def('<id>'" origin/nacht/<zweig> -- src/js` und `git log origin/nacht/gesamt..origin/nacht/<zweig>`]: Alle 32 sind auf Zweigen gebaut, die noch **nicht in nacht/gesamt gemischt** sind:

| Nr | ID | gebaut auf |
|---|---|---|
| 103–105 | hilfslinie.neu, hilfslinie.setze, hilfslinie.loeschen | nacht/band (def) |
| 106, 107 | hilfslinien.zeigen, hilfslinien.sperren | nacht/band (35p-g-anzeige.js:688/689, `schalter(…)`) |
| 108 | hilfslinien.loeschen | nacht/band |
| 109–113 | raster.zeigen, raster.ausrichten, grundlinie.zeigen, grundlinie.einstellen, raster.einstellen | nacht/band |
| 175 | auswahlbereich.zeigen | nacht/band |
| 288 | navigation.zeigen | nacht/band |
| 316 | ansicht.absatzmarken | nacht/band (35p-g-anzeige.js:708, `schalter`) |
| 393 | lineal.zeigen | nacht/band (35p-g-anzeige.js:707, `schalter`) |
| 430 | sprache.wellen | nacht/band |
| 362–365, 367, 368 | master.dialog, muster.ueberschreiben, muster.loesen, muster.zuruecksetzen, master.zeigen, muster.anwenden | nacht/par-a |
| 369–371 | design.zeigen, design.anwenden, design.entfernen | nacht/par-a |
| 372, 373 | vorlagenpaket.zeigen, vorlagenpaket.anwenden | nacht/par-a |
| 374–377 | blattdesign.zeigen, blattdesign.anwenden, blattdesign.entfernen, seitenvorlage.zeigen | nacht/par-a |
| 439 | band:katalog:designs | nacht/par-a |

- nacht/band: 4 Commits vor nacht/gesamt (688ade2 Block 16/17 Anzeige, 455fdd0, ebaf4db, 28a37b7), merge-base 3d49718 → 14 IDs.
- nacht/par-a: 8 Commits vor nacht/gesamt (e20744b … fd6f6ef, Kern e95a898 «Master/Muster, Design, Blatt-Design, Vorlagenpaket, Seitenvorlage im Original»), merge-base 3d49718 → 18 IDs.
Nicht behoben: Das wäre das Mischen zweier fremder Zweige, kein kleiner Fix, und nacht/gesamt fasse ich nicht an. Ob die Bauten auf diesen Zweigen im Browser wirken, ist hier **ungeprüft** (nur `def(` gelesen). UEBERGABE-CLOUD nennt für nacht/band noch offen: Hilfslinie mit Maus, Einzug am Lineal, Einrasten, Navigation scrollt [gelesen].

Die 25 «durch» (unverändert wie im Werkzeug, kein GRUND): band.tastenhinweise, anzeige.ruhig, anzeige.deckend, einstellungen.zeigen, befehlsfeld, app.drucken, app.installieren, app.sicherung-jetzt, app.zeigen, app.menueleiste, ho.pdf-felder, export.pdf, export.broschuere, export.pdf-doppelseiten, export.pdf-formular, export.pdf-dialog, bibliothek.papierkorb, bibliothek.filter-zuruecksetzen, dokument.papierkorb, dokument.lernsituation, pdfwerkstatt.zeigen, meine-bilder.verwalten, befehlsfeld:befehle, befehlsfeld:dokumenttext, befehlsfeld:seiten [gemessen].
Grenze der Zählung: «aktiv» heisst nur «in BEF registriert», nicht «wirkt richtig». `LW.hoBand.aktiv(id)` ohne Auswahl ist je ID in `pruef-b/inventar/ergebnis.json` (Feld `aktiv_jetzt`) [gemessen].

## Teil 3: Browser-Speicher (14 Dateien, ein frisches Profil)

Sonnet-Agent, Chrome 9602, frisches Profil `sp/profil`, Server 8962, Ablauf `OHNEFSA=1 node skripte/ablauf.js 1 14` ohne Neustart und ohne Leeren. Reihenfolge: lernbegleiter-ls107, lzk210-lernende, lzk210-planung, lzk216-lernende, lzk216-planung, modell-folien, modell-original, modell, wissen-ls206, zf-ls105, zf-ls204-lp, ls208-loesungen, **ls208**, **ls105**. Je Datei echte CDP-Eingaben: Befehlssuche → «HTML-Dossier übernehmen» → «Original bearbeiten» → Doppelklick auf ein Wort → Marker `ZQnnx` tippen → Enter → «Speichern».

**Ergebnis: «Speicher voll» kommt nicht, bei keiner der 14 Dateien, auch nicht bei ls208 (1 553 210 B) und ls105 (5 182 637 B).** [gemessen, Agent; Leitung nachgeprüft: in allen 14 `ergebnis-teil-*.json` steht «Gespeichert», weder «voll» noch «Quota», `konsolenFehler` = [] (`python3 -I` über die Dateien)].
Weitere Belege [gemessen, Agent]: Toast «Gespeichert.» je Datei; ein zählender Beobachter auf `Storage.setItem` und `IDBObjectStore.put` fand 0 Fehler; nach Neuladen alle 14 Dokumente per `LW.ablage.laden` mit Marker gelesen, 0 Ladefehler.

Endstand (`speicher/haupt-endstand.json`, Leitung gelesen):
- localStorage: 54 Einträge, 1 429 990 Zeichen (Budget der Ablage `LS_BUDGET = 1500000`, 04-ablage.js:35 [gelesen]). Probe mit Wegwerf-Schlüssel: Danach passten noch 3 812 882 Zeichen [gemessen, Agent].
- IndexedDB `lw1-ablage/kv`: 105 Einträge, 7 088 465 Zeichen; davon ls105 81 Einträge / 5 285 493 Zeichen, ls208 21 Einträge / 1 459 216 Zeichen plus 4 localStorage-Teile / 123 570 Zeichen [gemessen, Agent].
- `navigator.storage.estimate()`: usage 6 635 520 B, quota 10 744 053 760 B [gemessen, Agent].
Warum es früher bei ls208 kam: nicht reproduziert. Die Ablage verteilt seit nacht/ablage (in gesamt) grosse Teile nach IndexedDB (Kommentar bei `LS_BUDGET`, «nacht-ablage») [gelesen]. Dass das die frühere Meldung beseitigt hat, ist [vermutet].

Abweichungen [Agent, gelesen in seinem Bericht]: Wie in Teil 2 `showOpenFilePicker` abgeschaltet, also keine Verbindung zur Originaldatei im Hauptlauf. Zusatzlauf mit OPFS-Handle («Datei am Ort», zweites frisches Profil): ebenfalls 14/14 gespeichert, kein Speicherfehler. Bei **modell-folien** ist aller sichtbare Text vom Skript erzeugt und laut Werkzeug nicht bearbeitbar; als Änderung diente darum ein Marker im Feld «Klassen» von `div#stage`, kein Textwort (passt zu UEBERGABE: «modell-folien → Art b», offen). Nach dem Hauptlauf ein Neustart mit demselben Profil, nur zum Messen von OPFS.
Die Speicherprüfung lief auf Bau deef4657… (vor der Umbenennung `D.cssBloecke`). Die Umbenennung berührt die Ablage nicht [gelesen], nachgemessen auf dem neuen Bau ist sie nicht.

## Belege im Zweig
- `vergleich/pruef-b/tests/`: alle-tests Lauf 1 und 2, Bau-Log der roten Reihe, test-ho-Zusammenfassung
- `vergleich/pruef-b/inventar/`: Bericht des Agenten, `ergebnis.json` (je ID nr, id, status, grund, aktiv_jetzt), `roh-neuer-bau.json` (Nachlauf Leitung), Skripte `lauf.js`, `lib.js`, `cdp.js`
- `vergleich/pruef-b/speicher/`: Bericht des Agenten, `ergebnis.json`, `tabellen.md` (je Datei und Schritt), `verteilung.md`, `haupt-endstand.json`, Skripte

## Zusammenfassung
- Teil 1: Bau ok, 24/24 test-ho grün, alle-tests nach Fix **115/115 grün**; 1 rote Reihe (BLOECKE) behoben in 78b93aa.
- Teil 2: 477 IDs, **32 «noch nicht gebaut»**, alle auf nacht/band (14) und nacht/par-a (18) gebaut, aber nicht in nacht/gesamt gemischt; 0 ohne Eintrag, 0 Konsolenfehler.
- Teil 3: **kein «Speicher voll»** bei 14 Dateien in einem Profil, ls208 und ls105 zuletzt.

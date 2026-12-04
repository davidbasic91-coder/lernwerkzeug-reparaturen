# Übergabe «Original bearbeiten», Art b (Agent artb, Cloud, 04.12.2026)
Kennzeichen: [gemessen] / [gelesen] / [vermutet]. Zweig nacht/artb, Stand siehe letzter Commit. Kein Push durch mich.

## 1. Was gebaut ist (Code, im Zweig)
- Merge origin/nacht/gesamt (f96af9b) in nacht/artb (Band 35o, 35p-*, 35n). Konflikte in src/REIHENFOLGE.json (35q nach 35m) und 35c (Botschaften frageauswahl/ziehmodus + inventar + GRUENDE erz, TASTEN b,i,u,k,f6) von Hand gelöst.
- 35q-ho-erzeugt.js:
  - Vorlagen mit ${…} liefern ihre festen Stücke als Literale (`teil:true`); Literale sind nach Stelle sortiert. setzeLiteral prüft Stücke mit Gegenapostrophen.
  - HTML-Verweise (&shy;, &amp;, &nbsp;, numerisch) in HTML-Zeichenketten: Text mit Verweis wird in Stücke ohne den Verweis zerlegt (dekodiere/trefferIn); der Verweis bleibt beim Ändern erhalten.
  - Nachbartexte (hinweis.nachbarn je Knoten {vor,nach}) entscheiden bei mehrfachem Wortlaut (nachbarnPassen), nach dem Tag-Kontext.
- 35c-ho-bruecke.js:
  - Brücke schickt `nachbarn` mit wunsch (erzFelder), prüft sie (Handler wunsch).
  - flushLiteral verschiebt Offsets bei mehreren Änderungen in derselben Zeichenkette (versch) und prüft immer den Ausgangstext.
  - **Entscheid zur Prüfung durch David/Leitung:** ein Klick auf reinen Text (kein a[href], button, summary, Feld, [onclick], [tabindex], Rolle, kein cursor:pointer) wird in der Brücke mit stopPropagation angehalten, damit Eigenaktionen der Datei (z. B. modell-folien: Klick blättert die Folie, rechts vorwärts, links zurück) das Ziel des Doppelklicks nicht wegbewegen. Ohne das waren Folientexte ab Folie 2 nicht anklickbar. Es schaltet Klick-Eigenaktionen auf Fliesstext im Bearbeitungsmodus ab; bitte entscheiden, ob das bleibt.
- 35d: wunsch reicht `nachbarn` durch.
- Tests: material-bau/werkzeug/test-ho-erzeugt.js angepasst (A6, C10) und erweitert (C10b/c, E1-E4 Verweise, F1-F3 Nachbarn): «GRÜN: 76 bestanden» [gemessen]. Die übrigen test-ho-*.js liefen nach dem Merge bis test-ho-verbund grün (logs/tests-merge.log), danach habe ich 35c/35d/35q geändert und NUR test-ho-erzeugt neu gefahren. **Alle test-ho-*.js, pruefen.sh und werkzeuge/q01/alle-tests.sh sind nach den letzten Änderungen noch nicht gelaufen** (rundgang-liste evtl. neu: `node werkzeuge/q01/liste-pruefen.js --schreiben`).

## 2. Was belegt ist
- modell-folien Regel 5 [gemessen, erg/modell-folien/dl-l-14/{1,2}, logs/artb13-mf.log]: Titel auf Folie 1 «Transparente Leistungs­erwartungen.» (mit &shy;): Wort ändern, «Geändert: Das Skript der Datei erzeugt den neuen Text.», Download 1 sha 3278d063… (≠ Original), Download neu geöffnet (file://): «ZQb Leistungs­erwartungen.» sichtbar, Rückgängig, Download 2 sha 899e8849a939fa17e8a45fbe9951c405e09a72519f7012f90bd9dccb5845d607 = Original.
- modell-folien Klopfen [gemessen, logs/alle-modell-folien-4.log, ausgewertet mit mess/tabelle.py]: 244 Stellen auf den Folien 1 bis 15 und im Notizen-Panel; 231 bearbeitbar (l 215, mehrfach-aber-gelöst 16), 13 abgelehnt. Quelle nach keinem Doppelklick verändert (kein «QUELLE GEÄNDERT» im Lauf).
- zf-ls105 Klopfen [gemessen, logs/alle-zf-ls105.log, erg/zf-ls105/alle.json]: 66 Stellen; Download nach dem Lauf = Kopie (sha 2e4783ee…).
- Alt-Beleg Mac (nicht von mir in der Cloud wiederholt): zf-ls105 drei Rundläufe sha2 = 2e4783ee… (erg/zf-ls105/ergebnis.json aus dem Mac-Lauf liegt im Zweig unter werkzeuge/artb-messung/erg).

## 3. Offen
### modell-folien, 13 abgelehnte Stellen (logs/alle-modell-folien-4.log, Zeilen «abgelehnt»)
- «Analysieren» (nr 40), «1,5 Min.» (79), «1» (89), «4» (101), «Rückmelden» (102), «Individuell» (119): liegen rechts, im Lauf war das Notizen-Panel (Taste N, 40 % Breite) offen und deckt sie ab [vermutet, nicht nachgemessen]. Wiederholen mit geschlossenem Panel (Taste N nochmals).
- «A» (176), «B» (180): mehrfach (6-mal im Skript), Nachbartexte reichen nicht. «A» (239), «B» (241), «C» (243): SVG-Text im Peer-Check-Ring, Meldung «kommt vom Skript» [vermutet: SVG-Text-Knoten; nicht untersucht].
- «12:00» (219): berechnet (Timer), bleibt abgelehnt mit Grund «berechnet».
- «Moderationskarten und Stifte» (320): steht 3-mal im Skript (mehrfach).
- Folie 16 (und Reste von 15) nicht geklopft: der Lauf erreichte das Zeitlimit (3600 s unter Last). Der Gesamt-Download-sha des Folien-Laufs fehlt aus demselben Grund. erg/modell-folien/dl-alle/modell-folien.html (sha 1b05cccd…) stammt aus dem ersten Lauf VOR den Fixes, in dem ein Messklick ausserhalb des Rahmens das Werkzeug traf; kein gültiger Beleg.
- Weitere Rundläufe modell-folien (Notizen-Text nr 287, Folie-1-Wort nr 21) scheiterten am Aufbau (setFileInputFiles «No node found», Last); lib.js hat jetzt Wiederholungen, aber nicht neu gefahren.
### lernbegleiter-ls107: nicht gemessen (weder Klopfen noch Rundlauf).
### Die übrigen 10 Dateien (ls105, zf-ls204-lp, ls208-loesungen, ls208, lzk210-lernende, lzk210-planung, lzk216-lernende, lzk216-planung, modell-original, wissen-ls206): nicht gemessen (Reihenlauf mess/lauf.sh wurde abgebrochen). Regel-6-Rundlauf je Datei steht aus.
### zf-ls105: 13 Stellen Art k abgelehnt (nr 50–63: Titel und Nummern der Inhaltsspur), Meldung leer (kein contenteditable) im Klopf-Lauf [gemessen]. Der Mac-Rundlauf hatte «b-K Spurtitel Worum es geht» bestanden. Bisherige Ursache: nicht geklärt. Spur-Einträge sind Links (a[href]); der Link-Pfad der Brücke (LINK_WARTEN 450 ms, Sprung) könnte das Doppelklick-Ziel verschieben [vermutet]. Ein Einzelversuch (`node artb13.js zf-ls105 nr:50`) war gestartet, kam nicht zum Ergebnis. Weitere Ablehnungen im selben Lauf: nr 48/61 «Fachbegriffe auf einen Blick» (Link; Literal Doppelgänger), 65 «Zurücksetzen», 1912/1913 «Zurück zum Denkraum»/«Drucken» (Schaltflächen), 17 und 421/575/1175/1505 «LS 1.05», «02»…«05» (berechnet), 84 «01» (Attribut); 35 S1-Stellen davon 23 nicht anklickbar (zugeklappte Kapitel, sichtbar=false).
### Fett (Formatieren) auf Skript-Text in zf-ls105: **nicht gebaut**. Bekannt [gelesen]: der Band-Befehl (35o texte()/R.pruefeAuswahl) meldet «skript», wenn die Zahl der Textknoten im Quellelement ≠ der in der Ansicht ist oder ein Knoten keine Quelle hat. Ein Debuglauf mit mess/fett.js (`node fett.js zf-ls105 "Lektionen"`) kam nicht zum Ergebnis (Aufbaufehler). Der Text «Lektionen» steht als `<dt>` im Körper (Art a), das Problem liegt also in der Auswahl-Prüfung, nicht im Literal. Für echten Art-b-Text (Literal) wäre Fett nur in HTML-Zeichenketten sinnvoll (`<b>` in eine Textzeichenkette würde sichtbar).

## 4. Mess-Skripte (vergleich/artb/mess)
Voraussetzungen: Worktree gebaut (`/usr/bin/python3 -I bauen.py`), `neu/` nach `werkzeuge/site/neu` kopiert plus `werkzeuge/einspielen.html`, `werkzeuge/profil.js` nach `werkzeuge/site/`, Server `python3 -I werkzeuge/testserver.py 9701`. Testdateien (Kopien) in einen Ordner `dateien/` neben `mess/`, oder `ARTB_DATEIEN=<Ordner>`. Chrome `/usr/bin/google-chrome`, Port 9601 (cdp.js, --no-sandbox). lib.js löscht showOpenFilePicker (sonst kommt kein Dateidialog mit backendNodeId) und wiederholt den Aufbau bis 4-mal. Nur ein Chrome gleichzeitig.
- `node alle13.js <kurz> [--blaettern --n=17]`: alle Stellen mit Skript-Text, echter Doppelklick, Escape, Quelle unverändert?; am Ende Speichern + Download-sha. `--blaettern`: öffnet das Notizen-Panel (N) und blättert mit Pfeil rechts, klopft jede Folie. Ausgabe auf stdout, erg/<kurz>/alle.json am Ende.
- `node artb13.js <kurz> [nr:<n> | q|<Text> | art|<Text>]`: Rundlauf nach Regel 6 (ändern, Download, neu öffnen, Rückgängig, Download, sha).
- `node fett.js <kurz> "<Text im Knoten>" [wort]`: Doppelklick + Band «Fett», Toasts, Quelle.
- `python3 -I tabelle.py <kurz>`: zählt aus logs/alle-<kurz>*.log.
- `lauf.sh`: Reihenlauf über die 13 Dateien (Zeitlimits bei Last grosszügig).
- klass.js/klass2.js/dbg.js: Offline-Zuordnung mit node (WORKTREE=<Worktree> ARTB_DATEIEN=<Ordner> node klass2.js modell-folien).
Grundlage: Folien-Text steht in modell-folien als JSON-Objekt `const DATA = {…}` im einzigen <script>; slides[i].html ist HTML als Zeichenkette, steps[] die Notizen; die Seite baut daraus per innerHTML. Daher ist der Weg «Zeichenkette im Skript ändern» (Art l) richtig und gebaut.

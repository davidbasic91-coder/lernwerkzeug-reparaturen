# Prüfung Browser-Speicher: 14 Testdateien in einem Chrome-Profil

Stand: gemessen im Browser (Chrome for Testing 158.0.8127.88, headless=new, `google-chrome --version`), Seite http://127.0.0.1:8962/neu/index.html (Repo nacht/pruef-b, nicht verändert).

## Antwort
**Speicher voll: NEIN, bei keiner der 14 Dateien, auch nicht bei ls208 (1 553 210 Bytes) und ls105 (5 182 637 Bytes).** [gemessen]
- Kein Toast mit Speicher-/Quota-Text (alle Toasts je Speichern: nur «Gespeichert.»), 0 Konsolenfehler und 0 Warnungen je Datei (Log/Runtime, alle Rahmen), `QuotaExceededError` nirgends.
- Beobachter in der Seite (`Storage.prototype.setItem` und `IDBObjectStore.prototype.put` umhüllt, nur zählend): 0 fehlgeschlagene localStorage-Schreibvorgänge, 0 IndexedDB-Fehler, in allen 14 Schritten.
- Weil nichts scheiterte, gibt es keine Ursachenmessung des Fehlers. Die Messwerte stehen trotzdem in jeder Zeile unten.

## Ablauf (wie ein Nutzer, ein Profil, kein Leeren)
Reihenfolge: lernbegleiter-ls107, lzk210-lernende, lzk210-planung, lzk216-lernende, lzk216-planung, modell-folien, modell-original, modell, wissen-ls206, zf-ls105, zf-ls204-lp, ls208-loesungen, **ls208**, **ls105**.
Je Datei: Seite neu laden (`Page.navigate`, Speicher bleibt), Befehlssuche öffnen (Maus), «HTML-Dossier übernehmen» tippen (Tastatur), Enter, Datei wählen, Knopf «Original bearbeiten» (Maus), Doppelklick (Maus, clickCount 2) auf ein Wort, Marker `ZQnnx` tippen (Tastatur), Enter, Knopf «Speichern» (Maus). Alles als `Input.dispatch*`-Ereignisse über CDP.
Beleg «gespeichert» je Datei, alle drei erfüllt: (1) Stand-Anzeige `.lw-ho-stand` = «Gespeichert», (2) Toast «Gespeichert.», (3) Marker steht in der Ablage (Suche über alle localStorage-Werte und alle IndexedDB-Werte). Zusätzlich nach dem Lauf: Seite neu geladen, alle 14 Dokumente per `LW.ablage.laden` geladen, Marker `ZQ01x` … `ZQ14x` je im richtigen Dokument vorhanden, 0 Ladefehler (`ende-lesen.json`).
Die 14 Kopien in sp/dateien/ sind nach dem Lauf byteidentisch mit den Originalen (sha256, `sha-kopien.txt` gegen `sha-original.txt`, 14 von 14 gleich). Die Originale wurden nie geschrieben.

## Abweichungen vom Auftrag (ehrlich)
1. **Dateiwahl:** Chrome meldet `showOpenFilePicker`; das Werkzeug benutzt dann den echten Dateidialog (35n `hoWeb.waehle`), den ich über CDP nicht bedienen kann. Im Hauptlauf ist `window.showOpenFilePicker` deshalb per `Page.addScriptToEvaluateOnNewDocument` abgeschaltet; das Werkzeug nimmt den klassischen Weg (`input[type=file]`, 48-import-html.js `waehleKlassisch`). Die Datei setze ich per `DOM.setFileInputFiles` mit `objectId` des Eingabefelds (das Ereignis `Page.fileChooserOpened` liefert in Chrome 158 keine `backendNodeId`). Folge: Im Hauptlauf gibt es keine Verbindung zur Originaldatei, kein «Gespeichert, auch in der Originaldatei», keine OPFS-Sicherung.
2. **Zusatzlauf (nicht verlangt, zweites frisches Profil sp/profil-fsa, gleiche Reihenfolge):** `showOpenFilePicker` durch einen Ersatz ersetzt, der die Datei in OPFS ablegt und einen echten `FileSystemFileHandle` liefert. So läuft der Weg «Datei am Ort» (35n: Handle in IndexedDB `lw-ho-web`, Frage «Originaldatei ersetzen?» → Knopf «Ersetzen», `createWritable`, OPFS-Sicherung der alten Bytes). Ergebnis gleich: 14 von 14 gespeichert, kein Speicherfehler.
3. **modell-folien:** Der gesamte sichtbare Text dieser Datei kommt vom Skript; Doppelklick auf Wörter zeigt «Dieser Text kommt vom Skript der Datei. Er lässt sich hier nicht ändern.» (so vorgesehen, 35d Zeile 184). Echte Änderung stattdessen: Klick auf den Folienrand wählt `div#stage`, Marker in das Feld «Klassen» getippt, Enter (die Quelle enthält danach den Marker: `LW.hoOriginal.quelle()`), dann «Speichern». Das ist ein Ersatz, kein Textwort.
4. **Entwicklungsläufe:** Vor dem Hauptlauf lief ich das Skript mehrfach auf einem Profil an gleicher Stelle (Port 9602) zum Debuggen. Dieses Profil habe ich vor dem Hauptlauf gelöscht (Chrome beendet, `rm -rf profil`, neu gestartet). Der Hauptlauf selbst lief ohne Neustart und ohne Leeren durch alle 14 Dateien. **Nach** dem Hauptlauf habe ich Chrome einmal mit demselben Profil neu gestartet, um OPFS zu messen (nichts geändert).
5. **Beobachter:** `Storage.prototype.setItem`, `IDBObjectStore.prototype.put`, `HTMLInputElement.prototype.click` und ein MutationObserver auf `.lw-toast-text` sind in der Seite eingehängt (rufen das Original unverändert auf). Sie verändern das Speicherverhalten nicht.
6. **estimate():** `navigator.storage.estimate().usage` ist in headless grob (Stufen); die Zeichenzählungen von localStorage und IndexedDB sind die genaueren Werte.

## Wo wird was abgelegt (gelesen im Code, bestätigt durch Messung)
- **Kleine und mittlere Teile: localStorage**, Schlüssel `lw1:d-<id>-g<gen>-t<n>` (Teile), `lw1:d-<id>` (Kopf), `lw1:index`, plus Einstellungen `lw1-ui:*`. Ein Dokument wird in Teile von etwa 60 000 Zeichen geschnitten (04-ablage.js `TEIL_MIN` 60000, `TEIL_ZIEL` 40000, `teileNachSeiten`); 35d speichert über `LW.ablage.speichern` (Zeilen 109, 770, 793).
- **Grosse Teile: IndexedDB** Datenbank `lw1-ablage`, Fach `kv`, gleicher Schlüssel ohne Vorsilbe `lw1:` (04-ablage.js Zeilen 29 bis 36, 46 bis 105). Regel in `browserKv().set`: Eintrag länger als `GROSS_ZEICHEN` = 100 000 Zeichen **oder** localStorage-Budget `LS_BUDGET` = 1 500 000 Zeichen der Ablage aufgebraucht → IndexedDB; auch wenn localStorage `setItem` fehlschlägt, weicht `set` nach IndexedDB aus. Nur wenn auch IndexedDB scheitert, kommt der Fehler «Der Browser-Speicher ist voll oder gesperrt.».
- **Quota-Erkennung:** 00-kern.js Zeile 71/72 (`grundAus`): `QuotaExceededError`, `NS_ERROR_DOM_QUOTA_REACHED`, Code 22 oder 1014 oder Text «quota/storage full/Speicher voll» → «Der Speicher im Browser ist voll. Lösche alte Dokumente oder leere den Papierkorb …». Dieser Satz erschien nie.
- **Nur im Weg «Datei am Ort» (Zusatzlauf):** IndexedDB `lw-ho-web`/`dateien` (Handle, sha, je Dokument rund 130 Zeichen) und OPFS `lw-sicherung/` (Kopie der alten Originalbytes, einmal je Datei und Sitzung, 35n `opfsSicherung`).
- Verteilung am Ende des Hauptlaufs (`ende-verteilung.json`):

| Dokument (Titel) | localStorage: Einträge / Zeichen | IndexedDB lw1-ablage: Einträge / Zeichen |
|---|---|---|
| LS 1.05 Arbeitsdossier (d_mx8rya2d2yfl3) | 2 / 1319 | 81 / 5285493 |
| LS 2.08 Arbeitsdossier (d_mx8rxyfu2ifv4) | 4 / 123570 | 21 / 1459216 |
| LS 2.08 Lösungen zum Arbeitsdossier (d_mx8rxn6v2yi7f) | 5 / 151608 | 0 / 0 |
| LS 2.04 — Fachliche Zusammenfassung mit Lehrpersonen-Ebene (d_mx8rxbsa26ktk) | 5 / 183774 | 0 / 0 |
| LS 1.05: Fachliche Zusammenfassung (d_mx8rwxvu2fgsv) | 3 / 97717 | 1 / 116334 |
| LS 2.06 Fachliche Zusammenfassung (d_mx8rwmk92892q) | 3 / 65884 | 1 / 119700 |
| Modelllektion Transparente Leistungserwartungen (d_mx8rwb7o23veu) | 4 / 99705 | 0 / 0 |
| Modelllektion Transparente Leistungserwartungen (d_mx8rvzxr2etiv) | 4 / 99715 | 0 / 0 |
| Modelllektion Merkmal 9 – Folien (d_mx8rvh4e2oupg) | 4 / 77145 | 0 / 0 |
| lzk216-planung (d_mx8rv5u42fx0o) | 2 / 79313 | 0 / 0 |
| lzk216-lernende (d_mx8ruurw2xpnb) | 2 / 78441 | 0 / 0 |
| lzk210-planung (d_mx8rujjw20evw) | 4 / 111498 | 0 / 0 |
| lzk210-lernende (d_mx8ru8cx2euz1) | 4 / 88406 | 0 / 0 |
| Lernbegleiter LS 1.07 (d_mx8rtwtv2bvzs) | 4 / 168094 | 1 / 107722 |

  Weitere localStorage-Schlüssel: `lw1:index` 1858, `lw1-ui:bereiche2` 161, `lw1-ui:bereiche` 83, `lw1-ui:zuletzt` 17 Zeichen. IndexedDB `lw1-ablage`/`kv`: 105 Einträge, 7 088 465 Zeichen; kein Eintrag gehört zu keinem Dokument.
  Zeichenzahl localStorage (Schlüssel + Werte) am Ende: 1 429 990 (Befehl: Summe über `localStorage.key(i).length + getItem(...).length`).
  Auffällig [gemessen]: ls105 (5,2 MB) liegt fast ganz in IndexedDB (81 Einträge, 5 285 493 Zeichen) und passt allein nicht in localStorage; ls208 (1,55 MB) mit 21 IndexedDB-Einträgen (1 459 216 Zeichen) und 123 570 Zeichen im localStorage.

## Grenzen (gemessen)
- localStorage: Probe mit einem Wegwerf-Schlüssel nach dem Lauf: weitere 3 812 882 Zeichen gingen noch hinein, dann `QuotaExceededError`; 1 429 990 + 3 812 882 = 5 242 872, also die Grenze von etwa 5 Mi Zeichen. Der Wegwerf-Schlüssel wurde entfernt (Summe danach wieder 1 429 990). Belegt waren am Ende also 27 Prozent.
- `navigator.storage.estimate()`: quota 10 744 053 760 Bytes, usage am Ende des Hauptlaufs 6 635 520 (alles `indexedDB`); im Zusatzlauf 23 094 644 (indexedDB 6 635 520, fileSystem 16 459 124 = OPFS: testdateien 8 226 400 + lw-sicherung 8 226 398 Bytes, 28 Dateien).

## Tabellen je Datei (Messwerte nach dem Speichern)
Alle Messwerte aus `ergebnis-teil-NN.json` (Hauptlauf) und `fsa/ergebnis-teil-NN.json` (Zusatzlauf). «localStorage Zeichen» = Summe Schlüssel + Werte aller Einträge.

### Hauptlauf (Profil sp/profil, Dateiwahl über input[type=file], showOpenFilePicker abgeschaltet)

| Nr | Datei | Bytes | Öffnen (Import/bereit ms) | Änderung | Stand | Toast | gespeichert (Beleg: Marker in Ablage) | Konsolenfehler | LS-Fehler/IDB-Fehler (Beobachter) | usage (estimate) | localStorage Zeichen (Schl.+Werte) | IDB lw1-ablage Einträge / Zeichen |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | lernbegleiter-ls107 | 243291 | ja (105/706) | Doppelklick auf Wort «Übersicht», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 168676 | 1 / 107722 |
| 2 | lzk210-lernende | 73924 | ja (106/274) | Doppelklick auf Wort «ganze», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 257331 | 1 / 107722 |
| 3 | lzk210-planung | 101510 | ja (103/321) | Doppelklick auf Wort «Kette», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 369078 | 1 / 107722 |
| 4 | lzk216-lernende | 64684 | ja (108/288) | Doppelklick auf Wort «ganze», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 447694 | 1 / 107722 |
| 5 | lzk216-planung | 70962 | ja (105/330) | Doppelklick auf Wort «Kette», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 527182 | 1 / 107722 |
| 6 | modell-folien | 66109 | ja (105/316) | Ersatz (kein Text bearbeitbar): Klick auf Rand, Element div# | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 604593 | 1 / 107722 |
| 7 | modell-original | 92041 | ja (110/405) | Doppelklick auf Wort «Merkmal», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 704589 | 1 / 107722 |
| 8 | modell | 92037 | ja (103/486) | Doppelklick auf Wort «Merkmal», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 192512 | 804575 | 1 / 107722 |
| 9 | wissen-ls206 | 168177 | ja (104/380) | Doppelklick auf Wort «Bedeutung», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (IndexedDB) | 0 | 0/0 | 229376 | 870690 | 2 / 227422 |
| 10 | zf-ls105 | 201904 | ja (104/571) | Doppelklick auf Wort «betreuten», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 282624 | 968638 | 3 / 343756 |
| 11 | zf-ls204-lp | 173672 | ja (104/480) | Doppelklick auf Wort «Lernende», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 282624 | 1152741 | 3 / 343756 |
| 12 | ls208-loesungen | 142240 | ja (104/260) | Doppelklick auf Wort «ethischen», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (localStorage) | 0 | 0/0 | 282624 | 1304655 | 3 / 343756 |
| 13 | ls208 | 1553210 | ja (108/646) | Doppelklick auf Wort «Ethische», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (IndexedDB) | 0 | 0/0 | 1679360 | 1428483 | 24 / 1802972 |
| 14 | ls105 | 5182637 | ja (104/1629) | Doppelklick auf Wort «ermöglichen», Marker getippt, Enter | Gespeichert | Gespeichert. | ja (IndexedDB) | 0 | 0/0 | 6635520 | 1429987 | 105 / 7088465 |

### Zusatzlauf (Profil sp/profil-fsa, showOpenFilePicker durch OPFS-Handle ersetzt = Weg «Datei am Ort»)

| Nr | Datei | Bytes | Öffnen (Import/bereit ms) | Änderung | Stand | Toast | gespeichert (Beleg: Marker in Ablage) | Konsolenfehler | LS-Fehler/IDB-Fehler (Beobachter) | usage (estimate) | localStorage Zeichen (Schl.+Werte) | IDB lw1-ablage Einträge / Zeichen |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | lernbegleiter-ls107 | 243291 | ja (103/766) | Doppelklick auf Wort «Übersicht», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 679896 | 168676 | 1 / 107722 |
| 2 | lzk210-lernende | 73924 | ja (102/328) | Doppelklick auf Wort «ganze», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 828184 | 257331 | 1 / 107722 |
| 3 | lzk210-planung | 101510 | ja (108/319) | Doppelklick auf Wort «Kette», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1031640 | 369078 | 1 / 107722 |
| 4 | lzk216-lernende | 64684 | ja (102/316) | Doppelklick auf Wort «ganze», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1161448 | 447694 | 1 / 107722 |
| 5 | lzk216-planung | 70962 | ja (102/246) | Doppelklick auf Wort «Kette», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1303808 | 527182 | 1 / 107722 |
| 6 | modell-folien | 66109 | ja (102/251) | Ersatz (kein Text bearbeitbar): Klick auf Rand, Element div# | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1436472 | 604593 | 1 / 107722 |
| 7 | modell-original | 92041 | ja (101/465) | Doppelklick auf Wort «Merkmal», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1620992 | 704589 | 1 / 107722 |
| 8 | modell | 92037 | ja (102/472) | Doppelklick auf Wort «Merkmal», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 1805468 | 804575 | 1 / 107722 |
| 9 | wissen-ls206 | 168177 | ja (102/337) | Doppelklick auf Wort «Bedeutung», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (IndexedDB) | 0 | 0/0 | 2179110 | 870690 | 2 / 227422 |
| 10 | zf-ls105 | 201904 | ja (102/424) | Doppelklick auf Wort «betreuten», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 2636574 | 968638 | 3 / 343756 |
| 11 | zf-ls204-lp | 173672 | ja (102/350) | Doppelklick auf Wort «Lernende», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 2984339 | 1152741 | 3 / 343756 |
| 12 | ls208-loesungen | 142240 | ja (106/405) | Doppelklick auf Wort «ethischen», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (localStorage) | 0 | 0/0 | 3269255 | 1304655 | 3 / 343756 |
| 13 | ls208 | 1553210 | ja (104/757) | Doppelklick auf Wort «Ethische», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (IndexedDB) | 0 | 0/0 | 7772817 | 1428483 | 24 / 1802972 |
| 14 | ls105 | 5182637 | ja (109/1580) | Doppelklick auf Wort «ermöglichen», Marker getippt, Enter | Gespeichert | Gespeichert, auch in der Originaldatei. | ja (IndexedDB) | 0 | 0/0 | 23094644 | 1429987 | 105 / 7088465 |


Gespeichert-Prüfung je Zeile: Stand-Anzeige «Gespeichert» + Toast + Marker in Ablage; nach Neuladen alle 14 Marker lesbar. Dauer von Klick «Speichern» bis «Gespeichert»: 133 bis 268 ms (Hauptlauf; ls208 136 ms, ls105 268 ms; modell-folien 251 ms), gemessen im Skript (`speichernMs`).

## Dateien
- sp/ergebnis.json, sp/bericht.md, sp/tabellen.md, sp/verteilung.md, sp/zeilen.json
- sp/ergebnis-teil-01..14.json (Hauptlauf, je Datei vorher/nachher-Messung, Toasts, Konsole), sp/lauf.log; sp/fsa/ergebnis-teil-01..14.json, sp/fsa/lauf.log
- sp/ende.json, sp/ende-lesen.json, sp/ende-verteilung.json, sp/haupt-endstand.json, sp/fsa-endstand.json
- Skripte: sp/skripte/lib.js (CDP-Client, Messung), ablauf.js (Ablauf), ende.js, ende2.js, opfs.js, bericht.py; sp/entwicklung/ (Ergebnisse der Debug-Läufe, nicht gültig)

## Befehle
```
mkdir -p sp/dateien sp/dl; cp td/testdateien/<14 Namen>.html sp/dateien/        (Kopien, Originale nie geschrieben)
sha256sum td/testdateien/*.html > sp/sha-original.txt
/usr/bin/google-chrome --headless=new --no-sandbox --use-mock-keychain --password-store=basic --no-first-run \
  --user-data-dir=.../sp/profil --remote-debugging-port=9602 about:blank
OHNEFSA=1 node skripte/ablauf.js 1 14        # Hauptlauf (Nr 13 = ls208, Nr 14 = ls105)
node skripte/ende.js ; NURLESEN=1 node skripte/ende.js ; node skripte/ende2.js   # Nachprüfung nach Neuladen, Verteilung, localStorage-Grenze
# Zusatzlauf mit zweitem frischem Profil .../sp/profil-fsa:
FSA=1 node skripte/ablauf.js 1 14 ; node skripte/opfs.js fsa close ; node skripte/opfs.js haupt close
python3 -I skripte/bericht.py
```
Chrome ist beendet (`pgrep -f remote-debugging-port=9602` gibt 0), der Testserver auf 8962 läuft weiter.

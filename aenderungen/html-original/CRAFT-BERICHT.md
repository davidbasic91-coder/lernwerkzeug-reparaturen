# Craft-Bericht: HTML-Original bearbeiten – Etappe 2 und 4 (03.12.2026)

Auftrag: `.craft/html-original/CRAFT-AUFTRAG.md` (Tasks 2.1, 2.2, 4.1, Oberfläche 4.2, 4.3, 4.4, Einbinden 2.3/7.1).
Arbeitsbaum `.craft/html-original`, Zweig `craft-ho-ansicht`, Commits `79ea88e` und `19a157c` (auf `d3ddfcb`, das die Leitung während der Arbeit vorgespult hat). Kein Push, kein PR.
Kennzeichnung: **gemessen** = selbst per Befehl oder im Browser gesehen · **gelesen** = im Code/in Dateien gesehen · **vermutet**.

## Kurzfassung

- Alle Tasks gebaut, je Modul ein Node-Test, alle grün; `sh pruefen.sh` OK; `sh werkzeuge/q01/alle-tests.sh` **GRÜN 101 Reihen** (vorher 95) – gemessen.
- Im Browser geprüft (Chrome headless über CDP, Testserver `sh werkzeuge/testserver.sh 8941`, echte Maus- und Tastenereignisse): Öffnen über den Dialog, Text ändern, Kopie und Skript-Text abgelehnt, Panel, Stil-Regeln mit dem echten 35j, Einfügen, Suchen/Ersetzen, Rückgängig/Wiederholen, Speichern, Neuladen, Herunterladen (nur die Stelle anders, BOM byte-gleich), Umbruch, Überlauf, Kompatibilitätsblock, gefälschte Botschaften; Konsole in Werkzeug und Rahmen leer – gemessen.
- **Nicht geprüft:** Mac-App (Öffnen/Speichern am Ort, relative Dateien als `data:`), das echte Artifact (CSP), echte Dossiers (Regel: prüft die Leitung).
- Weil die Fragen in diesem Projekt auf «selbst entscheiden» standen, habe ich einige Punkte selbst entschieden. Sie stehen unten unter **«Selbst entschieden – bitte prüfen»**.

## Je Task

| Task | Stand | Beleg |
|---|---|---|
| 2.1 Brücke `35c-ho-bruecke.js` | erledigt | Test 53 grün (gemessen); im Browser: Port mit Nonce kommt an, Brückenskript entfernt sich, `localStorage`/`sessionStorage`-Ersatz, `pushState` ohne Wirkung, `#`-Link rollt (Adresse bleibt `about:srcdoc`), fremder Link nur Meldung, `window.print` → Meldung, gefälschte `port`/`taste`/`text`-Botschaften des Datei-Skripts ohne Wirkung, keine CSP-Meta (gemessen) |
| 2.2 Ansicht `35d-ho-ansicht.js` + `35d-ho.css` | erledigt (Mac-App-Teil ungeprüft) | Test 42 grün; Browser: Hülle mit eigener Panel-Spalte (K4), Text ändern = nur die Stelle (Entitäten bleiben), Esc beendet, ⌘Z/⌘⇧Z aus dem Rahmen, Speichern, Neuladen, Bibliothekskarte, Herunterladen byte-genau, Bauart A/B/C/D erkannt, Umbruch nach Fertigstellen = ein Schritt mit dem Text, Überlauf-Anzeige (gemessen) |
| 2.3 Einbinden | erledigt | REIHENFOLGE.json, 16-rahmen, 16c-tabs, 06-modell, 13g, 17f, 63h, 41; `liste-pruefen.js --schreiben` (gemessen: «Liste geschrieben: 305 Dateien», Prüfung grün) |
| 4.1 Panel `35f-ho-panel.js` | erledigt | Test 33 grün; Browser: Pfad anklickbar, ↑↓←→ im Pfad, Fokus bleibt, Enter = Text bearbeiten, Live-Region sagt «Gewählt: html › body › …», Klassen/Attribute/Stil, Duplizieren, Verschieben, Löschen, Code, Herkunft, fehlende Dateien (gemessen). «Bild ersetzen» nur im Node-Test-Umfeld gelesen, im Browser nicht bedient (Dateiwahl) |
| 4.2 Oberfläche «Stil-Regeln» | erledigt | Test mit Attrappe (Schnittstelle laut Auftrag) **und** mit dem echten 35j (lag schon im Zweig); Browser mit echtem 35j: `p.ww-p::before` trifft, Wert ändern → nur die Regel ändert sich, Ansicht sofort (gemessen). Ohne `LW.hoCss` kein Abschnitt (Test) |
| 4.3 Einfügen `35k-ho-einfuegen.js` | erledigt | Test 30 grün; Browser: Absatz nach h2 mit Klassenvorschlag, in der Ansicht und gewählt, Rückgängig = vorher (gemessen). Bild und «HTML aus der Zwischenablage» nur in Node geprüft |
| 4.4 Suchen/Ersetzen `35l-ho-suchen.js` | erledigt | Test 20 grün (Entitäten, U+00A0, Umlaute, Skript-Treffer nicht ersetzt, «alle» = ein Unterschied); Browser: 5 Treffer, «Alle ersetzen» nur im sichtbaren Text, ein Rückgängig = Ursprung (gemessen) |
| 7.1 Dialog `48-import-html.js` | erledigt | Browser: Dialog auch ohne Lernpfad (D2), «Original bearbeiten» = Hauptknopf über die Art beim Anlegen, nicht über Index (M27), kein «Original 1:1» (D3), BOM erkannt und beim Herunterladen wieder vorne, windows-1252 mit Warnung im Dialog und in der Ansicht (gemessen) |

### Tests (alle gemessen)
| Test | Ergebnis | rot ohne Modul |
|---|---|---|
| `test-ho-bruecke.js` | GRÜN 53 | ja (Test zuerst geschrieben, ohne Modul rot: ENOENT) |
| `test-ho-ansicht.js` | GRÜN 42 (mit echtem `04-ablage.js`) | ja; Gegenprobe: Rückgängig absichtlich falsch → 3 rot |
| `test-ho-panel.js` | GRÜN 33 | ja |
| `test-ho-einfuegen.js` | GRÜN 30 | ja |
| `test-ho-suchen.js` | GRÜN 20 | ja |
| `alle-tests.sh` | GRÜN 101 Reihen | – |

Ehrlich: Für 35d, 35f, 35k, 35l habe ich das Modul vor dem Test geschrieben. «Rot» ist darum durch Wegnehmen des Moduls und eine absichtlich falsche Fassung belegt, nicht durch einen Test, der vor dem Modul da war.

**Messung M14 (gemessen, `test-ho-ansicht.js` A7 mit echtem `04-ablage.js`):** Datei mit 3000 Seiten: erstes Speichern 7 Teile; nach einer Änderung in der Mitte 2 von 7 Teilen neu geschrieben.

### Rundgang `werkzeuge/q01/browser-rundgang.js` (gemessen)
19 OK, 1 FEHLER: `LW.bandAbdeckung()` meldet «W4» (Autokorrektur). **Derselbe Fehler auf dem Stand vor meinen Änderungen** (Commit 926d20b, gleich gebaut, gleicher Port) – nicht von mir.

## Geänderte Dateien (`git diff --stat d3ddfcb..HEAD`)

Neu: `src/js/35c-ho-bruecke.js`, `src/js/35d-ho-ansicht.js`, `src/css/35d-ho.css`, `src/js/35f-ho-panel.js`, `src/js/35k-ho-einfuegen.js`, `src/js/35l-ho-suchen.js`, `material-bau/werkzeug/test-ho-bruecke.js`, `test-ho-ansicht.js`, `test-ho-panel.js`, `test-ho-einfuegen.js`, `test-ho-suchen.js`.

Gemeinsame Dateien (für die Zeilenprüfung der Leitung):
- `src/REIHENFOLGE.json`: `css/35d-ho.css` nach `35-htmldossier.css`; nach `js/35-htmldossier.js`: 35b, 35c, 35d, 35e, 35f, 35g, 35h, **35j** (lag im Zweig), 35k, 35l. **35i nicht eingetragen** (nicht in meiner Liste).
- `src/js/16-rahmen.js`: :234 HTML-Original wegnehmen; :252 `allesGespeichert` sichert auch `LW.hoOriginal`; :292 Weiche `htmloriginal` (und beim Öffnen eines Dossiers 1:1 das HTML-Original wegnehmen); :454 Karte «HTML-Original · n Seiten»; :663 Statuszeile hört auf `ho-stand`; :786 `beforeunload` auch für `LW.hoOriginal.ungespeichert()`.
- `src/js/16c-tabs.js` :6 (Kommentar), :42, :252, :297; `06-modell.js:154`; `13g-hilfslinien.js:81, 135`; `17f-einstellungen.js:90`; `63h-fuellung-menue.js:19`: `htmloriginal` wie `htmldossier`.
- `src/js/41-bibliothek-plus.js:169`: Karte «HTML-Original · n Seite(n)».
- `src/js/48-import-html.js`: `H.dekodiere(bytes, info)` mit `ignoreBOM`, `info.bom`, `info.zeichensatz`, Text weiter ohne BOM (andere Aufrufer unverändert); Dialog nach D2/D3/M27 (Zeilen ~720–760); Mac-App-Weg über `LW.hoOriginal.oeffneAmOrt()`.
- `werkzeuge/q01/browser-rundgang.js`: nur die Liste, geschrieben von `liste-pruefen.js --schreiben`.

Nicht geändert: `35b`, `35e`, `35g`, `35h`, `35j`, `lib-neu/parse5.js`, `ho-proben/*`, `04-ablage.js`, `STAND.md` (siehe unten).
Eingänge zu `LW.importHtml.ausText` (gelesen): nur der Befehl `import.html` (Dateiwahl); Ziehen und Ablegen von HTML-Dateien gibt es im Werkzeug nicht (grep über `drop`).

## Selbst entschieden – bitte prüfen (Abweichungen vom BAUPLAN und Lücken im Plan)

1. **Speicherform (M14):** `04-ablage.js` teilt nur `seiten`/`stories` an Grenzen. Darum liegt der Text gespeichert als `seiten: [{ id, ho }]` (Stücke an Elementgrenzen, Grenze vom Inhalt bestimmt, `id` = Inhalts-Hash); `dateitext` gibt es nur im Speicher. Kein Eingriff in den Kern. `LW.migriere` ergänzt beim Laden Vorgaben (vorlagen, format, notizen/rahmen je Stück) – harmlos, aber Ballast. Alternative wäre eine Änderung an `04-ablage.js` (Kern, Leitung).
2. **Botschaften ergänzt:** `wunsch` (Doppelklick), `bearbeitet`, `abgelehnt {grund}`, `ruhe`, `aufbau`, `link`, `rolle`, `gewendet`, `treffer`; Werkzeug → Rahmen `beende`, `regeln`. `bearbeite` trägt die Texte der Quelle mit: die Brücke vergleicht sie mit dem DOM (K1 «Teilbaum unverändert vom Skript»).
3. **Text-Unterschied:** Die Brücke vergleicht den aneinandergehängten Text und verteilt den geänderten Bereich auf die Knoten (robust gegen Zusammenfügen/Teilen durch den Browser); geleerte Knoten fallen weg (gemessen: parse5 erzeugt dann keinen Textknoten), darum Senden absteigend.
4. **Geteilte Tabelle:** Die Tabelle selbst steht 2× im DOM → «Kopie» (gemessen). Eine einzelne Zelle steht nur 1× im DOM und ihr Text stimmt mit der Quelle → bearbeitbar (sicher, über `ersetzeText`).
5. **Tasten beim Bearbeiten:** Enter = fertig (wie Esc), Shift+Enter nichts, Einfügen nur Text, Zeilenumbrüche werden Leerzeichen. ⌘S/⌘P aus dem Rahmen → Rückfrage bzw. Hinweis (K3).
6. **Umbruch auch nach Aufbau-Änderungen** (Duplizieren, Verschieben, Löschen, Code, Einfügen, Ersetzen) bei Bauart A, im selben Rückgängig-Schritt (Auslegung von D5 und Task 4.3).
7. **Schutzregel Umbruch:** Liegt `.faden2` nicht unter dem Inhalt (Platz ≤ 0), wird nicht umbrochen. Grund (gemessen): In `ho-proben/a-lernpfad.html` steht `.faden2` absolut oben (`top:0`); ohne Regel verschob der Umbruch dort sinnlos Blöcke. Im Gerüst LS 2.08 ist `.faden2` das letzte Kind (gelesen). Für den Browser-Test des Umbruchs habe ich eine eigene Probe im Scratchpad mit `.faden2` fest am Seitenfuss benutzt (nicht im Repo).
8. **Überlauf-Anzeige** (Bauart A-L, C): Knopf «Überlauf prüfen» und still nach jedem Fertigstellen; misst `section.page` und `div.page`.
9. **Symbole:** Neben `05-symbole.js` auch Symbole aus dem Gerüst (`rueckgaengig`, `wiederholen`, `suche`, `kopie`, `papierkorb`, `hoch`, `runter`, `plus`, `schliessen`, `download`, `export` – wie 35-htmldossier). Keine neuen Symbole gezeichnet.
10. **Mac-App, Öffnen am Ort:** Die Dateiwahl des Browsers kennt keinen Pfad. Wählt man in der App «Original bearbeiten», öffnet `LW.hoDatei.waehle()` den Systemdialog noch einmal (Meldung dazu); Abbruch → Kopie im Werkzeug. D4-Bestätigung einmal je Datei (`doc.dateiErlaubt`). **Ungeprüft** (keine App hier).
11. **Dialog (D2):** Jetzt auch für Dateien ohne Lernpfad (vorher still «Bausteine»). Reihenfolge: Abbrechen · In Bausteine umwandeln · Bearbeitbar übernehmen · Frei gestalten · **Original bearbeiten** (Hauptknopf).
12. **Klassenvorschlag:** übernimmt alle Klassen des nächsten Elements gleicher Art.
13. **Skript-Treffer (Suchen):** = Treffer im Inhalt von `<script>`. Text, den ein Skript erst beim Laufen erzeugt, steht nicht in der Datei und wird nicht gefunden (Herkunft sagt das so).
14. **HTML aus der Zwischenablage:** Das gebündelte parse5 meldet über `onParseError` nichts (gemessen). Geprüft wird darum über die Positionen von parse5: jedes Endtag gehört zu einem Element, nicht geschlossene Elemente (ausser Void/optionalem Endtag) → Fehler; dazu kein `script/iframe/object/embed/base/meta/link`, keine `on…`-Attribute, kein `javascript:`.
15. **STAND.md nicht angefasst:** gehört der Leitung, Konfliktgefahr; dieser Bericht ersetzt den Eintrag.
16. **`LW.bereiche.registriere`** (zusätzliches Angebot des Panels in der rechten Zone) nicht gemacht: im BAUPLAN als «wird es zusätzlich angeboten» formuliert; das Panel steht in der eigenen Spalte (K4).

## Offen / nicht geprüft
- Mac-App: Öffnen/Speichern am Ort, Sicherung, relative Dateien als `data:` in der Ansicht (Code gelesen und gebaut, **ungeprüft**).
- Echtes Artifact (CSP: Fernbilder/`fetch` laut Beleg 0.2 gesperrt) und Claude-App: nur in Chrome headless geprüft.
- Echte Dossiers (Modelllektion, LS 2.06/2.08, ls105), Zeiten bei 5 MB im Browser, Umbruch an LS 2.08: nicht geprüft (Leitung).
- Endlosschleife im Datei-Skript (Risiko-Tabelle): nicht behandelt.
- «Bild ersetzen», «Bild einfügen», «HTML aus der Zwischenablage» im Browser nicht bedient (Dateiwahl/Zwischenablage im Headless-Lauf), nur Node.
- Ein einzelner Absatz, der länger als eine Seite ist, wird nicht geteilt (35g meldet es; gemessen).
- Craft Anythings eigene Prüfung (Rust-Programm in `app/` mit Bildschirmfoto) passt nicht zu diesem Auftrag und wurde nicht benutzt.

## Wie geprüft (Browser)
Testserver `sh werkzeuge/testserver.sh 8941` (nur dieser Port). Chrome headless mit frischem Profil, gesteuert über das DevTools-Protokoll von einem kleinen Node-Skript im Scratchpad (`/tmp/lw-cdp`, nicht im Repo; nichts installiert). Klicks, Doppelklicks und Tasten als echte Eingaben (die Brücke nimmt nur `isTrusted`), Zugriff auf den abgeschotteten Rahmen über eine eigene Sitzung. Musterdateien: `ho-proben/a-lernpfad.html`, `b-skriptseiten.html`, `skript-text.html`, `tabelle-geteilt.html`, `bom.html`; dazu Scratch-Proben (Lernpfad mit Fusszeile, feste Seiten mit Überlauf, Kompatibilität mit gefälschten Botschaften, windows-1252). Keine Dateien aus `~/Desktop/BFS`.

# Prüfung: Status aller 477 Befehls-Ids im Original-Modus

Stand: Seite http://127.0.0.1:8961/neu/index.html (echtes Chrome headless, Chrome per CDP). Repo nicht geändert.

## Weg ins Original-Modus

- Chrome: `/usr/bin/google-chrome --headless=new --no-sandbox --use-mock-keychain --password-store=basic --no-first-run --user-data-dir=.../inv/profil --remote-debugging-port=9601`, Steuerung `node inv/lauf.js` (nutzt inv/lib.js, inv/cdp.js; Kopien der Vorlagen, Chrome-Pfad auf Linux angepasst). [gemessen]
- Über die Oberfläche: Befehlssuche «Befehle suchen» → «HTML-Dossier übernehmen» → Enter → Dateidialog → Datei gesetzt → Dialog «Original bearbeiten» → Klick. [gemessen]
- Abweichung: `window.showOpenFilePicker` wurde vor dem Import auf `undefined` gesetzt, damit der Import den klassischen `input type=file` nimmt (die Datei-Auswahl-API liefert im Headless-Chrome keinen Knoten für `DOM.setFileInputFiles`; ohne diese Massnahme Fehler «Either nodeId, backendNodeId or objectId must be specified»). Zusätzlich `HTMLInputElement.prototype.click` zum Merken des Eingabefelds (objectId). Der Rest ist der echte Oberflächenweg. [gemessen]
- `LW.hoOriginal.offen()` liefert ein Objekt (Schlüssel v, id, art, titel, erstellt, geaendert, seitenZahl, dateiname), nicht null, in beiden Dateien. [gemessen]
- Bildschirmfoto: inv/original.png (Titel «Modelllektion Transparente Leistungserwartungen · 26 Seiten», Toast «HTML-Original geöffnet: modell-original.html»); inv/original-2.png für ls208-loesungen. [gemessen]

## Wie Status und Grund ausgelesen wurden

- `LW.hoBand.status(id)` für alle 477 Ids; Grund über `LW.hoBand.grundText(id)` (src/js/35o-ho-band.js:3605: liefert GRUND[id] oder, ohne Eintrag, den Standardsatz «Im Original-Modus noch nicht gebaut.»; null bei aktiv/durch). [gelesen + gemessen]
- Ids: `python3 -I` aus n3-inventar.md «1. Tabelle», Regex `^\| (\d+) \| `([^`]*)` \|` → 477 Zeilen, 477 eindeutige Ids, keine Duplikate. [gemessen]
- Abhängigkeit von der Datei: `B.betroffen(id)` hängt nur von der Id ab (Regex DURCH, Zeile 3597), `BEF[id]` ist statisch; gemessen mit zwei Dateien (modell-original.html, ls208-loesungen.html): Status und Grund aller 477 Ids identisch (0 Unterschiede). [gelesen + gemessen]

## Zählung (beide Dateien gleich)

| Status | Anzahl |
|---|---|
| aktiv | 420 |
| durch | 25 |
| noch nicht gebaut | 32 (alle mit GRUND-Eintrag; 0 ohne jeden Eintrag) |
| deaktiviert | 0 |
| Summe | 477 |

**Ziel «0 × noch nicht gebaut» ist NICHT erreicht: 32 Ids.**

Hinweis: «aktiv» heisst nur «Befehl ist in BEF registriert». Ob er gerade ausführbar ist, steht in `LW.hoBand.aktiv(id)`; im Zustand ohne Auswahl gaben viele aktive Befehle Text «Zuerst …» zurück (Ergebnis in ergebnis.json, Feld aktiv_jetzt). [gemessen]

## Alle Nicht-aktiv-Ids

### Status «noch nicht gebaut» (32), Grund bei allen: «Im Original-Modus noch nicht gebaut (wird gebaut; Weg über CSS, Attribute, Einfügen oder eine Anzeige über dem Original).» (GRUND-Eintrag vorhanden)

| Nr | Id | Status | Art |
|---|---|---|---|
| 103 | `hilfslinie.neu` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 104 | `hilfslinie.setze` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 105 | `hilfslinie.loeschen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 106 | `hilfslinien.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 107 | `hilfslinien.sperren` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 108 | `hilfslinien.loeschen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 109 | `raster.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 110 | `raster.ausrichten` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 111 | `grundlinie.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 112 | `grundlinie.einstellen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 113 | `raster.einstellen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 175 | `auswahlbereich.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 288 | `navigation.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 316 | `ansicht.absatzmarken` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 362 | `master.dialog` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 363 | `muster.ueberschreiben` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 364 | `muster.loesen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 365 | `muster.zuruecksetzen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 367 | `master.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 368 | `muster.anwenden` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 369 | `design.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 370 | `design.anwenden` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 371 | `design.entfernen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 372 | `vorlagenpaket.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 373 | `vorlagenpaket.anwenden` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 374 | `blattdesign.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 375 | `blattdesign.anwenden` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 376 | `blattdesign.entfernen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 377 | `seitenvorlage.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 393 | `lineal.zeigen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 430 | `sprache.wellen` | noch nicht gebaut | GRUND-Eintrag mit Text |
| 439 | `band:katalog:designs` | noch nicht gebaut | GRUND-Eintrag mit Text |

### Status «durch» (25), kein Grund (null) – laufen unverändert wie im Werkzeug (DURCH-Regex)

| Nr | Id |
|---|---|
| 151 | `band.tastenhinweise` |
| 177 | `anzeige.ruhig` |
| 178 | `anzeige.deckend` |
| 180 | `einstellungen.zeigen` |
| 183 | `befehlsfeld` |
| 184 | `app.drucken` |
| 185 | `app.installieren` |
| 186 | `app.sicherung-jetzt` |
| 187 | `app.zeigen` |
| 188 | `app.menueleiste` |
| 221 | `ho.pdf-felder` |
| 239 | `export.pdf` |
| 240 | `export.broschuere` |
| 241 | `export.pdf-doppelseiten` |
| 242 | `export.pdf-formular` |
| 243 | `export.pdf-dialog` |
| 244 | `bibliothek.papierkorb` |
| 245 | `bibliothek.filter-zuruecksetzen` |
| 246 | `dokument.papierkorb` |
| 248 | `dokument.lernsituation` |
| 250 | `pdfwerkstatt.zeigen` |
| 302 | `meine-bilder.verwalten` |
| 461 | `befehlsfeld:befehle` |
| 462 | `befehlsfeld:dokumenttext` |
| 463 | `befehlsfeld:seiten` |

Ids ohne jeden Eintrag (weder BEF noch GRUND) unter «noch nicht gebaut»: 0. [gemessen: Grund = Standardsatz kam 0 mal vor]

## Konsolenfehler

0 (Runtime.exceptionThrown, console.error, Log.entryAdded level error; alle Sitzungen inkl. Rahmen; 27 Ereignisse insgesamt je Lauf), in beiden Dateien. [gemessen]

## Dateien
- inv/ergebnis.json (je Id: nr, id, status, grund, art, aktiv_jetzt)
- inv/roh.json (Rohdaten beider Läufe)
- inv/ids-eigen.json, inv/lauf.js, inv/lib.js, inv/cdp.js, inv/erk.js

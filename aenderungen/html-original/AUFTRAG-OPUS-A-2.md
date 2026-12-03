# Auftrag 2 an Opus A (Mitarbeiter 1) – 03.12.2026, von der Leitung auf Davids Ja

**Ziel des Ganzen:** David öffnet seine Lernpfad-Dossiers (HTML) im Lernwerkzeug, bearbeitet sie direkt im gleichen Layout, speichert byte-genau und erhält ein PDF mit Feldern. Alles, was du tust, dient dem: **schnell fertig, Qualität bleibt.**

**Arbeitsweise (neu, ausdrücklicher Wunsch von David):** Setze eigene Subagenten ein, so viele wie nötig – Haiku für Auflisten/Abschreiben, Sonnet für Code, Tests und Prüfung. Gib unabhängige Teile parallel ab. Prüfe jedes Agenten-Ergebnis selbst nach (gemessen/gelesen/vermutet); zwei Agenten ändern nie dieselbe Datei. Warte nicht auf Rückfragen der Leitung, wo der Plan klar ist; frag nur bei echten Entscheidungen (in STAND.md unter deinem Eintrag, «Frage an die Leitung», und mach mit dem Rest weiter).

Regeln wie bisher: CLAUDE.md, kein npm/npx, nichts installieren, `python3 -I`, Schweizer Schreibweise. Commit + push nur auf deinen Zweigen, kein PR, kein Merge. Vor der Arbeit `git pull`, in STAND.md belegen.

## Paket A1 – sofort (Zweig `ho-a2` ab `origin/html-original`)
Belegt: `material-bau/werkzeug/test-ho-verbund.js` (neu), `material-bau/werkzeug/ho-proben/verbund-*` und `ho-proben/schwer-*` (neu), `src/js/35h-ho-felder.js` + `material-bau/werkzeug/test-ho-felder.js` (nur A1c).

- **A1a Verbundtest.** Node-Test (Stil `test-ho-quelle.js`), lädt `lib-neu/parse5.js`, 35b, 35g, 35h, 35i (nur einspritzen/leseLage/messskript), 35j zusammen:
  1. analysiere → ersetzeText → hoCss.setze → hoUmbruch.wende (mit `simuliere`) → wendePatch rückwärts = Original byte-gleich.
  2. 35i `einspritzen(text)` enthält das Messskript, Quelle sonst unverändert; `leseLage` liest ein von Hand gebautes `<pre id="BSLAGE">`.
  3. Messform: die Felder, die 35g erwartet (`kinder`, nicht `bloecke`), stimmen mit der Messung in `src/js/35c-ho-bruecke.js` überein (Funktion `messe`, Zweig `origin/craft-ho-stand1`, nur lesen). Unterschiede als Befund melden.
  4. Zufall: 3 Saaten × 100 gemischte Änderungen (Text, CSS, Attribut, Umbruch) an allen ho-proben + `aenderungen/html-original/ls208-geruest.json` → Bytes ausserhalb der Stellen = 0.
- **A1b Schwere Musterdateien.** 25–30 neue `ho-proben/schwer-*.html`, die echte Fallen abdecken: inline-Skript baut DOM, `document.write`, `<template>`, SVG mit Text, MathML, `<iframe srcdoc>`, Formulare (input/select/textarea mit Werten), verschachtelte Tabellen, Kommentare/bedingte Kommentare, Entitäten aller Art, `<pre>`/`<textarea>` mit Umbrüchen, CRLF, BOM, windows-1252-Bytes (als Datei), fehlende `</p>`/`</li>`, Attribut ohne Anführungszeichen, sehr lange Zeile (1 MB), 5000 Elemente. Je Datei im Verbundtest: analysiere ohne Fehler, jeder Textknoten ändern + zurück = byte-gleich, erwartete Fehlerart, wo nicht bearbeitbar.
- **A1c Auswahlfelder mit Namen** (`35h`): Hat ein radio ein `data-feld`, bleibt dieser Name als Präfix im Kästchen-Namen (heute geht er verloren). Test erst rot, dann grün; Kästchen-Regeln (/MK /CA (8), /DA /ZaDb) unverändert.
- Fertig: `sh pruefen.sh` und `sh werkzeuge/q01/alle-tests.sh` GRÜN, Eintrag STAND.md mit Befundliste.

## Paket A2 – sobald die Leitung in STAND.md «Craft fertig, Zweig `craft-ho-ansicht` gepusht» meldet
Belegt dann (auf Zweig `ho-a3` ab `origin/craft-ho-ansicht`): `src/js/35c-ho-bruecke.js`, `35f-ho-panel.js`, `35k-ho-einfuegen.js`, `35l-ho-suchen.js` und ihre Tests. **Nicht**: 35d, 35d-ho.css (Opus B), gemeinsame Dateien (Leitung).
- Lies `CRAFT-BERICHT.md` und die Prüfliste der Leitung (STAND.md). Behebe alle Befunde in deinen Dateien, je Befund ein Test (rot → grün).
- Prüfe gegen BAUPLAN/PRUEFBERICHT: K1 (Skript-Text), K2/M3 (Kopien), K3 (fremde Botschaften, Nonce), plaintext-only, Einfügen nur als Text, Suchen/Ersetzen je Textknoten über `ersetzeText`, «alle ersetzen» = ein Rückgängig-Schritt, Treffer im Skript-Text nur zeigen.
- Browser im Testserver (`sh werkzeuge/testserver.sh 8951`, nur dieser Port; falls in deiner Umgebung ein Browser fehlt: headless Chrome/Chromium, wenn vorhanden, sonst melden): alle `ho-proben/*` und `schwer-*` öffnen, Text ändern, Kopie/Skript abgelehnt, Panel, Einfügen, Suchen/Ersetzen, Rückgängig/Wiederholen, HTML herunterladen = nur die Stelle anders, Konsole leer.
- Fertig: Tests und alle-tests GRÜN, Bericht in STAND.md.

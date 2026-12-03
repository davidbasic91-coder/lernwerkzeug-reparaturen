# Auftrag 2 an Opus B (Mitarbeiter 2) – 03.12.2026, von der Leitung auf Davids Ja

**Ziel des Ganzen:** David öffnet seine Lernpfad-Dossiers (HTML) im Lernwerkzeug, bearbeitet sie direkt im gleichen Layout, speichert byte-genau und erhält ein PDF mit Feldern. Alles, was du tust, dient dem: **schnell fertig, Qualität bleibt.**

**Arbeitsweise (neu, ausdrücklicher Wunsch von David):** Setze eigene Subagenten ein, so viele wie nötig – Haiku für Auflisten/Abschreiben, Sonnet für Code, Tests und Prüfung. Gib unabhängige Teile parallel ab. Prüfe jedes Agenten-Ergebnis selbst nach (gemessen/gelesen/vermutet); zwei Agenten ändern nie dieselbe Datei. Warte nicht auf Rückfragen der Leitung, wo der Plan klar ist; frag nur bei echten Entscheidungen (in STAND.md unter deinem Eintrag, «Frage an die Leitung», und mach mit dem Rest weiter).

Regeln wie bisher: CLAUDE.md, kein npm/npx, nichts installieren, `python3 -I`, Schweizer Schreibweise. Commit + push nur auf deinen Zweigen, kein PR, kein Merge. Vor der Arbeit `git pull`, in STAND.md belegen. Entscheide bleiben: `.end` gehört zum Schluss, Feldname `kinder`, t2w4w = Fortsetzung von t2w4.

## Paket B1 – sofort (Zweig `ho-b2` ab `origin/html-original`)
Belegt: `src/js/35g-ho-umbruch.js`, `material-bau/werkzeug/test-ho-umbruch.js`, neu `material-bau/werkzeug/ho-proben/gross-*`, `ho-proben/umbruch-*`, neu `material-bau/werkzeug/test-ho-umbruch-echt.js`.

- **B1a Laufzeit.** Aus `aenderungen/html-original/ls208-geruest.json` ein künstliches Dossier mit 155 Seiten bauen (Grösse wie LS 1.05, ca. 5 MB, mit Text-Füllung, Felder, Tabellen mit `ww-cap`), als Musterdatei ablegen. Messen (Node, 3 Läufe, Median): analysiere, plane, wende mit 1, 10, 40 Schritten; Kaskade über 5 Seiten. **Ziel: wende ≤ 1 s für 40 Schritte auf 155 Seiten.** Ist es langsamer: optimieren (z. B. Schritte von hinten nach vorn ohne Neu-Analyse je Teilschritt), Schnittstelle gleich, Ergebnis byte-gleich: Test 110 bleibt grün, neuer Test vergleicht alt/neu an allen Proben.
- **B1b Umbruch echt gemessen.** Ein Node-Skript `test-ho-umbruch-echt.js`, das mit headless Chrome (falls in deiner Umgebung vorhanden; sonst melden und B1b überspringen) 10–15 `ho-proben/umbruch-*.html` misst – **mit genau der Messfunktion `messe` aus `src/js/35c-ho-bruecke.js`** (Zweig `origin/craft-ho-stand1`, nur lesen, Code in eine Hilfsdatei kopieren ist erlaubt) –, dann `plane` → `wende` → neu messen → **keine Schritte mehr und keine Seite läuft über**. Fälle: Absatz zu lang, Tabelle + Beschriftung, Überschrift am Seitenende, Kette über 3 Seiten, Kürzen (Text gelöscht → Zurückziehen), Schluss mit `.end`, Seite mit Feldern (`verteilt`-Warnung), Davids Seiten bleiben unberührt.
- Fertig: `sh pruefen.sh` und `sh werkzeuge/q01/alle-tests.sh` GRÜN, Eintrag STAND.md mit Zeiten vorher/nachher und Befunden.

## Paket B2 – sobald die Leitung in STAND.md «Craft fertig, Zweig `craft-ho-ansicht` gepusht» meldet
Belegt dann (auf Zweig `ho-b3` ab `origin/craft-ho-ansicht`): `src/js/35d-ho-ansicht.js`, `src/css/35d-ho.css`, `material-bau/werkzeug/test-ho-ansicht.js`. **Nicht**: 35c/35f/35k/35l (Opus A), gemeinsame Dateien (Leitung).
- Lies `CRAFT-BERICHT.md` und die Prüfliste der Leitung (STAND.md). Behebe alle Befunde in deinen Dateien, je Befund ein Test (rot → grün).
- Prüfe gegen BAUPLAN/PRUEFBERICHT: Dokumentart `htmloriginal`, Feld `dateitext`, eigene rechte Spalte fürs Panel (K4), Rückgängig als Patch-Liste (M13), Speichern-Stücke (M14), Bauart-Erkennung, Umbruch nach D5 (beim Fertigstellen; Text + Umbruch = ein Rückgängig-Schritt; Knopf «Umbruch prüfen»), Mac-App-Weg über `LW.hoDatei` (D4) nur gelesen (Mac-App prüft die Leitung).
- Browser im Testserver (`sh werkzeuge/testserver.sh 8952`, nur dieser Port): `ho-proben/umbruch-*` und `gross-*` öffnen, Text verlängern bis Überlauf, Fertigstellen → Umbruch, Rückgängig = ein Schritt, Neuladen, HTML herunterladen = nur Stellen anders, Konsole leer.
- Fertig: Tests und alle-tests GRÜN, Bericht in STAND.md.

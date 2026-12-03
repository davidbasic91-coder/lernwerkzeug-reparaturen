# Auftrag Opus A – Paket A3 (03.12.2026, Leitung)

**Ziel des Ganzen:** David öffnet seine Lernpfad-Dossiers (HTML) im Lernwerkzeug, bearbeitet sie direkt im gleichen Layout und speichert byte-genau. Schnell fertig, Qualität bleibt.

**Stand:** Deine Zweige `ho-a2` und `ho-a3` sind zusammen mit `ho-b2`/`ho-b3` in `html-original` übernommen. **Entscheid David:** Für die Brücke 35c gilt **deine** Fassung, Craft ist ganz draussen. 35c gehört damit wieder dir. Die Leitung hat in der Zusammenführung kleine Korrekturen gemacht (siehe STAND, Eintrag «Leitung … Übernahme A2/B2»): 35c ⌘S/⌘P in Feldern, 35d `verloren`/style-Felder/«ungespeichert», 35m Hinweistext, 35i `einspritzen`. Bitte auf diesem Stand aufbauen.

**Zweig:** neu `ho-a4` ab `origin/html-original` (aktuell). Push auf `ho-a4`, kein PR, kein Merge. STAND.md: nur deinen Eintrag anhängen.
**Belegt (nur diese Dateien):** `src/js/35b-ho-quelle.js`, `35c-ho-bruecke.js`, `35f-ho-panel.js`, `35k-ho-einfuegen.js`, `35l-ho-suchen.js`, `35h-ho-felder.js` und ihre Tests, `ho-proben/schwer-*`. **Nicht:** 35d, 35e, 35g (Opus B), gemeinsame Dateien.
Regeln wie bisher: je Befund Test zuerst rot, dann grün; gemessen/gelesen/vermutet; kein npm/npx.

## Aufgaben (in dieser Reihenfolge)
1. **35b Kopf-Leerraum (dein Befund A1 Nr. 1, Ja der Leitung):** Text mit Eltern `head`/`html` nur als Leerraum annehmen, sonst `{fehler:'aufbau'}`. Dazu `schwer-22-plaintext` klären (falscher vorher-Wert ergab nicht `fehler:skript`).
2. **35c Text bündeln (Prüfliste Nr. 7, Teil 35c):** Statt einer `text`-Botschaft je Knoten **eine** Botschaft je Bearbeitung (bei `beende`/`flush`):
   `{ art:'texte', q, liste:[{ i, vorher, nachher }, …] }` (Reihenfolge = Dokumentreihenfolge). Die alte `text`-Botschaft bleibt für eine einzelne Änderung gültig. Opus B baut die Gegenseite in 35d nach genau diesem Format (eine Quelländerung, ein Rückgängig-Schritt). Test mit > 50 Knoten.
3. **35f frische Analyse (Durchsicht der Leitung, mittel):** `frisch` (35f:79-83) prüft nur Nummer und Tag. Nach Einfügen/Rückgängig an anderer Stelle trifft «Löschen»/«Code übernehmen» ein anderes Element gleichen Tags. Zusätzlich den Quelltext-Ausschnitt des Elements (oder seinen Hash) beim Öffnen merken und vergleichen; bei Abweichung `{fehler}` + Panel neu. Gleiches für «Code übernehmen» (35f ~239) und Stil-Regeln mit gleichem Selektor (35f ~267, z. B. in `@media`).
4. **Kleine Befunde:** 35l `<p title="x&ampx">` mit Muster `x` ergibt fälschlich `fehler:aufbau` (Entität ohne Semikolon); 35k vor/nach `<option>`/`<optgroup>` nur Elemente erlauben, die dort gültig sind; 35h Radio-Präfix `f.name` auch über `ascii()` und kein «name-name» ohne Option.
5. **35c Neuladen erkennen (Browser-Nachprobe der Leitung, gemessen):** Ruft die Datei `location.reload()` auf, meldet 35c nicht `verloren('neu-geladen')` (`aufLoad`, loads>=2 greift nicht); erst der Herzschlag nach ~24 s meldet «keine-antwort». In dieser Zeit gehen Bearbeitungen verloren. Ursache eingrenzen (load-Ereignis bei srcdoc-Reload? neue `port`-Botschaft des neu geladenen Dokuments als Zeichen nutzen?) und sofort `neu-geladen` melden. Test.
6. **Bericht** in STAND (Commits, Zählungen, was ungeprüft ist), push `ho-a4`, Meldung an die Leitung über David.

Nicht drin: windows-1252 (macht Opus B), 35g, Browser-Proben (macht die Leitung).

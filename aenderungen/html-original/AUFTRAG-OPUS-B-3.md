# Auftrag Opus B – Paket B3 (03.12.2026, Leitung)

**Ziel des Ganzen:** David öffnet seine Lernpfad-Dossiers (HTML) im Lernwerkzeug, bearbeitet sie direkt im gleichen Layout und speichert byte-genau. Schnell fertig, Qualität bleibt.

**Stand:** `ho-b2` und `ho-b3` sind in `html-original` übernommen. Gemessen: alle-tests GRÜN, `wende` 40 Schritte an gross-155 **464 ms** (vorher 17 s), 1 Schritt 13 ms. **Entscheid David:** Für 35c gilt die Fassung von Opus A, Craft ist draussen. Die Leitung hat in 35d bereits nachgezogen (siehe STAND, Eintrag «Leitung … Übernahme A2/B2»): `verloren` angebunden, style-Felder `stil/stile/alt`, «Ungespeicherte Änderungen» = Vergleich mit gespeichertem Stand. Bitte darauf aufbauen.

**Zweig:** neu `ho-b4` ab `origin/html-original` (aktuell). Push auf `ho-b4`, kein PR, kein Merge. STAND.md: nur deinen Eintrag anhängen (dein B1-Eintrag steht noch auf «läuft» – bitte mit Zeiten abschliessen).
**Belegt (nur diese Dateien):** `src/js/35d-ho-ansicht.js`, `src/css/35d-ho.css`, `src/js/35e-ho-datei.js`, `src/js/35g-ho-umbruch.js` und ihre Tests, `ho-proben/umbruch-*`, `ho-proben/gross-*`. **Nicht:** 35b/35c/35f/35k/35l/35h (Opus A), gemeinsame Dateien.
Regeln wie bisher: Test zuerst rot, dann grün; gemessen/gelesen/vermutet; kein npm/npx, kein playwright.

## Aufgaben (in dieser Reihenfolge)
1. **windows-1252 zurückschreiben (Entscheid David):** Wird eine Datei geöffnet, die als windows-1252 gelesen wurde, wird sie beim Speichern (35e, Mac am Ort) und beim Herunterladen (35d) **wieder als windows-1252** geschrieben; `<meta charset>` bleibt unverändert. Zeichen, die es in windows-1252 nicht gibt: im Text als `&#N;`; steht so ein Zeichen in `<script>`/`<style>`/Kommentar/Attribut-ohne-Entitäten-Kontext, wird nicht gespeichert, sondern klar gemeldet. Gegenprobe: unverändert speichern = Original-Bytes (sha gleich, Probe `schwer-16*`); eine Änderung = nur diese Bytes anders. Der heutige Hinweis «nicht mehr byte-gleich» entfällt dann.
2. **35d Text gebündelt empfangen (Prüfliste Nr. 7):** Opus A sendet neu `{ art:'texte', q, liste:[{ i, vorher, nachher }, …] }` – eine Botschaft je Bearbeitung. In 35d **eine** Quelländerung und **ein** Rückgängig-Schritt daraus. `text` (einzeln) bleibt gültig. Test mit Attrappe, > 50 Knoten.
3. **35g (Befunde aus A1 und Durchsicht):**
   - Inhaltsverlust: Block mit Kopf-Klasse (lzbar, band, kopf, ww-top, opener) mitten im Fluss wandert an den Anfang einer neuen Seite, gilt dort als Kopf → nächster Durchlauf «leer» → `entferneSeite` samt Block. Nachgestellt: `plane` mit k1b(auto) = [thumbs, band, lzbar h40, faden2]. Darf nie Inhalt löschen.
   - `wende` mit q = 0 wirft statt `{fehler}`.
   - `inEinemZug` schluckt inkonsistente Pläne, bei denen der alte Weg «Stelle bei N nicht gefunden» warf (Zufallsvergleich der Leitung: ~5 % der unrealistischen Folgen). Wieder laut abbrechen.
4. **35d offene Punkte von 14:25:** zwei Definitionen von «Überlauf» (begründen, absolut/fixed gesetzte Teile ausschliessen, Test); k1x-Warnung bei LS 1.05 an unveränderter Seite (nur geänderte Seiten melden?); `doc.verteilt`: `setzeVerteilt` wird nie aufgerufen – Vorschlag, wer es auslöst, an die Leitung.
5. **Bericht** in STAND (Commits, Zählungen, Zeiten), push `ho-b4`, Meldung an die Leitung über David.

Nicht drin: 35c (Opus A), Browser-Proben im eingebauten Browser (macht die Leitung).

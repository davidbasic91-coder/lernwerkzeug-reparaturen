# Prüfliste der Leitung zum Craft-Zwischenstand 79ea88e (Zweig `craft-ho-stand1`), 03.12.2026

Quelle: Sonnet-Gutachten der Leitung, nur gelesen. Von der Leitung selbst nachgelesen: Nr. 1 und 3 (bestätigt). Alle anderen: Befund des Gutachtens, beim Beheben zuerst mit Test nachstellen.
Zuständig nach «Craft fertig»: **A** = Opus A (35c, 35f, 35k, 35l), **B** = Opus B (35d, 35d-ho.css), **L** = Leitung (gemeinsame Dateien, 48-import-html).

| Nr | Befund | Ort (79ea88e) | Schwere | Wer |
|---|---|---|---|---|
| 1 | Bauart B: jede Textänderung lädt die Ansicht neu (Bedingung `S.bauart !== 'B'` steht vor dem Text-Zweig); BAUPLAN 2.2: Text steht schon im Rahmen | 35d:203-214 | mittel | B |
| 2 | Rückgängig einer Attribut-Änderung: Quelle zurück, Ansicht zeigt weiter den neuen Wert (attr nicht aus Quelle neu gelesen) | 35d:206, 242; 35f:141 | mittel | B |
| 3 | ⌘Z/⌘S wirken doppelt: 35d ruft nur preventDefault, `beiTaste` in 16-rahmen prüft `defaultPrevented` nicht → Rückgängig/Speichern auch im Dokument dahinter | 35d:554-562; 16-rahmen:731-733 | mittel | B + L |
| 4 | «Gespeichert» trotz Änderung während des Speicherns (setzeGeaendert(false) ohne Vergleich) | 35d:443-450 | mittel | B |
| 5 | Mac-App: relative Pfade nicht auf den Ordner begrenzt (`../`, `/`), Datei wird als data: eingebettet; `decodeURIComponent` kann werfen | 35d:75, 281-287 | mittel/hoch | B |
| 6 | ⌘Z/Y/S/P in input/textarea der Datei abgefangen → natives Rückgängig in Notizfeldern geht verloren | 35c:233-238 | klein-mittel | A |
| 7 | Flut-Grenze 50/s verwirft echte Text-Botschaften still (Markieren+Löschen über >50 Knoten) | 35c:151-155, 455-456; 35d:307 | mittel | A + B |
| 8 | `wende style` greift nie (stempel stempelt `<style>` nicht) → Stil lädt immer neu | 35c:295 | klein | A |
| 9 | `ohneQ`: `<style>`/`<script>` als Kind einer section blockiert Umbruch | 35d:397-401, 421 | klein (vermutet) | B |
| 10 | Überlauf-Anzeige für Bauart A-L/C fehlt (M11) | 35d:409, 502 | mittel | B |
| 11 | `doc.verteilt` nie gesetzt → Feld-Warnung aus 5.1 nie | 35d:404 | klein | B |
| 12 | Rahmen navigiert weg → Verbindung tot, kein Erkennen | 35c:441-470; 35d:303-308 | klein (vermutet) | A |
| 13 | `print()`-Schleife der Datei flutet Toasts | 35d:355-356 | klein | B |
| 14 | Verlauf fasst Text-Patches nicht zusammen (Objekt-Vergleich `!==`) → Rückgängig lädt neu | 35d:184 | klein | B |
| 15 | Löschen: Wahl auf Eltern wird vom Neuladen überschrieben | 35f:167 | klein | A |
| 16 | Panel hält veraltete Analyse `a` in Closures | 35f:84-88, 214 | klein (vermutet) | A |
| 17 | «<style> n» zählt nur Blöcke mit Regeln | 35f:237 | klein | A |
| 18 | BOM + ungültiges UTF-8 → «ï»¿» im Text und doppelter BOM | 48 `H.dekodiere` | klein | L |
| 19 | Mac-App: Lesefehler (kein UTF-8) als allgemeiner Fehler, kein Rückfall | 48:750-756 | klein | L |
| 20 | Cookies/IndexedDB im Rahmen werfen (nicht im Kompatibilitätsblock) | 35c:75-90 | klein (vermutet) | A |

Fehlt in 79ea88e (Craft arbeitet daran): 35k/35l + Tests + REIHENFOLGE, liste-pruefen/browser-rundgang, `browser-ho.js` (7.1), CRAFT-BERICHT, Tests für Bauart B und Attribut-Rückgängig.
Sicherheit: Sandbox ohne allow-same-origin, Port+Nonce, Prüfung jeder Botschaft – in Ordnung (gelesen). Einzige echte Lücke: Nr. 5.

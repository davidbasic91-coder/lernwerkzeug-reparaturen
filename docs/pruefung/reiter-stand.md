# Stand Auftrag «Reiter im Original-Modus» (Zweig cloud/reiter)

Stand: 04.12.2026. Kennzeichnung: [gemessen] / [gelesen] / [vermutet].

## Fertig
- Zweig `cloud/reiter` ab `origin/cloud/basis` (7179d69) angelegt [gemessen].
- `docs/pruefung/kontext-praes.md` ganz gelesen [gemessen].
- Vorhandene Folien-Erkennung gefunden: `istFolienSatz` in `src/js/35i-ho-pdf.js:272` (`id="stage"` + CSS `.slide{` + `"slides"`) [gelesen].
- Chromium vorhanden unter `/opt/pw-browsers/chromium` [gemessen].

## Nicht gemacht (alles offen)
Es wurde **kein Code geändert und kein Test geschrieben**. Grund: Nach den Arbeitsregeln (CLAUDE.md) wurde zuerst ein Plan vorgelegt und auf das OK gewartet. Danach kam die Anweisung, alles zu pushen und nicht weiterzubauen.

Offen sind alle Punkte des Auftrags:
1. Kontextreiter k-objekt, k-bild, k-tabellenentwurf, k-tabellenlayout, k-lernpfad, k-kopffuss im Original-Modus sichtbar machen (14e `lies()` liefert bei `!z.doc` nur `[]`, 14e:46-52 [gelesen in kontext-praes.md]).
2. Präsentationsreiter bei Foliendatei zeigen (Erkennungsregel festlegen).
3. Doppelte Reiter zusammenführen (k-ho-element-Gruppe «Tabelle», k-ho-kopffuss ↔ k-kopffuss).
4. Fixes C3, C4 (Anordnen-Menü 14f), C5 (Foliengrösse), C6 (Übergang/Animation-Menüs, Effekt-Optionen), C7 (nur prüfen), C10 (Bildwerkzeuge), C12 inkl. kopffuss.feld (ph).
5. Byte-Gleichheits-Tests je neuem Schreibweg.
6. Bericht `docs/pruefung/bericht-reiter.md`.

## Offene Fragen an David (vor dem Bauen)
1. Zweig: `cloud/reiter` (Empfehlung) statt des Sitzungszweigs `claude/awesome-hamilton-tca9br`?
2. Folien-Erkennung: Regel aus 35i übernehmen und erweitern um «mindestens zwei `<section class="slide">` oder `[data-lw-folie]` im body» (Empfehlung)?
3. Doppelte Reiter: k-ho-kopffuss durch k-kopffuss (51) ersetzen und Tabellen-Gruppe aus k-ho-element nehmen, wenn Tabellenreiter sichtbar (Empfehlung)?

## Tests
- Keine Tests gelaufen, weder grün noch rot: **nicht gelaufen**. Code ist unverändert gegenüber `origin/cloud/basis`.
- Bau (`python3 -I bauen.py`): nicht gelaufen.

## Notizen/Messdateien
Keine weiteren. Der Planvorschlag stand nur im Gespräch; sein Inhalt steht oben.

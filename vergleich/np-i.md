# np-i (par-i), Zweig nacht/par-i, letzter Commit siehe unten (Nachträge 2a49619 und svg-Anordnen)

## Wo ich stehe
Punkte 1-5 gebaut und im Browser (Chrome headless, echte CDP-Gesten) gemessen auf lzk210-lernende und ls208 (Punkt 1 zusätzlich zf-ls105). Build, alle test-ho-*.js grün, alle-tests.sh einmal am Schluss: 109 von 110 grün, "rundgang-liste" rot wegen neuer Datei, mit liste-pruefen.js --schreiben nachgeführt (danach "Liste aktuell").

## Fertig mit Belegen
Jeder Fall: Download-sha, Datei neu geöffnet, Rückgängig = Original-sha (gemessen). Ergebnisse: arbeit/par-i/pi-mess/ergebnis/*.json
1. Text bearbeiten ohne gs-Stempel (Panel-Knopf, Pfad-Enter, Kontextmenü): Brücke "wunschan"/"wunsch" + herkunftsWeg-Fallback. Gemessen lzk210, ls208, zf-ls105.
2. Tasten-Weiterleitung (np-i-liste.md): ls208 und lzk210 gemessen; alle Kürzel Rückgängig=Original. Ohne Wirkung am Objekt (erwartet, Toast): Ctrl+G ohne Mehrfachwahl, Ctrl+Shift+G ohne Gruppe, Tab/Shift+Tab auf p.
3. Kontextmenü je Art (Text, Tabelle, Bild, Rahmen/Form): gemessen; Tabelle/Bild nur in ls208 vorhanden.
4. Ablage Bild/HTML/Text per Drop: gemessen lzk210 und ls208, Einfügen an Drop-Position, Rückgängig = Original.
5. Rechte Bereiche als Reiter (Eigenschaften, Absatz, Formatvorlagen, Farben, Ebenen, Tabelle, Bild, Seiten, Verlauf, Auswahl, Hinweise): alle sichtbar (Breite 336). Wirkung gemessen ls208: Fett, Rechts, Formatvorlage, Schriftfarbe, Füllung, Neue Ebene, Vordergrund, Tabelle Zeile unten, Bild Alternativtext, Neue Seite, Verlauf, Auswahl ↓. lzk210: dieselben ausser Tabelle/Bild (Datei hat keine). Auswahl-Klick wählt (q=28) und Hinweise-Liste leer sind Anzeigefälle ohne Quelländerung.
Tests: test-ho-p-i.js 152 ok; test-ho-panel B10 angepasst (wunschan statt bearbeite, markiert nacht-par-i).

## Offen mit Grund
- Ctrl+8 (Absatzmarken): Toast "noch nicht gebaut" (gehört zum Band).
- Nichts Offenes ausser Ctrl+8 (Band).

## Entscheide für David
- Rechte Bereiche leben als Reiter in der Spalte der Hülle; #lw-zone-rechts bleibt absichtlich verborgen.
- Entf/Rücktaste löschen im Rahmen das gewählte Element (wie im Werkzeug); Esc wählt das übergeordnete.
- Ctrl+8 bleibt "noch nicht gebaut", bis das Band es baut.

## Nachträge (Leitung, gemessen auf dem gemischten Stand)
- Tab/Shift+Tab auf li (ls208, Rahmen-Fokus): Tab schreibt style="margin-left:1cm", Download = Quelle, Rückgängig = b80539fe… (Original). Shift+Tab nach Tab hebt auf (Quelle = Original). Fokus im Werkzeug: Tab ist normale Fokusbewegung, keine Quelländerung.
- F6 (activeElement): aus dem Rahmen IFRAME.lw-ho-rahmen -> BUTTON, zweites F6 -> nächster Knopf; aus der Hülle BODY -> BUTTON#lw-bo-reiter-start. Messbar.
- Kontextmenü Form: Teile einer Inline-SVG (path, rect, …) gelten als Form (P.art). lzk210: Rechtsklick aufs svg-Icon wählt den umgebenden div (Rahmen-Liste, richtig für das gewählte Objekt).
- Anordnen-Befehle (Vordergrund, Hintergrund, Ebene vor/zurück, drehen/spiegeln, sperren, entsperren) wirken bei Ziel in einer Inline-SVG auf das äusserste svg (35o: R.svgWurzel, svgModus in B.fuehre, markiert nacht-par-i). Kommentar und Textbefehle bleiben am gewählten Teil.
  Test rot->grün: test-ho-p-i C6 (153 ok/1 Fehler vorher, 159 ok/0 Fehler danach).
  Browser ls208 (Auswahl: path q=36): «In den Vordergrund» schreibt z-index:1;position:relative in das svg (Download = Quelle); neu geöffnet: 1 svg mit computed z-index 1, 0 Innenelemente mit z-index; «Rechts drehen» schreibt rotate:90deg ins svg; Rückgängig = b80539fe… in beiden Fällen.

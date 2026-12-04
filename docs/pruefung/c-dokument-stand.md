# Stand cloud/c-dokument (04.12.2026)

Abgebrochen auf Wunsch (Nachricht der Artifact-Sitzung für David: alles pushen, nichts weiter bauen). Basis: `origin/cloud/basis`.

## Fertig
- Die vier Berichte (`start.md`, `einfuegen.md`, `entwurf-layout.md`, `ref-pruef-ansicht.md`) sind gelesen, die C-Verdachte am Code nachgesehen [gelesen].
- Schon behobene Fälle sind mit dem vorhandenen Test bestätigt: `node material-bau/werkzeug/test-ho-abc-welle1.js` → «GRÜN: 76 bestanden» [gemessen]. Abgedeckt sind F1 Textmarker, F2 Füllung, F3 Abschnitt, F4 Nicht trennen, F5 Zahl 0, F6 Schreibfeld mehrzeilig, F7 Sprungknopf, F8 Verlauf, F9 Zeitbilanz «leer lassen» und F10 Links drehen.

## Nicht gebaut (offen)
Es gibt keine Code-Änderung, keinen neuen Test und keinen Fix-Commit. Der Plan wurde David vorgelegt, ein OK steht noch aus. Echte C nach Codelesung [gelesen]:
- **Start:**
  - Ausschneiden und Kopieren wirken auf das ganze Element statt auf markierten Text (35o `objekte()`, `bearbeiten.kopieren/ausschneiden`).
  - Format übertragen nimmt nur `R.INLINE`-Tags.
  - «An Originalposition einfügen» ist ein Alias auf `bearbeiten.einfuegen` (35o `alias`).
  - Schriftfarbe ohne «Automatisch», Zeilenabstand ohne Zurücksetzen.
  - Im Zeichen-Menü fehlt «verwalten».
  - Eine Überschrift-Vorlage auf `li`/`td` benennt das Tag um [vermutet].
  - Aufzählung und Nummerierung haben keinen Gedrückt-Zustand.
- **Einfügen:**
  - `einfuegen.panel` ohne arg öffnet den HTML-Dialog.
  - Fehlgeleitet sind: Titel-/Trennseiten (`seiten` → leere Seite), Fertige Tabellen (2×2), Alle Formen (Rechteck), Piktogramm (`symbole` → Sonderzeichen), Bausteine-Hauptklick (`text` → Textrahmen), Nachschlagen-Hauptklick (`verzeichnisse` → Inhaltsverzeichnis) und Lerncheck (Felder-Dialog).
  - Im Link-Menü (BEF-Menü von `link.einfuegen`) fehlen Querverweis, Sprungknopf und Verweise-Liste.
- **Entwurf/Layout:**
  - Die Zahlfelder lesen nur cm/pt im style-Attribut, und die Ablehnung ist still (14d).
  - Den Standardabstand der Tabstopps gibt es nicht.
  - Seitenumbruch und Silbentrennung haben kein `gedrueckt`.
  - P8 «Ausrichten» zentriert sofort.
  - `objektformat.*` ignoriert `arg.art`.
  - Das Wasserzeichen ist abgespeckt, und der Designs-Katalog markiert das gesetzte Design nicht.
- **Referenzen/Überprüfen/Ansicht:**
  - Das Inhaltsverzeichnis wird doppelt eingefügt, es gibt kein Aktualisieren.
  - W25 öffnet ein Menü statt einzufügen.
  - Ein Stichwort lässt sich nicht entfernen.
  - Gemerkte Lernziele lassen sich nicht löschen.
  - Schutz und Fassungen zeigen nur Listen.
  - Die Musteransicht wählt nur Seite 1.
  - Vorlesen lässt sich nicht stoppen [vermutet], und «Wörter zählen» ignoriert die Auswahl.

## Offene Fragen an David
1. An Originalposition einfügen: Vorschlag ist, an der Stelle des Ausschnitts einzufügen, nach Kopieren direkt beim Original.
2. Musteransicht: Vorschlag ist ein B mit konkretem Grund.
3. Wasserzeichen und Designs-Markierung: Vorschlag ist ein B mit Meldung statt vollem Dialog.

## Tests
- Grün: `test-ho-abc-welle1.js` (76) [gemessen].
- Nicht gelaufen: alle übrigen `test-*.js` und `python3 -I bauen.py`. Es wurde kein Code geändert.
- Rot: keine bekannt.
- `bericht-c-dokument.md` gibt es noch nicht, weil noch nichts repariert ist.

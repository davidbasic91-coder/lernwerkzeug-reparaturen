# N4: Neubau über im Lernwerkzeug bearbeitete Datei = sichern, dann überschreiben

Entscheid David 04.12.2026. Nichts davon ist an echten Skill-/Bauskript-Dateien angewendet.

## Erkennung [gelesen + gemessen]
- Das Lernwerkzeug schreibt beim Speichern KEIN eigenes Kennzeichen (src/js/35e-ho-datei.js: schreibe(); 35b-ho-quelle.js: Änderung setzt nur die betroffene Stelle, alles andere bleibt Byte für Byte). Es legt nur eine eigene Sicherung im App-Ordner «Sicherung» an (Name <name>-<zeit>-<sha8>.html), nicht neben der Datei.
- Erkennung läuft darum über das Kennzeichen des Bauskripts: `<meta name="lw-gebaut" content="<werkzeug>;<sha256 der Datei ohne dieses meta>">` direkt nach `<meta charset>`. Bearbeitet = sha256 der Datei ohne meta weicht vom gespeicherten Wert ab. Das meta bleibt beim Speichern im Lernwerkzeug stehen [vermutet aus dem Quelltext-Verfahren; nicht in der laufenden App gemessen].
- Datei ohne Kennzeichen (Bau vor Einführung): Stand unbekannt -> Kopie `<name>.vor-neubau-<zeit>.html`, dann überschreiben. Abschaltbar mit LW_OHNE_KENNZEICHEN=ignorieren. (Davids Entscheid betrifft nur «bearbeitet»; dieser Fall ist meine Ergänzung, siehe Offen.)

## Verhalten (lw_gebaut.py, ein Modul, nur Standardbibliothek)
- bearbeitet: Kopie `<name>.lernwerkzeug-JJJJMMTT-HHMMSS.html` neben der Datei, Meldung «Hinweis: … Kopie der bearbeiteten Fassung: <Pfad>» auf stderr (steht im Bau-Log), Kopie byte-geprüft, dann überschreiben. Kein Abbruch.
- unbearbeitet / Datei fehlt: keine Kopie.
- Gibt es schon eine Kopie mit gleichem Inhalt, wird sie wiederverwendet (check.py, fuellen.py, build_lernpfad.py nacheinander ergeben keine Doppelten).
- `--ueberschreiben` wird weiter aus den Argumenten genommen, tut nichts mehr. Exit-Code 3 gibt es nicht mehr.

## Einspielen (Leitung, nach Prüfung)
Zieldateien + sha256 vorher: `zieldateien-sha256.txt`. Alle 66 vorhandenen Zieldateien sind byte-gleich mit der Testbasis (gemessen), die Patches passen also.
1. Gerüst (geruest-v2 und jede LS-Kopie mit denselben vier Dateien): im Gerüstordner `patch -p1 < n4/lernpfad.diff`.
2. LS 2.06 (älteres Gerüst): `patch -p1 < n4/lernpfad-ls206.diff`.
3. Lernzielketten: im Ordner `Lernzielketten/` `patch -p1 < n4/ketten.diff` (70 Dateien).
4. Modelllektion Merkmal 9: im Ordner «Modelllektion Merkmal 9» `patch -p1 < n4/modell.diff`.
Vorher je `patch -p1 --dry-run`. Rückgängig: `patch -R`.
Ein Skript anderer Herkunft bindet das Modul so ein: `import lw_gebaut` + `lw_gebaut.schreibe(pfad, html, 'werkzeugname')` statt open().write().

## Tests (je Ordner n4/, Skripte test-*.sh, Protokolle *-ROT.log / *-GRUEN.log; Laufordner n4/lauf/)
`sh test-lernpfad.sh a|b`, `test-ls206.sh`, `test-modell.sh`, `test-ketten.sh` (a = ohne Patch, b = mit Patch). Byte-Vergleich aller baubaren Kettenskripte: test-ketten-bytevergleich.log.

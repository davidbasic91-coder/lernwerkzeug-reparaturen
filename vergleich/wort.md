# Agent «wort»: die drei Befunde der Vorab-Endmessung (04.12.2026)

## Wo ich stehe
Alle drei Befunde im Browser nachgestellt (Kopie der Testdatei, Download vor und nach, Bytevergleich). Ergebnis: **kein Werkzeugfehler, alle drei liegen an der Messung** (Schritt 3 und 4 von endmessung.js). Am Werkzeug ist nichts geändert. Gebaut auf nacht/gesamt 6dde762, neu/index.html 8365b27c.

## Belege (Nachstellung: vergleich/wort/repro.js, Diff: vergleich/wort/diff.py)
| Befund | Nachgestellt | Ursache |
|---|---|---|
| 1 ls107 «Übersicht» | Mit Enter nach dem Tippen: Download-sha 078815d0 (identisch zum Befund). Ohne Enter: sha a48732d9, Bytes 243291 → 243288, Präfix 27388 + Suffix 215893, einzige Änderung `Übersicht` → `ZQprobe` | Die Messung drückt nach «ZQprobe» **Enter**. Enter teilt den Absatz (Word-Verhalten): im Original `<li><a>Übersicht</a></li>` wird `<li><a>ZQprobe</a></li><li><br></li>`. 20 Bytes mehr sind der gewollte neue Listenpunkt, kein Streuen. |
| 2 ls208 «Ethische» | Mit Enter: sha 6bfeffff (identisch). Ohne Enter: sha 9c916bb8, nur `Ethische` → `ZQprobe` (Präfix 299065, Suffix 1254138) | Gleiche Ursache: Enter in `<h1>` teilt: `<h1>ZQprobe</h1><h1> Prinzipien</h1>`. |
| 3 ls105 Fett «Start» | Download 8124fd84 (Messung: 21c35ea7, dort lag Schritt 3 darunter). Diff: `<b>` um alle Texte der Seite «karte» (Reiter, Kopf, h1, p, h3 …), nicht nur um «Start» | «Start» ist ein Link der Reiterleiste (`a.on.k0`). Der erste Klick des Doppelklicks löst die eigene Navigation der Datei aus (preventDefault, scrollt von 532 auf 1173 px). Der zweite Klick trifft dann `SECTION.page`, nicht das Wort. Ereignisprotokoll: mousedown A (sy=532), click A (sy=1173), mousedown SECTION, dblclick SECTION. Markiert ist `"\n"` (messbar: `markiert:"\n"` im Rohdatensatz), gewählt das Element SECTION. Fett ohne Textauswahl wirkt nach Entwurf (35o `texte()`: «Markierung, sonst Wort an der Schreibmarke, sonst der ganze Text des gewählten Elements») auf den ganzen Text des Elements. |

Rückgängig stimmt in allen Nachstellungen: nach «Rückgängig» und Speichern ist der Download = Original-sha (ls107 0405c26f, ls208 b80539fe, ls105 1c4e01c1).
Kontrolle ls105 Fett auf «Gruppe» (normaler Absatz): Download 5182644 Bytes, Diff genau `Eine <b>Gruppe</b> soll` (+7 Bytes), Rückgängig = 1c4e01c1.
Mit Enter bei ls105 «ermöglichen» (Befund-Rohdaten): `div.sub` ist kein Absatz (p, h1–h6, li, dt, dd); Enter wird abgelehnt (Text «Ein neuer Absatz geht hier nicht»), darum war Schritt 3 dort «ja».

## Vorschlag für die Messung (geprüft)
vergleich/wort/endmessung-schritt3-4.patch (gegen werkzeuge/endmessung/endmessung.js auf nacht/endmessung):
1. Schritt 3: statt Enter «Escape» (Änderung gilt beim Speichern). Enter bleibt als eigener, erwarteter Befund (Absatz teilen) für später.
2. `doppelW`: nach dem Doppelklick muss `getSelection().toString()` genau das Wort sein, sonst Kandidat verwerfen (fängt Reiterlinks mit eigener Navigation und überhaupt jede verrutschte Markierung).
3. (Prüfhilfe) `EM_BIS=4` bricht nach Schritt 4 ab.
Nachmessung mit dem Patch (Schritt 3 und 4, nacht/gesamt 6dde762): lernbegleiter-ls107 «Übersicht» ja (a48732d9), Fett «Verstehen» nur Markup ja; ls208 «Ethische» ja (9c916bb8), Fett nur Markup ja; ls105 «ermöglichen» ja (f0c25f6d), Fett nur Markup ja. Ein Versuch, Wörter in Links gleich auszuschliessen, scheiterte bei ls107 (dort sind sichtbare Wörter nur in der Navigation), deshalb steht nur die Markierungsprüfung im Patch.

## Offen / Entscheid für David
- Fett auf einem ganzen Element, wenn nur ein grosses Element (z. B. eine Seite `section.page`) gewählt ist und keine Textmarkierung besteht, setzt `<b>` um den ganzen Text der Seite. Das ist der gebaute Entwurf, aber ein versehentlicher Doppelklick in leere Fläche mit anschliessendem Fett wirkt gross (rückgängig machbar, Original-sha). Wenn gewünscht: Rückfrage oder keine Wirkung bei Seiten-Elementen. Nicht von mir geändert (Regel 1).
- Enter am Ende eines Wortes in einem Listenpunkt erzeugt einen leeren `<li><br></li>`: gewollt, hier nur dokumentiert.

## Tests
29 × test-ho-*.js (material-bau/werkzeug) Exit 0; pruefen.sh Exit 0 (14148527 Bytes, 8365b27c). Chrome 9631 und Server 9731 beendet.

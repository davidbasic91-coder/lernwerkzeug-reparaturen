# n-svg: Text in Inline-SVG bearbeiten (Modus «Original bearbeiten»)

Branch nacht/svg. Stand dieser Fassung: nach Auftrag 2 der Leitung (Neumessung auf dem gemischten Stand, Beschreibung, Textmarker).

## Fertig mit Belegen

### SVG-Text per Doppelklick und Tastatur
- Vorher (f96af9b) [gemessen]: 0 von 127 (lzk210-lernende), 0 von 113 (lzk216-lernende), 0 von 30 (ls105, Stichprobe), 0 von 19 (wissen-ls206), 0 von 30 (zf-ls204-lp, Stichprobe).
- Nachher, Neumessung auf dem gemischten Stand (nach nacht/gesamt 1d06520 und a7d8435 usw.), echter Doppelklick und Tippen im echten Werkzeug [gemessen]:

| Datei | SVG-`<text>` | änderbar |
|---|---|---|
| lzk210-lernende | 127 | 127 |
| lzk216-lernende | 113 | 113 |
| ls105 | 70 | 70 |
| wissen-ls206 | 19 | 19 |
| zf-ls204-lp | 52 | 52 |

- Fehler beim Neumessen gefunden und behoben [gemessen]: Nach dem Merge waren in ls105 die Ziffern-Texte «1» bis «5» (6 von 70) und in zf-ls204-lp «I · öffentlich» nicht mehr änderbar. Ursache: Die neuen Ziehgriffe (35p-b) lagen bei gewähltem winzigem SVG-Text über dem Text und fingen den zweiten Klick ab (Ereignisziel war ein DIV). Fix: SVG-Teile ausser `<svg>` selbst bekommen keine Ziehgriffe (`// nacht-svg` in 35p-b-fluss-maus.js, griffFaehig). Danach 70/70, 19/19, 52/52.
- Formate: fett, kursiv, unterstrichen, durchgestrichen, tief, hoch, Farbe (fill), Grösse (pt / 0.75 = SVG-Einheit), Schrift als `<tspan style>`; Zurückschalten ergibt die Datei byte-identisch (Node-Test test-ho-p-s.js, 78 grün).
- Tastatur: Tippen, Rück/Entf (Zeichen, Wort), Pfeile, Pos1/Ende, Strg+A/X/V, eigene Schreibmarke.

### Regel 5 auf dem gemischten Stand (Download-sha, neu öffnen, Rückgängig = Original, Bytevergleich: nur das Wort verschieden)
| Datei | Wort | Download-sha (Anfang) | Original-sha (Anfang) | neu geöffnet | Rückgängig |
|---|---|---|---|---|---|
| lzk210-lernende | Interaktive -> ZQ | c8d65110 | ca062577 | ZQ da | 5 Klicks, sha = Original |
| lzk216-lernende | Umwelt -> ZQ | 74257d77 | b6e8ceef | ZQ da | 5 Klicks, sha = Original |
| ls105 | Problem -> ZQ | 5ddd41e5 | 1c4e01c1 | ZQ da | 5 Klicks, sha = Original |
| wissen-ls206 | Sexualität -> ZQ | a50db05a | 42009028 | ZQ da | 5 Klicks, sha = Original |
| zf-ls204-lp | Identität -> ZQ | bd0a9e72 | 1167cdbf | ZQ da | 5 Klicks, sha = Original |
Je Datei zusätzlich fett, kursiv, Farbe, Grösse an anderen Texten (Download verschieden, tspan mit font-weight / font-style / fill / font-size im neu geöffneten Download) und anschliessend alles per Rückgängig zurück.

### Textmarker in SVG (neu)
- Lösung: `<tspan style="stroke:#FFF59D;stroke-width:1em;stroke-linejoin:round;paint-order:stroke">` um die Auswahl. Der Strich wird unter der Füllung gemalt und wirkt wie ein Marker. Versuch Hintergrund-rect wurde nicht gewählt: ein rect hinter einer Auswahl in einem `<tspan>` braucht Textmasse und liegt ausserhalb des Textelements.
- Beleg lzk210-lernende (bew2.js): Wort «Audiovisuelle», echter Doppelklick, `text.marker`; Quelle ändert sich nur um den tspan; Rechenstil im Frame stroke rgb(255, 245, 157), paint-order stroke; Screenshot arbeit/svg/marker-lzk210-lernende.png zeigt gelb hinterlegtes Wort; Download sha fde4cde5… ≠ Original; neu geöffnet: Marker da; Rückgängig = Original-sha ca062577….
- Grenze [gelesen]: der Strich ist kein Rechteck; bei benachbarter Schrift kann der Rand eines Marker-Strichs den Rand der Nachbarbuchstaben leicht überdecken (Chrome malt tspans nacheinander).

### Beschreibung der SVG-Grafik (neu, wie Alternativtext eines Bildes)
- Befehl `svg.beschreibung` (35p-s-svgtext.js), im Rechtsklick-Menü einer Grafik als «Beschreibung …» (Menüliste «form»). Schreibt `aria-label` am äussersten `<svg>`; auch wenn ein Teil der Grafik (rect, path, text) gewählt ist.
- Beleg lzk210-lernende [gemessen]: Klick auf ein rect, Rechtsklick, «Beschreibung …», Dialog, Text «Grafik zum Test: Kreislauf», Übernehmen; Quelle: nur `aria-label="…"` am `<svg>` neu; Download sha 2463fb1c… ≠ Original; neu geöffnet: aria-label da; Rückgängig (2 Klicks) = Original-sha ca062577….
- Grenze: der Dialog (LW.ui.eingabe) nimmt keinen leeren Wert; Löschen der Beschreibung geht nur über Rückgängig.

### Tests (Stand: gemischt mit nacht/gesamt)
- bauen.py, pruefen.sh, alle 29 test-ho-*.js grün (test-ho-p-s 78).

## Offen mit Grund (noch nicht gebaut)
- lernbegleiter-ls107: die 42 `<title>`-Knoten in SVG sind nicht änderbar und lassen sich in diesem Modus nicht ändern [gemessen und gelesen]: In der Datei steht genau ein `<title>` (Dokumenttitel). Die 42 Knoten entstehen zur Laufzeit im Skript (`s("title", {})` mit `t.textContent = \`Lernziel ${nr(u.lz)}, ${u.titel…}: ${STATUS_WORT[st]}\``), der Text ist aus JSON-Daten (`#daten`) und Status zusammengesetzt. Es gibt keine Stelle in der Quelle, deren Änderung den Tooltip ändert. Das ist Text aus dem Skript (Art b), gleich wie zf-ls105.
  Aber: Statische SVG in den anderen Testdateien (z. B. ls105, 82 aria-label) bekommen die Beschreibung (aria-label) über den neuen Befehl.
- zf-ls105 (17 SVG-Texte, Skript baut `<main>`) und modell-folien (3 SVG-Texte, nicht sichtbar): gehören laut Leitung zu Art b (Opus A auf nacht/artb), hier nicht gebaut.
- Keine IME-Komposition, kein natives Rückgängig, keine Rechtschreibprüfung im SVG-Text (kein contenteditable in SVG [gemessen]); Rückgängig läuft über das Werkzeug.

## Entscheide für David
- Das Band rechnet in pt (1 pt = 1.333 SVG-Einheiten). In kleinen viewBox-Grafiken wirkt ein getippter Wert wie 9 pt riesig (lzk210: Text hat 3 Einheiten, angezeigt 2,25 pt). Relative Stufen statt pt im SVG? Jetzt: +/- = x1.15.
- Commit-Trailer: Harness verlangt «Claude Sonnet 5.5», AGENT-BRIEF sagt «Opus 5.5»; Harness-Text verwendet.

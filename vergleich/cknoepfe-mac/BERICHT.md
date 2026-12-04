# C-Knöpfe in «Original bearbeiten»: Mac-Fassung (mac-cknoepfe, 04.12.2026)

Kennzeichnung: [gemessen] = im Browser oder per Test gemessen, [gelesen] = im Code oder in einer Datei gelesen, [vermutet] = nicht geprüft.

## Stand und Aufbau

- Branch mac-cknoepfe, Basis 92a28de (Messstand der Endmessung). Commits: df572e2, 401c350, ef55ca3 (Code und Test), dazu dieser Bericht.
- Bau `python3 -I bauen.py`: neu/index.html sha256 d4b5f83c4594… [gemessen]
- Browser: Chrome headless (`--use-mock-keychain --password-store=basic`), eigenes Profil und eigener Download-Ordner je Lauf, Port 9900, Server 127.0.0.1:9901. Gestartet nur bei load1 < 16, immer nur ein Chrome von mir. [gemessen]
- Je Knopf und Datei ein eigener Lauf mit frischem Import. Werkzeug in `werkzeug/` (sonde2.js, mach.py, aus.py, lauf.sh), Rohdaten in `roh/`, Bilder in `bilder/`.
- «vorher» = alter Bau 3a79b676 (Stand 92a28de), gemessen mit `werkzeug/sonde.js` (Rohdaten `roh/vorher-*.json`).
- Nicht gemacht: `ls ~/Downloads | wc -l` aus Regel 5. Der Auftrag verbietet, Davids Ordner aufzulisten. Downloads gingen nur in eigene Ordner unter scratchpad/mac.

## Was geändert ist [gelesen]

- `src/js/35o-ho-band.js`
  - `R.formatWeg`: Ist das gewählte Element selbst eine Hülle wie `<b>`/`<i>` (auch verschachtelt `<i><b>`), rechnet der Befehl im umgebenden Element. Vorher fiel das Ziel weg und es kam Fehler «aufbau».
  - `stilSpanWeg`: `<span>` ohne Attribut bleibt (keine Änderung statt Fehler); ist ein `<span style>` selbst das Ziel, verliert er nur das `style`.
  - Meldung: Der Code bleibt «aufbau» (test-ho-band C13). Der Satz «Die Datei hat keinen head- und keinen body-Teil.» steht jetzt in `TEXTE.kopf` und kommt nur, wenn die Datei wirklich kein head/body hat (`hatKopf()`), sonst die allgemeine Aufbau-Meldung.
  - `zoom.einpassen`: Zoom = Bühnenbreite / Inhaltsbreite (30–200 %), Meldung «Einpassen (Seitenbreite): Zoom N %».
- `src/js/35c-ho-bruecke.js`: Botschaft «bereit» trägt die Breite des Inhalts (ganze Zahl 1–100000).
- `src/js/35d-ho-ansicht.js`: `inhaltBreite()`.
- Test `material-bau/werkzeug/test-ho-cknoepfe.js`: 25 ok (A1–A8 Formatierung löschen mit Rückgängig-sha, B1/B2 Meldung, C1–C5 Einpassen, D1–D4 Brücke).

## Tests [gemessen]

- `node material-bau/werkzeug/test-ho-cknoepfe.js`: 25 ok, 0 Fehler.
- Alle 32 `material-bau/werkzeug/test-ho-*.js`: alle Exit 0; test-ho-band «GRÜN: 674 bestanden».

## Tabelle Knopf × Datei, vorher / nachher

«vorher» = alter Bau, «nachher» = mac-cknoepfe. Alle Werte [gemessen], Rohdaten in `roh/`.

| Knopf | Datei | vorher | nachher (mac-cknoepfe) | Ursache der «C»-Wertung |
|---|---|---|---|---|
| W11 Suchen | ls105 | Klick öffnet «Suchen und ersetzen» rechts in der Spalte, Feld hat den Fokus, Quelle unverändert | gleich. «Beispiel» → Spalte «146 Treffer» mit Liste; der erste Treffer-Absatz ist gewählt; **keine Markierung aller Treffer im Text** (`CSS.highlights` leer). «Alle ersetzen» durch «Exempel»: «146 ersetzt.», Download 339a7558…, neu geöffnet 146× «Exempel», 0× «Beispiel». Rückgängig 1 Klick → 1c4e01c1… = Original | Messfehler: Die Endmessung sah die Spalte nicht als Wirkung. Gebaut habe ich hier nichts. |
| W11 Suchen | ls208 | – | «14 ersetzt.», Download be0e89d1…, neu geöffnet 14× «Exempel». Rückgängig → b80539fe… = Original | wie oben |
| W11 Suchen | wissen-ls206 | – | «9 ersetzt.», Download a34c3ab2…, 9× «Exempel». Rückgängig → 42009028… = Original | wie oben |
| Bilder (einfuegen.panel) | ls105 | Klick öffnet die **Dateiauswahl des Browsers** (`Page.fileChooserOpened` 1×), Quelle unverändert | gleich. probe-rot.png gewählt → Bild sofort eingefügt. Download ae37114b… ≠ Original, neu geöffnet 1 `img` 60×40 alt «probe-rot». Rückgängig 1 Klick → 1c4e01c1… = Original | Messfehler: Die Endmessung wertet eine Dateiauswahl des Browsers nicht. Nichts gebaut. |
| Bilder | ls208 | – | Download 1e8f9913…, neu geöffnet Bild 60×40. Rückgängig → b80539fe… = Original | wie oben |
| Bilder | wissen-ls206 | – | Download 1abed4ed…, neu geöffnet Bild 60×40. Rückgängig → 42009028… = Original | wie oben |
| W14 Vergleichen | ls105 | Klick öffnet die Dateiauswahl des Browsers (1×) | gleich. Nach Wahl von ls105-geaendert.html: Dialog «Vergleich mit der gewählten Datei 2 Unterschiede im Text (nur lesen …)». Quelle unverändert | Messfehler wie Bilder. Nur lesen: Annehmen/Ablehnen gibt es in dieser Fassung nicht. |
| W14 Vergleichen | ls208 | – | Dateiauswahl öffnet (1×). Das Füllen der Auswahl scheiterte 3× mit CDP «No node found for given backend id». **Nicht belegt** (Werkzeuggrenze, nicht im Lernwerkzeug) | – |
| W14 Vergleichen | wissen-ls206 | – | Dialog «… 1 Unterschiede im Text …» | wie ls105 |
| zoom.einpassen | ls105 | Meldung «Zoom 100 %», Zoom bleibt 100 % | Meldung «Einpassen (Seitenbreite): Zoom 187 %», iframe-Zoom 1.87, Bühne 1508 px, Seite 794 px (Inhalt 806 px × 1,87 ≈ 1507 px) | Echte Lücke: Einpassen rechnete nicht, weil `contentDocument` im abgeschotteten Rahmen `null` ist. Gebaut: Breite kommt über die Brücke. |
| zoom.einpassen | ls208 | – | gleich: «Zoom 187 %», 1.87 | |
| zoom.einpassen | wissen-ls206 | – | gleich: «Zoom 187 %», 1.87 | |
| text.format-weg | ls105 | Wort «ermöglichen»: «Keine Änderung nötig.» | ganz fettes «Abgrenzen» (`<b>` selbst gewählt): keine Meldung, Quelle geändert. Download 83128f1c… ≠ Original, neu geöffnet 0× fett, Wort da. Rückgängig 1 Klick → 1c4e01c1… = Original | Echte Lücke: Bei ganz gewähltem `<b>` kam «aufbau» (Ziel fiel weg). Gebaut (ef55ca3). |
| text.format-weg | ls208 | – | «Denkleistung» (`<b>`): Download 577c2a15…, neu geöffnet 0× fett, Rückgängig → b80539fe… = Original | wie ls105 |
| text.format-weg | modell | «David» allein: «Keine Änderung nötig.» | nach Ausschneiden: «Keine Änderung nötig.», keine head/body-Meldung, Rückgängig = Original (Abschnitt «modell») | Falsche Meldung «keinen head- und keinen body-Teil»: Text hing am Code «aufbau». Gebaut (401c350). |
| stilsuche.zeigen | ls105 | Dialog «Stilsuche (nur lesen) 2 Fundstellen» | gleich (nichts geändert) | Messfehler: Dialog ist da, die Endmessung zählt ihn nicht als Wirkung. |
| stilsuche.zeigen | ls208 | – | Dialog «Stilsuche (nur lesen) 2 Fundstellen» | wie oben |
| liste.nummer | ls107 «Verstehen» | Quelle geändert | Quelle geändert, keine Meldung, 0 Konsolenfehler. Download 4762ae73…, Rückgängig 1 Klick → 0405c26f… = Original | Messfehler: Die Knöpfe wirken. |
| absatz.abschnitt | ls107 | Quelle geändert | Download 06d4524d…, Rückgängig → Original, 0 Konsolenfehler | wie oben |
| absatz.zusammenhalten | ls107 | Quelle geändert | Download bc282695…, Rückgängig → Original, 0 Konsolenfehler | wie oben |
| liste.punkt (Aufzählung) | ls107 «Verstehen» | – | Quelle geändert, **Konsolenfehler** `Runtime.exceptionThrown` (about:srcdoc Zeile 3158 «Uncaught») aus dem Skript der Datei. Download 28ab6884…, Rückgängig → 0405c26f… = Original | Nicht in meinem Auftrag gebaut (die Cloud hat es gebaut, siehe Vergleich). |

## modell: Formatierung löschen [gemessen]

Ablauf wie in Davids Messung: «David» wählen, Formatierung löschen, dann «David» ausschneiden, dann Formatierung löschen auf der neuen Wahl (`span` «Stand: 01.12.2026», ohne Attribut).

| Schritt | Mac (mac-cknoepfe) | Cloud (ffde784) |
|---|---|---|
| Formatierung löschen auf «David» | «Keine Änderung nötig.», Quelle unverändert | gleich |
| Ausschneiden «David» | Quelle geändert | gleich |
| Formatierung löschen auf `span` «Stand: …» | «Keine Änderung nötig.», Quelle unverändert. **Keine** Meldung «keinen head- und keinen body-Teil» | keine Meldung, die `<span>`-Hülle ohne Attribut fällt weg (Download 13 Bytes kürzer) |
| Download | ea3e0439… (nur das Ausschneiden) | a1e87dbd… |
| Rückgängig | 1 Klick → 9c951431… = Original | 2 Klicks → 9c951431… = Original |

0 Konsolenfehler in beiden. Rohdaten `roh/mac-modell-g5m.json`, Cloud `roh/cloud-modell-g5m.json`.

## Vergleich Mac-Fassung (mac-cknoepfe) und Cloud-Fassung (nacht/cknoepfe ffde784), Knopf für Knopf

Beleg der Cloud: `vergleich/cknoepfe/mac-beleg/BERICHT.md` auf nacht/mac-beleg-cknoepfe. Alle Werte [gemessen], gleiche Dateien, gleiche Sonde.

| Knopf | Mac | Cloud ffde784 | gleich? |
|---|---|---|---|
| Bilder | Dateiauswahl des Browsers, Bild sofort eingefügt | eigener Dialog «Bild einfügen» mit Dateifeld, Alternativtext und Ort; Knopf «Bild einfügen» | Download-sha **gleich** in allen 3 Dateien (ae37114b / 1e8f9913 / 1abed4ed), Rückgängig beide = Original |
| W14 Vergleichen | Dateiauswahl, dann Dialog mit Unterschieden, nur lesen | Dialog «Vergleichen» mit Dateifeld und «Mit der Fassung beim Öffnen vergleichen», dann Liste der Unterschiede | Zahl der Unterschiede gleich (ls105 2, wissen 1). ls208 nur in der Cloud belegt (1) |
| W11 Suchen | Spalte mit «N Treffer» und Liste, kein Markieren im Text | Treffer im Text markiert (gelb, aktiver orange) | «Alle ersetzen»: gleiche Zahl und gleiche sha (146/14/9; 339a7558 / be0e89d1 / a34c3ab2). **Markieren nur in der Cloud** |
| zoom.einpassen | Zoom 187 %, Seite füllt die Bühne | Meldung «Auf die Breite eingepasst: Zoom 100 %», Zoom bleibt 100 % | **verschieden**: nur die Mac-Fassung passt ein |
| text.format-weg (fettes Wort) | `<b>` weg, keine Meldung | `<b>` weg, keine Meldung | **gleich**: sha 83128f1c (ls105), 577c2a15 (ls208) |
| text.format-weg (modell, nach Ausschneiden) | «Keine Änderung nötig.», span ohne Attribut bleibt | span ohne Attribut fällt weg, keine Meldung | **verschieden** in der Wirkung; beide ohne falsche head/body-Meldung, Rückgängig beide = Original |
| stilsuche.zeigen | Dialog 2 Fundstellen | Dialog 2 Fundstellen | gleich |
| liste.punkt ls107 | Quelle geändert, Konsolenfehler aus dem Datei-Skript | Meldung «Das Skript der Datei braucht diese Liste …», Quelle unverändert, 0 Konsolenfehler | **verschieden**: Cloud schützt die Liste |
| liste.nummer / absatz.abschnitt / absatz.zusammenhalten ls107 | Quelle geändert, Rückgängig = Original | gleich | gleich |

Konflikt beim Mischen [gemessen, `git merge-tree`]: mac-cknoepfe × ffde784 und × 9d364b0 geben je zwei Konflikte in `src/js/35o-ho-band.js` (zoom.einpassen/zoom und TEXTE.kopf) und add/add in `material-bau/werkzeug/test-ho-cknoepfe.js` (gleicher Dateiname in beiden Branches). `R.formatWeg` mischt sich ohne Konflikt.

## Offen

- W14 an ls208 in der Mac-Fassung nicht belegt (Werkzeugfehler beim Füllen der Dateiauswahl).
- Markieren aller Treffer beim Suchen gibt es nur in der Cloud-Fassung.
- Konsolenfehler bei «Aufzählung» an ls107 bleibt in der Mac-Fassung (die Cloud-Fassung hat ihn behoben).

## Doppelte Belege geprüft [gemessen]

origin/nacht/cknoepfe (ffde784) enthält zu diesen Knöpfen nur 4 Diagnose-Bilder (`vergleich/cknoepfe/s-bild-dialog.png`, `s-bild-fertig.png`, `s-suche.png`, `s-vergleich.png`), keinen Beleg nach Regel 5. Der Regel-5-Beleg der Cloud-Fassung steht auf nacht/mac-beleg-cknoepfe.

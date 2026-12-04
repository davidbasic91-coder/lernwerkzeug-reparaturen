# Lernwerkzeug, Original-Modus: Reparaturen – Prüfplan

> **Für Prüfende (Mensch oder Agent):** Dieses Dokument listet jede Reparatur, die gemacht ist (Teil A), und jede, die geplant ist (Teil B). Zu jeder steht, wo sie im Code liegt, welcher Test sie belegt und wie man das selbst nachprüft. Geprüft wird gegen den Code, nicht gegen die Beschreibung. Kennzeichen: [gemessen] = Befehl gelaufen, Ausgabe gesehen; [gelesen] = im Code gesehen; [vermutet].
> **Für ausführende Agenten:** Teil B mit superpowers:subagent-driven-development oder superpowers:executing-plans abarbeiten, Schritte als Checkboxen.

**Ziel (Davids Auftrag, 04.12.2026):**
1. Für jeden Bandknopf im Modus «Original bearbeiten» belegen, ob er wirkt (A), ehrlich ablehnt (B) oder versagt (C).
2. Jedes C reparieren.
3. Keine Datei beschädigen: Nach Rückgängig, Speichern und Neuladen ist jede der 14 Testdateien byte-gleich mit dem Original.
4. Ehrlich berichten.

**Architektur:** Browser-App, gebaut mit `python3 -I bauen.py` aus `src/js/*.js` nach `neu/index.html`.
- Das Band im Original-Modus liegt in `src/js/35o-ho-band.js`: Tabelle `BEF` mit `def(id, aktivFn, tunFn)`, Tabelle `GRUND` mit Ablehnungsgründen.
- Geschrieben wird nur über `schreibe` → `LW.hoOriginal.aendere` (`35d-ho-ansicht.js`). Jeder Schritt landet im Rückgängig-Verlauf.

**Tech:** Plain JavaScript (ES5-Stil), Node-Tests ohne Framework (`material-bau/werkzeug/test-*.js`, Exit 0 = grün), echte Browser-Tests über headless Chrome und CDP (`*-echt.js`, `test-m01-*.js`, Umgebung `LW_CDP_PORT`).

## Globale Regeln

- Repo: `git@github.com:davidbasic91-coder/lernwerkzeug.git`. Arbeitszweig: `pruef/gesamt`. Nie force-push. In `main` erst, wenn Punkt 3 des Ziels für alle 14 Dateien gemessen ist und alle Tests grün sind.
- Jede Reparatur nach TDD:
  1. Test rot.
  2. Fix.
  3. Test grün.
  4. Gegenprobe: Fix zurücknehmen, Test wird wieder rot.
  5. Ein Commit je Reparatur.
- Commit-Nachrichten enden mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Vorbild für jedes Verhalten ist Word. Geht etwas in HTML nicht, ist die ehrliche Ablehnung (B) mit konkretem Grund richtig, nicht ein stilles Nichts.
- Unsichtbare `data-lw-*`-Marker in Davids HTML sind erlaubt (Entscheid David 03.12.). Das Aussehen der Datei darf sich durch Marker nicht ändern.
- Mac-App: Beim Schliessen speichert sie still in die Originaldatei, auch beim ersten Mal (Entscheid David 04.12.).

---

## Teil A – Gemachte Reparaturen (Zweig `pruef/gesamt`, auf GitHub)

Stand 04.12.2026 abends: **41 Code-Commits** auf `origin/main..pruef/gesamt`, ohne Merge- und reine Doku-Commits. In früheren Nachrichten nannte ich «30». Die richtige Zahl ist die hier.

### A.0 So prüft man alles auf einmal

```bash
git clone git@github.com:davidbasic91-coder/lernwerkzeug.git lw && cd lw
git checkout pruef/gesamt
python3 -I bauen.py                      # Erwartung: Exit 0
p=9940; for t in material-bau/werkzeug/test-*.js; do p=$((p+1)); LW_CDP_PORT=$p node "$t" >/dev/null 2>&1 || echo "ROT $t"; done
# Erwartung: keine Zeile «ROT …» (am 04.12. gemessen: 135 Tests, 0 rot).
# Chrome-Tests nicht gleichzeitig ohne eigenen Port laufen lassen: dann scheitert der Chrome-Start, kein Codefehler.
git log --no-merges --format='%h %s' origin/main..pruef/gesamt
```

Gegenprobe für eine einzelne Reparatur mit dem Commit `<c>` und dem Test `<t>`:

```bash
git show <c> --stat                       # welche src-Datei
git checkout <c>~1 -- <src-datei>         # Fix zurücknehmen
python3 -I bauen.py && node <t>           # Erwartung: rot
git checkout pruef/gesamt -- <src-datei> && python3 -I bauen.py && node <t>   # Erwartung: grün
```

### A.1 Band-Knöpfe (Welle 1)

| Commit | Was war kaputt | Jetzt | Datei | Test |
|---|---|---|---|---|
| f7881c1 | Textmarker Grün/Blau/Rosa/Orange wurden Gelb | richtige Farbe | 35o | test-ho-abc-welle1.js |
| 6a217c3 | Füllfarbe-Hauptklick tat nichts, ohne Meldung | setzt Füllfarbe | 35o | welle1 |
| 89d22e9 | «Abschnitt» war dasselbe wie Seitenumbruch | eigener Abschnittsumbruch | 35o | welle1 |
| e18a52a | «Nicht vom nächsten Absatz trennen» setzte break-inside | break-after:avoid | 35o, 35p-i | welle1 |
| f782cfb | Zahlenfeld 0 löschte die Angabe | setzt 0 | 35o, 35p-i | welle1 |
| 73f7944 | «Schreibfeld mehrzeilig» fügte Ankreuzkästchen ein | mehrzeiliges Feld | 35o | welle1 |
| 48683fb | Sprungknopf war nur ein Link | eigener Knopf | 35o | welle1 |
| 27b63f4 | «Verlauf» zeigte nur eine Meldung | öffnet Verlaufsliste | 35o | welle1 |
| a0b0d9c | Zeitbilanz «leer lassen = keine» ging nicht | leer erlaubt | 35o, 02-ui | welle1 |
| e769a20 | «Links drehen» drehte rechts | dreht links | 35o, 14e | welle1 |

Welle 1 gesamt: Test vorher 38 Fehler, nachher 76 grün [gemessen].

### A.2 Nachtzweige übernommen

| Commit | Inhalt | Test |
|---|---|---|
| 8f67b5d | Text und Objekte wie Word statt Ablehnung (Nr. 4, 7, 31, 40, 44) | test-ho-ablehnungen.js (123) |
| d599630 | windows-1252 / UTF-16 lesen und schreiben (Nr. 60, b12, 61) | test-ho-import.js, test-ho-datei.js |
| c545b4a | Skript-Text ls107: reiner Text bleibt, Stellen 238 und «Planen» bearbeitbar | test-ho-ls107b.js (117) |
| 3c040ea | Nr. 66 Textfluss: loser Text in `<div>`, Listen als Rahmen | test-ho-p-b.js (103) |
| 72a02b4, da93f7c | Nr. 68 Platzhalter am Seitenende mit «Vorlageseite duplizieren» | test-ho-p-a.js (264, ohne OFFEN) |
| 073f7e6 | Nr. 70 Seiten in verschiedenen Hüllen sortieren | test-ho-p-e.js (60; ohne Fix 3 Fehler + Absturz) |

### A.3 Bekannte Mängel M-01 bis M-09

| Commit | Inhalt | Test |
|---|---|---|
| 717455a, ed1a756 | Mac-App speichert beim Schliessen/Verstecken still, auch beim ersten Mal direkt in die Originaldatei | test-m01-app-schliessen.js (9; Gegenprobe 1 Fehler) |
| b6a0ee8 | Import meldet «übernommen» nur, wenn das Dokument aufging | test-m03-import-geoeffnet.js |
| 47538d8 | Lernpfad: Ausrichtung/Listen zeigen Gedrückt-Zustand | test-m06-lernpfad-gedrueckt.js |
| 81b67b2 | Ebenen-Knöpfe bei gesperrten Objekten gesperrt | test-m09-ebenen-gesperrt.js |
| b0ce688, 8df65b7 | Gesperrte Objekte: kein Knopf, Kürzel, ⌘K oder Rechtsklick ändert sie | test-abc-sperre.js (91), test-objekte.js |

### A.4 Datenverlust beim Seitenumbruch

| Commit | Inhalt | Test |
|---|---|---|
| 76e0d1c | Block mit Kopf-Klasse auf neuer Seite wurde samt Seite gelöscht | test-ho-abc-umbruch.js (61; ohne Fix 11 Fehler, Zufall: 37 verlorene Blöcke) |
| c6e344c | loser Text hinter `<p>` ohne `</p>` blieb nicht auf der Seite | abc-umbruch Fälle a–f |
| bcb8119 | Tests nutzten eine veraltete Kopie von 35d, jetzt das echte | test-ho-umbruch-echt.js, test-ho-verbund.js |

### A.5 Welle 3 (offene Cloud-Nummern)

| Commit | Inhalt |
|---|---|
| 645504f | Hoch-/Tiefgestellt am ganzen vom Skript erzeugten Element |
| 50f0791 | Verweis auf Sprungziel setzt ids an Überschriften |
| 17401a0 | Objektformat-Namen mit Sonderzeichen |
| 9e456f2 | Zuschneiden mit negativen Prozent |
| 671bacb | Tabstopps werden sortiert statt abgelehnt |
| cb01eeb | Formatvorlage neu definieren nimmt Zeichenformat mit |
| 4f6756a | AutoText mit 5 mitgelieferten Bausteinen. **Wortlaut von Claude gewählt, David prüfen** |
| 6150168, aeb559e | Tabellen: letzte Zeile/Spalte löschen, teilen an Zeile 1, zweite Beschriftung |
| f84ea60 | Sortieren bei verbundenen Zellen: Ablehnung wie Word mit Zeile, Spalte und Grund (Beleg: Forum, kein Handbuch) |
| b8f3c6a | Diagramm 100×12, Schaubild 24 Elemente. **Optik nicht im Browser angesehen** |

Alle mit Test test-ho-abc-welle3.js (62).

### A.6 Welle 4 (aus der Messung gefunden)

| Commit | Inhalt | Test |
|---|---|---|
| d5b791d | «Symbol ändern» zerstörte eine Hintergrundgrafik (kaputtes Markup); wirkt jetzt nur auf Symbole, sonst gesperrt mit Grund | test-ho-abc-welle4.js (ohne Fix 6 Fehler) |
| d74876b | Formatvorlage anklicken, die schon gilt, entfernte sie (alle 18 Klassenkacheln) | welle4 (ohne Fix 3 Fehler) |
| 8d009e8 | Nur Test und Kommentar: gemischter Fall in 35c ist unerreichbar, belegt im Browser | test-ho-ls107b-echt.js |

### A.7 Ausserhalb des Repos: N4 (Neubau aus Python)

- Geändert: Bauskripte in Davids Ordnern (Lernpfad-Gerüst `geruest-v2` und `geruest`, LS 2.06, LS 2.08, Lernzielketten LS 2.06–2.18, Modelllektion Merkmal 9). Neu ist das Modul `lw_gebaut.py`.
- Verhalten: Wurde die Datei seit dem letzten Bau im Lernwerkzeug bearbeitet, legt der Neubau zuerst eine Kopie `<name>.lernwerkzeug-<zeit>.html` an und überschreibt erst dann. Eine Datei ohne Kennzeichen wird als `<name>.vor-neubau-<zeit>.html` gesichert.
- Sicherung vor dem Einspielen: `scratchpad/abc/n4/sicherung-vor-einspielen/` (lernpfad.tar, ketten.tar). Rückgängig mit `patch -R`.
- Beleg: 4 Testskripte rot → grün [gemessen]. Alle Skripte lassen sich übersetzen [gemessen].
- **Nicht gemessen:** ob das Kennzeichen `<meta name="lw-gebaut">` beim Speichern im Lernwerkzeug erhalten bleibt.

### A.8 Byte-Gleichheit (Ziel 3) auf `pruef/gesamt`

- Messung am 04.12., je Datei: Fett, Kursiv, Unterstrichen, Füllfarbe an allen Fundstellen, je Schritt Rückgängig, dann Herunterladen, sha256 mit dem Original vergleichen, neu laden und nochmals vergleichen.
- Ergebnis: 14 von 15 Dateien «sha = Original, nach Neuladen sha = Original» [gemessen]. lzk216-lernende lief zum Zeitpunkt des Schreibens noch; die Zwischenprüfung war gleich.
- **Grenze:** Das prüft 4 Befehle, nicht jeden Knopf. Die Vollmessung jedes Knopfs gab es nur für lzk216-lernende auf dem alten Stand (Pilot, alle Prüfungen sha = Original).

### A.9 Was nicht repariert ist (Stand jetzt)

| Punkt | Grund |
|---|---|
| 120 Knöpfe in Reitern, die im Original-Modus nie erscheinen (Präsentation, Bild, Objekt, Tabelle, Kopf/Fuss usw.) | gross, siehe Teil B |
| C-Verdachte der Dokumentreiter aus den Code-Berichten (`docs/pruefung/*.md`), soweit nicht in A | siehe Teil B |
| Nr. 90 / b11 (Lernpfad-Modul 49-lp-frei.js:1082) | nicht im Original-Modus erreichbar |
| Mermaid «Text in Form» als Bild | braucht Browsermessung |
| Echte Mac-App, echter Dateidialog, PDF, Drucken | nicht gemessen |

---

## Teil B – Geplante Reparaturen

Jede Aufgabe endet mit einer Lieferung ins Artefakt, nicht erst am Schluss.

### Aufgabe 1: Lieferung 1 – Teil A ins Artefakt

**Dateien:** keine Codeänderung.

- [ ] Byte-Messung abwarten: Alle 15 Logs in `scratchpad/abc/byte-ges/g*.log` haben «Dateiprüfung ende: sha = Original, nach Neuladen sha = Original». Ist eine Datei abweichend: STOPP, nicht mischen, Befund an David.
- [ ] `git checkout main && git merge --no-ff pruef/gesamt`, dann `python3 -I bauen.py`. Alle Tests wie in A.0, Erwartung 0 rot.
- [ ] `git push origin main` (kein force).
- [ ] Artefakt `fa05d02c-c2fe-4052-86e0-e2398e93e18d`: zuerst `list_files`, dann `publish_files` mit allen Dateien aus `neu/` (`index.html`, `lib/`, `material/`, `schriften/`). `base_version` = live-Version aus `get_artifact`.
- [ ] Nach dem Hochladen: Die sha256 jeder hochgeladenen Datei ist gleich der lokalen (`list_files`).
- [ ] Artefakt im Browser öffnen: Die Bibliothek zeigt LS 2.08 Arbeitsdossier, LS 1.01 Fachliche Zusammenfassung, Ohne Titel, Test und den Papierkorb mit 5. Bildschirmfoto als Beleg.

### Aufgabe 2: Kontextreiter Bild im Original-Modus

**Befund [gelesen]:** `src/js/14e-band-kontext.js` hat den Reiter `k-bild`. Im Original-Modus erscheint er nie, weil `14e pruefe()` nur Werkzeug-Objekte kennt. Die Bild-Befehle in 35o (`bild.*`) gibt es schon.

**Dateien:** Ändern `src/js/14e-band-kontext.js` (Sichtbarkeit) und `src/js/35o-ho-band.js` (fehlende BEF). Test neu `material-bau/werkzeug/test-ho-reiter-bild.js`.

- [ ] Roter Test: Lade `neu/index.html` im Test-Muster von `test-ho-abc-welle4.js` und importiere eine HTML mit `<img>`. Prüfen:
  - Nach Wahl des Bildes enthält `LW.bandO.sichtbareReiter()` den Eintrag `k-bild`.
  - Jeder Knopf in `k-bild` ist entweder aktiv und ändert die Quelle mit Rückgängig = Original, oder er ist gesperrt mit nichtleerem `data-lw-ho-grund`.
- [ ] Lauf: Erwartung rot, weil `k-bild` fehlt.
- [ ] Fix: In `14e` den Reiter auch zeigen, wenn im Original-Modus `LW.hoOriginal.wahl()` ein `IMG` oder ein SVG-Bild ist. Die Befehle laufen über das 35o-Band. Fehlt ein BEF, kommt eine echte Umsetzung oder ein GRUND-Eintrag mit konkretem Satz.
- [ ] Grün, Gegenprobe, Commit.
- [ ] Byte-Messung mit den `bild.*`-Befehlen an den Dateien mit Bildern. Lieferung wie in Aufgabe 1.

### Aufgaben 3–6: gleiches Muster für weitere Reiter

| Aufgabe | Reiter | Wahl, bei der er erscheint | Test |
|---|---|---|---|
| 3 | k-tabelle | Zelle in `<table>` | test-ho-reiter-tabelle.js |
| 4 | k-objekt | absolut positioniertes Element, Form, SVG ohne Bild | test-ho-reiter-objekt.js |
| 5 | k-kopffuss | Kopf-/Fusszeile (`data-lw-kopf`/`-fuss` bzw. `.lw-fuss`) | test-ho-reiter-kopffuss.js |
| 6 | Präsentation (14f) | Datei ist eine Foliendatei: Seiten sind `section`/`.slide` im Querformat. **Die Erkennungsregel muss vor dem Bau von David bestätigt werden** | test-ho-reiter-praes.js |

Die Schritte sind dieselben wie in Aufgabe 2: roter Test, Fix, grün, Gegenprobe, Commit, Byte-Messung, Lieferung. Die bekannten C-Verdachte je Reiter stehen in `docs/pruefung/kontext-praes.md`:
- C3: Ausrichten/Drehen-Pfeil ohne Menü
- C6: Übergang- und Animationsmenüs ignorieren ihr Argument
- C10: Bildwerkzeuge fügen nur ein neues Bild ein
- C12: `kopffuss.feld` ignoriert den Platzhalter

### Aufgabe 7: C-Verdachte der Dokumentreiter

**Quelle:** `docs/pruefung/start.md`, `einfuegen.md`, `entwurf-layout.md`, `ref-pruef-ansicht.md`. Die Abschnitte «C-Verdacht» ohne die in Teil A erledigten.

- [ ] Je Verdacht prüfen, ob es echt ist. Nachprüfung am Code [gelesen] und im Browser [gemessen].
- [ ] Je echtem Fall: roter Test in `test-ho-abc-welle5.js`, Fix, grün, Gegenprobe, Commit.
- [ ] Zu den Kandidaten gehören:
  - Ausschneiden/Kopieren wirken auf das ganze Element statt auf markierten Text
  - «An Originalposition einfügen»
  - Einfüge-Panel ohne Argument
  - Piktogramm öffnet die Sonderzeichen
  - Bausteine-Hauptklick fügt ein Textfeld ein
  - Objektformat Tabelle/Zelle ignoriert `arg.art`
  - Stichwort lässt sich nicht entfernen
  - Musteransicht ist nur eine Meldung
- [ ] Lieferung wie in Aufgabe 1.

### Aufgabe 8: Schlussbericht

- [ ] Je Datei A/B/C vorher und nachher, aus der Messung mit `skripte/band-abc/messen.js`.
- [ ] B-Gründe: **Stichprobe** von 30 Gründen über alle Reiter, je Grund mit Wortlaut und Urteil «ehrlich und konkret: ja/nein». Eine Prüfung aller über 1500 B ist nicht vorgesehen. **Das kürzt Davids Auftrag und braucht sein OK.**
- [ ] Liste «offen» mit Grund.

---

## Selbstprüfung des Plans

- **Ziel 1 (jeder Knopf belegt):** nur teilweise. Teil A belegt die reparierten Knöpfe einzeln, die Vollmessung gibt es nur im Pilot. Aufgabe 8 liefert die Vollmessung, die B-Gründe aber nur als Stichprobe (offen markiert).
- **Ziel 2 (C reparieren):** Teil A und Aufgaben 2–7.
- **Ziel 3 (Byte-Gleichheit):** A.8 für 4 Befehle; je Aufgabe eine eigene Byte-Messung.
- **Ziel 4 (Bericht):** Aufgabe 8 und dieses Dokument.
- **Platzhalter:** Die Aufgaben 2–7 enthalten keinen fertigen Fix-Code. Der Code entsteht erst nach dem roten Test am echten Befund. Vorgegeben sind Dateien, Prüfbedingung und Annahmekriterium.

# par-k2: «Direkt speichern» (35n, Modus «Original bearbeiten») an 14 Testdateien, Stand nacht/gesamt

Kennzeichen: [gemessen] / [gelesen] / [vermutet]. Zweig nacht/par-k2 ab origin/nacht/gesamt 5a2769d. Cloud-Container, 04.12.2026.
Die Leitung hat jede Zahl unten selbst nachgerechnet (aus den Download-Dateien und den JSON-Dateien), ausser wo «nur Subagent» steht. Arbeitsteilung: Haiku hat die Kopien angelegt, Sonnet hat das Prüfskript geschrieben und gefahren.

## Ergebnis
**13 von 14 bestanden** (öffnen, ändern, speichern, neu öffnen mit Wirkung, Rückgängig, speichern = Original-sha, Download-sha). **modell-folien nicht bestanden**: kein Wort änderbar («Art b»), Speichern dort darum ungeprüft [gemessen].
Im Speichern (35n) wurde kein Fehler gefunden, darum gibt es keine Code-Änderung.

## Tabelle [gemessen; volle sha]
sha nach Änderung = Platte (OPFS-Datei im Chrome-Profil). Sie ist bei allen 13 gleich dem Download «HTML herunterladen» und gleich `handle.getFile()`. sha nach Rückgängig = Platte nach erneutem Speichern; der Download danach hat dieselbe sha.

| Datei | sha vorher | sha nach Änderung | sha nach Rückgängig | bestanden |
|---|---|---|---|---|
| zf-ls105 | 2e4783eeaad7fc437d33d06be3348dcb51a04f54466544976fa6af5cb377d597 | d85b82362ec90f1a042f7f4b69fe74a999f754f71f93f1477333eed850fc111e | 2e4783eeaad7fc437d33d06be3348dcb51a04f54466544976fa6af5cb377d597 | ja |
| zf-ls204-lp | 1167cdbf69ea11382ddfba781ec028222bada35231cb3707801febb6d3af99d0 | 1700842d1b3a81c2bfb4d89151834eb38285f3253710ce25b59998890edf0dcd | 1167cdbf69ea11382ddfba781ec028222bada35231cb3707801febb6d3af99d0 | ja |
| lernbegleiter-ls107 | 0405c26f7b4e12dec881337d563a9bf12eba4e01fa20a51462e1322f92f9ff3f | a48732d9268f9ba5b76273082c5f6a95371e92421c849c9c8d1c5588c20cca3c | 0405c26f7b4e12dec881337d563a9bf12eba4e01fa20a51462e1322f92f9ff3f | ja (Nachlauf, siehe unten) |
| ls208-loesungen | f0a65d694c10333c9aea6f06ba7a88af20ef9a6437ce921c0bc17422d5260feb | 3f2d06a73a4e1c24d0cff0359bc162b43407df9fbc4d0121cb5a8f2c48d578af | f0a65d694c10333c9aea6f06ba7a88af20ef9a6437ce921c0bc17422d5260feb | ja |
| ls208 | b80539fe51a1d9b7fc2e095f3ae15a057c4c476c5620d9839191edcbe61fdd66 | b02169af6c8100ee18c9357898855674b44839a0d6e91dfd2a31afdc0ed312a2 | b80539fe51a1d9b7fc2e095f3ae15a057c4c476c5620d9839191edcbe61fdd66 | ja |
| lzk210-lernende | ca06257713545ab57ca862ccdf0dfe6f4240ffc804dc99111ab4e035b76d201c | bb5ef6de3bbb5d09a8cdf39aca7c6c9b18ec6a6c58ad1bd55bee34dbfb473b3f | ca06257713545ab57ca862ccdf0dfe6f4240ffc804dc99111ab4e035b76d201c | ja |
| lzk210-planung | 79257f2b5ad1658e4e5d65f21d353bd4cb017c6cb88f63ce0fcab065ab4d1b7e | 19689bed98889a7032377153c8d21ef2324dc3226bf128cec939f09b83cb0b8f | 79257f2b5ad1658e4e5d65f21d353bd4cb017c6cb88f63ce0fcab065ab4d1b7e | ja |
| lzk216-lernende | b6e8ceef07d3445c115a33d2d7cfbbc38d7b2fe041487dfe230b0ea2c9294fd3 | 1b45967d49830f51c21fe3a74748f30f10580929949201583e1a76cd57a5fd3c | b6e8ceef07d3445c115a33d2d7cfbbc38d7b2fe041487dfe230b0ea2c9294fd3 | ja |
| lzk216-planung | f747b28afce7e97c2565d7e907b22b8a1e9c50079cf6920911b6d65a1c4af2f8 | 4492881a03f5d715fc0e59e8b4cf65a9d49370649cc3ed2b841fd235577ef43e | f747b28afce7e97c2565d7e907b22b8a1e9c50079cf6920911b6d65a1c4af2f8 | ja |
| modell-folien | 899e8849a939fa17e8a45fbe9951c405e09a72519f7012f90bd9dccb5845d607 | – (keine Änderung möglich) | – | **nein**, Art b |
| modell-original | 4db774ab34d756662a0bd009cbc703421a4d1fd2b5588c421dad6c519d977881 | 21b9572d4a33a3b02171b882d742e71a5136bb7d373020ca4ca91de1fbd6b335 | 4db774ab34d756662a0bd009cbc703421a4d1fd2b5588c421dad6c519d977881 | ja |
| modell | 9c951431dd10c2c3d5bb8402df3d8e0a2bf58543e1d698b0ec61d2d916e17b18 | d0373d712f144b9b4f183b5e67b900992f01ab5ffeb0145f85da3d0b99335183 | 9c951431dd10c2c3d5bb8402df3d8e0a2bf58543e1d698b0ec61d2d916e17b18 | ja |
| wissen-ls206 | 42009028049e090408b04b39a538927204b7e459499ae016021847f51de58f99 | 779258abd16c442e5268aa1d2e90a4e1133f54c082167fc8da6fad776fde1b9f | 42009028049e090408b04b39a538927204b7e459499ae016021847f51de58f99 | ja |
| ls105 | 1c4e01c1b5040e612b8973de1988f86bf92f7fe5c855f2b15da8c63e6355585a | 9d78eb3b39c4f923584b5472e03c7acf7bece531a4ec29d0ae75e8852fa2bb87 | 1c4e01c1b5040e612b8973de1988f86bf92f7fe5c855f2b15da8c63e6355585a | ja |

zf-ls105-downloads.html ist byte-gleich zu zf-ls105.html (gleiche sha in SHA256SUMS [gelesen]). Die Datei wurde nicht doppelt gefahren, darum 14 Dateien.

Weitere Werte je Zeile (in `par-k2/ergebnis/<name>[-vorher].json`) [gemessen]:
- Geändertes Wort (alt → ZQprobe), jeweils im 1. Versuch:

  | Datei | Wort |
  |---|---|
  | zf-ls105 | Lehrjahr (im Rahmen «LEHRJAHR» wegen CSS) |
  | zf-ls204-lp | Betreuung |
  | lernbegleiter-ls107 | Übersicht |
  | ls208-loesungen | Anspruch |
  | ls208 | orientieren |
  | lzk210-lernende | erschwert |
  | lzk210-planung | Vorgehen |
  | lzk216-lernende | unterstellt |
  | lzk216-planung | ZUSATZ |
  | modell-original, modell | Leistungserwartungen |
  | wissen-ls206 | Lektionen |
  | ls105 | unterstützen |

- Die gespeicherte Datei ist bei allen 13 genau das Original mit diesem einen Wort ersetzt (Bytevergleich).
  - Bei zf-ls105 hat die Leitung das nachgemessen: die einzige Abweichung ist `<dt>Lehrjahr</dt>` → `<dt>ZQprobe</dt>`.
  - Bei ls107 hat die Leitung nachgemessen: Original mit `data-v="start">Übersicht` → `ZQprobe` ersetzt ist byte-gleich mit der gespeicherten Datei (True).
- Meldung nach dem Speichern: «Gespeichert, auch in der Originaldatei.» Die Rückfrage «Originaldatei ersetzen?» kam 1× pro Dokument.
- Neu geöffnet: «ZQprobe» ist im Rahmen sichtbar, die Quelle stimmt mit den Plattenbytes überein, verbunden = true.
- Rückgängig: 1 echter Klick auf [data-ho=zurueck]. Danach Speichern ohne zweite Rückfrage.
- Konsolenfehler: 0, auch im Rahmen.

## Ablauf je Datei (echte Eingaben über CDP Input.*)
Chrome 158 headless (`--headless=new --no-sandbox --use-mock-keychain --password-store=basic`), eigenes Profil je Lauf, ohne Site-Isolation-Flags. Der Rahmen about:srcdoc wird über `Target.setAutoAttach {flatten:true}` erreicht. Server ist `werkzeuge/testserver.py` auf Port 9311.

1. Die Kopie in OPFS legen und `window.showOpenFilePicker` ersetzen, damit er dieses echte FileSystemFileHandle liefert. Das ist die einzige Stelle mit `Runtime.evaluate`, die etwas verändert (mess/lauf.js:134 [gelesen]).
2. Öffnen über «Befehle suchen»: «HTML-Dossier übernehmen» tippen, Enter, echter Klick auf «Original bearbeiten».
3. Echter Doppelklick auf ein Wort im Rahmen, «ZQprobe» tippen (Input.dispatchKeyEvent).
4. Klick auf «Speichern», dann «Ersetzen». sha messen. Klick auf «HTML herunterladen», sha messen.
5. Zwei Modi:
   - **neu**: Schliessen, neu öffnen, Wirkung messen, Rückgängig versuchen.
   - **vorher**: Rückgängig in derselben Sitzung, Speichern, sha messen, Download, sha messen.

Die Platten-sha stammt von der zuletzt geschriebenen Datei unter `<profil>/Default/File System/000/t/00/`, deren Bytes gleich `handle.getFile()` sind. Bei allen Läufen waren Handle-sha und Platten-sha gleich [gemessen, nur Subagent; die Download-sha hat die Leitung selbst nachgerechnet].

Befehle zum Nachrechnen (Leitung):
- `sha256sum -c SHA256SUMS` im Ordner der Kopien: 15/15 OK, vor und nach dem Lauf.
- `find dl -type f -exec sha256sum` gegen orig: alle 13 «nach-rueckgaengig» = Original, «neu» = «vorher» nach Änderung.
- Skripte: `par-k2/mess/` (Aufruf `node mess/lauf.js <name> neu|vorher`; die Pfade zeigen auf den Scratchpad dieser Sitzung).

## Offen (mit Grund)
1. **modell-folien: nicht bestanden.**
   - 24 Doppelklicks: 22 mit der Meldung «Dieser Text kommt vom Skript der Datei. Er lässt sich hier nicht ändern.», 2 ohne Reaktion [gemessen, nur Subagent; JSON in par-k2/ergebnis/modell-folien*.json].
   - Grund: «Art b» (nacht/artb, in Arbeit). Hier nicht umgebaut, wie verlangt.
   - Datei unverändert, sha = Original.
2. **Rückgängig nach dem Neu-Öffnen ist nicht möglich.**
   - Nach dem Neu-Öffnen ist [data-ho=zurueck] gesperrt (disabled), ein Klick ändert nichts (13/13) [gemessen].
   - Der Verlauf überlebt das Schliessen also nicht.
   - Die verlangte Reihenfolge «neu öffnen → Rückgängig → speichern» geht darum nicht wörtlich. Sie wurde ersetzt durch «Rückgängig in der ersten Sitzung → speichern» (Modus vorher) und dazu getrennt «neu öffnen → Wirkung messen» (Modus neu). Beide Ergebnisse stehen oben.
3. **ls107 im Hauptlauf zuerst nicht bestanden.**
   - Die automatische Wortwahl traf nur Text aus Skripten (30 Versuche, alle abgelehnt) [gemessen].
   - Nachlauf mit dem statischen Menülink «Übersicht» (wie bei par-k): bestanden in beiden Modi [gemessen]. Keine Regression.
   - Von 243291 Zeichen der Datei sind 212322 Skript [gemessen, nur Subagent, Python-Zählung]. Der allermeiste Text dieser Datei ist also wie bei modell-folien nicht bearbeitbar [vermutet: gehört ebenfalls zu Art b].
4. **`sh pruefen.sh` meldet auf nacht/gesamt einen Verstoss bei BLOECKE**: «direkte .bloecke-Zugriffe gestiegen: 364 statt 363», neu sind `35p-d-werkzeug.js:131` und `35p-e-felder-lp.js:259` [gemessen].
   - Das betrifft nicht das Speichern.
   - Weil `testserver.sh` deshalb abbricht, hat der Subagent `testserver.py` direkt mit einer Kopie von `neu/` gestartet.
   - Behebung gehört zu par-d / par-e.
5. **Grenzen des Tests:**
   - Der echte Chrome-Dateidialog und die Schreiberlaubnis für eine Datei im Finder sind nicht geprüft. Headless geht das nicht, das hat par-k gemessen.
   - Getestet wurde nur 1 Wort an 1 Stelle. Nicht geprüft: mehrere Änderungen, Wiederholen, der Konfliktdialog «Datei wurde verändert».
   - Es gab keine Datei in windows-1252, alle waren utf-8 ohne BOM [gemessen].
6. In `werkzeuge/q01/alle-tests.sh` wurde hier nicht gefahren. Nur die 24 `test-ho-*.js` liefen, alle mit exit 0 [gemessen].

## Entscheide für David
- **A) Rückgängig über das Neu-Öffnen hinaus:** Soll der Verlauf das Schliessen und Neu-Öffnen überleben (so wie Word es auch nicht tut), oder genügt es so wie jetzt?
- **B) ls107 und modell-folien:** Beide sind fast ganz aus Skript-Text gebaut. Gilt ls107 als zweiter Pflichtfall für Art b?
- **C) BLOECKE-Prüfung:** Die 2 neuen Zugriffe (par-d, par-e) umbauen oder die Grenze auf 364 heben?
- **D) Echter Dateidialog:** Bleibt die Prüfung am Bildschirm (Mac, Chrome, echte Datei) als letzter Schritt vor dem Hochladen?

## Sauberkeit
- Originale: Die Kopien waren schreibgeschützt, `sha256sum -c` 15/15 OK nach dem Lauf [gemessen].
- Chrome und Server sind beendet (`lsof` auf 9311 und 9611 leer, laut Subagent).
- Im Repo geändert: nur dieser Bericht und `vergleich/par-k2/`.

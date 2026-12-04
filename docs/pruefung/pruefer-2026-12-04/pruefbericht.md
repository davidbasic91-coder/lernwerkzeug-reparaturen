## Prüfbericht zum Zweig `pruef/gesamt`, Stand 8d009e8

Geprüft habe ich in einer eigenen Kopie: `/private/tmp/claude-501/s/640766300554/scratchpad/pruefer/lw`, dazu der Worktree `…/pruefer/gp` für die Gegenproben. Nichts gepusht, beide Arbeitsbäume sind sauber [gemessen]. Logs liegen in `/private/tmp/claude-501/s/640766300554/scratchpad/pruefer/logs/` (`_summary.txt`, `gegen.txt`, `gegen2.txt`).

### Urteil zuerst

**Nein, noch nicht in main und nicht ins Artefakt.**
- In meinen Proben beschädigt der Code keine Datei [gemessen], und 40 von 41 Fixes sind durch einen Test belegt [gemessen].
- Aber der Plan hält seine eigene Regel nicht ein: «main erst, wenn Ziel 3 für alle Dateien gemessen ist». Ziel 3 ist nur für 3 bis 4 Befehle gemessen, bei einer Datei für keinen [gelesen].
- Der Widerspruch bei der Füllfarbe ist ungeklärt [gelesen].
- Der Fix da93f7c ist durch keinen Test belegt [gemessen].
- Die echte Mac-App ist nicht gemessen; der Plan sagt das selbst [gelesen].

### Tests (A.0) und Commit-Zahl
- Der Bau läuft durch, Exit 0 [gemessen].
- Es gibt **137** Testdateien `test-*.js`, nicht 135 wie im Plan [gemessen].
- Im ersten Lauf waren 136 grün und 1 rot: `test-abc-sperre.js`, weil Chrome nicht startete («webSocketDebuggerUrl» war null). Allein zweimal wiederholt: 91 von 91 grün. Das ist ein Problem der Testumgebung unter Last, kein Codefehler [gemessen].
- Die Zahl «41 Code-Commits» stimmt [gemessen]: 43 Commits ohne Merges, davon 2 reine Doku (7179d69, 50ce924).
  - Davon ändern aber nur 39 Commits `src/`. aeb559e ist nur ein Test, 8d009e8 ist nur Test und Kommentar [gemessen].
  - Alle 41 stehen in Teil A [gelesen].

### Teil A, Zeile für Zeile

«Am Commit» heisst: Der Fix liess sich auf dem heutigen Stand nicht zurücknehmen. Ich habe deshalb den Stand des Commits genommen und nur die `src`-Dateien des Vorgängers eingesetzt.

| Commit | Urteil | Grund |
|---|---|---|
| f7881c1 | bestätigt | Ohne Fix 7 Fehler, mit Fix grün [gemessen] |
| 6a217c3 | **abweichend** | Der Hauptklick öffnet beim ersten Mal nur das Menü; erst danach nimmt er die letzte Farbe [gelesen]. In der Byte-Messung des Plans steht `fuellung.setzen` in 14 von 15 Dateien als «C keine Wirkung ohne Meldung» [gelesen, Logs `scratchpad/abc/byte-ges/g*.log`]. Gegenprobe: 2 Fehler [gemessen] |
| 89d22e9 | bestätigt | Von Hand zurückgenommen: 3 Fehler (F3) [gemessen] |
| e18a52a | bestätigt | Von Hand zurückgenommen: 3 Fehler (F4) [gemessen]. Zusätzlich kam ein neuer Knopf «Zeilen nicht trennen» dazu; der Plan nennt ihn nicht [gelesen] |
| f782cfb | bestätigt | 5 Fehler [gemessen] |
| 73f7944 | bestätigt | 2 Fehler [gemessen] |
| 48683fb | bestätigt | 9 Fehler [gemessen] |
| 27b63f4 | bestätigt | 2 Fehler [gemessen] |
| a0b0d9c | bestätigt | 2 Fehler [gemessen] |
| e769a20 | leicht abweichend | Geändert ist nur 35o, nicht 14e; 14e ist nur erwähnt [gemessen]. 3 Fehler [gemessen] |
| 8f67b5d | bestätigt | Am Commit: 17 Fehler [gemessen] |
| d599630 | bestätigt | Am Commit: Import 7 Fehler, Datei-Test bricht ab [gemessen]. Nebenwirkung siehe Befunde |
| c545b4a | bestätigt | Am Commit: 2 Fehler [gemessen] |
| 3c040ea | schwach belegt | Rot nur, weil das Programm abbricht (`R.textBloecke is not a function`), nicht über eine Verhaltensprüfung [gemessen] |
| 72a02b4 | schwach belegt | Rot ebenfalls durch Abbruch [gemessen] |
| **da93f7c** | **nicht belegt** | Ohne Fix bleibt `test-ho-p-a.js` grün (263 bestanden, Exit 0) und gibt nur «OFFEN Nr. 68» aus [gemessen] |
| 073f7e6 | bestätigt | 3 Fehler und Abbruch, wie im Plan [gemessen] |
| 717455a | bestätigt | Am Commit: 3 Fehler [gemessen] |
| ed1a756 | bestätigt | 2 Fehler; der Plan nennt 1 [gemessen] |
| b6a0ee8 | bestätigt | 4 Fehler [gemessen] |
| 47538d8 | bestätigt | 5 Fehler [gemessen] |
| 81b67b2 | bestätigt | Am Commit: 5 Fehler [gemessen] |
| b0ce688 | bestätigt | 32 Fehler [gemessen] |
| 8df65b7 | bestätigt | Sperre-Test 6 Fehler, test-objekte 1 Fehler [gemessen] |
| 76e0d1c | bestätigt | Am Commit: 6 Fehler (der Plan nennt 11); dabei der Zufallslauf T3.10 «verlorene Fluss-Blöcke» [gemessen] |
| c6e344c | bestätigt | abc-umbruch 5 Fehler, verbund 1 Fehler [gemessen] |
| bcb8119 | bestätigt mit Vorbehalt | Nur Testcode: Statt einer Kopie von 35d läuft jetzt das echte 35d [gelesen]. Das Testmodell wurde dabei angepasst, siehe Befund 6 |
| 645504f | bestätigt | welle3: 5 Fehler [gemessen]. test-ho-skriptfett bleibt ohne Fix grün, weil E8 auf «Marker» umgestellt wurde [gemessen] |
| 50f0791, 17401a0, 9e456f2, 671bacb, cb01eeb, 4f6756a, 6150168, b8f3c6a | bestätigt | Fehler ohne Fix: 2, 1, 3, 6, 5, 2, 12, 5 [gemessen] |
| aeb559e | keine Gegenprobe möglich | Ändert nur einen Test [gemessen] |
| f84ea60 | bestätigt | Am Commit: 1 + 1 Fehler [gemessen]. Abgelehnt wurde schon vorher; neu ist nur der genauere Satz mit Zeile und Spalte [gelesen] |
| d5b791d | bestätigt | 6 Fehler [gemessen] |
| d74876b | bestätigt | 3 Fehler [gemessen] |
| 8d009e8 | nur Kommentar und Test | Nichts zurückzunehmen [gemessen] |
| A.7 (N4) | nicht belegt | Liegt ausserhalb des Repos, nicht geprüft |
| A.8 | **abweichend** | Siehe Befunde 1 und 2 |

### Gegenproben für die zehn geforderten Commits

Bei allen zehn wird der Test ohne Fix rot und mit Fix wieder grün [gemessen]:

| Commit | Fehler ohne Fix | Bemerkung |
|---|---|---|
| f7881c1 | 7 | |
| e769a20 | 3 | |
| 76e0d1c | 6 | am Commit |
| 8df65b7 | 6 + 1 | |
| ed1a756 | 2 | |
| d5b791d | 6 | |
| d74876b | 3 | |
| 073f7e6 | 3 | dazu Abbruch |
| f84ea60 | 1 + 1 | am Commit |
| 645504f | 5 | nur in welle3; skriptfett bleibt grün |

Bei allen übrigen Commits wird der Test ebenfalls rot, **ausser bei da93f7c** [gemessen].

### Befunde nach Schwere

**Hoch**

1. **Ziel 3 ist nicht erfüllt, Aufgabe 1 mischt trotzdem.**
   - Gemessen sind nur Fett, Kursiv, Unterstrichen und Füllfarbe. Die Füllfarbe war in 14 Dateien wirkungslos (C), also sind faktisch nur 3 Befehle geprüft [gelesen].
   - Bei lernbegleiter-ls107 hat kein einziger Befehl die Datei geändert (B, B, B, C). Dort ist «sha = Original» bedeutungslos [gelesen].
   - Das Messskript `skripte/band-abc/messen.js` fehlt im Repo, die Messung lässt sich also nicht nachstellen [gemessen].
   - Welcher Bau gemessen wurde, steht nirgends. Die Logs sind nach dem letzten Commit entstanden [gelesen, Uhrzeiten].
   - Der Plan nennt mal 14, mal 15 Dateien [gelesen]. Inzwischen enden alle 15 Logs mit «sha = Original, nach Neuladen sha = Original», auch lzk216-lernende [gelesen].
2. **Widerspruch bei der Füllfarbe (6a217c3).** Teil A meldet sie als repariert, die eigene Messung zeigt C. Der Plan erwähnt das nicht. Ob der Fehler im Code liegt oder ob das Messskript das geöffnete Menü nicht erkennt, bleibt offen; dafür bräuchte es eine Browserprobe [vermutet].

**Mittel**

3. **da93f7c** (`.lw-fuss` in SCHLUSS) ist durch keinen Test belegt. Ohne Fix meldet der Test nur «OFFEN» und endet grün [gemessen].
4. **35p-e `sortiere`** (073f7e6): Seiten wandern in die Hülle einer anderen Seite. Wenn eine Hülle das Aussehen einer Seite trägt (zum Beispiel Querformat oder Hintergrund), ändert sich nach dem Sortieren das Aussehen. Kein Test prüft das [vermutet]. Rückgängig bleibt byte-gleich [gelesen].
5. **d599630 (Kodierung):** Sagt David «Ja», wird eine windows-1252-Datei als UTF-8 mit BOM geschrieben, während `<meta charset=windows-1252>` stehen bleibt [gelesen].
   - Andere Werkzeuge, die nach dem meta lesen, könnten die Datei falsch lesen [vermutet].
   - Das stille Speichern beim Schliessen (ed1a756) überspringt diese Rückfrage nicht. Beim Schliessen kann also ein Dialog aufgehen, den niemand mehr beantwortet [vermutet, nicht getestet].
6. **Testmodell angepasst (bcb8119):**
   - Ziffern zählen in der Blockhöhe nicht mehr; damit plant die Wiederholungsprobe nichts mehr [gelesen].
   - Ein Block mit Kopf-Klasse gilt nicht mehr als verloren, wenn sein Text sonst noch irgendwo vorkommt [gelesen]. Der Verlust eines Blocks mit wiederholtem Text (zum Beispiel ein gleich lautender Kopf) fällt damit im Zufallstest nicht mehr auf [vermutet].
   - Insgesamt ist der Test trotzdem strenger geworden: Was vorher nur als BEFUND gemeldet wurde, ist jetzt eine Prüfung, die rot werden kann [gelesen].
7. **35g Seitenzahlen:** `U.sicher` streicht im Plan nur den Schritt `entferneSeite`; die Nummernkarte wird aber im Plan schon mit der Entfernung berechnet. Seitenzahlen in der Lösungsdatei könnten dann danebenliegen [vermutet]. Ausserdem meldet test-ho-verbund weiter den BEFUND «Feld nr fehlt: 35g nimmt Index+1 an» [gemessen]. Das steht nicht in A.9.

**Niedrig**

8. Kleine Abweichungen im Plan:
   - e769a20 ändert 14e nicht.
   - e18a52a bringt den neuen Knopf «Zeilen nicht trennen», der Plan nennt ihn nicht.
   - Zahlen weichen ab: 11 statt 6 Fehler, 1 statt 2, 135 statt 137 Tests.
9. **8df65b7** dreht eine bisher getestete Festlegung um: test-objekte hiess vorher «Reihenfolge bleibt erlaubt», jetzt «verweigert». Begründet nach InDesign und Word, aber ohne Entscheid von David [gelesen]. Davids HTML-Dateien betrifft es nicht, siehe Nebenwirkungen.
10. Der Test zu 645504f ist sinnvoll umgeschrieben: Vorher prüfte E8 die Ablehnung von «tief», jetzt prüft E8 «Marker», und hoch/tief prüft welle3 [gelesen].
11. 3c040ea und 72a02b4 sind nur durch einen Abbruch rot (siehe Tabelle) [gemessen].
12. Chrome-Tests scheitern bei parallelem Lauf gelegentlich am Start [gemessen].

### Umgeschriebene Tests (Punkt 4)

Alle geänderten Tests folgen einer gewollten Verhaltensänderung, nicht einem stillen Grünmachen [gelesen]:
- **C16:** Teilen an der ersten Datenzeile geht jetzt. Den Kopf in die zweite Tabelle zu kopieren war schon vorher so gebaut.
- **C29:** Tabstopps werden sortiert, die gleiche Stelle wird weiter abgelehnt.
- **C21:** Nr. 44.
- **AB2:** Nur der Satz wurde genauer.
- **D13 / Nr. 60:** Neu ist die Rückfrage.
- **verbund T2:** Aus einem BEFUND wurde eine Prüfung.

Zwei Vorbehalte: E8 (Befund 10) und die Modellanpassung in bcb8119 (Befund 6).

### Nebenwirkungen auf Davids Dateien (Punkt 5)

- **35g:** Die Änderung schränkt nur ein (keine Seite mit Inhalt wird entfernt) und ist damit sicherer als vorher [gelesen]. Restrisiko: Befund 7.
- **35d Speichern:** Mit `still` schreibt die Mac-App beim Schliessen ohne Frage in die Originaldatei, so wie David es entschieden hat. Die Sicherung macht `LW.hoDatei` [gelesen]. In der echten App ist das nicht gemessen.
- **00-kern `LW.fuehreAus`:** Im Original-Modus leitet 35o:4531 fast alle Befehle auf das eigene Band um (`B.betroffen`). Die zentrale Sperre greift also nur im Werkzeug-Modus; für Davids HTML sehe ich kein Risiko [gelesen].
- **35p-e `attrsSetzen`:** Die neue Reihenfolge von hinten nach vorn ist richtig [gelesen]. Zu `sortiere` siehe Befund 4.
- **645504f:** Die Regel liegt im eigenen Stilblock `<style data-lw-erzstil>` des Werkzeugs. Eine Schriftgrösse von David wird dort nicht angefasst [gelesen].

### Teil B und Selbstprüfung (Punkt 6)

- **Ehrlich:**
  - Die Kürzung von Aufgabe 8 auf eine Stichprobe ist offen als Kürzung genannt.
  - «Optik nicht angesehen» (b8f3c6a) steht da.
  - Was nicht gemessen ist (N4-meta, Mac-App, PDF), steht da [gelesen].
- **Verspricht zu viel:**
  - Die Selbstprüfung nennt Ziel 3 «A.8 für 4 Befehle»; faktisch sind es 3, bei einer Datei 0.
  - Aufgabe 1 verlangt «alle 15 Logs». Es gibt aber 7 Logs mit zusammen 15 Dateien [gemessen].
- **Fehlt:**
  - der Füllfarbe-Widerspruch,
  - da93f7c ohne Testbeleg,
  - der BEFUND «nr» aus test-ho-verbund,
  - das Messskript im Repo.

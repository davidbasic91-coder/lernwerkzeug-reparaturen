Leitung an Opus A (A5, Zweig ho-a4, nur 35c/35f):

Zusatz 6/7 übernommen: Diff gelesen, Gegenprobe mit altem 35c ROT 4 (A10 ×3, C2), neu GRÜN 139. Danke.

Noch offen aus Durchsicht und Browser-Probe (Port 8965, int2):

1. HOCH, im Browser gemessen: Erster Doppelklick nach dem Öffnen, sofort tippen → Eingabe geht verloren (2 von 3 Dateien: a-lernpfad, schwer-20; Rahmen erscheint, «Quark» getippt, Quelle unverändert). Zweiter Doppelklick klappt. Vermutung (ungeprüft): Wettlauf zwischen Beginn der Bearbeitung und Wiedergabe des Puffers, wenn noch nichts gewählt ist. Bitte nachstellen (Test, der zuerst rot ist), reparieren.
2. MITTEL, gelesen (35c:305): `!e.altKey` → Option-Zeichen (@ # | [ ] { } \ ~ auf Schweizer Mac-Tastatur, AltGr Windows) werden im 3-s-Fenster weder gepuffert noch durchgelassen → verloren. Ebenso `key==='Dead'` (Akzent geht verloren). Option-Zeichen mit `e.key.length===1` puffern; tote Tasten: Puffer beenden und durchlassen.
3. MITTEL, gelesen (35c:223-230): Bei `abgelehnt` oder `w.q !== m.q` sind die schon abgefangenen Tasten still weg. Mindestens melden (Toast «Eingabe nicht übernommen») statt still verwerfen.
4. NIEDRIG (35f:83): Bei Abweichung zeichnet `zeichneBald(true)` das Panel neu und verwirft im Code-Feld getippten, noch nicht übernommenen Text. Eingabe erhalten oder vorher warnen.
5. Esc beendet die Bearbeitung und behält den Text (gemessen). So lassen, nur bestätigen, dass es Absicht ist.

Nicht ändern: 35d (B), `texte`-Grenzen (ok), 35k option-Strenge (ok, Fehlalarm harmlos).
Fertig = Tests rot→grün, alle ho-Tests + pruefen.sh grün, Push auf ho-a4, Meldung mit Commit.

# W22 Kopf-/Fusszeile: was der Mac belegen soll (Regel 5)

Code: src/js/35o-ho-band.js (R.seitenZaehler, R.seitenPseudo, R.absolutOhneBezug, kinderRegeln mit kannKindSein). Test: material-bau/werkzeug/ho-band-teil-c.js (C15), 691 bestanden.

Dateien: ls105.html und ls208.html (auch ls208-loesungen.html, wissen-ls206.html), Kopien aus testdateien.
Schritte je Datei:
1. Import, «Original bearbeiten», «HTML herunterladen»: sha = Original (SHA256SUMS).
2. Einfügen > «Kopf- und Fusszeile» (data-befehl=kopffuss.zeigen): Fusszeile Mitte «Seite {seite}», Übernehmen. Vorher lehnte das Werkzeug mit «zaehler» ab; jetzt Toast ohne Fehler.
3. Speichern, «HTML herunterladen», sha notieren; Download neu öffnen: auf jeder Seite unten «Seite N» (N = 1, 2, 3 …).
4. Dateieigene Zählung unverändert: Nummern der Kreise in .steps li::before (counter s) vor/nach gleich (die Datei zählt NICHT Seiten; ihre Zähler s, x, w3 stehen an Listen, das Werkzeug zählt unter eigenem Namen lw-seite). Erwartung: die Regeln der Datei sind byte-gleich, nur ein <style data-lw-stil="kopffuss"> und je Seite ein div[data-lw-kopffuss] kommen dazu.
5. Rückgängig bis zum Anfang, Speichern, Download: sha = Original.
Zusätzlich prüfen: wenn «Original bearbeiten» zuerst hohe Seitenzahl zeigt (ls105: 115 Seiten laut Analyse), bleibt der Umbruch ruhig.
Ablehnungen in allen 15 Dateien: scan-w22.txt (lauffähig mit scan-w22.js <Worktree>).

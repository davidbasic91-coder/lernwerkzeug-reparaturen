# -*- coding: utf-8 -*-
"""Minimalgeruest fuer eine neue Lernsituation.

Kopiere diese Datei in den Arbeitsordner neben kette_layout.py und kette_grafik.py,
benenne sie nach der Lernsituation und ersetze die Platzhalter.
Alle Koordinaten sind Millimeter, Ursprung oben links, Seite 297 x 210 (A4 quer).
Arbeitsflaeche: y 26 bis 196, also 170 mm Hoehe.
Waagrecht: mit Anschlusszungen nur x 17 bis 280, ohne linke Zunge x 9 bis 279.
Siehe references/formensprache.md.
"""
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 3                     # Gesamtzahl der Blaetter, inkl. Uebersichtsblatt
pages = []

# ZUERST: Band und Fusszeile auf die eigene Lernsituation setzen. Ohne diese drei Zeilen
# traegt jedes Blatt den Rahmen und die Fusszeile der Referenz-Lernsituation 2.01.
Page.BAND = ("<b>Rahmen um alles: &lt;Rahmen aus dem Abfolgeplan&gt;.</b> "
             "&lt;ein bis zwei Saetze, was ueber allen Schritten liegt&gt;")
Page.FOOT_L = "LS &lt;NR&gt; · &lt;Titel der Lernsituation&gt; · HK &lt;xN&gt;"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

# Zusatz-CSS nur fuer das Uebersichtsblatt (Leisten und Weichenbalken)
CSS_X = """
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9.4pt; }
"""

# Icons und Diagramme: Schluessel ist der Kastentitel im Klartext.
# Zweiter Eintrag None heisst: Icon ja, Diagramm nein.
Page.REG = {
    "<Leitfrage von Schritt 1>": ("frage", lambda w, c, d: I.dia_schwelle(w, c)),
    "<Leitfrage von Schritt 2>": ("auge", None),
}

# Das Band ueber jedem Blatt anpassen: kette_layout.py, Methode Page.html()


# ============================== BLATT 1 · UEBERSICHT =========================
p = Page("grau", "<Titel der Lernsituation>", "LS <NR> · <n> Schritte · dieses Blatt zeigt den Weg",
         1, T)
p.strips(nxt="weiter auf Blatt 2 &#8594;", nxt_key="a")

p.el("rowlab", 9, 26, 279, 5, "<Name des ersten Blocks>")
# Kacheln, Weichenbalken und Legende hier ergaenzen,
# Muster siehe scripts/beispiel_ls201_lernende.py, Abschnitt BLATT 1.
pages.append(p)

# ============================== BLATT 2 ======================================
p = Page("a", "<Blocktitel>", "Block A · Schritte 1 und 2 · <Untertitel>", 2, T)
p.strips(nxt="weiter auf Blatt 3 &#8594;", nxt_key="b")

p.oval(9, 80, 44, 28, "<Ausloeser><br>in einem Satz>")

p.box(60, 32, 104, 110, "Schritt 1 · Lernziel <M> · K2",
      "<Leitfrage von Schritt 1>",
      "<p><span class='lbl'>Begriff.</span> <Fachtext, Sie-Form, Fachbegriffe fett.></p>"
      "<p><span class='lbl'>Pruefstein.</span> <Woran erkennt man es?></p>",
      "<Was die Lernenden in den naechsten Schritt mitnehmen.>")

p.box(176, 32, 105, 110, "Schritt 2 · Lernziel <M> · K1",
      "<Leitfrage von Schritt 2>",
      "<p><Fachtext.></p>",
      "<Uebergabesatz.>")

p.line([(164, 87), (174, 87)])          # Kettenpfeil zwischen den Kaesten
pages.append(p)

# ============================== BLATT 3 ======================================
p = Page("b", "<Blocktitel>", "Block B · <Untertitel>", 3, T)
p.strips(prev="&#8592; von Blatt 2", prev_key="a")

p.gate(17, 60, 90, 60, "Weiche 1 · nach Schritt 2",
       "<Entscheidungsfrage?>",
       "<p><b>Ausgang 1.</b> <Konsequenz.></p><p><b>Ausgang 2.</b> <Konsequenz.></p>")

p.box(130, 60, 151, 60, "Schritt 3 · Lernziel <M> · K4",
      "<Leitfrage des K4-Ziels>",
      "<p><Analyseraster in Ebenen.></p>", key="f")

p.line([(107, 90), (128, 90)])
pages.append(p)

# Nur beim direkten Aufruf schreiben, damit ein Import die Datei nicht
# unbemerkt im gerade aktuellen Ordner ablegt.
if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_lernende.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))

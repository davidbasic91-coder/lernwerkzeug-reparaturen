# -*- coding: utf-8 -*-
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 3
pages = []

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:6.8pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:8.6pt; font-weight:700; line-height:1.14; padding:1.4mm 1.6mm .6mm 1.6mm;
              color:var(--dk); }
.kachel .kt { font-size:7.2pt; line-height:1.22; padding:0 1.6mm 1.4mm 1.6mm; }
.rowlab { font-size:8.4pt; font-weight:700; color:#555; letter-spacing:.3pt;
          text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.6mm 2.2mm;
        font-size:7.8pt; line-height:1.25; }
.wbar b { font-size:8.8pt; }
.tbl { font-size:9.6pt; }
.tbl th { padding:1.8mm 2.4mm; font-size:9pt; }
.tbl td { padding:2.3mm 2.4mm; line-height:1.28; }
.tbl td.c { text-align:center; font-weight:700; font-size:10pt; }
.tbl .q { color:#555; font-size:8.4pt; line-height:1.24; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.2pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.6pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
"""

# ---------------------------------------------------------------- Blatt 1: Karte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.01 · sechzehn Schritte, drei Weichen, fünf Blöcke", 1, T,
         band=False)

ICO = {1:"frage",2:"auge",3:"personen",4:"schichten",5:"thermo",6:"ursachen",7:"treppe",
       8:"waage",9:"sprechen",10:"herz",11:"vierschritt",12:"ohr",13:"hand",14:"mediation",
       15:"warnung",16:"lupe"}

def kachel(x, y, w, h, nr, lz, kst, head, txt, key):
    ln, bg, dk = PAL[key]
    ic = I.ico(ICO[nr], 4.4, ln, 1.9)
    inner = (f'<div class="kk"><span>SCHRITT {nr}</span><span>LZ {lz} · {kst}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 0 1.6mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh" style="padding:0;">{head}</div>'
             f'<div class="kt" style="padding:.5mm 0 0 0;">{txt}</div></div></div>')
    p.el("kachel", x, y, w, h, inner, key)

p.el("rowlab", 9, 15, 279, 5,
     "Block A und B · erkennen und einordnen · beschreiben, noch nicht entscheiden")

X = [9, 49, 89, 129, 169, 209, 249]
K1 = [
    (1, 1, "K2", "Konflikt oder Meinungs&shy;verschiedenheit?", "Glasl-Definition, Prüfstein: beeinträchtigt", "a"),
    (2, 4, "K1", "Symptome erkennen", "offen und verdeckt, noch nicht sortiert", "a"),
    (3, 2, "K2", "Intra- oder inter&shy;personell?", "die grosse Verzweigung", "b"),
    (4, 3, "K2", "Konfliktart bestimmen", "sechs Arten, Ordnung nach Tiefe", "b"),
    (5, 5, "K2", "Heiss oder kalt?", "Rückbezug auf die Symptome", "b"),
    (6, 6, "K2", "Ursachen nach Mullins", "acht Ursachen in Gruppen", "b"),
    (7, 8, "K2", "Eskalations&shy;stufe nach Glasl", "drei Phasen, neun Stufen, das Scharnier", "b"),
]
for x, (nr, lz, ks, h, t, k) in zip(X, K1):
    kachel(x, 22, 38, 30, nr, lz, ks, h, t, k)
for x in X[:-1]:
    p.line([(x + 38.5, 37), (x + 39.8, 37)])

p.el("wbar", 9, 60, 137, 26,
     "<b>Weiche 1 · nach Schritt 7</b><br>Stufe 1 bis 3: Selbsthilfe, weiter mit Block C. "
     "Stufe 4 bis 7: externe Instanz, Sprung zu Schritt 14. Stufe 7 bis 9: nur noch Machteingriff, "
     "Gespräch und GfK greifen nicht mehr.")
p.el("wbar", 151, 60, 137, 26,
     "<b>Weiche 2 · aus Lernziel 12</b><br>Sind Sie selbst Partei? Ja: neutrale Drittperson holen. "
     "Nein: Sie können moderieren. Konflikt unter den betreuten Personen: begleiten statt abnehmen.")

p.el("rowlab", 9, 93, 279, 5,
     "Block C und D · handeln · Stufe 1 bis 3 selbst, ab Stufe 4 mit Hilfe von aussen")
K2 = [
    (8, 7, "K2", "Eigene Haltung", "scheu, fähig, streitlustig", "c"),
    (9, 9, "K1", "Wolf oder Giraffe erkennen", "Merkmale beider Muster", "c"),
    (10, 10, "K2", "Wirkung erklären", "Auslöser statt Ursache", "c"),
    (11, 11, "K3", "Botschaft formulieren", "vier Schritte, drei Regeln", "c"),
    (12, 12, "K2", "Gesprächs&shy;verhalten", "aktives Zuhören, Ich-Botschaft", "c"),
    (13, 14, "K2", "Sechs-Schritte-Gespräch", "bis zur Vereinbarung mit Termin", "c"),
    (14, 13, "K2", "Mediation", "ab Stufe 4, Rolle: erkennen und melden", "d"),
]
for x, (nr, lz, ks, h, t, k) in zip(X, K2):
    kachel(x, 100, 38, 30, nr, lz, ks, h, t, k)
for x in X[:-1]:
    p.line([(x + 38.5, 115), (x + 39.8, 115)])
p.el("tag", 9, 136, 279, 11,
     "<b>Weiche 3</b> zwischen Schritt 13 und 14: Hat das Gespräch getragen? Ja: erproben und "
     "zurück in die Prävention. Nein: Mediation.")

p.el("rowlab", 9, 154, 279, 5, "Block E und die Klammer")
kachel(9, 160, 38, 30, 15, 15, "K2", "Folgen des Nichthandelns", "Mobbing, Burnout", "e")
kachel(49, 160, 38, 30, 16, 16, "K4", "Analyse in drei Ebenen", "Person, Gruppe, Haltung", "f")

p.el("note", 93, 152, 195, 44,
     '<div class="nh">Drei Änderungen gegenüber der Reihenfolge im Zusammenfassungsdokument</div>'
     "<b>1.</b> Die Symptome (LZ 4) rücken von Position 4 auf Position 2, weil in der Praxis die "
     "Beobachtung vor der Einordnung kommt. Der Rückbezug auf heiss und kalt bleibt als Pfeil "
     "erhalten.<br>"
     "<b>2.</b> Eskalationsstufe (LZ 8) und Haltung (LZ 7) tauschen: Die Stufe schliesst die "
     "Diagnose ab, die Haltung eröffnet das eigene Handeln.<br>"
     "<b>3.</b> Das Sechs-Schritte-Gespräch (LZ 14) steht vor der Mediation (LZ 13), weil eine "
     "Mediation erst nötig wird, wenn das Konfliktgespräch gescheitert ist. Die Folgen (LZ 15) "
     "rücken ans Ende der Handlungskette.", "grau")
pages.append(p)

# ------------------------------------------------------- Blätter 2 und 3: Tabelle
ROWS = [
    ("1", "1 · K2", "Ist das überhaupt ein Konflikt?",
     "Konfliktdefinition nach Glasl, Wortherkunft conflictus",
     "Careum 2021, S. 267 f., nach Glasl 2013; S. 268",
     "Die Schwelle der erlebten Beeinträchtigung. Erst wenn sie erreicht ist, lohnt sich alles Weitere.", "a"),
    ("2", "4 · K1", "Woran merken Sie es?",
     "Offene und verdeckte Konfliktsymptome",
     "Careum 2021, S. 268 f.; Cornelsen 2020, S. 232",
     "Eine ungeordnete Liste von Beobachtungen. Sortiert wird sie erst in Schritt 5.", "a"),
    ("3", "2 · K2", "Wo spielt der Konflikt?",
     "Intra- und interpersonell, Intra- und Inter-Gruppenkonflikt",
     "Cornelsen 2020, S. 232; Careum 2021, S. 268",
     "Die Verzweigung. Der intrapersonelle Zweig kennt weder Eskalationsstufen noch heiss und kalt "
     "und führt bei Nichthandeln direkt zu Schritt 15.", "b"),
    ("4", "3 · K2", "Worum geht es im Kern?",
     "Sechs Konfliktarten, Ordnung nach Konflikttiefe",
     "Careum 2021, S. 270 f., Tab. 52; Cornelsen 2020, S. 769 f.; Kinderpflege 2015, S. 376",
     "Die Tiefe der Sache und damit eine erste Aussage über den Aufwand der Lösung.", "b"),
    ("5", "5 · K2", "Wie ist das Klima zwischen den Parteien?",
     "Heisse und kalte Konflikte nach Glasl",
     "Careum 2021, S. 271, nach Glasl 2004",
     "Die erste Handlungskonsequenz: bei heiss sofort arbeiten, bei kalt zuerst stärken. "
     "Hier wird die Symptomliste aus Schritt 2 sortiert.", "b"),
    ("6", "6 · K2", "Wie ist es dazu gekommen?",
     "Acht Konfliktursachen in Gruppen nach Mullins",
     "Careum 2021, S. 269 f., Tab. 51; Cornelsen 2020, S. 232, S. 770",
     "Das Entstehungsmuster. Warnung im Unterricht setzen: Ursachensuche allein findet Schuldige, "
     "nicht Lösungen.", "b"),
    ("7", "8 · K2", "Wie weit ist es schon gelaufen?",
     "Neun Eskalationsstufen und drei Hauptphasen nach Glasl",
     "Careum 2021, S. 271 f., Abb. 27, nach Glasl 2013; Cornelsen 2020, S. 771 f.",
     "Das Scharnier der Lernsituation. Ab hier wird nicht mehr beschrieben, sondern entschieden.", "b"),
    ("W1", "aus 8", "Wer kann hier noch etwas ausrichten?",
     "Zuordnung Stufe zu Unterstützungsform",
     "Careum 2021, S. 272; Cornelsen 2020, S. 771 f.",
     "Drei Ausgänge: selbst handeln, externe Instanz, Machteingriff. Diese Weiche macht die "
     "Lernsituation vom Katalog zum Entscheidungsweg.", "b"),
    ("W2", "aus 12", "Sind Sie selbst Konfliktpartei?",
     "Rollenklärung, neutrale Drittperson",
     "Careum 2021, S. 276 f.",
     "Die eigene Rolle. Ohne diese Klärung wird jedes Gesprächsangebot als Parteinahme gelesen.", "c"),
    ("8", "7 · K2", "Wie gehen Sie selbst in Konflikte?",
     "Drei Grundhaltungen nach Glasl, Konfliktfähigkeit als Mitte",
     "Careum 2021, S. 274 ff., Tab. 53, nach Glasl",
     "Die Selbsteinschätzung. Sie entscheidet, ob die Werkzeuge der Schritte 9 bis 13 überhaupt "
     "greifen.", "c"),
    ("9", "9 · K1", "Wie wird gesprochen?",
     "Wolfs- und Giraffensprache nach Rosenberg",
     "Cornelsen 2020, S. 208",
     "Die Fähigkeit, eine Aussage einzuordnen. Erst bei anderen, dann bei sich selbst.", "c"),
    ("10", "10 · K2", "Warum wirkt das so?",
     "Auslöser und Ursache, Unterbrechung der Vorwurfsspirale",
     "Cornelsen 2020, S. 208 f.; Careum 2021, S. 276 f.",
     "Die Begründung. Ohne sie bleibt die GfK eine auswendig gelernte Formel.", "c"),
    ("11", "11 · K3", "Wie sagen Sie es?",
     "Die vier Schritte Beobachtung, Gefühl, Bedürfnis, Bitte",
     "Cornelsen 2020, S. 209",
     "Eine eigene Botschaft. Einziges K3 vor der Analyse, also die Stelle für die Übungsphase.", "c"),
    ("12", "12 · K2", "Wie verhalten Sie sich im Gespräch?",
     "Aktives Zuhören, Ich-Botschaft, Prävention",
     "Careum 2021, S. 274, S. 276 ff.; Cornelsen 2020, S. 234 f.",
     "Der Rahmen um die Sprache. Der Präventionsteil dieses Lernziels gehört didaktisch an den "
     "Anfang, nicht hierher.", "c"),
    ("13", "14 · K2", "Wie kommen Sie zu einer Vereinbarung?",
     "Sechs-Schritte-Gesprächsmodell, ergänzt um Careum",
     "Cornelsen 2020, S. 235, Tab.; Kinderpflege 2015, S. 378; Careum 2021, S. 277 ff., "
     "Abb. 28 und 29, nach Lahninger",
     "Eine Vereinbarung mit Termin. Achtung: In den Lehrmitteln stehen zwei Modelle mit je sechs "
     "Schritten, das Lernziel meint Cornelsen und Kinderpflege.", "c"),
    ("W3", "aus 14", "Hat das Gespräch getragen?",
     "Erprobung und Überprüfung",
     "Cornelsen 2020, S. 235; Careum 2021, S. 279",
     "Ja führt zurück in die Prävention und schliesst den Kreis. Nein führt zu Schritt 14.", "c"),
    ("14", "13 · K2", "Wer hilft von aussen, und wie läuft das?",
     "Mediation in sechs Schritten",
     "Careum 2021, S. 277 f.; Cornelsen 2020, S. 772; Kinderpflege 2015, S. 379",
     "Rollenklarheit: Die Fachperson führt keine Mediation durch, sie erkennt den Bedarf und "
     "meldet ihn weiter.", "d"),
    ("15", "15 · K2", "Was passiert, wenn nichts geschieht?",
     "Folgen ungelöster Konflikte, Mobbing, Burnout",
     "Careum 2021, S. 267 f., S. 271 ff.; Cornelsen 2020, S. 233",
     "Kein Schlusskasten, sondern eine Abzweigung, die an jedem Punkt der Kette abgeht. "
     "Anschlussstellen: Schritt 3 für Burnout, Schritt 16 für Mobbing.", "e"),
    ("16", "16 · K4", "Was ist hier eigentlich los?",
     "Analyseraster in drei Ebenen, sieben Verhaltensweisen der Gruppe",
     "Cornelsen 2020, S. 233, Tab.; Careum 2021, S. 267, Abb. 26, S. 274 ff.",
     "Die Klammer um alles. Prüfsteine für K4: Zustimmung gegen Unterdrückung, Kompromiss gegen "
     "faulen Kompromiss.", "f"),
]

HEAD = ('<tr><th style="width:8mm;"></th><th style="width:13mm;">Schritt</th><th style="width:16mm;">LZ · K</th>'
        '<th style="width:56mm;">Leitfrage im Unterricht</th>'
        '<th style="width:48mm;">Modell, Konzept</th>'
        '<th style="width:52mm;">Beleg</th>'
        '<th>Übergabe an den nächsten Schritt</th></tr>')

def tabelle(rows):
    out = ['<table class="tbl">', HEAD]
    for nr, lz, frage, modell, beleg, ueb, key in rows:
        ln = PAL[key][0]
        icn = I.ico(ICO[int(nr)], 4.2, ln, 1.9) if nr.isdigit() else I.ico("weiche", 4.2, "#1c1c1c", 1.9)
        out.append(
            f'<tr><td style="width:8mm;padding-right:0;">{icn}</td>'
            f'<td class="c" style="color:{ln};">{nr}</td><td class="c">{lz}</td>'
            f'<td><b>{frage}</b></td><td>{modell}</td>'
            f'<td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)

p = Page("grau", "Schritt für Schritt, Teil 1",
         "Planungsübersicht · Schritte 1 bis 8 mit den Weichen 1 und 2", 2, T, band=False)
p.raw(9, 18, 279, None, tabelle(ROWS[:10]))
pages.append(p)

p = Page("grau", "Schritt für Schritt, Teil 2",
         "Planungsübersicht · Schritte 9 bis 16 mit Weiche 3", 3, T, band=False)
p.raw(9, 18, 279, None, tabelle(ROWS[10:]))
p.el("note", 9, 170, 279, 26,
     '<div class="nh">Quellen der Lernsituation</div>'
     "<b>Careum (2021):</b> Handlungskompetenzbereich A, Kapitel Konflikte, S. 267 bis 279. &nbsp;"
     "<b>Cornelsen (2020):</b> Erzieherinnen und Erzieher, Band 1, S. 208 f., S. 232 bis 235, "
     "S. 769 bis 772. &nbsp;<b>Kinderpflege (2015):</b> S. 376 bis 379. &nbsp;"
     "Dahinter stehen Friedrich Glasl (Definition, heiss und kalt, Eskalationsstufen, Haltungen), "
     "Laurie Mullins (Ursachen in Gruppen), Marshall B. Rosenberg (Gewaltfreie Kommunikation) und "
     "Paul Lahninger (Konflikte lösen lernen, in Careum).", "grau")
pages.append(p)

# Nur beim direkten Aufruf schreiben. Ohne diese Klammer legt schon ein blosser
# Import die HTML im gerade aktuellen Ordner ab – auch dort, wo sie nichts zu
# suchen hat.
if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_planung.html", document(pages, CSS_X))
    print("Blätter:", len(pages))

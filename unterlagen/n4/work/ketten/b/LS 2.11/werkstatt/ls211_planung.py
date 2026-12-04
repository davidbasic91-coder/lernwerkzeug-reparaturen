# -*- coding: utf-8 -*-
"""LS 2.11 Planungsset (nur Lehrperson): Kachelkarte, Tabellen, Verbindungen, Lektionen,
Weichen, Widersprueche, Luecken, offene Fragen."""
from kette_layout import Page, document, PAL
import kette_grafik as I

pages = []

Page.BAND = ("<b>Rahmen um alles: Ein Team verantwortet seine Dienstleistung gemeinsam, jede Person "
             "bleibt für ihre Aufgaben selbst verantwortlich.</b> Auch Lernende gehören zum Team. "
             "[Careum S. 11 bis 14]")
Page.FOOT_L = ("LS 2.11 · Zusammenarbeit im Team und aktive Beteiligung am Austausch · "
               "HK d1 (Kind und MmB) · Planungsset, nur für die Lehrperson")
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:7pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:9.8pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:8.6pt; line-height:1.22; }
.kachel .kf { font-size:8.4pt; line-height:1.2; border-top:0.25mm solid #ddd; margin-top:1.2mm;
              padding-top:1mm; }
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; }
.wbar b { font-size:9pt; }
.klam { border:0.7mm solid #767676; border-radius:1.8mm; background:#F0F0F0; padding:1.8mm 2.4mm;
        font-size:8.4pt; line-height:1.28; color:#2a2a2a; }
.klam b { font-size:9pt; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:8.6pt; line-height:1.3; }
.note b { color:var(--dk); }
.note.gross { font-size:10.2pt; line-height:1.34; }
.note .nh { font-size:9.8pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
.tbl { font-size:8.2pt; table-layout:fixed; }
.tbl th { padding:1.3mm 1.6mm; font-size:inherit; }
.tbl td { padding:1.5mm 1.6mm; line-height:1.24; }
.tbl td.s { border-left:1.2mm solid var(--ln); }
.tbl td.s .n { font-size:11pt; font-weight:700; color:var(--ln); }
.tbl td p { margin:0 0 1mm 0; }
.tbl td p:last-child { margin-bottom:0; }
.tbl .q { color:#444; }
.tbl .k { font-weight:700; text-align:center; }
.tbl .lue { color:#A8402F; font-weight:700; }
.tbl .verm { color:#8A5312; font-weight:700; }
.tbl .bel { color:#2F5B26; font-weight:700; }
"""

ICO = {1: "auge", 2: "personen", 3: "schichten", 4: "waage", 5: "hand", 6: "sprechen", 7: "mediation"}


def kachel(p, x, y, w, h, nr, lz, kst, head, txt, lekt, luecke, key):
    ln, bg, dk = PAL[key]
    ic = I.ico(ICO[nr], 4.4, ln, 1.9)
    inner = (f'<div class="kk"><span>SCHRITT {nr}</span><span>{lz} · {kst}</span></div>'
             f'<div style="padding:1.4mm 1.6mm 1.2mm 1.6mm;">'
             f'<div style="display:flex;gap:1.6mm;align-items:flex-start;">{ic}'
             f'<div><div class="kh">{head}</div>'
             f'<div class="kt" style="margin-top:.6mm;">{txt}</div></div></div>'
             f'<div class="kf"><b>Lektionen:</b> {lekt}<br><b>Lücke:</b> {luecke}</div></div>')
    p.el("kachel", x, y, w, h, inner, key)


# ======================================================== Blatt 1 · Kachelkarte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.11 · sieben Schritte, eine Weiche, eine Klammer · Kind und MmB", 0, 0)
pages.append(p)
p.el("rowlab", 9, 26, 279, 5,
     "Eine Kette für Kind und MmB · LZ-Nummer Kind / MmB · K2* = abgeleitet, siehe Hinweis unten")
PITCH, TW = 40.4, 35.5
X = [9 + i * PITCH for i in range(7)]
K = [
    (1, "LZ 1 / 1", "K2*", "Team oder Gruppe?",
     "Gruppenstruktur mit fünf Elementen; Team gegenüber Gruppe. MmB zusätzlich HEP, HT 2",
     "2 (mit Schritt 2)", "ja: L5, L9", "a"),
    (2, "LZ 2 / 2", "K2*", "Was trägt die Zusammenarbeit?",
     "Teamarbeit nach Gellert und Nowak; acht Faktoren. MmB zusätzlich HEP, HT 2",
     "2 (mit Schritt 1)", "ja: L7, L8, L9", "a"),
    (3, "LZ 3 / 3", "K2*", "Wer bringt welchen Beitrag?",
     "Neun Teamrollen nach Belbin; Zusatz sechs Rollen nach Gellert und Nowak",
     "2 (mit Schritt 4)", "ja: L4", "b"),
    (4, "LZ 4 / 4", "K2*", "Was heisst das für Sie?",
     "Position und Rolle mit Belbin-Rollen; Grenze des Modells",
     "2 (mit Schritt 3)", "nein", "b"),
    (5, "kein LZ", "K2*", "Führung und Macht",
     "Kind: Führungsstile, Quadrantenmodell. MmB: Macht, Hierarchie, Weber, Teamleitung",
     "1", "ja: L6 (MmB ergänzen; Kind Frage, mit «Teamphase»), L11", "f"),
    (6, "LZ 5 / 5", "K2*", "Wer begleitet wen?",
     "Supervision, Intervision, Coaching im Vergleich. Kind beschreiben, MmB Mindmap",
     "3 (mit Schritt 7)", "nein", "d"),
    (7, "LZ 6 / 6", "K2*", "Intervision durchführen",
     "Fallbeschreibung, feste Rollen, fixer Ablauf, Kleingruppe",
     "3 (mit Schritt 6)", "ja: L1 (Spannung), L2, L3, L12", "d"),
]
for x, (nr, lz, ks, h, t, lk, lc, key) in zip(X, K):
    kachel(p, x, 31, TW, 56.5, nr, lz, ks, h, t, lk, lc, key)
for x in X[:-1]:
    p.line([(x + TW + 0.3, 50), (x + PITCH - 0.4, 50)])

p.el("wbar", 148, 94, 140, 22,
     "<b>Weiche W1 · nach Schritt 6 · Vermutung</b><br>Welche Form der fachlichen Begleitung passt in "
     "Ihrem Betrieb zu welcher Frage? Einordnung für die Praxis, Seitenarm von Schritt 6. Die drei "
     "Ausgänge heissen «diese Form im Betrieb nutzen» und sind keine Endpunkte. Schritt 7 hängt "
     "nicht an W1, alle führen ihn durch (LS-Notiz, PÜ).")
p.line([(X[5] + TW / 2, 88.0), (X[5] + TW / 2, 93.6)], end_arrow=True)
p.el("klam", 9, 94, 135, 22,
     "<b>Klammer · Der Fall der Leitfrage</b><br>Kind: Kita. MmB: Wohngruppe. Fünf Personen, eine "
     "Leitung, ein monatliches Gespräch ohne Leitung. Benutzt die Schritte 1, 3, 5 und 6 (mit W1), "
     "steht nicht in der Reihe, ist erfunden (ZF-LP) und keine K4-Klammer, weil die höchste Stufe "
     "K2 ist.")
p.el("note gross", 9, 121.5, 138, 55.5,
     '<div class="nh">Form und Reihenfolge</div>'
     "<b>Form: Kette.</b> Belegt sind zwei Nähte: LZ 4 verbindet die Abschnitte 1 und 4 "
     "(ZF-LP; Careum S. 11, EuE S. 764 bis 766), LZ 1 gehört nach der Lernzieltabelle zu den "
     "Abschnitten 1 und 2. Der Abschnitt «Formen der fachlichen Begleitung» ist im Quellenverzeichnis "
     "ein «Exkurs». Ein Fächer (Nabe «Team im Betrieb», Speichen Begriffe, Faktoren, Rollen, "
     "Führung, Begleitung) wäre ebenfalls vertretbar.<br>"
     "<b>Umstellung:</b> Abschnitt 3 «Zusammenarbeit mit Vorgesetzten» rückt von Position 3 auf "
     "Position 5, hinter die Rollen. Das ist Handlungslogik, keine Quelle verlangt es. Entscheid "
     "bei David.", "grau")
p.el("note gross", 152, 121.5, 136, 55.5,
     '<div class="nh">Blätter und Fachrichtungen</div>'
     "Lernendenset: Blatt 1 Übersicht, Blatt 2 Schritte 1 und 2, Blatt 3 Schritte 3 und 4, "
     "<b>Blatt 4 Schritt 5 Kind</b>, <b>Blatt 5 Schritt 5 MmB</b>, Blatt 6 Schritt 6 mit W1, "
     "Blatt 7 Schritt 7 mit Klammer. Kind liest 4 und überspringt 5, MmB umgekehrt.<br>"
     "<b>Lektionen:</b> Kind 8, MmB 8 (SLP vG Kind S. 65, SLP vG MmB S. 67). Verteilung als "
     "Vorschlag: 2 + 2 + 1 + 3.<br>"
     "<b>K2*:</b> abgeleitet aus dem Leistungsziel d1.1.1 (K2); der SLP gibt je «Ich kann»-Satz keine eigene "
     "K-Stufe vor (ZF, Lernzieltabelle).<br>"
     "<b>Prüfstand:</b> ZF und LS-Notiz geprüft. Seitenzahlen aus der ZF übernommen, am Original "
     "nur EuE S. 713 (Seitenbild) sowie Careum S. 12, 13 und 20 (Volltext, Textebene) gesehen.",
     "grau")

chips = ""
for key, txt in [("a", "Blau · Team erkennen · Schritte 1, 2"), ("b", "Petrol · Rollen einordnen · Schritte 3, 4"),
                 ("f", "Violett · Führung und Macht · Schritt 5"), ("d", "Orange · Begleitung · Schritt 6, W1, 7"),
                 ("praev", "Sand · Rahmen (Band)"), ("grau", "Grau · Übersicht, Fall")]:
    ln, bg, dk = PAL[key]
    chips += (f'<div style="flex:1;background:{bg};border:0.4mm solid {ln};border-radius:1.4mm;'
              f'padding:1.2mm 1.8mm;font-size:8.6pt;line-height:1.2;color:{dk};"><b>{txt}</b></div>')
p.raw(9, 182, 279, 13.5, f'<div style="display:flex;gap:2mm;height:100%;align-items:stretch;">{chips}</div>')

# ======================================================== Tabellen
HEAD_W = [("Schritt", 27), ("Lernziel Kind", 40), ("Lernziel MmB", 29), ("K", 8),
          ("Modell, Konzept", 49), ("Beleg (Quelle, Seite, Prüfstand)", 47), ("Übergabe, Lücke", 79)]


def tabelle(rows):
    out = ['<table class="tbl"><colgroup>' + "".join(f'<col style="width:{w}mm">' for _, w in HEAD_W)
           + "</colgroup><tr>" + "".join(f"<th>{t}</th>" for t, _ in HEAD_W) + "</tr>"]
    for r in rows:
        ln = PAL[r["key"]][0]
        out.append(
            f'<tr style="--ln:{ln};">'
            f'<td class="s"><span class="n">{r["nr"]}</span><br><b>{r["frage"]}</b>'
            f'<br><span class="q">{r["abschnitt"]}</span></td>'
            f'<td>{r["kind"]}</td><td>{r["mmb"]}</td><td class="k">{r["k"]}</td>'
            f'<td>{r["modell"]}</td><td class="q">{r["beleg"]}</td><td>{r["ueb"]}</td></tr>')
    out.append("</table>")
    return "".join(out)


LZW = ("<b>LZ {n}:</b> ")
ROWS = [
    dict(nr="1", key="a", frage="Ist das bei Ihnen ein Team oder erst eine Gruppe?",
         abschnitt="Abschnitt 1",
         kind=LZW.format(n=1) + "… grundlegende Aspekte der Teamarbeit (z.B. gemeinsames Ziel, Aufgaben, "
              "Rollen, Wir-Gefühl) erläutern.",
         mmb="<b>LZ 1:</b> wortgleich", k="K2*",
         modell="Gruppenstruktur mit fünf Elementen (Normen, Sanktionen, Position, Rolle, Status); Team "
                "gegenüber Gruppe (gemeinsame Dienstleistung, gemeinsames Ziel, Wir-Gefühl). "
                "<b>MmB zusätzlich:</b> Kennzeichen von Teamwork (HEP), geteilte Verantwortung für die "
                "Zielerreichung (HT 2).",
         beleg="Careum S. 11 (Gruppenstruktur), S. 11 bis 12 (Team, Wir-Gefühl), S. 13 (Zitat Krenz "
               "2010). MmB: HEP 1 S. 625; HT 2 S. 384. <b>Prüfstand:</b> ZF geprüft; S. 12 und 13 am "
               "Volltext (Textebene) gelesen, übrige Seiten aus der ZF, nicht am Original.",
         ueb="<p><b>Sie nehmen mit:</b> Ihre Einschätzung «Team oder Gruppe», begründet mit gemeinsamem "
             "Ziel, einzelnen Aufgaben und Wir-Gefühl; die Wörter Position, Rolle, Status.</p>"
             "<p><b>Übergabe an Schritt 2:</b> Sie wissen, was ein Team ausmacht. Jetzt fragen Sie, was "
             "seine Zusammenarbeit wirksam macht.</p>"
             "<p class='lue'>Lücke: L5 Wie eine Position zustande kommt (ergänzen); L9 ab welcher "
             "Austauschintensität aus einer Gruppe ein Team wird.</p>"),
    dict(nr="2", key="a", frage="Woran liegt es, dass die Zusammenarbeit im Team gelingt?",
         abschnitt="Abschnitt 2 (LZ 1 mit gemeinsames Ziel und Aufgaben)",
         kind=LZW.format(n=2) + "… mithilfe von Beispielen unterschiedliche Faktoren beschreiben, welche "
              "eine wirksame Zusammenarbeit im Team begünstigen.",
         mmb="<b>LZ 2:</b> wortgleich", k="K2*",
         modell="Teamarbeit nach Gellert und Nowak (2010); Vorteile gelungener Aufgabenverteilung; acht "
                "Faktoren einer effektiven Zusammenarbeit (Tabelle). <b>MmB zusätzlich:</b> Rückhalt und "
                "Solidarität (HEP), Kommunikationsregeln (HT 2). Teamgrösse auf den Blättern nicht "
                "genannt (Widerspruch 1).",
         beleg="Careum S. 13 bis 14 (Teamarbeit), S. 14 (Vorteile), S. 14 bis 15 (acht Faktoren). MmB: "
               "HEP 1 S. 625; HT 2 S. 385. Zuordnung LZ 1 zu den Abschnitten 1 und 2: ZF, "
               "Lernzieltabelle. <b>Prüfstand:</b> S. 13 am Volltext gelesen, übrige aus der ZF.",
         ueb="<p><b>Sie nehmen mit:</b> Drei Faktoren mit je einem Beispiel aus einer Kita oder "
             "Wohngruppe (auch erfunden, ohne Namen). Und die offene Frage: Wer bringt in diesem Team "
             "welchen Beitrag ein?</p>"
             "<p><b>Übergabe an Schritt 3:</b> Sie haben die Faktoren. Offen ist, wer im Team welchen "
             "Beitrag einbringt.</p>"
             "<p class='lue'>Lücke: L7 Feedback und Konfliktlösestrategien (welche, ergänzen); L8 Sach- "
             "und Beziehungsebene (nur Nennung, ergänzen); L9 kein Verfahren zur Messung, Blatt sagt "
             "«Beschreibung, keine Messlatte».</p>"),
    dict(nr="3", key="b", frage="Wer bringt im Team welchen Beitrag, und welche Rolle fehlt?",
         abschnitt="Abschnitt 4",
         kind=LZW.format(n=3) + "… die Teamrollen (n. M. Belbin) unterscheiden.",
         mmb="<b>LZ 3:</b> wortgleich", k="K2*",
         modell="Neun Teamrollen nach Belbin in drei Kategorien (handlungs-, kommunikations-, "
                "wissensorientiert). <b>Zusatz, nicht im Lernziel:</b> auf sechs Rollen reduziertes "
                "Modell nach Gellert und Nowak mit «Signal bei Fehlen der Rolle» (Widerspruch 2).",
         beleg="EuE S. 764 (flache Hierarchie, Belbin), S. 765 (Tab. 4.3), S. 766 (Kategorien, "
               "Grenzen). Zusatz: Careum S. 16, S. 17 bis 18 (Tab. 2), S. 18. <b>Prüfstand:</b> aus "
               "der ZF übernommen, nicht am Original.",
         ueb="<p><b>Sie nehmen mit:</b> Drei Teamrollen, je in einem Satz mit ihrem Beitrag (MmB: mit "
             "Kategorie), und die Fähigkeit, in einer Szene zu sagen, welche Rolle besetzt ist. Beim "
             "Sechs-Rollen-Modell auch: woran man eine fehlende Rolle erkennt.</p>"
             "<p><b>Übergabe an Schritt 4:</b> Sie kennen die Rollen. Jetzt fragen Sie, was daraus für "
             "Ihr eigenes Handeln folgt.</p>"
             "<p class='lue'>Lücke: L4 Was bei einer unbesetzten Rolle zu tun ist (Belbin sagt nichts, "
             "EuE S. 766; Careum nennt nur Signale): ergänzen.</p>"),
    dict(nr="4", key="b", frage="Was heisst das für Sie als Teammitglied?",
         abschnitt="Abschnitte 1 und 4",
         kind=LZW.format(n=4) + "… die Grundlage der Zusammenarbeit im Team anhand der unterschiedlichen "
              "Positionen und Rollen (n. M. Belbin) erklären und daraus Schlussfolgerungen für das "
              "eigene Handeln als Teammitglied ziehen.",
         mmb="<b>LZ 4:</b> wortgleich", k="K2*",
         modell="Position und Rolle (Schritt 1) zusammen mit den Belbin-Teamrollen (Schritt 3). Grenze "
                "des Modells: Die eigene Rolle offenzulegen setzt Selbstreflexion und Vertrauen voraus. "
                "Drei Wendungen für «Rolle» (Widerspruch 3).",
         beleg="Zuordnung zu Abschnitt 1 und 4: ZF, Lernzieltabelle (Careum S. 11; EuE S. 764 bis "
               "766); «ein Lernziel verbindet 1 und 4»: ZF-LP. Grenze des Modells: EuE S. 766. "
               "<b>Prüfstand:</b> aus der ZF übernommen.",
         ueb="<p><b>Sie nehmen mit:</b> Ein eigener Satz: Was Sie als Teammitglied künftig tun oder "
             "lassen, weil Sie Ihre Position, die Erwartungen an Ihre Rolle und Ihren möglichen "
             "Beitrag nach Belbin auseinanderhalten.</p>"
             "<p><b>Übergabe an Schritt 5:</b> Sie wissen, welche Rolle Sie spielen. Jetzt schauen Sie "
             "auf die Rolle der Leitung. <span class='verm'>Vermutung</span> (Handlungslogik).</p>"
             "<p>Lücke: keine.</p>"),
    dict(nr="5", key="f", frage="Kind: Wie führt eine Leitung, und was löst das im Team aus?",
         abschnitt="Abschnitt 3, Fassung Kind (Blatt 4)",
         kind="<b>kein eigenes Lernziel.</b> Das Thema wird über die übrigen Lernziele mitgetragen (ZF, "
              "Lernzieltabelle).",
         mmb="<b>kein eigenes Lernziel</b>", k="(K2)",
         modell="Kohäsions- und Lokomotionsfunktion; heimliche Leitung; Lewins drei Führungsstile; "
                "Quadrantenmodell nach Stewart et al. 1999 mit vier Führungstypen und der Reaktion des "
                "Teams.",
         beleg="EuE S. 710 (Tab. 1.9), S. 711, S. 712 (Abb. 1.10), S. 712 bis 713 (Abb. 1.11), S. 713. "
               "<b>Prüfstand:</b> S. 713 (Abb. 1.11) am Seitenbild gesehen, Aufbau und Wortlaut "
               "stimmen mit der ZF überein. Abb. 1.10 (S. 712) am Seitenbild nicht gesehen (L11). "
               "Achsenlage im Diagramm nach dem ZF-Wortlaut, am Seitenbild gegenzulesen.",
         ueb="<p><b>Sie nehmen mit:</b> Die Zuordnung einer Leitung zu einem der vier Führungstypen, "
             "mit der Reaktion des Teams, die das Modell dazu beschreibt. Und die Frage «Wer "
             "entscheidet hier, und wer nicht?»</p>"
             "<p><b>Rückbezüge (Vermutung):</b> Wir-Gefühl und gemeinsames Ziel aus Schritt 1 kehren als "
             "Kohäsion und Lokomotion wieder; das Signal bei fehlender Leitungsrolle aus Schritt 3 "
             "kehrt als Reaktion beim bevormundenden Typ wieder.</p>"
             "<p class='lue'>L6 Kind: Zusammenarbeit mit der Leitung im engeren Sinn: "
             "<span class='verm'>Vermutung / Frage an David</span>, keine Lücke auf dem Blatt. "
             "«Teamphase» (EuE S. 713) gehört zu L6 Kind: Vermutung / Frage an David, bis zur Antwort steht "
             "nichts dazu auf Blatt 4. L11: Abb. 1.10.</p>"),
    dict(nr="5", key="f", frage="MmB: Wo wirken in einem Team Macht und Hierarchie?",
         abschnitt="Abschnitt 3, Fassung MmB (Blatt 5)",
         kind="<b>kein eigenes Lernziel</b>",
         mmb="<b>kein eigenes Lernziel.</b> Wird über die übrigen Lernziele mitgetragen.", k="(K2)",
         modell="Macht und Hierarchie; drei Herrschaftstypen nach Weber; sechs Formen der "
                "Machtausübung; Missbrauch; Gruppenzwang; Aufgaben der Teamleitung. Spannung zu den "
                "«flachen Hierarchien» (EuE S. 764): Widerspruch 6.",
         beleg="HEP 1 S. 646, S. 647 bis 649, S. 649, S. 649 bis 650; HT 2 S. 391. <b>Prüfstand:</b> "
               "aus der ZF übernommen, nicht am Original.",
         ueb="<p><b>Sie nehmen mit:</b> Die Benennung, wo in einer Szene Macht wirkt, mit Form der "
             "Machtausübung und Herrschaftstyp nach Weber (PÜ). Und die Frage «Wer entscheidet hier, "
             "und wer nicht?»</p>"
             "<p class='lue'>Lücke L6 MmB: Gruppenzwang in einer Sitzung erkennen und rechtliche "
             "Grenzen von Vorgaben stehen nicht im Material (ZF-LP): Blatt 5 Kasten 3, ergänzen.</p>"),
    dict(nr="6", key="d", frage="Wer begleitet wen, und mit welchem Ziel?",
         abschnitt="Abschnitt 5",
         kind=LZW.format(n=5) + "… die wesentlichen Merkmale zu den drei unterschiedlichen Formen der "
              "fachlichen Begleitung (Supervision, Intervision, Coaching) <b>beschreiben</b>.",
         mmb="<b>LZ 5:</b> … <b>mithilfe eines Mindmaps</b> die wesentlichen Merkmale zu den drei "
             "Formen der fachlichen Begleitung (Supervision, Intervision, Coaching) <b>darstellen</b>.",
         k="K2*",
         modell="Supervision, Intervision, Coaching im Vergleich nach Leitung, Beteiligten und Ziel; "
                "kollegiale Hospitation; Praxisberatung als Synonym. Operator weicht ab, Inhalt "
                "identisch (Widerspruch 8). Mindmap für MmB: Muster auf Blatt 6.",
         beleg="Careum S. 19 (Einleitung), S. 19 bis 21 (Vergleichstabelle), S. 19 bis 20 "
               "(Supervision), S. 20 (Intervision), S. 20 bis 21 (Coaching; Zitat Züger 2013, S. 21). "
               "<b>Prüfstand:</b> S. 20 am Volltext (Textebene) gelesen, übrige aus der ZF.",
         ueb="<p><b>Sie nehmen mit:</b> Ein Raster mit Leitung, Beteiligten und Ziel (Kind: "
             "beschrieben, MmB: als Mindmap), mit dem Sie entscheiden, ob eine Besprechung "
             "Supervision, Intervision oder Coaching ist.</p>"
             "<p><b>Übergabe an Schritt 7:</b> Sie wissen, was Intervision ist und wodurch sie sich von "
             "Supervision und Coaching unterscheidet. Jetzt führen Sie eine durch, mit einem eigenen "
             "Fall.</p><p>Vorbehalt Widerspruch 5: «hierarchisch gleichgestellt» nur in der ZF-Fassung "
             "gedruckt; Zusatz des Volltexts nicht gedruckt, solange am Seitenbild ungeprüft.</p>"),
    dict(nr="7", key="d", frage="Wie bringen Sie einen eigenen Fall in eine Intervision ein?",
         abschnitt="Abschnitt 5, Handlungsziel, für alle",
         kind=LZW.format(n=6) + "… anhand einer konkreten Praxissituation eine eigene Fallbeschreibung "
              "erstellen und mithilfe des Ablaufs in Kleingruppen eine Intervision durchführen.",
         mmb="<b>LZ 6:</b> wortgleich", k="K2*",
         modell="Intervision mit festen Rollen (Fallgeberin, Moderatorin, Beratende, "
                "Prozessbeobachterin), fixem Ablauf, Freiwilligkeit und Verbindlichkeit; eigene "
                "Fallbeschreibung; Kleingruppe. Ablauf vor dem Start gemeinsam schriftlich festlegen "
                "(ZF-LP); Schritte nennt das Material nicht (Widerspruch 10).",
         beleg="LS-Notiz «Ich kann» Nr. 6, Kind und MmB; ZF-LP «5 trägt das Handlungsziel» (Careum S. 19 "
               "bis 20); PÜ, Auswerten Abschnitt 5: von allen verlangt, die eigene Rolle zu "
               "beschreiben (Careum S. 20). Rahmen, Rollen, fixer Ablauf: Careum S. 20. "
               "<b>Prüfstand:</b> S. 20 am Volltext gelesen. «(Handlungsziel)» steht nicht im Wortlaut "
               "der LS-Notiz.",
         ueb="<p><b>Sie nehmen mit:</b> Ihre eigene Fallbeschreibung (erfundene oder anonymisierte "
             "Situation) und die Auswertung, welche Rolle Sie übernommen und was Sie in dieser Rolle "
             "getan haben.</p>"
             "<p><b>Rückbezug:</b> Das Wort Rolle hat hier eine dritte Bedeutung, eine Aufgabe in der "
             "Runde (ZF-LP, Careum S. 20).</p>"
             "<p class='lue'>Lücke: L1 Ablauf (Spannung, Blatt gefüllt); L2 Aufbau der "
             "Fallbeschreibung; L3 Namen und Vertraulichkeit; L12 Aufgaben der vier Rollen: ergänzen.</p>"),
    dict(nr="W1", key="d", frage="Wo würden Sie in Ihrem Betrieb welche Form der Begleitung nutzen?",
         abschnitt="Weiche W1, Seitenarm von Schritt 6",
         kind="<b>kein Lernziel.</b> Praxisfrage, kein Lernschritt mit eigenem Lernziel.",
         mmb="<b>kein Lernziel</b>", k="-",
         modell="Einordnung nach den Kriterien der Vergleichstabelle (Leitung, Beteiligte, Ziel). Drei "
                "Ausgänge «diese Form im Betrieb nutzen»: Supervision (von aussen), Intervision "
                "(unter Kolleginnen und Kollegen, dieselbe Form wie in Schritt 7), Coaching (Hilfe "
                "zur Selbsthilfe).",
         beleg="Kriterien belegt: Careum S. 19 bis 21. Passend: PÜ, Auswerten Abschnitt 5, fragt «wie "
               "nennst du das, was die vier Kolleginnen [MmB: Mitarbeitenden] einmal im Monat tun?». "
               "Die Einordnungsfrage selbst und die Wendungen der Ausgänge: "
               "<span class='verm'>Vermutung</span>.",
         ueb="<p><b>Übergabe:</b> Sie haben das Raster. Nebenbei ordnen Sie ein, welche Form im Betrieb "
             "zu welcher Frage passt.</p><p>Der Seitenarm ist keine Bedingung für Schritt 7. Nach dem "
             "Entscheidungsbaum ein Grenzfall, bleibt als Weiche der Praxis.</p>"),
]


def seite(titel, sub, html, h, key="grau"):
    q = Page(key, titel, sub, 0, 0)
    q.raw(9, 26, 279, HH.get(titel, h), html)
    pages.append(q)


HH = {   # gemessene Hoehen je Tabellenblatt (mm), Schluessel = Blatttitel
    "Schritt für Schritt, Teil 1": 145.0, "Schritt für Schritt, Teil 2": 133.5,
    "Schritt für Schritt, Teil 3": 80.0, "Verbindungen, Teil 1": 121.0, "Verbindungen, Teil 2": 139.5,
    "Lektionen und Weiche": 137.0, "Widersprüche im Material, Teil 1": 110.5,
    "Widersprüche im Material, Teil 2": 110.5, "Lücken, Teil 1": 107.5, "Lücken, Teil 2": 129.5,
    "Offene Fragen, Abweichungen, Prüfstand": 135.5,
}
seite("Schritt für Schritt, Teil 1", "Planungsübersicht · Schritte 1 bis 4", tabelle(ROWS[0:4]), 152)
seite("Schritt für Schritt, Teil 2", "Planungsübersicht · Schritt 5 in beiden Fassungen und Schritt 6",
      tabelle(ROWS[4:7]), 168)
seite("Schritt für Schritt, Teil 3", "Planungsübersicht · Schritt 7 und Weiche W1", tabelle(ROWS[7:9]), 168)


# ======================================================== Verbindungen
def tab_generic(heads, rows, fs=9.6):
    out = [f'<table class="tbl" style="font-size:{fs}pt;"><colgroup>' + "".join(f'<col style="width:{w}mm">' for _, w in heads)
           + "</colgroup><tr>" + "".join(f"<th>{t}</th>" for t, _ in heads) + "</tr>"]
    for r in rows:
        out.append("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>")
    out.append("</table>")
    return "".join(out)


B = "<span class='bel'>belegt</span>"
V = "<span class='verm'>Vermutung</span>"
VERB = [
    ("<b>Schritt 1 → Schritt 2</b>", "Kette", B + " (teilweise). ZF, Lernzieltabelle: LZ 1 ist den Abschnitten 1 und 2 "
     "zugeordnet; ZF-LP «2 baut darauf auf» (Careum S. 14 bis 15). In Abschnitt 2 kommen gemeinsames Ziel "
     "und Aufgaben vor, Rollen und Wir-Gefühl nicht (PÜ).",
     "Sie wissen, was ein Team ausmacht. Jetzt fragen Sie, was seine Zusammenarbeit wirksam macht."),
    ("<b>Schritt 2 → Schritt 3</b>", "Kette", "Teilweise belegt: Careum S. 15 trägt laut Dateiname den Titel «Faktoren "
     "für gelingende Teamarbeit und Rollen in Teams» (Seitentitel, Inhalt nicht am Seitenbild geprüft). Dass der "
     "Faktor «Passende Aufgabenverteilung» (Careum S. 14 bis 15) die Frage nach den Rollen öffnet: " + V + ".",
     "Sie haben die Faktoren. Offen ist, wer im Team welchen Beitrag einbringt."),
    ("<b>Schritt 3 → Schritt 4</b>", "Kette", B + ". ZF, Lernzieltabelle: LZ 4 gehört zu den Abschnitten 1 und 4 "
     "(Careum S. 11; EuE S. 764 bis 766).",
     "Sie kennen die Rollen. Jetzt fragen Sie, was daraus für Ihr eigenes Handeln folgt."),
    ("<b>Schritt 1 → Schritt 4</b>", "Rückbezug", B + ". ZF-LP «ein Lernziel verbindet 1 und 4» (Careum S. 11; EuE "
     "S. 764 bis 766): Schritt 4 nutzt Position und Rolle aus Schritt 1.",
     "Die Wörter Position und Rolle aus Schritt 1 gehen mit hinein. Sie zeigen, wo Ihr Platz ist und was man dort "
     "von Ihnen erwartet."),
    ("<b>Schritt 4 → Schritt 5</b>", "Kette", V + " (Handlungslogik): Wer Rolle und Position kennt, kann die Rolle "
     "«Leitung» einordnen. Passend: EuE S. 711, die Rolle als Leitung sei nicht zwingend deckungsgleich mit der "
     "formalen Funktion.",
     "Sie wissen, welche Rolle Sie spielen. Jetzt schauen Sie auf die Rolle der Leitung."),
    ("<b>Schritt 1 → Schritt 5</b>", "Rückbezug", V + ", Wortgleichheit belegt: Kohäsionsfunktion = «Entwicklung "
     "eines Wir-Gefühls im Team» (EuE S. 710, Tab. 1.9) und Wir-Gefühl in Careum S. 11 bis 12; "
     "Lokomotionsfunktion = Umsetzung institutioneller Ziele und Zielerfüllung (EuE S. 710) und «gemeinsames "
     "Ziel» in Schritt 1 (Careum S. 11 bis 12). Der Faktor «Gemeinsames Ziel» (Careum S. 14 bis 15) gehört "
     "zu Schritt 2 und ist ein zweiter, getrennter Beleg.",
     "Das Wir-Gefühl und das gemeinsame Ziel aus Schritt 1 kommen als Aufgaben der Leitung zurück."),
    ("<b>Schritt 3 → Schritt 5 (Kind)</b>", "Rückbezug", V + ", Textparallele: Signal bei Fehlen der Rolle "
     "«Leiter/Moderatorin»: «Orientierungslosigkeit, offene oder heimliche Machtkämpfe» (Careum S. 17 bis 18); "
     "Reaktion des Teams bei bevormundender Führung: «Orientierungslosigkeit, Machtkämpfe» (EuE S. 712 bis 713). "
     "Kein Lehrmittel stellt die Verbindung her.",
     "Was Sie in Schritt 3 an einer fehlenden Leitungsrolle erkannt haben, finden Sie beim Führungstyp wieder."),
    ("<b>Schritt 5 → Schritt 6</b>", "Kette", V + ". Belegt sind nur die Begriffe, die Schritt 6 voraussetzt: "
     "Intervision mit «hierarchisch gleichgestellten» Fachpersonen und kollektiver oder abwechselnder Leitung, "
     "Supervision mit externer Leitung (Careum S. 19 bis 20). Der Fall der PÜ stellt nebeneinander, Kind: «die "
     "Leiterin entscheidet fast alles allein» und das monatliche Gespräch der vier Kolleginnen ohne Leitung; "
     "MmB: «die Teamleitung legt Tagesabläufe und Dienstplan fest» und das monatliche Gespräch der vier "
     "Mitarbeitenden ohne Leitung.",
     "Sie wissen, wer im Team entscheidet. Jetzt sehen Sie drei Formen, bei denen die Leitung ausserhalb, bei der "
     "Gruppe selbst oder beim Coach liegt."),
    ("<b>Schritt 6 → Schritt 7 (für alle)</b>", "Kette", B + " (Zuordnung und Geltung). LZ 6 gilt in beiden "
     "Fachrichtungen für alle (LS-Notiz). ZF-LP: «5 trägt das Handlungsziel» (Careum S. 19 bis 20). PÜ, Auswerten "
     "Abschnitt 5: von allen verlangt, die eigene Rolle in der Intervision zu beschreiben (Careum S. 20). Dass "
     "Schritt 7 das Ergebnis von Schritt 6 braucht, ist Handlungslogik.",
     "Sie wissen, was Intervision ist und wodurch sie sich von Supervision und Coaching unterscheidet. Jetzt führen "
     "Sie eine durch, mit einem eigenen Fall."),
    ("<b>Schritt 6 → W1</b>", "Weiche (Seitenarm)", "Kriterien aus der Vergleichstabelle belegt (Careum S. 19 bis 21); "
     "Einordnungsfrage selbst: " + V + ". Schritt 7 hängt nicht an W1.",
     "Sie haben das Raster. Nebenbei ordnen Sie ein, welche Form im Betrieb zu welcher Frage passt."),
    ("<b>Schritt 7 → Schritt 1 und 4</b>", "Rückbezug", B + ". ZF-LP «Dort begegnet dir das Wort Rolle nochmals, denn "
     "die Intervision läuft mit festen Rollen und einem fixen Ablauf» (Careum S. 20).",
     "Das Wort Rolle hat hier eine dritte Bedeutung: eine Aufgabe in der Runde. Sie halten sie von Erwartung und "
     "Teamrolle auseinander."),
    ("<b>Der Fall → Schritte 1, 3, 5, 6 (mit W1)</b>", "Klammer", "PÜ: «Leitfrage für die ganze Lernsituation» "
     "(Kind: Kita, MmB: Wohngruppe) fragt nach Team oder Gruppe (1), besetzten und fehlenden Rollen (3), Führung "
     "bzw. Macht (5) und dem Namen für das monatliche Gespräch ohne Leitung (6, W1). ZF-LP: Einstieg am Anfang, am "
     "Schluss nochmals beantworten. Didaktischer Rahmen der Lehrperson, kein Fachtext, der Fall ist laut ZF-LP "
     "erfunden.",
     "Am Ende beantworten Sie dieselbe Frage nochmals mit Fachbegriffen und halten fest, was neu ist und was "
     "geblieben ist."),
]
HV = [("Ziel A → Ziel B", 33), ("Typ", 19), ("Beleg (Quelle und Seite) oder Vermutung", 150), ("Übergabesatz", 77)]
seite("Verbindungen, Teil 1", "Planungsübersicht · Typ jeder Verbindung, belegt oder Vermutung",
      tab_generic(HV, VERB[0:6], 10.6), 168)
seite("Verbindungen, Teil 2", "Planungsübersicht · Typ jeder Verbindung, belegt oder Vermutung",
      tab_generic(HV, VERB[6:12], 10.6), 168)

# ======================================================== Lektionen, Weiche, Klammer
LEK = [
    ("Schritte 1 und 2", "Abschnitte 1 und 2", "2", "2", "PÜ: zwei für die Abschnitte 1 und 2 zusammen"),
    ("Schritte 3 und 4", "Abschnitt 4 (LZ 4 auch Abschnitt 1)", "2", "2", "PÜ: zwei für Abschnitt 4"),
    ("Schritt 5", "Abschnitt 3 (ohne eigenes Lernziel)", "1", "1",
     "PÜ: eine für Abschnitt 3. MmB: Braucht Abschnitt 3 mehr Gespräch, kommt die Zeit von 1 und 2."),
    ("Schritte 6 und 7", "Abschnitt 5", "3", "3", "PÜ: drei für Abschnitt 5"),
    ("<b>Summe</b>", "", "<b>8</b>", "<b>8</b>",
     "LS-Notiz; ZF «acht Lektionen»; SLP vG Kind S. 65, SLP vG MmB S. 67"),
]
HL = [("Schritte", 36), ("Abschnitt der ZF und PÜ", 62), ("Kind", 16), ("MmB", 16), ("Beleg, Hinweis", 149)]
lek_html = (tab_generic(HL, LEK, 10)
            + "<div class='note gross' style='margin-top:3mm;'><div class='nh'>Weiche W1 · nach Schritt 6 · "
              "Vermutung</div>"
              "<b>Frage:</b> Welche Form der fachlichen Begleitung passt in Ihrem Betrieb zu welcher Frage?<br>"
              "<b>Supervision:</b> externe Supervisorin leitet; Ziel Arbeitssituation, Arbeitsorganisation, "
              "Arbeitsatmosphäre, Weiterentwicklung (Careum S. 19 bis 20). Ausgang: diese Form im Betrieb nutzen, "
              "wenn eine Situation von aussen angeschaut werden soll.<br>"
              "<b>Intervision:</b> Gruppe hierarchisch gleichgestellter Fachpersonen derselben Berufsgruppe, "
              "Leitung kollektiv oder abwechselnd (Careum S. 20). Ausgang: diese Form im Betrieb nutzen, wenn "
              "Kolleginnen und Kollegen unter sich eine Situation besprechen; dieselbe Form, die alle in Schritt "
              "7 durchführen.<br>"
              "<b>Coaching:</b> ein Coach, Hilfe zur Selbsthilfe, keine direkten Lösungsvorschläge (Careum S. 20 "
              "bis 21). Ausgang: diese Form im Betrieb nutzen, wenn jemand bei einer eigenen Frage begleitet "
              "werden will.<br>"
              "<b>Begründung:</b> Das Material formuliert keine Entscheidungsfrage mit «erst wenn», «ab Stufe» "
              "oder «gescheitert». Es liefert drei Formen mit unterscheidenden Kriterien, und die PÜ fragt «wie "
              "nennst du das, was die vier Kolleginnen [MmB: Mitarbeitenden] einmal im Monat tun?». W1 "
              "entscheidet über die Wahl im Betrieb, nicht über den Lernweg. Es ist die einzige Weiche; eine "
              "Weiche nach Fachrichtung gibt es nicht, weil die Fachrichtung aus der Ausbildung folgt. Nach dem "
              "Entscheidungsbaum ein Grenzfall (das Ergebnis von Schritt 6 bestimmt keine weitere Station). Die "
              "Wendungen der Ausgänge sind Vermutung, nicht Quellenwortlaut.</div>"
              "<div class='note gross' style='margin-top:3mm;'><div class='nh'>Folge der Umstellung für die "
              "Lektionen</div>Wird die Ausgangsreihenfolge beibehalten (Abschnitt 3 an Position 3), entfällt "
              "nur die Verbindung «Schritt 4 → Schritt 5», und die Blätter 4 und 5 rücken vor Blatt 3. Die "
              "Verteilung 2 + 2 + 1 + 3 ist ein Vorschlag, nicht verbindlich.</div>")
seite("Lektionen und Weiche", "Planungsübersicht · Lektionen Kind und MmB, Weiche W1, Folge der Umstellung",
      lek_html, 168)

# ======================================================== Widersprueche
WID = [
    ("1", "<b>Teamgrösse, innerhalb von Careum.</b> «Ein Team besteht sinnvollerweise aus drei bis acht "
          "Personen» (Careum S. 11 bis 12; am Volltext S. 12 gesehen) gegenüber «kooperative, zielorientierte "
          "Arbeit von 2 bis 8 Fachleuten» (Gellert und Nowak, zitiert in Careum S. 13 bis 14). Dazu S. 18: Ein "
          "Team muss nicht aus mindestens sechs Personen bestehen, wenn die sechs Rollenelemente vertreten sind.",
     "Auf den Blättern keine feste Zahl. Wenn eine Zahl vorkommt, beide Angaben mit Seite und «zwei "
     "Definitionen im selben Band»."),
    ("2", "<b>Zwei Rollenmodelle.</b> Das Lernziel nennt Belbin (neun Rollen, EuE S. 764 bis 766). Careum "
          "erwähnt Belbin «nur kurz» und führt ein auf sechs Rollen reduziertes Modell nach Gellert und Nowak "
          "aus (Careum S. 16 bis 18). Das Material gibt keine Zuordnung der Rollen.",
     "Belbin ist das Hauptmodell; das Sechs-Rollen-Modell erscheint als Zusatz «nur im Careum-Band, nicht im "
     "Lernziel». Keine Zuordnung gezeichnet."),
    ("3", "<b>Das Wort «Rolle» mit drei, bei der Leitung mit vier Bedeutungen:</b> (a) positionsbezogene "
          "Erwartung (Careum S. 11); (b) Teamrolle nach Belbin (EuE S. 764 bis 765); (c) feste Aufgabe in der "
          "Intervisionsrunde (Careum S. 20); (d) Rolle als Leitung, nicht deckungsgleich mit der formalen "
          "Funktion (EuE S. 711).",
     "Drei Wendungen: «Rolle (Erwartung)», «Teamrolle (Belbin)», «Rolle in der Runde (Intervision)»; die "
     "Leitung als Beispielfall der Rolle bei Schritt 5."),
    ("4", "<b>Verantwortung, drei Formulierungen.</b> Careum S. 11 bis 12: Qualität gemeinsam verantwortet, "
          "individuelle Aufgaben bleiben beim Mitglied. HT 2 S. 384: Verantwortung für die Zielerreichung "
          "geteilt, Arbeitsschritte zurechenbar. HEP 1 S. 625: Verantwortung für das eigene Handeln am Menschen "
          "nicht teilbar. Die Gegenstände unterscheiden sich; das Material sagt das nirgends.",
     "Sätze nebeneinander mit Quelle und Gegenstand (MmB-Blatt: HT 2 und HEP 1 beide)."),
    ("5", "<b>Intervision: «hierarchisch gleichgestellt» gegenüber Unterschieden in der Gruppe.</b> ZF und "
          "Vergleichstabelle: «hierarchisch gleichgestellte Fachpersonen» (Careum S. 20). Der Volltext derselben "
          "Seite (Textebene, nicht am Seitenbild) fügt hinzu, das schliesse Unterschiede, etwa zwischen "
          "Gruppenleitung und Fachperson Betreuung in Ausbildung, nicht aus.",
     "Merkmal als «gleichgestellt in der Runde, nicht gleich in der Stellung im Betrieb» formulierbar; "
     "Wortlaut vor dem Druck am Seitenbild prüfen. Auf Blatt 6 und 7 steht nur die ZF-Fassung."),
    ("6", "<b>Hierarchie, Kind-Quelle gegen MmB-Quelle.</b> EuE S. 764 (beide): Teamarbeit in der sozialen "
          "Arbeit meist in flachen Hierarchien. HT 2 S. 391 und HEP 1 S. 646 (MmB): Team braucht eine "
          "Teamleitung, jeder Arbeitszusammenhang liegt in einem Machtgefüge. EuE S. 713 (Kind): "
          "demokratischer Stil am wirksamsten, abhängig von Teamphase, Rollenverteilung, Arbeitssituation. "
          "Der erfundene Fall liegt am anderen Ende («die Leiterin entscheidet fast alles allein»; MmB: «die "
          "Teamleitung legt Tagesabläufe und Dienstplan fest»).",
     "Spannung, kein Widerspruch im Wortlaut. Fall als «erfunden» kennzeichnen, je Fachrichtung eigene Fassung."),
    ("7", "<b>Zählung der Unterrichtsthemen.</b> Das Ausbildungsprogramm BFS der LS-Notiz führt drei "
          "Stichpunkte (Begriffe; Zusammenarbeit im Team, mit Vorgesetzten; Rollen in Teams). Die ZF gliedert "
          "fünf Abschnitte und führt zusätzlich «Formen der fachlichen Begleitung», die im Ausbildungsprogramm "
          "fehlen, obwohl LZ 5 und 6 sie verlangen. Die Notiz vermerkt «Zuordnung zur LS nicht geprüft».",
     "Die Kette folgt den sechs Lernzielen und den fünf Abschnitten der ZF. Offen, ob das Programm bewusst "
     "auf drei Themen verkürzt ist."),
    ("8", "<b>Kind und MmB.</b> Operator von LZ 5 (beschreiben gegenüber Mindmap darstellen) bei identischem "
          "Inhalt. Schritt 5 stützt sich auf verschiedene Fachtexte (Führungsstile gegenüber Macht und "
          "Hierarchie). Schritte 1 und 2 haben für MmB eine Vertiefung aus HEP 1 und HT 2.",
     "Auf den Blättern «Kind:» und «MmB:» getrennt."),
    ("9", "<b>In der LS-Notiz selbst.</b> Das HT-2-PDF (S. 384 bis 392) steht unter «Literatur laut SLP» "
          "(MmB) und gleichzeitig unter «Befunde» als keinem Eintrag zugeordnet. Die ZF nutzt davon nur S. 384 "
          "bis 385 und S. 391.",
     "Beleg wie in der ZF. Entscheid über die Notiz liegt bei David."),
    ("10", "<b>Intervision: fixer Ablauf vorgeschrieben, aber keine Schritte genannt.</b> Careum S. 20 "
           "verlangt «einen fixen Ablauf», nennt aber keine Schritte; LZ 6 verlangt «mithilfe des Ablaufs». Die "
           "ZF hält den Rollen- und Verfahrensrahmen für ausreichend («Keine offene Fachtextlücke»), die ZF-LP "
           "legt den Ablauf gemeinsam schriftlich vor dem Start fest und sagt selbst, die Schritte nenne der "
           "Abschnitt nicht.",
     "Blatt 7: «Legen Sie ihn vor dem Start gemeinsam schriftlich fest; das Lehrmittel schreibt einen fixen "
     "Ablauf vor, nennt aber keine Schritte.» Keine erfundenen Schritte."),
]
HW = [("Nr", 9), ("Widerspruch im Material (Quelle, Seite)", 175), ("Umgang auf den Blättern", 95)]
seite("Widersprüche im Material, Teil 1", "Planungsübersicht · benannt, nicht geglättet",
      tab_generic(HW, WID[0:5], 10.8), 168)
seite("Widersprüche im Material, Teil 2", "Planungsübersicht · benannt, nicht geglättet",
      tab_generic(HW, WID[5:10], 10.8), 168)

# ======================================================== Luecken
L = "<span class='lue'>ergänzen</span>"
LUE = [
    ("L1", "<b>Ablauf der Intervision.</b> Keine Fachtextlücke im Sinn der ZF, sondern eine Spannung "
           "(Widerspruch 10). Careum S. 20 schreibt «einen fixen Ablauf» vor, nennt aber keine Schritte.",
     "Blatt 7, Kasten 2, gefüllt: Ablauf vor dem Start gemeinsam schriftlich festlegen. Frage nach einer Quelle "
     "für die Schritte unter «Offene Fragen»."),
    ("L2", "<b>Aufbau einer Fallbeschreibung</b> nicht im Material (ZF-LP).", "Blatt 7: " + L),
    ("L3", "<b>Umgang mit Namen und vertraulichen Angaben</b> in der Fallbeschreibung nicht im Material.",
     "Blatt 7: " + L + "; bis dahin «erfundene oder anonymisierte Situation, niemand muss von sich erzählen» "
     "(ZF-LP)."),
    ("L4", "<b>Was bei einer unbesetzten Rolle zu tun ist:</b> Belbin macht keine Aussage zur Kompensation (EuE "
           "S. 766); das Sechs-Rollen-Modell nennt nur Signale (Careum S. 17 bis 18).",
     "Blatt 3: nur Erkennen; Abhilfe " + L),
    ("L5", "<b>Wie eine Position zustande kommt oder sich ändert</b> steht nicht im Material (ZF-LP, Abschnitt 1).",
     "Blatt 2: " + L),
    ("L6", "<b>Zusammenarbeit mit Vorgesetzten im engeren Sinn.</b> MmB: Rechtliche Grenzen von Vorgaben und das "
           "Erkennen von Gruppenzwang in einer Sitzung stehen nicht im Material (ZF-LP, Stolperstelle). Kind: "
           "Die ZF erklärt das Thema als durch Fachtexte gedeckt; die ZF-LP vermerkt, der Fachtext beschreibe "
           "Leitung und Führungsstile, nicht wie Sie als Teammitglied mit Ihrer Leitung zusammenarbeiten.",
     "MmB: Blatt 5, Kasten 3: " + L + " (zwei Punkte). Kind: <span class='verm'>Vermutung / Frage an "
     "David</span>, keine Lücke auf dem Lernendenblatt, nichts auf Blatt 4."),
    ("L7", "<b>Feedback und Konfliktlösestrategien</b> (Faktor, Careum S. 14 bis 15): welche Strategien gemeint "
           "sind, steht nicht im Material.",
     "Blatt 2: " + L + ". Mögliche Verbindung zu LS 2.01 nur als " + V + " (LS-Notiz führt "
     "<i>baut_auf_ungeprueft: LS 1.01</i>, nicht LS 2.01)."),
    ("L8", "<b>Trennung von Sach- und Beziehungsebene</b> wird in Careum S. 14 bis 15 nicht näher erklärt.",
     "Blatt 2: nur Nennung, " + L),
    ("L9", "<b>Kein Verfahren, ein Team an den acht Faktoren zu messen</b> (ZF-LP); <b>ab welcher "
           "Austauschintensität</b> aus einer Gruppe ein Team wird (Careum S. 11).",
     "Blatt 2: Hinweis «Beschreibung, keine Messlatte»"),
    ("L10", "<b>Berufskodex</b> kommt im Fachtext nicht vor (ZF-LP).", "Nicht auf den Blättern; falls "
     "gewünscht, " + L),
    ("L11", "<b>Abbildungen:</b> Abb. 1.10 (Lewin, Tausch; EuE S. 712) am Seitenbild nicht gesehen; Abb. 1.11 "
            "(EuE S. 713) gesehen und stimmig mit der ZF.",
     "Blatt 4: Abb. 1.10 nicht abgebildet, nur im Text genannt; vor dem Druck am Seitenbild ansehen"),
    ("L12", "<b>Aufgaben der vier Rollen in der Intervision</b> (Fallgeberin, Moderatorin, Beratende, "
            "Prozessbeobachterin): Careum S. 20 nennt nur die Namen, «etwa» als Beispiele. "
            "<i>Beim Bau neu gefunden, nicht im Abfolgeplan.</i>",
     "Blatt 7, Kasten 1: " + L),
    ("L13", "<b>«Teamphase»</b> (EuE S. 713, demokratischer Stil hänge von der Teamphase ab) ist Teil von L6 Kind "
            "(Zusammenarbeit mit der Leitung im engeren Sinn): <span class='verm'>Vermutung / Frage an David</span>, "
            "keine Lücke auf dem Lernendenblatt. Die ZF führt keine offene Fachtextlücke.",
     "Bis zu Davids Antwort steht nichts dazu auf Blatt 4"),
]
HLU = [("Nr", 12), ("Lücke und Grund", 170), ("Erscheint auf dem Blatt als", 97)]
seite("Lücken, Teil 1", "Planungsübersicht · fehlende Grundlagen, nie aus Modellwissen gefüllt",
      tab_generic(HLU, LUE[0:7], 10.8), 168)
seite("Lücken, Teil 2", "Planungsübersicht · fehlende Grundlagen, nie aus Modellwissen gefüllt",
      tab_generic(HLU, LUE[7:13], 10.4) + (
          "<div class='note gross' style='margin-top:3mm;'><div class='nh'>Nicht Gegenstand dieser Kette</div>"
          "Das Betriebs-Leistungsziel d1.1 «… gibt relevante Informationen nachvollziehbar im Team weiter und "
          "wendet dabei die Fachsprache an.» (K3, Bildungsplan, Lernort Betrieb; kein BFS-Ziel).</div>"
          "<div class='note gross' style='margin-top:3mm;'><div class='nh'>K-Stufen-Prüfung</div>"
          "Alle sechs Lernziele tragen dieselbe abgeleitete Stufe K2 (d1.1.1). Kein K4, kein K5, K6 nie, kein "
          "K1 nach K3. LZ 4 «Schlussfolgerungen ziehen» und LZ 6 «Fallbeschreibung erstellen, Intervision "
          "durchführen» lesen sich wie Anwendung, werden aber nicht als K3 eingetragen (kein Beleg); die "
          "Reihenfolge stimmt, weil LZ 4 nach den beschreibenden LZ 1 bis 3 steht und LZ 6 am Schluss. Schritt 5 "
          "trägt kein eigenes Lernziel und führt auf dem Blatt keine LZ-Nummer; seine Tiefe richtet sich nach "
          "dem höchsten Lernziel (K2: erkennen, einordnen, beschreiben). Blatt 6 trägt beide Operatoren von "
          "LZ 5.</div>"), 168)

# ======================================================== Offene Fragen, Hinweise zum Bau
OFF = (
    "<div class='note gross' style='margin-bottom:3mm;'><div class='nh'>Offene Fragen an David</div>"
    "<b>1. Reihenfolge von Abschnitt 3:</b> Einverstanden, dass «Zusammenarbeit mit Vorgesetzten» hinter die "
    "Rollen rückt? Das ändert die Lektionenfolge (2 + 2 + 1 + 3), nicht die Summe. Alternative: "
    "Ausgangsreihenfolge behalten.<br>"
    "<b>2. Quelle für den Ablauf der Intervision (L1), für L2, L3 und L12:</b> Haben Sie Schritte für den "
    "Ablauf, einen Aufbau der Fallbeschreibung, eine Regel zur Vertraulichkeit und Aufgaben der vier Rollen, "
    "die auf Blatt 7 stehen sollen? Bis dahin steht «ergänzen» bzw. «vor dem Start gemeinsam schriftlich "
    "festlegen».<br>"
    "<b>3. Zusammenarbeit mit der Leitung, Kind (L6):</b> Der Fachtext beschreibt Leitung und Führungsstile, "
    "aber nicht, wie Lernende als Teammitglied mit ihrer Leitung zusammenarbeiten. Soll dazu etwas auf Blatt "
    "4, und woher? Bis dahin steht nichts dazu.<br>"
    "<b>4. Formentscheid:</b> Kette oder Fächer? Bei einem Wechsel zum Fächer bleibt die Blattaufteilung bis "
    "auf die Pfeile gleich.<br>"
    "<b>5. Fassung des Ausbildungsprogramms BFS</b> (Widerspruch 7) und <b>HT-2-Zuordnung</b> (Widerspruch "
    "9): Entscheid über die LS-Notiz.</div>"
    "<div class='note gross' style='margin-bottom:3mm;'><div class='nh'>Abweichungen und Ergänzungen beim Bau "
    "(gegenüber dem Abfolgeplan)</div>"
    "<b>Zungen Blatt 3 bis 6:</b> Der Plan lässt Blatt 5 «von Blatt 4 (Fassung Kind)» tragen. Weil Kind und "
    "MmB je eine der beiden Fassungen überspringen, trägt Blatt 3 rechts «Kind auf Blatt 4, MmB auf Blatt 5», "
    "Blatt 4 rechts «weiter auf Blatt 6, Blatt 5 überspringen», Blatt 5 links «MmB: von Blatt 3, Blatt 4 "
    "überspringen», Blatt 6 links «von Blatt 4 (Kind) oder Blatt 5 (MmB)».<br>"
    "<b>Icon Schritt 7:</b> Der Plan nennt «Weiche» als siebtes Icon; das Weichen-Icon steht bei W1, Schritt 7 "
    "trägt das Icon «mediation» (drei Personen in der Runde).<br>"
    "<b>Neue Lücken:</b> L12 (Aufgaben der Intervisionsrollen) ist beim Bau aus dem "
    "Material aufgefallen und auf Blatt 7 als «ergänzen» sichtbar. L13 («Teamphase») ist Teil von L6 Kind "
    "(Vermutung / Frage an David), nichts auf Blatt 4.<br>"
    "<b>Teamgrösse:</b> auf den Blättern ohne Zahl (Widerspruch 1). In Schritt 2 fehlt deshalb «zwei bis acht "
    "Fachleute» aus Gellert und Nowak.<br>"
    "<b>K-Stufe:</b> Sie steht als «K2» im Kopf der Schrittkästen des Lernendensets; die Ableitung aus d1.1.1 und "
    "das Sternchen stehen nur hier.</div>"
    "<div class='note gross'><div class='nh'>Prüfstand und ungeprüft</div>"
    "<b>Geprüft:</b> ZF LS 2.11 (Davids Entscheid 22.10.2026), LS-Notiz (Lernziele am 24.09.2026 gegen den "
    "SLP). Am Seitenbild gesehen: EuE S. 713 (Abb. 1.11). Am Volltext (Textebene) gelesen: Careum S. 12, 13 "
    "und 20.<br><b>Ungeprüft:</b> alle übrigen Seitenangaben (aus der ZF übernommen); Abb. 1.10 (EuE S. 712); "
    "die Achsenlage des 2x2-Diagramms auf Blatt 4 (nach dem ZF-Wortlaut gezeichnet); die Wendungen der "
    "Ausgänge von W1; die Zusätze des Volltexts zu Careum S. 20 (Widerspruch 5); die "
    "Mindmap-Beschriftungen auf Blatt 6 (aus der Vergleichstabelle übernommen, als Muster gekennzeichnet).</div>"
)
seite("Offene Fragen, Abweichungen, Prüfstand", "Planungsübersicht · was Sie entscheiden oder prüfen müssen",
      OFF, 168)

if __name__ == "__main__":
    for i, q in enumerate(pages, 1):
        q.num, q.total = i, len(pages)
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("ls211_planung.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))

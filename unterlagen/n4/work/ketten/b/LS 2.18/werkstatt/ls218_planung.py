# -*- coding: utf-8 -*-
from kette_layout import Page, document, PAL
import kette_grafik as I

T = 9
pages = []

Page.BAND = ("<b>Rahmen um alles: Trauer ist eine natürliche, gesunde Fähigkeit.</b> "
             "Sie zeigt sich laut oder leise, und Trauernde brauchen Nähe, nicht besonders starke Fachpersonen.")
Page.FOOT_L = "LS 2.18 · Trennung und Verlust begleiten · HK c3"
Page.FOOT_R = "BFS Basel · FaBe EFZ"

CSS_X = """
.kachel { border:0.45mm solid var(--ln); border-radius:1.8mm; overflow:hidden; background:#fff; }
.kachel .kk { background:var(--ln); color:#fff; font-size:7pt; padding:.9mm 1.6mm;
              display:flex; justify-content:space-between; font-weight:700; letter-spacing:.2pt; }
.kachel .kh { font-size:9pt; font-weight:700; line-height:1.14; color:var(--dk); }
.kachel .kt { font-size:8pt; line-height:1.22; }
.rowlab { font-size:8.6pt; font-weight:700; color:#555; letter-spacing:.3pt; text-transform:uppercase; }
.wbar { border:0.8mm solid #1c1c1c; border-radius:1.8mm; background:#fff; padding:1.6mm 2.4mm;
        font-size:8.6pt; line-height:1.27; }
.wbar b { font-size:9.4pt; }
.tbl { font-size:var(--tf,8.2pt); }
.tbl th { padding:1.5mm 1.8mm; font-size:var(--tf,8.2pt); line-height:1.15; }
.tbl td { padding:1.5mm 1.8mm; line-height:1.24; font-size:var(--tf,8.2pt); }
.tbl td.c { text-align:center; font-weight:700; font-size:9.6pt; }
.tbl td.q { color:#444; }
.tbl .gap, .gap { font-weight:700; color:#8A5312; }
.note { border:0.45mm solid var(--ln); border-radius:1.8mm; background:var(--bg);
        padding:2.2mm 2.6mm; font-size:9.4pt; line-height:1.3; }
.note b { color:var(--dk); }
.note .nh { font-size:9.8pt; font-weight:700; color:var(--dk); margin-bottom:1.2mm; }
"""

ICO = {1: "frage", 2: "auge", 3: "treppe", 4: "herz", 5: "kreis", 6: "lupe", "W1": "weiche", "A1": "warnung"}

# ================================================= Blatt 1: Kachelkarte
p = Page("grau", "Die Kette auf einen Blick",
         "Planungsübersicht · LS 2.18 · fünf Schritte, eine Weiche, ein Abzweig, eine Klammer · Kind und MmB", 1, T,
         band=False)


def kachel(x, y, w, h, nr, lzt, head, txt, key, icon):
    ln, bg, dk = PAL[key]
    ic = I.ico(icon, 4.4, ln, 1.9)
    inner = (f'<div class="kk"><span>{nr}</span><span>{lzt}</span></div>'
             f'<div style="padding:1.6mm 1.8mm 0 1.8mm;display:flex;gap:1.6mm;align-items:flex-start;">'
             f'{ic}<div><div class="kh">{head}</div>'
             f'<div class="kt" style="padding-top:.6mm;">{txt}</div></div></div>')
    p.el("kachel", x, y, w, h, inner, key)


p.el("rowlab", 9, 15, 270, 5,
     "Schritte 1 bis 5 · Lernziel-Nummern Kind / MmB sind gleich · K2 ist abgeleitet (Leistungsziel c3.3.1)")
X = [9 + i * 55.6 for i in range(5)]
K1 = [("SCHRITT 1", "LZ 1 / 1 · K2", "Ereignis benennen", "Verlust, Trennung, schwere Krankheit; Übergangssituation", "a", 1),
      ("SCHRITT 2", "LZ 2 / 2 · K2", "Auswirkungen beschreiben", "Gefühle, Verhalten, Rolle; Kind und MmB je eigenes Material", "a", 2),
      ("SCHRITT 3", "LZ 3 / 3 · K2", "Todesverständnis unterscheiden", "nach Alter bzw. Beeinträchtigungsgrad; danach Weiche W1", "b", 3),
      ("SCHRITT 4", "LZ 4 / 4 · K2", "Begriff Trauer erklären", "drei Merkmale (Careum; MmB zusätzlich HEP)", "c", 4),
      ("SCHRITT 5", "LZ 5 / 5 · K2", "Verhalten Phasen zuordnen", "vier Phasen nach Kast, nicht linear", "c", 5)]
for x, (a, b, h, t, k, n) in zip(X, K1):
    kachel(x, 21, 47.6, 28, a, b, h, t, k, ICO[n])
for x in X[:-1]:
    p.line([(x + 48.0, 35), (x + 55.2, 35)])
p.el("wbar", 9, 55, 270, 14.2,
     "<b>Weiche W1 · nach Schritt 3</b> &nbsp; Welche Stufe passt am ehesten zu dieser Person? Schwache Weiche: Sie "
     "entscheidet nicht über einen anderen Lernweg, sondern darüber, welche Zeile der Tabelle für Schritt 4 und 5 "
     "gilt. Nur das Prinzip ist belegt (Careum HKB C, S. 104); Konsequenz je Ausgang: Vermutung.")

p.el("rowlab", 9, 76, 270, 5, "Abzweig, Klammer und die Form der Kette")
kachel(9, 81, 47.6, 28, "ABZWEIG A1", "von 2 und 4", "Trauer nicht beachtet", "zeigt sich im Verhalten (MmB); Schweigen und schnelles Ersetzen helfen nicht (Kind)", "e", ICO["A1"])
kachel(64.6, 81, 47.6, 28, "KLAMMER 6", "kein eigenes LZ", "Der Fall mit Leitfrage", "Kind: Kai; MmB: Herrmann Lau; K2-Aufgabe", "f", ICO[6])
p.el("note", 120, 76, 159, 38,
     '<div class="nh">Formentscheid: Kette, knapp</div>'
     "Belegt als Folge sind nur 1 zu 2 und 4 zu 5 (Careum HKB C, S. 101 bis 106: Ereignisse, Reaktionen, "
     "Todesverständnis; Careum ABK H, S. H89 zu S. H90: Trauer als Prozess, dann Phasen). Die Mitte 2, 3, 4 ist "
     "nicht zwingend eine Kette und wirkt eher wie ein Fächer; die Leitfrage MmB trägt Schritt 3 nicht. Gewählt "
     "ist die Kette, weil der Fall der Leitfrage die Schritte zu einem Weg ordnet. Wer den Fächer will, lässt "
     "Schritt 2, 3 und 4 als gleichrangige Äste am Fall stehen; die Texte der Kästen ändern sich nicht. "
     "Die Pfeile zwischen 2, 3 und 4 zeigen die Reihenfolge der Seite, keine Abhängigkeit.", "grau")
p.el("note", 9, 115, 103, 29.5,
     '<div class="nh">Rückbezüge (auf den Lernendenblättern als Klartext)</div>'
     "<b>5 zu 2:</b> Verhalten aus Schritt 2 nach Phasen sortieren (Vermutung). <b>4 zu 1:</b> Ereignisse "
     "sind Anlässe für Trauer (Careum ABK H, S. H89). <b>3 zu 2:</b> Die Stufe sagt nicht alles, Erfahrung und "
     "Umfeld zählen (Careum HKB C, S. 104, S. 106 bis 107). Belege im Detail: Blatt 5 dieses Sets.", "grau")
p.el("note", 120, 120, 159, 21,
     '<div class="nh">Lektionen (SLP, LS-Notiz)</div>'
     "<b>Kind 4, MmB 8.</b> Vorschläge der Planungsübersicht, nicht verbindlich und nicht gegen den "
     "Stundenplan geprüft: siehe Blatt 6.", "grau")
p.el("note", 9, 151, 270, 15,
     "<b>Nicht am Seitenbild geprüft:</b> Alle Seitenangaben stammen aus den Absätzen der Fachlichen Zusammenfassung "
     "(Careum und HEP sind Bildscans). Vor dem Druck am Seitenbild prüfen. Careum ist schweizerisch; Kinderpflege, "
     "EuE Band 2 und HEP Band 2 sind deutsche Lehrmittel.", "grau")
pages.append(p)

# ================================================= Tabellen
LZ = {
 1: "… besondere Ereignisse in einem Lebenslauf wie Verlust, Trennung und schwere Krankheit beispielhaft beschreiben.",
 2: "… die Auswirkungen von besonderen Ereignissen Verlust, Trennung und schweren Krankheiten für die betreuten Personen beschreiben.",
 3: "… das Verständnis von Tod je nach Alter bzw. Beeinträchtigungsgrad unterscheiden.",
 4: "… anhand von drei Merkmalen den Begriff der Trauer erklären.",
 5: "… das Verhalten von betroffenen Personen im Trauerprozess den Trauerphasen (n. V. Kast) zuordnen.",
}
MM = {
 1: "1, wortgleich",
 2: "… die Auswirkungen von besonderen Ereignissen Verlust, Trennung und schweren Krankheiten für die Klientinnen beschreiben oder erkennen.",
 3: "3, wortgleich",
 4: "4, wortgleich",
 5: "… das Verhalten von betroffenen Personen in herausfordernden Situationen, den Trauerphasen nach Verena Kast zuordnen.",
}

STEPS = [
 ("1", "1", LZ[1], MM[1], "K2 (abgeleitet)",
  "Drei Auslöser nach Careum HKB C (chronische Krankheit oder Beeinträchtigung, Trennung oder Scheidung, Tod); "
  "Übergangssituation: eine Beziehung geht zu Ende, etwas Neues beginnt. <b>Kind:</b> Lebenssituationen von "
  "Kindern (Kinderpflege, Zahlen deutsch). <b>MmB:</b> Abschiede im ganzen Lebenslauf (HEP).",
  "Careum HKB C, S. 101; Careum ABK H, S. H88 bis H89; Kinderpflege, S. 439 bis 440; EuE Band 2, S. 518; HEP Band 2, S. 110 bis 111",
  "Das Ereignis ist benannt (Verlust, Trennung oder schwere Krankheit), und es ist klar, was für die Person zu Ende "
  "geht und was neu beginnt. Mit diesem Fall wird weitergearbeitet.", "a"),
 ("2", "2", LZ[2], MM[2], "K2 (abgeleitet)",
  "Praxisbeispiele und Rollenveränderung in der Familie (Careum HKB C). <b>Kind:</b> Trennung als Krise, «zwei "
  "Welten», Charta für trauernde Kinder (zehn Punkte), vier Gesprächsregeln, Fall Kai. <b>MmB:</b> Lebenstrauer, "
  "Verhaltensauffälligkeit als unbeachtete Trauer, Fälle Heinisch und Herrmann Lau, emotionale Kompetenz; sechs "
  "Unterstützungselemente zu den vier Traueraufgaben nach Worden.",
  "Careum HKB C, S. 101 bis 104; Careum ABK H, S. H92 bis H94 (Kind), S. H95 bis H97 (MmB); Kinderpflege, S. 440; "
  "EuE Band 2, S. 518 bis 519; HEP Band 2, S. 117 bis 120",
  "Aufgeschrieben ist, was sich bei der Person verändert hat: Gefühle, Verhalten, Rolle im Umfeld. Noch ohne "
  "Deutung; die Liste wird in Schritt 3 und 5 wieder gebraucht.", "a"),
 ("3", "3", LZ[3], MM[3], "K2 (abgeleitet)",
  "Todesverständnis hängt von Alter und Entwicklungsstand ab; Tab. 27 (Bosch 2012, zitiert nach Careum HKB C). "
  "<b>Kind:</b> drei Altersstufen (Kinderpflege), Tab. 9.16 Sterblichkeitswissen (EuE). <b>MmB:</b> Todesbewusstsein "
  "nach Beeinträchtigungsgrad (schwerste, mittelgradige, leichte).",
  "Careum HKB C, S. 104, S. 105 bis 106 (Tab. 27), S. 106 bis 107; Kinderpflege, S. 441; EuE Band 2, S. 519 "
  "(Tab. 9.16); Careum ABK H, S. H95",
  "Es gibt eine begründete Annahme, was die Person vom Tod verstehen kann, als Frage und nicht als Urteil: Die "
  "Tabelle zeigt, wie es sein kann, nicht wie es bei dieser Person ist.", "b"),
 ("W1", "aus 3", "Weiche, kein eigenes Lernziel", "Weiche, kein eigenes Lernziel", "keine eigene",
  "Weiche: Stufe wählen (Frage: Welche Stufe passt am ehesten zu dieser Person?). Ausgänge siehe Blatt 6.",
  "Prinzip: Careum HKB C, S. 104 (Fachperson richtet sich am Verständnis aus). Wie man die Stufe bei einer "
  "einzelnen Person feststellt: <span class='gap'>nicht belegt, ergänzen</span>",
  "Es ist klar, welche Zeile der Tabelle als Ausgangspunkt dient und was daran offen bleibt.", "b"),
 ("4", "4", LZ[4], MM[4], "K2 (abgeleitet)",
  "Trauer in drei Merkmalen: Erfahrung, persönliches Gefühl, Fähigkeit (Careum ABK H). <b>MmB zusätzlich:</b> drei "
  "andere Merkmale aus HEP (betrifft nicht nur das Sterben, ermöglicht Reifeprozesse, ist etwas Fliessendes). "
  "Trauer kann unterdrückt werden und ist trotzdem da.",
  "Careum ABK H, S. H89; HEP Band 2, S. 110 bis 112",
  "Trauer ist in drei Merkmalen erklärt, und es ist klar, dass sie auch da ist, wenn jemand nicht traurig wirkt.", "c"),
 ("5", "5", LZ[5], MM[5], "K2 (abgeleitet)",
  "Vier Trauerphasen nach Verena Kast: Nicht-wahrhaben-Wollen, aufbrechende Emotionen, Suchen und Sich-Trennen, "
  "neuer Selbst- und Weltbezug. Phasen nicht linear, Rückfall in frühere Phasen möglich. HEP bestätigt das Modell "
  "auch für Menschen mit geistiger Behinderung.",
  "Careum ABK H, S. H90 bis H91 (Spanne, kein Seitenbeleg je Phase); HEP Band 2, S. 113",
  "Ein beobachtetes Verhalten ist einer Phase zugeordnet, und was nicht passt, ist aufgeschrieben. Eine Phase "
  "beschreibt das Verhalten, sie ist kein Urteil über die Person.", "c"),
 ("A1", "Abzweig von 2 und 4", "Abzweig, kein eigenes Lernziel", "Abzweig, kein eigenes Lernziel", "keine eigene",
  "Unbeachtete Trauer zeigt sich im Verhalten (MmB); Schweigen und schnelles Ersetzen helfen nicht (Kind).",
  "<b>MmB:</b> HEP Band 2, S. 118. <b>Kind:</b> EuE Band 2, S. 518 (Schweigen als Team-Entscheid, keine Lösung) und "
  "S. 518 bis 519 (Hamster oder Kuscheltier schnell ersetzen), deutsches Lehrmittel. Careum ABK H, S. H94 trägt hier "
  "nichts: Dort stehen die vier Gesprächsregeln (gehören zu Schritt 2).",
  "Wenn niemand hinsieht, wird die Trauer nicht kleiner, sie zeigt sich anders. Das gilt in Schritt 2 und in Schritt 4.", "e"),
 ("6", "Klammer", "Kein eigenes Lernziel, kein K4: Planungsvorschlag der Lehrperson", "wie Kind", "K2 gehalten",
  "Leitfrage zum Fall, am Anfang spontan und am Ende mit Fachbegriffen beantwortet. <b>Kind:</b> Kai (4;9), die "
  "Leitfrage fragt auch nach der Todesvorstellung. <b>MmB:</b> Herrmann Lau, die Leitfrage fragt nur nach Ereignis, "
  "Erkennen und Trauer, ohne Schritt 3.",
  "Planungsübersicht und Zusammenfassung (Lehrpersonen-Ebene, «Auswerten»): Planungsvorschlag, kein Fachtext. "
  "Fall: Kinderpflege, S. 440; HEP Band 2, S. 118 bis 119 (beide deutsche Lehrmittel)",
  "Dieselbe Frage ist am Anfang und am Ende beantwortet, und es ist festgehalten, was neu ist und was geblieben ist.", "f"),
]

COLS = [("Schritt", 12), ("Lernziel Kind (Nr., Wortlaut «Ich kann …»)", 43), ("Lernziel MmB (Nr., Wortlaut, wo verschieden)", 38),
        ("K-Stufe", 13), ("Modell, Konzept", 52), ("Beleg (Quelle, Seite; nicht am Seitenbild geprüft)", 50),
        ("Übergabe an den nächsten Schritt", 62)]


def th(cols):
    return "<tr>" + "".join(f'<th style="width:{w}mm;">{t}</th>' for t, w in cols) + "</tr>"


def tabelle_schritte(rows):
    out = ['<table class="tbl">', th(COLS)]
    for nr, lzn, k, m, ks, modell, beleg, ueb, key in rows:
        ln = PAL[key][0]
        out.append(f'<tr><td class="c" style="color:{ln};">{nr}</td><td><b>{lzn if lzn not in ("aus 3",) else ""}</b> {k}</td>'
                   f'<td>{m}</td><td class="c">{ks}</td><td>{modell}</td>'
                   f'<td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)


def tabelle_schritte2(rows):
    # Spalte Lernziel Kind beginnt mit der LZ-Nummer
    out = ['<table class="tbl">', th(COLS)]
    for nr, lzn, k, m, ks, modell, beleg, ueb, key in rows:
        ln = PAL[key][0]
        nrk = f"<b>{lzn}.</b> " if lzn.isdigit() else ""
        out.append(f'<tr><td class="c" style="color:{ln};">{nr}</td><td>{nrk}{k}</td>'
                   f'<td>{m}</td><td class="c">{ks}</td><td>{modell}</td>'
                   f'<td class="q">{beleg}</td><td>{ueb}</td></tr>')
    out.append("</table>")
    return "".join(out)


TH_H = {}   # Hoehen je Tabellenblatt, nach messen.py gesetzt


def tabblatt(num, title, sub, html, h, tf="9.4pt"):
    p = Page("grau", title, sub, num, T, band=False)
    p.raw(9, 16, 270, h, f'<div style="--tf:{tf};">{html}</div>')
    return p


# Blatt 2 bis 4: Schritte
pages.append(tabblatt(2, "Schritt für Schritt, Teil 1",
                      "Planungsübersicht · Schritte 1 und 2 mit Lernziel Kind und MmB", tabelle_schritte2(STEPS[0:2]), 121.5))
pages.append(tabblatt(3, "Schritt für Schritt, Teil 2",
                      "Planungsübersicht · Schritt 3, Weiche W1 und Schritt 4", tabelle_schritte2(STEPS[2:5]), 120.5))
pages.append(tabblatt(4, "Schritt für Schritt, Teil 3",
                      "Planungsübersicht · Schritt 5, Abzweig A1 und Klammer 6", tabelle_schritte2(STEPS[5:8]), 137))

# ================================================= Verbindungen
VERB = [
 ("LZ 1 zu LZ 2", "Kette",
  "Careum HKB C, S. 101 (drei Ereignisse), S. 101 bis 104 (Wirkung je Ereignis); Careum ABK H, S. H89 (Übergangssituation)",
  "Sie wissen, welches Ereignis vorliegt und was zu Ende geht; jetzt beschreiben Sie, was das für die Person bedeutet."),
 ("LZ 2 zu LZ 3", "Kette, Abhängigkeit <b>Vermutung</b> (Sachfolge im Lehrmittel)",
  "Sachfolge: Kinderpflege S. 440 (Fall Kai: Endgültigkeit schwer zu begreifen) zu S. 441 (drei Altersstufen); das ist nur die "
  "Reihenfolge im Buch. Dass LZ 3 ohne die Liste aus LZ 2 bearbeitbar ist, spricht gegen eine zwingende Kette. Careum HKB C, "
  "S. 104 (Reaktion und Trauer hängen von Alter und Entwicklungsstand ab) belegt die Richtung 3 erklärt 2, siehe Rückbezug LZ 3 zu LZ 2.",
  "Sie haben Reaktionen beschrieben und fragen nun, was die Person vom Tod versteht."),
 ("LZ 3 zu LZ 4 (über W1)", "Weiche (Prinzip belegt), danach Kette als <b>Vermutung</b>",
  "Weiche: Careum HKB C, S. 104 (die Fachperson richtet sich am Verständnis aus). Zum Begriff Trauer (LZ 4) sagt das Material "
  "nichts; LZ 4 ist auch ohne LZ 3 bearbeitbar (Careum ABK H, S. H89).",
  "Sie haben die Stufe als Frage gesetzt; jetzt klären Sie, was Trauer ist und wie unterschiedlich sie sich zeigt."),
 ("LZ 4 zu LZ 5", "Kette",
  "Careum ABK H, S. H89 (Trauern als Verarbeitungsprozess), S. H90 bis H91 (Phasen als Modell dieses Prozesses)",
  "Sie wissen, dass Trauer ein Prozess ist; jetzt ordnen Sie Verhalten den Phasen in diesem Prozess zu."),
 ("LZ 5 zu LZ 2", "Rückbezug, <b>Vermutung</b>",
  "Aus dem Wortlaut von LZ 5 («Verhalten von betroffenen Personen») und der Handlungslogik; gestützt durch Careum ABK H, "
  "S. H92 bis H93 (Kinder lustig oder zurückgezogen) und S. H90 bis H91 (lachen, dann weinen). Zusätzliche Stütze, "
  "Planungsvorschlag und kein Fachtext: Lehrperson MmB («Ein Verhalten ordnest du erst einer Phase zu, wenn du es zuerst "
  "beschrieben hast»). Kein Lehrmittelsatz verbindet beide ausdrücklich.",
  "Das Verhalten, das Sie in Schritt 2 nur aufgeschrieben haben, sortieren Sie jetzt nach Phasen."),
 ("LZ 4 zu LZ 1", "Rückbezug",
  "Careum ABK H, S. H89 (Übergangssituation löst Abschied und Trauer aus); <b>MmB:</b> HEP Band 2, S. 110 bis 112 (jeder "
  "Abschied ist mit Trauer verbunden)",
  "Die Ereignisse aus Schritt 1 sind Anlässe für Trauer, auch ein verlorenes Lieblingsspielzeug oder der Wegzug der besten Freundin."),
 ("LZ 3 zu LZ 2", "Rückbezug (MmB, teils Kind)",
  "Careum HKB C, S. 104; Careum HKB C, S. 106 bis 107 (Lebenserfahrung, Biografie und Netz beeinflussen die Art des Trauerns; "
  "emotionale Kompetenz wichtiger als der kognitive Entwicklungsstand); HEP Band 2, S. 119 bis 120 (Wohngruppe, Trauerlieder)",
  "Die Stufe sagt nicht alles: Wie jemand mit Trauer umgeht, hängt auch von Erfahrung und Umfeld ab."),
 ("LZ 2 zu LZ 4 und LZ 2 (A1)", "Abzweig",
  "HEP Band 2, S. 118; EuE Band 2, S. 518 bis 519; Careum ABK H, S. H89 (Trauer ist trotzdem da)",
  "Wo niemand hinsieht, zeigt sich Trauer im Verhalten statt in Worten."),
 ("Fall (Leitfrage) zu LZ 1 bis 5", "Klammer",
  "Planungsübersicht, «Leitfrage für die ganze Lernsituation» (Vorschlag der Lehrperson, nicht Fachtext); Zusammenfassung: beide "
  "Fachrichtungen beantworten die Frage am Anfang spontan und am Ende mit Fachbegriffen. «Rückschau auf die Leitfrage» steht nur "
  "im Lektionsvorschlag Kind.",
  "Sie beantworten die Frage vom Anfang nochmals mit allen Begriffen."),
]
VC = [("Ziel A zu Ziel B", 30), ("Typ", 34), ("Beleg (Quelle + Seite) oder Vermutung", 126), ("Übergabesatz", 80)]


def tabelle_verb(rows):
    out = ['<table class="tbl">', th(VC)]
    for a, t, b, u in rows:
        out.append(f'<tr><td><b>{a}</b></td><td>{t}</td><td class="q">{b}</td><td>{u}</td></tr>')
    out.append("</table>")
    return "".join(out)


pages.append(tabblatt(5, "Verbindungen", "Typ jeder Verbindung und ihr Beleg · Vermutungen sind benannt · Rückbezüge, Abzweig, Klammer",
                      tabelle_verb(VERB), 145.5, "8.8pt"))

# ================================================= Weichen und Lektionen
p = Page("grau", "Weichen und Lektionen", "Weiche W1 mit ihren Ausgängen · Lektionen Kind 4 und MmB 8 (Vorschläge)", 6, T, band=False)
WH = [("Ausgang", 62), ("Konsequenz", 126), ("Beleg", 82)]
W_ROWS = [
 ("<b>Kind:</b> bis 3 Jahre, ab 3 Jahren, ab etwa 6 Jahren",
  "Was das Kind vom Tod versteht und wie es trauert, unterscheidet sich (bis 3 Jahre keine Vorstellung von Trennung und Tod; "
  "ab 3 Jahren Tod als vorübergehend, Verlustängste, Verhaltensauffälligkeiten; ab etwa 6 Jahren trauern Kinder ähnlich wie "
  "Erwachsene); Erklärung und Begleitung richten sich danach.",
  "Kinderpflege, S. 441 (deutsches Lehrmittel); Careum HKB C, S. 104"),
 ("<b>Kind (andere Einteilung):</b> zwischen 3 und 5 Jahren, zwischen 6 und 9 Jahren",
  "Wie oben, anders geschnitten (Widerspruch 1). Beispiele: Schuldgefühle (3 bis 5 Jahre), sachliches Interesse an makabren "
  "Details (6 bis 9 Jahre).",
  "EuE Band 2, S. 519 (Tab. 9.16); Schuldgefühle und «eher sachlich» auch in Tab. 27, Careum HKB C, S. 105 bis 106"),
 ("<b>MmB:</b> schwerste, mittelgradige, leichte kognitive Beeinträchtigung",
  "Todesbewusstsein nicht vorhanden, eingeschränkt oder objektiv; Trauerreaktionen leichter Beeinträchtigung entsprechen im "
  "Allgemeinen der «Norm».",
  "Careum ABK H, S. H95"),
 ("<b>Beide (Tabelle nach Entwicklungsalter):</b> 0 bis 3, 3 bis 5,5, 5,5 bis 8, 8 bis 12, Jugendliche und Erwachsene",
  "Tab. 27 verbindet Entwicklungsalter und Beeinträchtigungsgrad.",
  "Careum HKB C, S. 105 bis 106"),
]
html = ['<table class="tbl">', th(WH)]
for a, b, c in W_ROWS:
    html.append(f'<tr><td>{a}</td><td>{b}</td><td class="q">{c}</td></tr>')
html.append("</table>")
p.raw(9, 16, 270, 66.5, '<div style="--tf:9.4pt;">' + "".join(html) + "</div>")
p.el("note", 9, 88, 270, 25,
     '<div class="nh">Grenze der Weiche W1 und keine weitere Weiche</div>'
     "Wie man die Stufe bei einer einzelnen Person feststellt, führt das Material nicht aus "
     "(<span class='gap'>Lücke, ergänzen</span>). Ein erwachsener Mensch mit kognitiver Beeinträchtigung trauert nicht zwingend gleich "
     "wie ein Kind auf demselben Entwicklungsstand (Careum HKB C, S. 106 bis 107). Die Weiche ist deshalb als Frage zu stellen, nicht als "
     "Zuordnung der Person. Beleg teilweise, Konsequenz je Ausgang: Vermutung. Keine weitere Weiche: Das Material kennt keine Stelle, an der "
     "ein Ergebnis zwischen verschiedenen Fortsetzungen entscheidet; die Fachrichtung ist gesetzt und keine Weiche.", "grau")
p.el("note", 9, 118, 133, 36,
     '<div class="nh">Lektionen Kind: 4</div>'
     "Quelle: LS-Notiz, Feld <i>lektionen_kind</i>. Vorschlag der Planungsübersicht, ausdrücklich nicht verbindlich und nicht gegen den "
     "Stundenplan geprüft: <b>Lektion 1</b> für Lernziel 1 und 2, <b>Lektion 2</b> für Lernziel 3, <b>Lektion 3</b> für Lernziel 4, "
     "<b>Lektion 4</b> für Lernziel 5 mit der Rückschau auf die Leitfrage (Fall Kai). Einstiegsbeispiel zu Lernziel 1 (Planungsübersicht): "
     "«Kleine Kinder merken wenig, wenn man ihnen nichts erzählt» (Vier-Ecken).", "a")
p.el("note", 146, 118, 133, 36,
     '<div class="nh">Lektionen MmB: 8</div>'
     "Quelle: LS-Notiz, Feld <i>lektionen_mmb</i>. Vorschlag der Planungsübersicht, ausdrücklich nicht verbindlich und nicht gegen den "
     "Stundenplan geprüft: vier Blöcke zu zwei Lektionen. <b>Block 1</b> (Lektion 1 und 2) mit Lernziel 1, <b>Block 2</b> (Lektion 3 und 4) "
     "mit Lernziel 2, <b>Block 3</b> (Lektion 5 und 6) mit Lernziel 3, <b>Block 4</b> (Lektion 7 und 8) mit Lernziel 4 und 5. Einstiegsbeispiel "
     "zum Fall Herrmann Lau (Zusammenfassung, «Worum es geht»): «Wer wenig spricht, versteht den Verlust nicht» (Vier-Ecken).", "b")
pages.append(p)

# ================================================= Widersprüche
WID = [
 ("1", "<b>Altersstufen des Todesverständnisses</b> (zwischen Lehrmitteln). Kinderpflege bis 3, ab 3, ab etwa 6 Jahren (S. 441); "
       "EuE zwischen 3 und 5 und zwischen 6 und 9 Jahren (S. 519); Careum HKB C nach Entwicklungsalter 0 bis 3, 3 bis 5,5, 5,5 bis 8, "
       "8 bis 12 mit Beeinträchtigungsgrad und IQ (S. 105 bis 106). Spannung bei der Endgültigkeit: Careum 5,5 bis 8 Jahre «noch nicht ganz "
       "nachvollziehen», EuE 6 bis 9 Jahre «unumkehrbar», Kinderpflege ab etwa 6 «trauern bereits ähnlich wie Erwachsene».",
  "Quelle auf der Tabelle nennen; nie zwei Tabellen mischen; Satz «Die Quellen teilen die Alter nicht gleich ein»."),
 ("2", "<b>«Drei Merkmale» der Trauer</b> (zwischen Kind- und MmB-Quellen). Careum ABK H: Erfahrung, persönliches Gefühl, Fähigkeit "
       "(S. H89). HEP Band 2: nicht nur Sterben, Reifeprozesse, Fliessendes (S. 110 bis 112). Das Lernziel sagt «drei Merkmale», ohne zu "
       "sagen, welche; für MmB führt die Zusammenfassung beide Stellen als Quelle.",
  "Lernendenblatt 4 zeigt beide Dreiergruppen, getrennt beschriftet; Kind arbeitet mit Careum. Entscheid David offen (Frage 2)."),
 ("3", "<b>Krankheitsbegriff.</b> Careum ABK H «schwere Krankheit» (S. H88), HEP «schwere Erkrankung» (S. 111), Careum HKB C «chronische "
       "Krankheit oder Beeinträchtigung» (S. 101). Der Fachtext setzt sie nicht ausdrücklich gleich.",
  "Lernendenblätter bleiben beim Lernzielwort «schwere Krankheit», nennt HKB C als eigene Formulierung."),
 ("4", "<b>Ereignislisten nicht deckungsgleich.</b> Das Lernziel nennt Verlust, Trennung, schwere Krankheit; Careum HKB C chronische "
       "Krankheit, Trennung oder Scheidung, Tod. «Verlust» ist weiter gefasst (auch Gegenstand, Haustier: Careum ABK H, S. H89, S. H92).",
  "«Verlust» als Oberbegriff mit Beispielen, Tod als ein Fall davon (Zuordnung: Vermutung)."),
 ("5", "<b>Phase und Stufe, zwei Modelle.</b> Careum ABK H nennt die Kast-Abschnitte «Phasen» und spricht im selben Absatz von der «nächsten "
       "Stufe» (S. H90 bis H91); Kinderpflege unterscheidet «drei Altersstufen» (S. 441). Zusätzlich die vier Traueraufgaben nach Worden: "
       "Careum ABK H, S. H91 und S. H95 bis H97; EuE Band 2, S. 521 (deutsch). HEP: laut Zusammenfassung, ohne Seitenbeleg.",
  "Lernendenblätter: Kast = Phasen, Todesverständnis = Stufen (Planentscheid; die Lehrmittel selbst sind uneinheitlich); Worden bleibt Unterstützungsraster in Schritt 2 (MmB)."),
 ("6", "<b>Kind und MmB im Wortlaut.</b> LZ 2 Kind «betreute Personen» gegen MmB «Klientinnen … beschreiben oder erkennen». LZ 5 Kind «im "
       "Trauerprozess» gegen MmB «in herausfordernden Situationen»: Das MmB-Ziel spricht nicht ausdrücklich von Trauer, die Quelle (HEP S. 113) "
       "aber vom Kast-Modell der Trauer.",
  "Wortlaut je Fachrichtung auf dem Blatt; Lesart «herausfordernde Situation = Verlust» ist Vermutung (Frage 3)."),
 ("7", "<b>«Beeinträchtigungsgrad» im Kind-Lernziel 3.</b> Die Kind-Quellen (Kinderpflege, EuE) behandeln nur das Alter; zum "
       "Beeinträchtigungsgrad steht für Kind nur Tab. 27 (Careum HKB C). Careum ABK H, S. H95 steht nur in der MmB-Quellenspalte.",
  "Auf Lernendenblatt 3 vermerkt: Kind, zum Beeinträchtigungsgrad nur Tab. 27."),
 ("8", "<b>Quellenzuordnung in der LS-Notiz.</b> Careum ABK H und das Merkblatt «Trauerphasen nach Verena Kast (BFS-Skript)», S. 1, stehen in "
       "«Literatur laut SLP» (Careum ABK H Kind S. 89 bis 94, MmB S. 89 bis 91 und 95 bis 97; Merkblatt Kind, Z. 81) und zugleich in «Befunde» als "
       "keinem SLP-Eintrag zugeordnet (Z. 135). EuE Band 2 steht nur in «Befunde», die Zusammenfassung nutzt es trotzdem. Westermann S. 98 bis "
       "101: Zusammenfassung «fehlt», Dateisystem «vorhanden».",
  "Nicht geglättet; Nachführung im Tresor ist nicht Sache dieses Auftrags (Frage 5). Merkblatt und Westermann nicht geöffnet."),
 ("9", "<b>Deckblätter.</b> Careum ABK H und HKB C nennen «LS 2.10» statt LS 2.18 (Zusammenfassung, Quellenverzeichnis); Inhalt und Dateiname "
       "stimmen mit LS 2.18 überein.",
  "Hinweis, keine Korrektur nötig."),
 ("10", "<b>Deutsche gegen Schweizer Lehrmittel.</b> Fälle (Kai, Heinisch, Herrmann Lau), Zahlen und Rechtsverweis stammen aus deutschen "
        "Lehrmitteln; Schweizer Bezug nennen die Quellen nicht.",
  "Fälle als «aus einem deutschen Lehrmittel» kennzeichnen; Zahlen und Recht nicht zeigen."),
]
WC = [("Nr", 9), ("Widerspruch im Material (benannt, nicht geglättet)", 181), ("Umgang auf den Blättern", 80)]


def tabelle_wid(rows):
    out = ['<table class="tbl">', th(WC)]
    for n, a, b in rows:
        out.append(f'<tr><td class="c">{n}</td><td>{a}</td><td>{b}</td></tr>')
    out.append("</table>")
    return "".join(out)


pages.append(tabblatt(7, "Widersprüche im Material", "Nr. 1 bis 10 · benannt, nicht geglättet", tabelle_wid(WID), 144.5, "8.8pt"))

# ================================================= Lücken, Offene Fragen
LUE = [
 ("Westermann S. 98 bis 101 (Datei laut Zusammenfassung nicht vorhanden, laut Dateisystem vorhanden, nicht gelesen)",
  "<span class='gap'>ergänzen:</span> Kind-Seiten stützen sich auf Kinderpflege S. 439 bis 441. Westermann S. 98 bis 101: ergänzen."),
 ("Schweizer Zahlen zu Tod, Trauer, Hospiz", "<span class='gap'>ergänzen:</span> keine Zahlen auf den Blättern; nur deutsche Zahlen im Material."),
 ("Schweizer Entsprechung zum deutschen Recht (Kinderpflege S. 440)", "<span class='gap'>ergänzen:</span> nicht abgebildet; deutsches Recht, Schweizer Stelle ergänzen."),
 ("Berufskodex: Die Lehrpersonen-Ebene hält in jedem Abschnitt fest, dass der Fachtext ihn nicht wiedergibt", "<span class='gap'>ergänzen:</span> keine Aussage dazu auf den Blättern."),
 ("Woran man Trauer bei einer einzelnen Person erkennt (Kind, lachend; MmB, wenig Sprache)", "<span class='gap'>ergänzen:</span> Lernendenblatt 4 nennt die Beobachtung, nicht ein Erkennungszeichen."),
 ("Wie man die Stufe einer einzelnen Person feststellt", "<span class='gap'>ergänzen:</span> Weiche W1 trägt den Vermerk «Frage, keine Diagnose»."),
 ("Wie man Menschen mit nicht verstandenem Tod einen Todesfall mitteilt (MmB)", "<span class='gap'>ergänzen:</span> nur als offene Frage in diesem Set."),
 ("Ob die Kast-Phasen bei Kindern und bei Menschen mit wenig Sprache gleich aussehen; die vier Beschreibungen stehen im Material ohne eigenen Seitenbeleg (nur Spanne S. H90 bis H91)",
  "<span class='gap'>ergänzen:</span> Lernendenblatt 5 nennt die Spanne und den Vermerk «für Trauernde allgemein»."),
 ("Zuordnung von «mittelgradig» (ABK H S. H95) zu einer Zeile der Tab. 27; Tab. 27 stammt von Bosch (2012) und wird nur nach Careum zitiert",
  "<span class='gap'>ergänzen:</span> Lernendenblatt 3 setzt die beiden Zugänge nebeneinander, nicht gleich."),
 ("Merkblatt «Trauerphasen nach Verena Kast (BFS-Skript)», S. 1: SLP-Literatur Kind, von der Zusammenfassung nicht genutzt, nicht geöffnet; in der LS-Notiz widersprüchlich zugeordnet",
  "<span class='gap'>ergänzen</span> bzw. zur Sichtung: Merkblatt Kast: nicht gesichtet. Schritt 5 stützt sich nur auf Careum ABK H und HEP."),
 ("HEP Band 2, S. 121 bis 123: nicht ausgewertet (trägt kein Lernziel dieser LS)", "nicht ausgewertet."),
 ("Kein Seitenbeleg am Original geprüft (Careum und HEP sind Bildscans); Tabellenwerte (IQ, Altersgrenzen) stammen aus der Textfassung der Zusammenfassung",
  "Vor dem Druck am Seitenbild prüfen."),
]
LC = [("Lücke", 150), ("Wie sie erscheint", 120)]
out = ['<table class="tbl">', th(LC)]
for a, b in LUE:
    out.append(f"<tr><td>{a}</td><td>{b}</td></tr>")
out.append("</table>")
pages.append(tabblatt(8, "Lücken", "Was nicht belegt ist · aus «Was nicht belegt ist» der Zusammenfassung und aus dem Abfolgeplan", "".join(out), 117.5))

p = Page("grau", "K-Stufen-Prüfung und offene Fragen", "Kalibrierung der Reihenfolge · Fragen an David", 9, T, band=False)
KS = [
 ("K4 in der Mitte", "Nein. Das Bildungsplanziel Betrieb c3.3 (K4, LS-Notiz, Zuordnung zur LS nicht geprüft) ist kein BFS-Ziel.",
  "Nicht als Ziel oder Klammer verwenden; nur als Hinweis."),
 ("K1 nach K3, K3 ohne K2-Grundlage", "Nein, kein K1 und kein K3.", "keiner nötig"),
 ("Schritt 5 und Klammer 6 wirken anspruchsvoller als K2", "Möglich. Die Zusammenfassung hält fest: Kind «beim Beschreiben und Einordnen», MmB «beim Beschreiben und Erkennen».",
  "Aufgaben mit Operatoren der K2-Stufe (beschreiben, einordnen, zuordnen), nie beurteilen oder analysieren. K6 nie."),
 ("«zuordnen» (LZ 5) und «erklären» (LZ 4) liegen nahe an Anwenden", "Gedruckte Stufe gilt (K2 über c3.3.1); keine eigene Schätzung.",
  "Auf den Lernendenblättern K2 im Kastenkopf, ohne das Wort «K-Stufe»; hier «K2 (abgeleitet)»."),
]
KC = [("Warnsignal", 62), ("Befund", 118), ("Umgang", 90)]
out = ['<table class="tbl">', th(KC)]
for a, b, c in KS:
    out.append(f"<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>")
out.append("</table>")
p.raw(9, 16, 270, 50.5, '<div style="--tf:9.4pt;">' + "".join(out) + "</div>")
p.el("note", 9, 71, 270, 23,
     '<div class="nh">Alle fünf Lernziele je Fachrichtung tragen K2, abgeleitet</div>'
     "K2 ist abgeleitet vom Leistungsziel c3.3.1 (K2, SLP) und steht so in der Zusammenfassung («Lernziele und wo sie stehen») und in der "
     "Planungsübersicht («höchste K-Stufe K2»). Die «Ich kann …»-Ziele tragen im SLP selbst keine K-Stufe. Die Reihenfolge lässt sich deshalb "
     "nicht an den K-Stufen kalibrieren; sie hängt an Handlungslogik und Belegen. Die Klammer 6 hat kein eigenes Lernziel und kein K4, sie ist "
     "ein Planungsvorschlag der Lehrperson.", "grau")
p.el("note", 9, 99, 270, 41,
     '<div class="nh">Offene Fragen an David</div>'
     "<b>1. Westermann S. 98 bis 101:</b> Die Zusammenfassung sagt, die Datei fehle; sie liegt aber im Fachtext-Ordner. Lesen und die Lücke "
     "schliessen (dann ändert sich die Grundlage von Schritt 1 bis 3 für Kind), oder bleibt Kinderpflege S. 439 bis 441 die Ersatzquelle?<br>"
     "<b>2. MmB Lernziel 4:</b> Welche drei Merkmale: nur Careum, nur HEP oder beide Gruppen nebeneinander (so vorgeschlagen)?<br>"
     "<b>3. MmB Lernziel 5, «in herausfordernden Situationen»:</b> als «nach einem Verlust» lesen? Bisher Vermutung.<br>"
     "<b>4. Kette oder Fächer:</b> Der Entscheid ist knapp.<br>"
     "<b>5. Tresor-Nachführung (nicht in dieser Hand, Tresor nur lesen):</b> Careum ABK H steht in der LS-Notiz bei Kind und MmB unter Literatur, "
     "aber auch unter «Befunde» als nicht zugeordnet; K2 je Lernziel steht nur an c3.3.1, nicht an den «Ich kann …»-Zielen.", "grau")
pages.append(p)

assert len(pages) == T, len(pages)

if __name__ == "__main__":
    from kette_layout import schreibe  # Kennzeichen + Schutz vor stillem Überschreiben
    schreibe("kette_planung.html", document(pages, CSS_X))
    print("Blaetter:", len(pages))
